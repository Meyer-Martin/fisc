import Joi from 'joi';
import { findServersOf } from '../repositories/server.repository';
import * as users from '../repositories/user.repository';
import { createToken, currentUser, requireOwner } from '../util/auth';
import { handler, HttpError, idParam, send, validate } from '../util/http';
import { hashPassword, verifyPassword } from '../util/password';

const text = Joi.string().trim().max(255);
const password = Joi.string().min(12).max(128);

const createSchema = Joi.object<users.NewUser>({
  name: text.required(),
  forename: text.required(),
  email: text.email().lowercase().required(),
  password: password.required()
});
const updateSchema = Joi.object<users.UserChanges>({
  name: text,
  forename: text,
  email: text.email().lowercase(),
  password,
  isadmin: Joi.boolean(),
  status: Joi.boolean()
}).min(1);
const loginSchema = Joi.object<{ email: string; password: string }>({
  email: text.lowercase().required(),
  password: Joi.string().max(128).required()
});

const publicUser = ({ password: _, ...user }: users.User) => user;
// Comparé quand le compte n'existe pas, pour que la réponse prenne le même temps.
const unknownAccount = hashPassword('compte inexistant');

function rejectDuplicate(err: any): never {
  throw err?.code === 'ER_DUP_ENTRY' ? new HttpError(409, 'Cet e-mail est déjà utilisé') : err;
}

export const createUser = handler(async (req, res) => {
  const data = validate(createSchema, req.body);
  const id = await users.insertUser({ ...data, password: await hashPassword(data.password) })
    .catch(rejectDuplicate);
  const user = await users.findUser(id);
  send(res, 201, 'Compte créé', { token: createToken(user), user: publicUser(user) });
});

export const login = handler(async (req, res) => {
  const data = validate(loginSchema, req.body);
  const user = await users.findUserByEmail(data.email);
  const valid = await verifyPassword(data.password, user?.password ?? await unknownAccount);
  if (!user || !valid) throw new HttpError(401, 'E-mail ou mot de passe incorrect');
  if (!user.status) throw new HttpError(403, 'Ce compte est désactivé');
  send(res, 200, 'Connexion réussie', { token: createToken(user), user: publicUser(user) });
});

export const getUsers = handler(async (_req, res) => {
  send(res, 200, 'Comptes', { users: (await users.findUsers()).map(publicUser) });
});

export const getMe = handler(async (_req, res) => {
  send(res, 200, 'Compte', { user: publicUser(currentUser(res)) });
});

export const updateUser = handler(async (req, res) => {
  const id = idParam(req);
  requireOwner(res, id);
  const changes = validate(updateSchema, req.body);
  const changesRights = changes.isadmin !== undefined || changes.status !== undefined;
  if (changesRights && !currentUser(res).isadmin) {
    throw new HttpError(403, 'Seul un administrateur peut changer les droits');
  }
  if (changesRights && currentUser(res).id === id) {
    throw new HttpError(409, 'Un administrateur ne peut pas changer ses propres droits');
  }
  if (!await users.findUser(id)) throw new HttpError(404, 'Compte introuvable');
  if (changes.password) changes.password = await hashPassword(changes.password);
  await users.updateUser(id, changes).catch(rejectDuplicate);
  send(res, 200, 'Compte modifié', { user: publicUser(await users.findUser(id)) });
});

export const deleteUser = handler(async (req, res) => {
  const id = idParam(req);
  if (currentUser(res).id === id) throw new HttpError(409, 'Un administrateur ne peut pas se supprimer');
  if (!await users.findUser(id)) throw new HttpError(404, 'Compte introuvable');
  if ((await findServersOf(id)).length) {
    throw new HttpError(409, 'Supprimez d\'abord les serveurs de ce compte');
  }
  await users.deleteUser(id);
  send(res, 200, 'Compte supprimé');
});

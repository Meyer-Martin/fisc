import Joi from 'joi';
import { createInBackground, destroyInBackground } from '../provisioning';
import * as servers from '../repositories/server.repository';
import { currentUser, requireOwner } from '../util/auth';
import { handler, HttpError, idParam, send, validate } from '../util/http';

const createSchema = Joi.object<{ serverName: string; serverSize: number }>({
  serverName: Joi.string().pattern(/^[a-z][a-z0-9-]{1,38}[a-z0-9]$/).required()
    .messages({ 'string.pattern.base': 'Nom : 3 à 40 caractères, minuscules, chiffres et tirets' }),
  serverSize: Joi.number().integer().min(20).max(500).required()
});

export const getServers = handler(async (_req, res) => {
  const user = currentUser(res);
  const list = user.isadmin ? await servers.findServers() : await servers.findServersOf(user.id);
  send(res, 200, 'Serveurs', { servers: list });
});

export const getServer = handler(async (req, res) => {
  const server = await servers.findServer(idParam(req));
  if (!server) throw new HttpError(404, 'Serveur introuvable');
  requireOwner(res, server.user_id);
  send(res, 200, 'Serveur', { server });
});

export const createServer = handler(async (req, res) => {
  const { serverName, serverSize } = validate(createSchema, req.body);
  // Le propriétaire est l'utilisateur connecté, jamais une valeur envoyée.
  const id = await servers.insertServer(serverName, serverSize, currentUser(res).id);
  const server = await servers.findServer(id);
  void createInBackground(server);
  send(res, 202, 'Création lancée', { server });
});

export const deleteServer = handler(async (req, res) => {
  const server = await servers.findServer(idParam(req));
  if (!server) throw new HttpError(404, 'Serveur introuvable');
  requireOwner(res, server.user_id);
  if (!await servers.markDeleting(server.id)) {
    throw new HttpError(409, 'Une opération est déjà en cours sur ce serveur');
  }
  void destroyInBackground(server);
  send(res, 202, 'Suppression lancée');
});

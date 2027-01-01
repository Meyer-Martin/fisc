import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { findUser, User } from '../repositories/user.repository';
import { HttpError } from './http';

export const createToken = (user: User) =>
  jwt.sign({}, env.jwtSecret, { subject: String(user.id), expiresIn: '3h', algorithm: 'HS256' });

// Le compte est relu à chaque requête : une désactivation ou un
// changement de droits prend effet immédiatement.
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    if (!token) throw new HttpError(401, 'Authentification requise');
    let id: number;
    try {
      id = Number(jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }).sub);
    } catch {
      throw new HttpError(401, 'Session invalide ou expirée');
    }
    const user = await findUser(id);
    if (!user || !user.status) throw new HttpError(401, 'Compte absent ou désactivé');
    res.locals.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export const currentUser = (res: Response): User => res.locals.user;

export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  next(currentUser(res).isadmin ? undefined : new HttpError(403, 'Réservé aux administrateurs'));
}

export function requireOwner(res: Response, ownerId: number) {
  const user = currentUser(res);
  if (!user.isadmin && user.id !== ownerId) throw new HttpError(403, 'Accès refusé');
}

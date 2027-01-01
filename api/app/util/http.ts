import { NextFunction, Request, Response } from 'express';
import { ObjectSchema } from 'joi';
import logger from './logger';

export class HttpError extends Error {
  constructor(readonly code: number, message: string) {
    super(message);
  }
}

export function send(res: Response, code: number, message: string, data?: unknown) {
  res.status(code).json({ timeStamp: new Date().toISOString(), statusCode: code, message, data });
}

export function validate<T>(schema: ObjectSchema<T>, body: unknown): T {
  const { error, value } = schema.validate(body ?? {});
  if (error) throw new HttpError(400, error.details[0].message);
  return value as T;
}

export function idParam(req: Request): number {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(400, 'Identifiant invalide');
  return id;
}

// Express 4 n'attrape pas les erreurs des fonctions asynchrones.
export const handler = (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) return send(res, err.code, err.message);
  if (err?.type === 'entity.parse.failed') return send(res, 400, 'JSON invalide');
  logger.error({ err, path: req.path }, 'erreur inattendue');
  send(res, 500, 'Erreur interne');
}

import { env } from '../config/env';
import * as servers from '../repositories/server.repository';
import logger from '../util/logger';
import { demo } from './demo';
import { scaleway } from './scaleway';

export const provisioner = env.provisioner === 'scaleway' ? scaleway : demo;

// Ces opérations durent plusieurs minutes. L'API répond tout de suite et
// l'interface suit l'avancement grâce à la colonne `state`.
export async function createInBackground(server: servers.Server) {
  try {
    await servers.markReady(server.id, await provisioner.create(server));
    logger.info({ server: server.id }, 'serveur prêt');
  } catch (err) {
    await fail(server, err, 'création impossible');
  }
}

export async function destroyInBackground(server: servers.Server) {
  try {
    await provisioner.destroy(server);
    await servers.deleteServer(server.id);
    logger.info({ server: server.id }, 'serveur supprimé');
  } catch (err) {
    await fail(server, err, 'suppression impossible');
  }
}

async function fail(server: servers.Server, err: unknown, message: string) {
  logger.error({ server: server.id, err }, message);
  await servers.markError(server.id).catch(e => logger.error({ err: e }, 'base injoignable'));
}

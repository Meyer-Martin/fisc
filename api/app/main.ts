import app from './index';
import { env } from './config/env';
import { provisioner } from './provisioning';
import { markInterrupted } from './repositories/server.repository';
import { findUserByEmail, insertUser } from './repositories/user.repository';
import logger from './util/logger';
import { hashPassword } from './util/password';

async function createFirstAdmin() {
  const { adminEmail, adminPassword } = env;
  if (!adminEmail || !adminPassword) return;
  if (adminPassword.length < 12) throw new Error('ADMIN_PASSWORD doit contenir au moins 12 caractères');
  const email = adminEmail.toLowerCase();
  if (await findUserByEmail(email)) return;
  await insertUser({
    name: 'Admin', forename: 'FISC', email, password: await hashPassword(adminPassword), isadmin: true
  });
  logger.info('compte administrateur créé');
}

async function start() {
  await provisioner.prepare();
  await markInterrupted();
  await createFirstAdmin();
  app.listen(env.port, () => logger.info({ port: env.port, mode: env.provisioner }, 'API démarrée'));
}

start().catch(err => {
  logger.fatal({ err }, 'démarrage impossible');
  process.exit(1);
});

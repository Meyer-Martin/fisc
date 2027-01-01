import { randomBytes } from 'node:crypto';
import logger from '../util/logger';

function jwtSecret(): string {
  const secret = process.env.SECRET_KEY;
  if (secret && secret.length >= 32) return secret;
  if (secret) throw new Error('SECRET_KEY doit contenir au moins 32 caractères');
  // Aucune valeur par défaut connue : sans clé fournie, les sessions
  // s'arrêtent au redémarrage de l'API.
  logger.warn('SECRET_KEY absente : clé aléatoire générée pour cette exécution');
  return randomBytes(32).toString('hex');
}

function provisioner(): 'demo' | 'scaleway' {
  const value = process.env.PROVISIONER || 'demo';
  if (value !== 'demo' && value !== 'scaleway') {
    throw new Error('PROVISIONER doit valoir "demo" ou "scaleway"');
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT_API) || 3000,
  jwtSecret: jwtSecret(),
  provisioner: provisioner(),
  terraformDir: process.env.TERRAFORM_DIR || '../terraform',
  terraformStateDir: process.env.TERRAFORM_STATE_DIR || './data',
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'fisc_db',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10
  }
};

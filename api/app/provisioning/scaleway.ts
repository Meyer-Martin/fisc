import { execFile } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { env } from '../config/env';
import { Server } from '../repositories/server.repository';
import { Provisioner } from './provisioner';

const run = promisify(execFile);
const stateDir = resolve(env.terraformStateDir);

// execFile n'utilise pas de shell : le nom saisi par l'utilisateur
// reste un simple argument et ne peut pas lancer une commande.
const terraform = (...args: string[]) =>
  run('terraform', [`-chdir=${env.terraformDir}`, ...args], {
    timeout: 15 * 60_000,
    maxBuffer: 10 * 1024 * 1024,
    env: { ...process.env, TF_IN_AUTOMATION: '1', TF_DATA_DIR: resolve(stateDir, '.terraform') }
  });

// Un état par serveur : créer ou supprimer l'un ne touche pas les autres.
const state = (server: Server) => `-state=${resolve(stateDir, `server-${server.id}.tfstate`)}`;
const variables = (server: Server) => [
  `-var=server_name=${server.serverName}`,
  `-var=disk_size=${server.serverSize}`
];

export const scaleway: Provisioner = {
  async prepare() {
    await mkdir(stateDir, { recursive: true });
    await terraform('init', '-input=false');
  },
  async create(server) {
    await terraform('apply', '-input=false', '-auto-approve', state(server), ...variables(server));
    const { stdout } = await terraform('output', state(server), '-raw', 'server_ip');
    return stdout.trim();
  },
  async destroy(server) {
    await terraform('destroy', '-input=false', '-auto-approve', state(server), ...variables(server));
  }
};

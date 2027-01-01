import { setTimeout as wait } from 'node:timers/promises';
import { Provisioner } from './provisioner';

const DELAY = Number(process.env.DEMO_DELAY_MS ?? 4000);

/** Simule la création : aucune machine, aucun compte Scaleway, aucun coût. */
export const demo: Provisioner = {
  async prepare() {},
  async create(server) {
    await wait(DELAY);
    return `203.0.113.${server.id % 254 + 1}`; // plage réservée à la documentation
  },
  async destroy() {
    await wait(DELAY);
  }
};

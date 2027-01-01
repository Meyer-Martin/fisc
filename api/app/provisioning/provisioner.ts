import { Server } from '../repositories/server.repository';

export interface Provisioner {
  prepare(): Promise<void>;
  /** Crée la machine et renvoie son adresse IP publique. */
  create(server: Server): Promise<string>;
  destroy(server: Server): Promise<void>;
}

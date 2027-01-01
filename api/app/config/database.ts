import { createPool } from 'mysql2/promise';
import { env } from './env';

export const database = createPool(env.db);

import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { database } from '../config/database';

export type ServerState = 'creating' | 'ready' | 'deleting' | 'error';

export interface Server {
  id: number;
  serverName: string;
  serverSize: number;
  serverIP: string | null;
  state: ServerState;
  user_id: number;
}

async function select(where: string, values: unknown[]): Promise<Server[]> {
  const [rows] = await database.query<RowDataPacket[]>(`SELECT * FROM server ${where}`, values);
  return rows as Server[];
}

export const findServers = () => select('ORDER BY id', []);
export const findServersOf = (userId: number) => select('WHERE user_id = ? ORDER BY id', [userId]);
export const findServer = async (id: number) => (await select('WHERE id = ?', [id]))[0];

export async function insertServer(name: string, size: number, userId: number): Promise<number> {
  const [result] = await database.query<ResultSetHeader>(
    'INSERT INTO server(serverName, serverSize, user_id) VALUES (?, ?, ?)', [name, size, userId]
  );
  return result.insertId;
}

// Une seule requête peut lancer la suppression, même en cas de double clic.
export async function markDeleting(id: number): Promise<boolean> {
  const [result] = await database.query<ResultSetHeader>(
    "UPDATE server SET state = 'deleting' WHERE id = ? AND state IN ('ready', 'error')", [id]
  );
  return result.affectedRows === 1;
}

export const markReady = (id: number, ip: string) =>
  database.query("UPDATE server SET state = 'ready', serverIP = ? WHERE id = ?", [ip, id]);
export const markError = (id: number) =>
  database.query("UPDATE server SET state = 'error' WHERE id = ?", [id]);
export const deleteServer = (id: number) => database.query('DELETE FROM server WHERE id = ?', [id]);

// Après un arrêt brutal, aucune opération Terraform ne tourne plus.
export const markInterrupted = () =>
  database.query("UPDATE server SET state = 'error' WHERE state IN ('creating', 'deleting')");

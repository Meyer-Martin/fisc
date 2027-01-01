import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { database } from '../config/database';

export interface User {
  id: number;
  name: string;
  forename: string;
  email: string;
  password: string;
  isadmin: number;
  status: number;
  creationDate: Date;
}

export type UserChanges = Partial<Pick<User, 'name' | 'forename' | 'email' | 'password'>
  & { isadmin: boolean; status: boolean }>;
export type NewUser = Pick<User, 'name' | 'forename' | 'email' | 'password'> & { isadmin?: boolean };

async function select(where: string, values: unknown[]): Promise<User[]> {
  const [rows] = await database.query<RowDataPacket[]>(`SELECT * FROM user ${where}`, values);
  return rows as User[];
}

export const findUsers = () => select('ORDER BY id', []);
export const findUser = async (id: number) => (await select('WHERE id = ?', [id]))[0];
export const findUserByEmail = async (email: string) => (await select('WHERE email = ?', [email]))[0];

export async function insertUser(user: NewUser): Promise<number> {
  const [result] = await database.query<ResultSetHeader>(
    'INSERT INTO user(name, forename, email, password, isadmin) VALUES (?, ?, ?, ?, ?)',
    [user.name, user.forename, user.email, user.password, user.isadmin ?? false]
  );
  return result.insertId;
}

export async function updateUser(id: number, changes: UserChanges) {
  // Les clés viennent du schéma de validation, qui refuse tout champ inconnu.
  await database.query('UPDATE user SET ? WHERE id = ?', [changes, id]);
}

export const deleteUser = (id: number) => database.query('DELETE FROM user WHERE id = ?', [id]);

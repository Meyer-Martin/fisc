import { Router } from 'express';
import { createUser, deleteUser, getMe, getUsers, login, updateUser } from '../controllers/user.controller';
import { authenticate, requireAdmin } from '../util/auth';

const routes = Router();
routes.post('/', createUser);
routes.post('/login', login);

routes.use(authenticate);
routes.get('/', requireAdmin, getUsers);
routes.get('/me', getMe);
routes.route('/:id').put(updateUser).delete(requireAdmin, deleteUser);

export default routes;

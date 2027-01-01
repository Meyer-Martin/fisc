import { Router } from 'express';
import { createServer, deleteServer, getServer, getServers } from '../controllers/server.controller';
import { authenticate } from '../util/auth';

const routes = Router();
routes.use(authenticate);
routes.route('/').get(getServers).post(createServer);
routes.route('/:id').get(getServer).delete(deleteServer);

export default routes;

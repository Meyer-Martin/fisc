import express from 'express';
import serverRoutes from './routes/server.routes';
import userRoutes from './routes/user.routes';
import { errorHandler, send } from './util/http';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));

app.get('/health', (_req, res) => send(res, 200, 'OK'));
app.use('/user', userRoutes);
app.use('/server', serverRoutes);
app.use((_req, res) => send(res, 404, 'Route inconnue'));
app.use(errorHandler);

export default app;

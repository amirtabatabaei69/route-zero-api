import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import router from './routes';
import {env} from './config/env';
import {errorHandler} from './middleware/error';


export function createApp() {
  const app = express();

  app.use(helmet());
  const allowCredentials = env.corsOrigin !== '*';
  app.use(cors({ origin: env.corsOrigin, credentials: allowCredentials }));
  app.use(morgan('dev'));
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());

  app.use('/api', router);

  app.use(errorHandler);

  return app;
}
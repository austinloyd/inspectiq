import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import authRouter from './auth.js';
import pcbRouter from './pcbs.js';
import inspectionRouter from './inspections.js';
import analyticsRouter from './analytics.js';
import reportsRouter from './reports.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use('/api/auth', authRouter);
app.use('/api/pcbs', pcbRouter);
app.use('/api/inspections', inspectionRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/reports', reportsRouter);

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'inspectiq-api' });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.status || 500).json({
    message: error.status ? error.message : 'Internal server error',
  });
});

export default app;

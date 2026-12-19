import express from 'express';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { HttpError, validateApplication, validateId } from './validation.js';

export function createApp(repository, { frontend, reportError = console.error } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api', express.json({ limit: '16kb' }));
  app.get('/api/applications', async (_req, res) => res.json(await repository.list()));
  app.post('/api/applications', async (req, res) => {
    const item = await repository.create(validateApplication(req.body));
    res.status(201).json(item);
  });
  app.put('/api/applications/:id', async (req, res) => {
    const item = await repository.update(validateId(req.params.id), validateApplication(req.body));
    if (!item) throw new HttpError(404, 'Application not found.');
    res.json(item);
  });
  app.delete('/api/applications/:id', async (req, res) => {
    if (!await repository.remove(validateId(req.params.id))) {
      throw new HttpError(404, 'Application not found.');
    }
    res.status(204).end();
  });
  app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found.' }));
  if (frontend && existsSync(join(frontend, 'index.html'))) app.use(express.static(frontend));
  app.use((_req, res) => res.status(404).send('Page not found. Run npm run dev or build the frontend.'));
  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large.' });
    reportError(err.name);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });
  return app;
}

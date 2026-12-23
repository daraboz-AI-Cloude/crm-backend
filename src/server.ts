import express, { type ErrorRequestHandler } from 'express';

interface Client {
  id: number;
  name: string;
}

const app = express();
const port = 3000;

const clients: Client[] = [{ id: 1, name: 'Алия' }];
let nextClientId = 2;

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/api/clients', (_req, res) => {
  res.status(200).json(clients);
});

app.post('/api/clients', express.json(), (req, res) => {
  const name: unknown = req.body?.name;

  if (typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ error: 'Имя должно быть непустой строкой.' });
    return;
  }

  const client: Client = { id: nextClientId, name: name.trim() };
  clients.push(client);
  nextClientId += 1;

  res.status(201).json(client);
});

const handleInvalidJson: ErrorRequestHandler = (error, _req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Некорректный JSON.' });
    return;
  }

  next(error);
};

app.use(handleInvalidJson);

app.listen(port, (error) => {
  if (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }

  console.log(`CRM API запущен на http://localhost:${port}`);
});

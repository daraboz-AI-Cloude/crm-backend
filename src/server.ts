import { once } from 'node:events';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import { MongoClient, ObjectId, type Collection, type WithId } from 'mongodb';

interface ClientDocument {
  name: string;
}

const host = '127.0.0.1';
const port = 3000;

function toClient({ _id, name }: WithId<ClientDocument>) {
  return { id: _id.toHexString(), name };
}

function readName(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function createApp(clients: Collection<ClientDocument>) {
  const app = express();
  const parseJson = express.json();

  app.param('id', (_req, res, next, id: string) => {
    if (!ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Некорректный ID клиента.' });
      return;
    }

    res.locals.clientId = new ObjectId(id);
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.get('/api/clients', async (_req, res) => {
    const documents = await clients.find().sort({ _id: 1 }).toArray();
    res.status(200).json(documents.map(toClient));
  });

  app.get('/api/clients/:id', async (_req, res) => {
    const client = await clients.findOne({ _id: res.locals.clientId });
    if (!client) {
      res.status(404).json({ error: 'Клиент не найден.' });
      return;
    }

    res.status(200).json(toClient(client));
  });

  app.post('/api/clients', parseJson, async (req, res) => {
    const name = readName(req.body?.name);
    if (!name) {
      res.status(400).json({ error: 'Имя должно быть непустой строкой.' });
      return;
    }

    const { insertedId } = await clients.insertOne({ name });
    const client = toClient({ _id: insertedId, name });
    res.location(`/api/clients/${client.id}`).status(201).json(client);
  });

  const updateClient: RequestHandler = async (req, res) => {
    const name = readName(req.body?.name);
    if (!name) {
      res.status(400).json({ error: 'Имя должно быть непустой строкой.' });
      return;
    }

    const client = await clients.findOneAndUpdate(
      { _id: res.locals.clientId },
      { $set: { name } },
      { returnDocument: 'after' },
    );

    if (!client) {
      res.status(404).json({ error: 'Клиент не найден.' });
      return;
    }

    res.status(200).json(toClient(client));
  };

  app.put('/api/clients/:id', parseJson, updateClient);
  app.patch('/api/clients/:id', parseJson, updateClient);

  app.delete('/api/clients/:id', async (_req, res) => {
    const { deletedCount } = await clients.deleteOne({ _id: res.locals.clientId });
    if (!deletedCount) {
      res.status(404).json({ error: 'Клиент не найден.' });
      return;
    }

    res.status(204).end();
  });

  const handleError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (error.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Некорректный JSON.' });
      return;
    }

    if (error.type === 'entity.too.large') {
      res.status(413).json({ error: 'Тело запроса слишком большое.' });
      return;
    }

    if (error.status === 415) {
      res.status(415).json({ error: 'Неподдерживаемая кодировка запроса.' });
      return;
    }

    console.error('Ошибка API:', error.name);
    res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
  };

  app.use(handleError);
  return app;
}

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Укажите MONGODB_URI в файле .env или в переменных окружения.');
    process.exitCode = 1;
    return;
  }

  const mongo = new MongoClient(uri, { serverSelectionTimeoutMS: 10_000 });
  try {
    const database = mongo.db('mogdb');
    await database.command({ ping: 1 });

    const clients = database.collection<ClientDocument>('clients');
    const server = createApp(clients).listen(port, host);
    await once(server, 'listening');
    console.log(`CRM API запущен на http://${host}:${port}`);

    function shutdown() {
      server.close(() => {
        void mongo.close().catch(() => {
          console.error('Не удалось закрыть соединение с MongoDB.');
          process.exitCode = 1;
        });
      });
    }

    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  } catch (error) {
    await mongo.close();
    throw error;
  }
}

void start().catch((error) => {
  console.error('Не удалось запустить CRM API:', error.code ?? error.name);
  process.exitCode = 1;
});

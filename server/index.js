import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { connectRepository } from './mongo.js';

const uri = process.env.MONGODB_URI;
const port = Number(process.env.PORT || 4000);
if (!uri) {
  console.error('Set MONGODB_URI in .env. See .env.example.');
  process.exit(1);
}
try {
  const repository = await connectRepository(uri);
  const frontend = fileURLToPath(new URL('../dist/', import.meta.url));
  const server = createApp(repository, { frontend }).listen(port, '127.0.0.1', () => {
    console.log(`ApplyTrack listening at http://127.0.0.1:${port}`);
  });
  server.on('error', async (error) => {
    console.error(`Could not start the API: ${error.code || error.name}`);
    await repository.close();
    process.exitCode = 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => repository.close()));
  }
} catch {
  console.error('Could not connect to MongoDB. Check the service and MONGODB_URI.');
  process.exitCode = 1;
}

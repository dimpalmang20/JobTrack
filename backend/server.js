import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const port = Number(process.env.PORT) || 5000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
}

try {
  await connectDatabase();
  app.listen(port, () => console.log(`JobTrack API listening on port ${port}`));
} catch (error) {
  console.error(`Unable to start JobTrack API: ${error.message}`);
  process.exitCode = 1;
}

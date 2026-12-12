import fs from 'node:fs/promises';
import { app } from './app.js';
import { config } from './config.js';
import { connectDb, disconnectDb } from './db.js';

async function start() {
  try {
    await connectDb();
  } catch (err) {
    console.error('\nCould not connect to MongoDB. Check MONGODB_URI in your .env file.');
    console.error(`Reason: ${err.message}\n`);
    process.exit(1);
  }

  await fs.mkdir(config.uploadDir, { recursive: true });

  const server = app.listen(config.PORT, () => {
    console.log(`Grounded server running on http://localhost:${config.PORT}`);
    console.log(config.smtpReady ? 'Emails: sending through SMTP' : 'Emails: SMTP not set, printing them in this terminal');
    if (config.PAYMENT_MODE === 'demo') {
      console.log('Payments: DEMO mode. Orders are marked paid without taking money.');
    }
  });

  // Close cleanly when the process is stopped (Ctrl+C or the host restarting it).
  const shutdown = async () => {
    server.close();
    await disconnectDb();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
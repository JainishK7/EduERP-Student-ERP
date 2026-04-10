import app        from './app';
import { connectDB } from './config/db';
import { ENV }       from './config/env';

// Catch uncaught exceptions before anything else
process.on('uncaughtException', (err: Error) => {
  console.error('UNCAUGHT EXCEPTION — shutting down:', err.message);
  process.exit(1);
});

async function startServer() {
  // Connect to MongoDB first
  await connectDB();

  const server = app.listen(ENV.PORT, () => {
    console.log(`✓ Server running on http://localhost:${ENV.PORT} [${ENV.NODE_ENV}]`);
    console.log(`✓ Client origin: ${ENV.CLIENT_URL}`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err: Error) => {
    console.error('UNHANDLED REJECTION — shutting down:', err.message);
    server.close(() => process.exit(1));
  });

  // Graceful shutdown on SIGTERM (e.g. from Docker / PM2)
  process.on('SIGTERM', () => {
    console.log('SIGTERM received — closing server gracefully...');
    server.close(() => {
      console.log('✓ Server closed.');
      process.exit(0);
    });
  });
}

startServer();

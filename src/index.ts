import app from './app';
import { config } from './config';

app.listen(config.port, () => {
  console.log(`SyncForge API running on port ${config.port}`);
  console.log(`Health check: http://localhost:${config.port}/api/health`);
});

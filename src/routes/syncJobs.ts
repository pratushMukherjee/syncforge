import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { triggerSync, getSyncJobs, getSyncJobById } from '../services/syncService';
import { TriggerSyncRequest } from '../types';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// POST /api/sync — trigger a sync job
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { integrationId }: TriggerSyncRequest = req.body;

    if (!integrationId) {
      res.status(400).json({ error: 'integrationId is required.' });
      return;
    }

    const syncJob = await triggerSync(integrationId);
    res.status(201).json(syncJob);
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      const statusCode = (error as Error & { statusCode: number }).statusCode;
      res.status(statusCode).json({ error: error.message });
      return;
    }
    console.error('Trigger sync error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/sync/:integrationId — list sync jobs for integration
router.get('/:integrationId', async (req: Request, res: Response): Promise<void> => {
  try {
    const integrationId = parseInt(String(req.params.integrationId), 10);
    if (isNaN(integrationId)) {
      res.status(400).json({ error: 'Invalid integration ID.' });
      return;
    }

    const jobs = await getSyncJobs(integrationId);
    res.status(200).json(jobs);
  } catch (error) {
    console.error('List sync jobs error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/sync/job/:id — get single sync job
router.get('/job/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid sync job ID.' });
      return;
    }

    const job = await getSyncJobById(id);
    if (!job) {
      res.status(404).json({ error: 'Sync job not found.' });
      return;
    }

    res.status(200).json(job);
  } catch (error) {
    console.error('Get sync job error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

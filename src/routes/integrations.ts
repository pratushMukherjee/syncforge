import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  createIntegration,
  getIntegrations,
  getIntegrationById,
  updateIntegration,
  deleteIntegration,
} from '../services/integrationService';
import { CreateIntegrationRequest, UpdateIntegrationRequest } from '../types';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// POST /api/integrations
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: CreateIntegrationRequest = req.body;

    if (!data.name || !data.sourceSystem || !data.targetSystem) {
      res.status(400).json({ error: 'name, sourceSystem, and targetSystem are required.' });
      return;
    }

    const integration = await createIntegration(data, req.user!.userId);
    res.status(201).json(integration);
  } catch (error) {
    console.error('Create integration error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/integrations
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const integrations = await getIntegrations(req.user!.userId);
    res.status(200).json(integrations);
  } catch (error) {
    console.error('List integrations error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/integrations/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid integration ID.' });
      return;
    }

    const integration = await getIntegrationById(id);
    if (!integration) {
      res.status(404).json({ error: 'Integration not found.' });
      return;
    }

    res.status(200).json(integration);
  } catch (error) {
    console.error('Get integration error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// PUT /api/integrations/:id
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid integration ID.' });
      return;
    }

    const existing = await getIntegrationById(id);
    if (!existing) {
      res.status(404).json({ error: 'Integration not found.' });
      return;
    }

    const data: UpdateIntegrationRequest = req.body;
    const updated = await updateIntegration(id, data);
    res.status(200).json(updated);
  } catch (error) {
    console.error('Update integration error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// DELETE /api/integrations/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid integration ID.' });
      return;
    }

    const existing = await getIntegrationById(id);
    if (!existing) {
      res.status(404).json({ error: 'Integration not found.' });
      return;
    }

    await deleteIntegration(id);
    res.status(200).json({ message: 'Integration deleted successfully.' });
  } catch (error) {
    console.error('Delete integration error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

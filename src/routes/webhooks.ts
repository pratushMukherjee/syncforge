import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { processWebhook, getWebhookEvents } from '../services/webhookService';
import { WebhookPayload } from '../types';

const router = Router();

// POST /api/webhooks/:integrationId — receive webhook (NO auth required — external)
router.post('/:integrationId', async (req: Request, res: Response): Promise<void> => {
  try {
    const integrationId = parseInt(String(req.params.integrationId), 10);
    if (isNaN(integrationId)) {
      res.status(400).json({ error: 'Invalid integration ID.' });
      return;
    }

    const { eventType, data }: WebhookPayload = req.body;

    if (!eventType) {
      res.status(400).json({ error: 'eventType is required.' });
      return;
    }

    const event = await processWebhook(integrationId, eventType, data || {});
    res.status(201).json(event);
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      const statusCode = (error as Error & { statusCode: number }).statusCode;
      res.status(statusCode).json({ error: error.message });
      return;
    }
    console.error('Process webhook error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/webhooks/:integrationId — list webhook events (requires auth)
router.get('/:integrationId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const integrationId = parseInt(String(req.params.integrationId), 10);
    if (isNaN(integrationId)) {
      res.status(400).json({ error: 'Invalid integration ID.' });
      return;
    }

    const events = await getWebhookEvents(integrationId);
    res.status(200).json(events);
  } catch (error) {
    console.error('List webhook events error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;

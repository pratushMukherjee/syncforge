import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function processWebhook(
  integrationId: number,
  eventType: string,
  payload: Record<string, unknown>
) {
  // Verify integration exists
  const integration = await prisma.integration.findUnique({
    where: { id: integrationId },
  });

  if (!integration) {
    throw Object.assign(new Error('Integration not found'), { statusCode: 404 });
  }

  // Create webhook event
  const event = await prisma.webhookEvent.create({
    data: {
      integrationId,
      eventType,
      payload: JSON.stringify(payload),
      status: 'received',
    },
  });

  // Simulate processing
  const processedEvent = await prisma.webhookEvent.update({
    where: { id: event.id },
    data: {
      status: 'processed',
      processedAt: new Date(),
    },
    include: {
      integration: { select: { id: true, name: true, sourceSystem: true, targetSystem: true } },
    },
  });

  return processedEvent;
}

export async function getWebhookEvents(integrationId: number) {
  return prisma.webhookEvent.findMany({
    where: { integrationId },
    include: {
      integration: { select: { id: true, name: true, sourceSystem: true, targetSystem: true } },
    },
    orderBy: { receivedAt: 'desc' },
  });
}

export async function getWebhookEventById(id: number) {
  return prisma.webhookEvent.findUnique({
    where: { id },
    include: {
      integration: { select: { id: true, name: true, sourceSystem: true, targetSystem: true } },
    },
  });
}

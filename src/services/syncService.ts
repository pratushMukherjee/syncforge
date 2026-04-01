import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function triggerSync(integrationId: number) {
  // Verify integration exists
  const integration = await prisma.integration.findUnique({
    where: { id: integrationId },
  });

  if (!integration) {
    throw Object.assign(new Error('Integration not found'), { statusCode: 404 });
  }

  // Create the sync job
  const syncJob = await prisma.syncJob.create({
    data: {
      integrationId,
      status: 'running',
    },
  });

  // Simulate sync processing
  const recordsProcessed = Math.floor(Math.random() * 451) + 50; // 50–500
  const recordsFailed = Math.floor(Math.random() * 3); // 0–2

  // Mark as completed
  const completedJob = await prisma.syncJob.update({
    where: { id: syncJob.id },
    data: {
      status: 'completed',
      recordsProcessed,
      recordsFailed,
      completedAt: new Date(),
    },
    include: {
      integration: { select: { id: true, name: true, sourceSystem: true, targetSystem: true } },
    },
  });

  return completedJob;
}

export async function getSyncJobs(integrationId: number) {
  return prisma.syncJob.findMany({
    where: { integrationId },
    include: {
      integration: { select: { id: true, name: true, sourceSystem: true, targetSystem: true } },
    },
    orderBy: { startedAt: 'desc' },
  });
}

export async function getSyncJobById(id: number) {
  return prisma.syncJob.findUnique({
    where: { id },
    include: {
      integration: { select: { id: true, name: true, sourceSystem: true, targetSystem: true } },
    },
  });
}

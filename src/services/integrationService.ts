import { PrismaClient } from '@prisma/client';
import { CreateIntegrationRequest, UpdateIntegrationRequest } from '../types';

const prisma = new PrismaClient();

export async function createIntegration(
  data: CreateIntegrationRequest,
  userId: number
) {
  return prisma.integration.create({
    data: {
      name: data.name,
      sourceSystem: data.sourceSystem,
      targetSystem: data.targetSystem,
      config: JSON.stringify(data.config),
      createdBy: userId,
    },
    include: { creator: { select: { id: true, email: true, role: true } } },
  });
}

export async function getIntegrations(userId: number) {
  return prisma.integration.findMany({
    where: { createdBy: userId },
    include: {
      creator: { select: { id: true, email: true, role: true } },
      _count: { select: { syncJobs: true, webhooks: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getIntegrationById(id: number) {
  return prisma.integration.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, email: true, role: true } },
      _count: { select: { syncJobs: true, webhooks: true } },
    },
  });
}

export async function updateIntegration(id: number, data: UpdateIntegrationRequest) {
  const updateData: Record<string, unknown> = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.sourceSystem !== undefined) updateData.sourceSystem = data.sourceSystem;
  if (data.targetSystem !== undefined) updateData.targetSystem = data.targetSystem;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.config !== undefined) updateData.config = JSON.stringify(data.config);

  return prisma.integration.update({
    where: { id },
    data: updateData,
    include: { creator: { select: { id: true, email: true, role: true } } },
  });
}

export async function deleteIntegration(id: number) {
  // Delete related records first
  await prisma.webhookEvent.deleteMany({ where: { integrationId: id } });
  await prisma.syncJob.deleteMany({ where: { integrationId: id } });

  return prisma.integration.delete({ where: { id } });
}

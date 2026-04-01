import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.webhookEvent.deleteMany();
  await prisma.syncJob.deleteMany();
  await prisma.integration.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const adminHash = await bcrypt.hash('admin123', 10);
  const viewerHash = await bcrypt.hash('viewer123', 10);

  const admin = await prisma.user.create({
    data: { email: 'admin@syncforge.io', passwordHash: adminHash, role: 'admin' },
  });

  const viewer = await prisma.user.create({
    data: { email: 'viewer@syncforge.io', passwordHash: viewerHash, role: 'viewer' },
  });

  console.log(`Created users: ${admin.email}, ${viewer.email}`);

  // Create integrations
  const sapIntegration = await prisma.integration.create({
    data: {
      name: 'SAP HR Employee Sync',
      sourceSystem: 'SAP HR',
      targetSystem: 'Internal DB',
      status: 'active',
      config: JSON.stringify({
        syncInterval: '15m',
        fields: ['employeeId', 'name', 'department', 'title'],
        retryAttempts: 3,
      }),
      createdBy: admin.id,
    },
  });

  const workdayIntegration = await prisma.integration.create({
    data: {
      name: 'Workday Payroll Integration',
      sourceSystem: 'Workday',
      targetSystem: 'Payroll System',
      status: 'active',
      config: JSON.stringify({
        syncInterval: '1h',
        fields: ['employeeId', 'salary', 'benefits', 'taxInfo'],
        retryAttempts: 5,
      }),
      createdBy: admin.id,
    },
  });

  const oracleIntegration = await prisma.integration.create({
    data: {
      name: 'Oracle ERP Analytics Feed',
      sourceSystem: 'Oracle ERP',
      targetSystem: 'Analytics Platform',
      status: 'paused',
      config: JSON.stringify({
        syncInterval: '6h',
        fields: ['transactionId', 'amount', 'department', 'category'],
        retryAttempts: 2,
      }),
      createdBy: viewer.id,
    },
  });

  console.log(`Created integrations: ${sapIntegration.name}, ${workdayIntegration.name}, ${oracleIntegration.name}`);

  // Create sync jobs
  const syncJobsData = [
    { integrationId: sapIntegration.id, status: 'completed', recordsProcessed: 245, recordsFailed: 0, completedAt: new Date() },
    { integrationId: sapIntegration.id, status: 'completed', recordsProcessed: 312, recordsFailed: 2, completedAt: new Date() },
    { integrationId: workdayIntegration.id, status: 'completed', recordsProcessed: 156, recordsFailed: 1, completedAt: new Date() },
    { integrationId: workdayIntegration.id, status: 'failed', recordsProcessed: 0, recordsFailed: 0, errorMessage: 'Connection timeout to Payroll System' },
    { integrationId: oracleIntegration.id, status: 'pending', recordsProcessed: 0, recordsFailed: 0 },
  ];

  for (const job of syncJobsData) {
    await prisma.syncJob.create({ data: job });
  }

  console.log(`Created ${syncJobsData.length} sync jobs`);

  // Create webhook events
  const webhookEventsData = [
    { integrationId: sapIntegration.id, eventType: 'employee.created', payload: JSON.stringify({ employeeId: 'EMP001', name: 'Jane Smith', department: 'Engineering' }), status: 'processed', processedAt: new Date() },
    { integrationId: sapIntegration.id, eventType: 'employee.updated', payload: JSON.stringify({ employeeId: 'EMP002', field: 'title', oldValue: 'Developer', newValue: 'Senior Developer' }), status: 'processed', processedAt: new Date() },
    { integrationId: sapIntegration.id, eventType: 'employee.terminated', payload: JSON.stringify({ employeeId: 'EMP003', effectiveDate: '2026-03-15' }), status: 'processed', processedAt: new Date() },
    { integrationId: workdayIntegration.id, eventType: 'employee.created', payload: JSON.stringify({ employeeId: 'EMP004', name: 'John Doe', salary: 95000 }), status: 'processed', processedAt: new Date() },
    { integrationId: workdayIntegration.id, eventType: 'employee.updated', payload: JSON.stringify({ employeeId: 'EMP001', field: 'salary', oldValue: 85000, newValue: 92000 }), status: 'processing' },
    { integrationId: workdayIntegration.id, eventType: 'employee.updated', payload: JSON.stringify({ employeeId: 'EMP002', field: 'benefits', changes: ['dental added'] }), status: 'received' },
    { integrationId: oracleIntegration.id, eventType: 'employee.created', payload: JSON.stringify({ transactionId: 'TXN001', amount: 15000, department: 'Marketing' }), status: 'failed' },
    { integrationId: oracleIntegration.id, eventType: 'employee.updated', payload: JSON.stringify({ transactionId: 'TXN002', amount: 8500, department: 'Sales' }), status: 'processed', processedAt: new Date() },
  ];

  for (const event of webhookEventsData) {
    await prisma.webhookEvent.create({ data: event });
  }

  console.log(`Created ${webhookEventsData.length} webhook events`);
  console.log('Seed complete!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

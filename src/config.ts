export const config = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'syncforge-dev-secret-key-change-in-production',
  jwtExpiresInSeconds: 86400, // 24 hours
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
};

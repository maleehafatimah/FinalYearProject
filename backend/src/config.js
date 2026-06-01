export const config = {
  port: Number(process.env.PORT || 4010),
  host: process.env.HOST || '0.0.0.0',
  databaseUrl: process.env.DATABASE_URL || '',
};

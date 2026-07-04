// Centralised, typed configuration loaded from environment.
export interface AppConfig {
  env: string;
  port: number;
  appUrl: string;
  corsOrigins: string[];
  jwt: { accessSecret: string; refreshSecret: string; accessTtl: number; refreshTtl: number };
  cookieDomain: string;
  google: { clientId: string; clientSecret: string; callbackUrl: string };
  drivers: { ai: string; ocr: string; storage: string; payments: string; notifications: string };
  redisUrl: string;
  ai: { openaiKey: string; anthropicKey: string; geminiKey: string; defaultModel: string };
}

export default (): AppConfig => ({
  env: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.API_PORT ?? '4000', 10),
  appUrl: process.env.APP_URL ?? 'http://localhost:3000',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:3000').split(',').map((s) => s.trim()),
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret-change-me-000000000000',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-change-me-00000000000',
    accessTtl: parseInt(process.env.JWT_ACCESS_TTL ?? '900', 10),
    refreshTtl: parseInt(process.env.JWT_REFRESH_TTL ?? '1209600', 10),
  },
  cookieDomain: process.env.COOKIE_DOMAIN ?? 'localhost',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL ?? 'http://localhost:4000/api/v1/auth/google/callback',
  },
  drivers: {
    ai: process.env.AI_DRIVER ?? 'stub',
    ocr: process.env.OCR_DRIVER ?? 'stub',
    storage: process.env.STORAGE_DRIVER ?? 'local',
    payments: process.env.PAYMENTS_DRIVER ?? 'stub',
    notifications: process.env.NOTIFICATIONS_DRIVER ?? 'stub',
  },
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  ai: {
    openaiKey: process.env.OPENAI_API_KEY ?? '',
    anthropicKey: process.env.ANTHROPIC_API_KEY ?? '',
    geminiKey: process.env.GEMINI_API_KEY ?? '',
    defaultModel: process.env.AI_DEFAULT_MODEL ?? 'claude-sonnet-5',
  },
});

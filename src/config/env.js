const { z } = require('zod');

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    SUPABASE_URL: z.string().url('SUPABASE_URL must be a valid URL'),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY is required'),
    SMTP_HOST: z.string().min(1, 'SMTP_HOST is required').default('smtp.gmail.com'),
    SMTP_PORT: z.coerce.number().int().positive().default(465),
    SMTP_USER: z.string().min(1, 'SMTP_USER is required'),
    SMTP_PASS: z.string().min(1, 'SMTP_PASS is required'),
    SMTP_FROM: z.string().optional(),
    FRONTEND_URL: z.string().url().default('https://sonicvaulta.netlify.app'),
    CORS_ORIGINS: z.string().optional(),
    ADMIN_API_KEY: z.string().min(24, 'ADMIN_API_KEY must be at least 24 characters').optional()
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === 'production' && !value.ADMIN_API_KEY) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ADMIN_API_KEY'],
        message: 'ADMIN_API_KEY is required in production'
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const errors = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Invalid environment configuration:\n${errors.join('\n')}`);
}

const corsOrigins = parsed.data.CORS_ORIGINS
  ? parsed.data.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : [parsed.data.FRONTEND_URL];

const env = {
  ...parsed.data,
  SMTP_FROM: parsed.data.SMTP_FROM || parsed.data.SMTP_USER,
  ADMIN_API_KEY: parsed.data.ADMIN_API_KEY || 'dev-admin-key-change-me-now',
  ALLOWED_ORIGINS: [...new Set(corsOrigins)]
};

module.exports = { env };

# Sonic Vault Backend

Production-ready Express.js backend for Sonic Vault with Supabase, Nodemailer welcome emails, admin stats APIs, login activity tracking, health checks, and Render deployment config.

## Folder Structure

```text
sonic-vault-backend/
  public/
    admin.html
    admin.css
    admin.js
  scripts/
    check-syntax.js
  src/
    config/
      env.js
      mailer.js
      supabase.js
    controllers/
      activityController.js
      adminController.js
      emailController.js
    middleware/
      adminAuth.js
      errorHandler.js
      rateLimiters.js
      supabaseAuth.js
      validate.js
    routes/
      activityRoutes.js
      adminRoutes.js
      emailRoutes.js
      healthRoutes.js
    services/
      adminService.js
      emailService.js
      profileService.js
      welcomeService.js
    templates/
      welcomeEmail.js
    utils/
      AppError.js
      asyncHandler.js
      dates.js
      providers.js
  supabase/
    schema.sql
  .env.example
  .node-version
  package.json
  render.yaml
  server.js
```

## What You Need To Make This Working

1. Node.js 22 or newer.
2. A Supabase project.
3. Supabase `SUPABASE_URL`.
4. Supabase `service_role` key, used only on this backend.
5. Gmail SMTP app password, not your normal Gmail password.
6. A long random `ADMIN_API_KEY` for `/admin` and `/api/admin/*`.
7. Your frontend must send the logged-in user's Supabase access token in the `Authorization` header.

## Environment Variables

Create `.env` from `.env.example`.

```env
NODE_ENV=development
PORT=3000

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=
SMTP_PASS=
SMTP_FROM=

FRONTEND_URL=https://sonicvaulta.netlify.app
CORS_ORIGINS=https://sonicvaulta.netlify.app

ADMIN_API_KEY=replace-with-a-long-random-secret
```

For Gmail, enable 2-Step Verification on the Google account and create an App Password. Put that app password in `SMTP_PASS`.

## Supabase Setup

Open Supabase SQL Editor and run:

```sql
-- File: supabase/schema.sql
```

The SQL creates `public.profiles` with:

```sql
id uuid primary key references auth.users(id) on delete cascade
email text
name text
provider text default 'email'
welcome_sent boolean default false
created_at timestamptz
last_login_at timestamptz
updated_at timestamptz
```

It also creates a private trigger so every new Supabase Auth user gets a matching `profiles` row automatically.

## Run Locally

```bash
npm install
npm run check
npm start
```

Local URLs:

```text
GET http://localhost:3000/health
GET http://localhost:3000/admin
```

## API Routes

### Health

```http
GET /health
```

Response:

```json
{
  "status": "ok"
}
```

### Send Welcome Email

```http
POST /api/send-welcome
Authorization: Bearer <supabase-access-token>
Content-Type: application/json
```

Request:

```json
{
  "userId": "supabase-user-id"
}
```

Response:

```json
{
  "success": true
}
```

Duplicate protection:

```text
If welcome_sent = false:
  atomically claim the email by setting welcome_sent = true
  send the welcome email
  keep welcome_sent = true

If welcome_sent = true:
  do nothing

If SMTP fails:
  rollback welcome_sent = false so the email can be retried
```

### Track Login Activity

Call this after every successful login.

```http
POST /api/track-login
Authorization: Bearer <supabase-access-token>
Content-Type: application/json
```

Request:

```json
{
  "userId": "supabase-user-id",
  "provider": "google"
}
```

Use `"email"` for email/password signup or login.

### Admin Stats

```http
GET /api/admin/stats
x-admin-key: <ADMIN_API_KEY>
```

Returns:

```json
{
  "success": true,
  "stats": {
    "totalUsers": 0,
    "totalGoogleUsers": 0,
    "totalEmailUsers": 0,
    "welcomeEmailsSent": 0,
    "newUsersToday": 0,
    "newUsersThisWeek": 0,
    "newUsersThisMonth": 0
  }
}
```

### Admin Users

```http
GET /api/admin/users?page=1&limit=50
x-admin-key: <ADMIN_API_KEY>
```

Returns user list with:

```text
Email
Name
Provider
Created At
Last Login
Welcome Sent
```

### Admin Panel

Open:

```text
/admin
```

Enter your `ADMIN_API_KEY`. The panel loads stats and users from the protected admin APIs.

## Frontend Integration Example

After Google login or email signup/login:

```js
const apiUrl = 'https://your-render-backend.onrender.com';

const {
  data: { session }
} = await supabase.auth.getSession();

if (session?.user) {
  const provider = session.user.app_metadata?.provider === 'google' ? 'google' : 'email';

  await fetch(`${apiUrl}/api/track-login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`
    },
    body: JSON.stringify({
      userId: session.user.id,
      provider
    })
  });

  await fetch(`${apiUrl}/api/send-welcome`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`
    },
    body: JSON.stringify({
      userId: session.user.id
    })
  });
}
```

## Render Deployment

Option A: use `render.yaml`.

1. Push this backend folder to GitHub.
2. In Render, create a new Blueprint from the repo.
3. Add the secret env vars Render asks for.
4. Deploy.

Option B: create a Web Service manually.

```text
Runtime: Node
Build Command: npm install
Start Command: npm start
Health Check Path: /health
Node Version: 22
```

Add these Render environment variables:

```text
NODE_ENV=production
PORT=3000
SUPABASE_URL=<your-supabase-url>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=<your-gmail-address>
SMTP_PASS=<gmail-app-password>
SMTP_FROM=<your-gmail-address-or-sender>
FRONTEND_URL=https://sonicvaulta.netlify.app
CORS_ORIGINS=https://sonicvaulta.netlify.app
ADMIN_API_KEY=<long-random-secret>
```

## Security Notes

- Never put `SUPABASE_SERVICE_ROLE_KEY` in frontend code.
- Admin APIs require `x-admin-key`.
- User APIs require a Supabase access token and only allow the user to act on their own `userId`.
- `profiles` has RLS enabled and only exposes read access for the signed-in user's own profile.
- Welcome email sending is protected against duplicate sends with an atomic `welcome_sent = false` update.

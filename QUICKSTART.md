# Quick Start Guide

Get the AMA & Spaces English Coach running in 5 minutes.

## Prerequisites

- Node.js 20+ installed
- PostgreSQL 14+ running locally (or use a cloud database)

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Database

1. Create a PostgreSQL database:
```bash
createdb english_coach
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your database URL:
```
DATABASE_URL="postgresql://your_user:your_password@localhost:5432/english_coach?schema=public"
```

4. Run migrations and seed:
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

## Step 3: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Step 4: Test the Application

1. **Homepage**: Click "Get Started"
2. **Onboarding**: Complete the 3 baseline assessment tasks
3. **Dashboard**: View your progress and start practicing
4. **Practice Modules**: Try any of the 5 practice modules
5. **Admin Panel**: Visit `/admin` to manage content

## Common Issues

### Database Connection Error

- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in `.env` is correct
- Ensure database exists: `psql -l | grep english_coach`

### Prisma Client Not Generated

```bash
npx prisma generate
```

### Audio Not Recording

- Grant microphone permissions in browser
- Use HTTPS in production (required for MediaRecorder)
- Check browser console for errors

### Speech Recognition Not Working

- Use Chrome/Edge (best support for SpeechRecognition API)
- Ensure microphone permissions are granted
- Check browser console for errors

## Next Steps

- Read [README.md](./README.md) for full documentation
- Read [CONTENT_GUIDE.md](./CONTENT_GUIDE.md) to add your own content
- Customize feedback rules in `lib/feedback.ts`
- Adjust curriculum rules in `lib/curriculum-generator.ts`

## Production Deployment

See [README.md](./README.md#production-deployment) for deployment instructions.


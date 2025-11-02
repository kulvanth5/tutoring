# Database Migration Instructions for Messages Feature

## Step 1: Run the SQL Migration

Since Prisma push is having connection issues, please run this SQL script manually in your PostgreSQL database (Supabase SQL Editor or pgAdmin):

**File to run:** `database/migrations/add_messages_conversations.sql`

This will create:
- `conversations` table
- `messages` table  
- `MessageType` enum
- All necessary indexes and constraints

## Step 2: Generate Prisma Client

After running the SQL, generate the Prisma client:

```bash
cd tutoring-app/backend
npx prisma generate
```

## Step 3: Seed Dummy Data

Run the seed script to add conversations and messages:

```bash
cd tutoring-app/backend
node scripts/seed-messages.js
```

This will:
- Find tutor with phone number 9999955555
- Find up to 3 students
- Create conversations between them
- Add sample messages

## Step 4: Test Endpoints

Test the API endpoints:

```bash
cd tutoring-app/backend
node scripts/test-message-endpoints.js
```

Or test manually with curl:
```bash
# 1. Login to get token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"9999955555","password":"your_password"}'

# 2. Get conversations (replace TOKEN with actual token)
curl -X GET "http://localhost:3000/api/tutor/messages/conversations" \
  -H "Authorization: Bearer TOKEN"
```


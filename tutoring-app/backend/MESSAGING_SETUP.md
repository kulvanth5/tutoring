# Messaging Feature Setup & Testing Guide

## ✅ Implementation Complete

All messaging feature code has been implemented:
- ✅ Database schema (Prisma + SQL)
- ✅ Backend services, controllers, routes
- ✅ Frontend models, repository, UI screens
- ✅ API service methods (POST, DELETE)

## 📋 Setup Steps

### Step 1: Update Database Schema

**Option A: Using Prisma (Recommended if connection works)**
```bash
cd tutoring-app/backend
npx prisma db push
npx prisma generate
```

**Option B: Manual SQL (If Prisma push fails)**
1. Open your Supabase SQL Editor or PostgreSQL client
2. Run the SQL from: `database/migrations/add_messages_conversations.sql`
3. Then run: `npx prisma generate`

### Step 2: Seed Dummy Data

```bash
cd tutoring-app/backend
node scripts/seed-messages.js
```

This creates:
- Conversations between tutor (phone: 9999955555) and students
- Sample messages (5 messages per conversation)

### Step 3: Test Backend Endpoints

```bash
cd tutoring-app/backend
node scripts/test-message-endpoints.js
```

Or test manually:

**1. Login to get token:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"phoneNumber\":\"9999955555\",\"password\":\"your_password\"}"
```

**2. Get conversations:**
```bash
curl -X GET "http://localhost:3000/api/tutor/messages/conversations" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**3. Get messages for a conversation:**
```bash
curl -X GET "http://localhost:3000/api/tutor/messages/conversations/CONVERSATION_ID" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**4. Send a message:**
```bash
curl -X POST "http://localhost:3000/api/tutor/messages/send" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"studentId\":\"STUDENT_ID\",\"content\":\"Hello from API!\",\"messageType\":\"TEXT\"}"
```

### Step 4: Test Frontend

1. **Restart Flutter app** (required for code changes)
2. Login as tutor (phone: 9999955555)
3. Navigate to Messages tab
4. You should see:
   - List of conversations with students
   - Last message preview
   - Click to open chat
   - Send/receive messages
   - Clear messages functionality

## 🔍 Verification Checklist

- [ ] Database tables created (conversations, messages)
- [ ] Seed data inserted (check with seed script output)
- [ ] Backend endpoints respond correctly
- [ ] Frontend shows conversations list
- [ ] Frontend displays messages in chat
- [ ] Can send new messages
- [ ] Messages persist after refresh

## 🐛 Troubleshooting

**If schema push fails:**
- Check database connection in `.env`
- Run SQL migration manually
- Ensure Prisma client is generated

**If seed script fails:**
- Verify tutor with phone 9999955555 exists
- Check that students exist in database
- Verify tables were created successfully

**If endpoints fail:**
- Check backend server is running
- Verify authentication token is valid
- Check backend logs for errors

**If frontend doesn't show data:**
- Restart Flutter app (required)
- Check Flutter console logs
- Verify API calls are being made
- Check response format matches expected structure


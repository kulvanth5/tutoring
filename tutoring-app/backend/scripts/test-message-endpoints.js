require('dotenv').config();
const axios = require('axios');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000/api';
const TUTOR_PHONE = '9999955555';
const TUTOR_PASSWORD = '12348765';

async function getTutorToken() {
  try {
    console.log('🔐 Logging in tutor...');
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      phoneNumber: TUTOR_PHONE,
      password: TUTOR_PASSWORD,
    });

    if (response.data.success && response.data.data.token) {
      console.log('✅ Login successful');
      return response.data.data.token;
    }
    throw new Error('Failed to get token');
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
    throw error;
  }
}

async function testEndpoints(token) {
  console.log('\n🧪 Testing Message Endpoints...\n');

  try {
    // Test 1: Get conversations
    console.log('1️⃣  Testing GET /api/tutor/messages/conversations');
    const conversationsRes = await axios.get(`${BASE_URL}/tutor/messages/conversations`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('   ✅ Response status:', conversationsRes.status);
    console.log('   📊 Conversations count:', conversationsRes.data.data?.length || 0);
    if (conversationsRes.data.data && conversationsRes.data.data.length > 0) {
      console.log('   📝 First conversation:', JSON.stringify(conversationsRes.data.data[0], null, 2).substring(0, 200));
    }

    // Test 2: Get messages for first conversation
    if (conversationsRes.data.data && conversationsRes.data.data.length > 0) {
      const conversationId = conversationsRes.data.data[0].id;
      console.log(`\n2️⃣  Testing GET /api/tutor/messages/conversations/${conversationId}`);
      const messagesRes = await axios.get(`${BASE_URL}/tutor/messages/conversations/${conversationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('   ✅ Response status:', messagesRes.status);
      console.log('   📊 Messages count:', messagesRes.data.data?.length || 0);
      if (messagesRes.data.data && messagesRes.data.data.length > 0) {
        console.log('   📝 First message:', JSON.stringify(messagesRes.data.data[0], null, 2).substring(0, 200));
      }

      // Test 3: Mark as read
      console.log(`\n3️⃣  Testing PUT /api/tutor/messages/conversations/${conversationId}/read`);
      const readRes = await axios.put(
        `${BASE_URL}/tutor/messages/conversations/${conversationId}/read`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log('   ✅ Response status:', readRes.status);
      console.log('   📊 Updated count:', readRes.data.data?.updatedCount || 0);

      // Test 4: Send a message
      const studentId = conversationsRes.data.data[0].studentId;
      console.log(`\n4️⃣  Testing POST /api/tutor/messages/send (to student ${studentId})`);
      const sendRes = await axios.post(
        `${BASE_URL}/tutor/messages/send`,
        {
          studentId: studentId,
          content: 'Test message from API endpoint test script',
          messageType: 'TEXT',
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log('   ✅ Response status:', sendRes.status);
      console.log('   📝 Message sent:', JSON.stringify(sendRes.data.data, null, 2).substring(0, 200));
    }

    console.log('\n✅ All endpoint tests completed successfully!');
  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data || error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

async function main() {
  try {
    const token = await getTutorToken();
    await testEndpoints(token);
  } catch (error) {
    console.error('❌ Test script failed:', error.message);
    process.exit(1);
  }
}

main();


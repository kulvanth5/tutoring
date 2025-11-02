const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

async function testMatchingEndpoint() {
  try {
    console.log('🧪 Testing Matching Students API Endpoint\n');
    console.log('═'.repeat(50));

    // 1. Get or create a tutor for testing
    console.log('\n1️⃣ Finding a tutor...');
    let tutor = await prisma.tutor.findFirst({
      include: { user: true }
    });

    if (!tutor) {
      console.log('   ❌ No tutor found. Creating a test tutor...');
      
      // Create a test user first
      const bcrypt = require('bcryptjs');
      const passwordHash = await bcrypt.hash('password123', 12);
      
      const user = await prisma.user.create({
        data: {
          email: 'test.tutor@example.com',
          passwordHash,
          firstName: 'Test',
          lastName: 'Tutor',
          role: 'tutor',
          isVerified: true,
          isActive: true
        }
      });

      tutor = await prisma.tutor.create({
        data: {
          userId: user.id,
          subjects: ['Mathematics', 'Physics', 'Chemistry'],
          hourlyRate: 800.00,
          experienceYears: 5,
          bio: 'Test tutor',
          rating: 4.5,
          totalClasses: 10
        },
        include: { user: true }
      });
      console.log('   ✅ Created test tutor');
    } else {
      console.log(`   ✅ Found tutor: ${tutor.user?.firstName} ${tutor.user?.lastName}`);
    }

    // 2. Generate JWT token (using the same format as the auth middleware)
    console.log('\n2️⃣ Generating JWT token...');
    const config = require('../src/config/environment');
    const token = jwt.sign(
      {
        userId: tutor.userId, // Must be userId, not id
        userType: 'tutor'
      },
      config.JWT.SECRET,
      { expiresIn: config.JWT.EXPIRES_IN || '7d' }
    );
    console.log('   ✅ Token generated');

    // 3. Check students count
    console.log('\n3️⃣ Checking students in database...');
    const studentCount = await prisma.student.count({
      where: { userId: { not: null } }
    });
    console.log(`   📊 Students with user accounts: ${studentCount}`);

    if (studentCount === 0) {
      console.log('   ⚠️  No students found! Run the seed script first.');
      return;
    }

    // 4. Test the matching service directly
    console.log('\n4️⃣ Testing TutorMatchingService directly...');
    const TutorMatchingService = require('../src/modules/tutor/services/TutorMatchingService');
    const matchingService = new TutorMatchingService();
    
    const students = await matchingService.findMatchingStudents(tutor.id, {
      limit: 20,
      offset: 0
    });

    console.log(`   ✅ Service returned ${students.length} students`);
    
    if (students.length > 0) {
      console.log('\n   📋 Sample students:');
      students.slice(0, 5).forEach((s, i) => {
        console.log(`      ${i + 1}. ${s.name} (Class ${s.gradeLevel || 'N/A'})`);
        console.log(`         Subjects: ${(s.subjectsNeeded || []).join(', ')}`);
        console.log(`         Match Score: ${s.score}`);
        console.log('');
      });
    }

    // 5. Test API endpoint using HTTP (if backend is running)
    console.log('\n5️⃣ Testing API endpoint via HTTP...');
    const http = require('http');

    const testApiCall = () => {
      return new Promise((resolve, reject) => {
        const options = {
          hostname: 'localhost',
          port: 3000,
          path: '/api/tutor/matching/students?limit=20&offset=0',
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        };

        const req = http.request(options, (res) => {
          let data = '';

          res.on('data', (chunk) => {
            data += chunk;
          });

          res.on('end', () => {
            try {
              const response = JSON.parse(data);
              resolve({ statusCode: res.statusCode, body: response });
            } catch (e) {
              resolve({ statusCode: res.statusCode, body: data, error: e.message });
            }
          });
        });

        req.on('error', (e) => {
          reject(e);
        });

        req.setTimeout(5000, () => {
          req.destroy();
          reject(new Error('Request timeout'));
        });

        req.end();
      });
    };

    try {
      const apiResponse = await testApiCall();
      console.log(`   ✅ API Response Status: ${apiResponse.statusCode}`);
      
      if (apiResponse.statusCode === 200 && apiResponse.body.success) {
        const students = apiResponse.body.data || [];
        console.log(`   ✅ API returned ${students.length} students`);
        
        if (students.length > 0) {
          console.log('\n   📋 API Response Sample:');
          students.slice(0, 3).forEach((s, i) => {
            console.log(`      ${i + 1}. ${s.name} (Class ${s.gradeLevel || 'N/A'})`);
            console.log(`         Score: ${s.score}`);
          });
          console.log('\n   ✅✅✅ API ENDPOINT IS WORKING! ✅✅✅\n');
        } else {
          console.log('   ⚠️  API returned success but no students');
        }
      } else {
        console.log('   ❌ API Error Response:');
        console.log(JSON.stringify(apiResponse.body, null, 2));
      }
    } catch (error) {
      if (error.message === 'Request timeout') {
        console.log('   ⚠️  Backend not responding (timeout)');
        console.log('   💡 Make sure the backend server is running on port 3000');
      } else if (error.code === 'ECONNREFUSED') {
        console.log('   ⚠️  Cannot connect to backend (connection refused)');
        console.log('   💡 Start the backend server: cd backend && npm run dev');
      } else {
        console.log('   ❌ Error:', error.message);
      }
    }

    console.log('\n' + '═'.repeat(50));
    console.log('\n📊 Test Summary:');
    console.log(`   - Tutor ID: ${tutor.id}`);
    console.log(`   - Students in DB: ${studentCount}`);
    console.log(`   - Service returned: ${students.length} students`);
    console.log(`   - Token: ${token.substring(0, 20)}...`);
    console.log('\n✅ Test completed!\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error);
    console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testMatchingEndpoint();


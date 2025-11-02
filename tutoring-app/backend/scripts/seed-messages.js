require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedMessages() {
  try {
    console.log('🌱 Seeding message data...');

    // Find tutor with phone number 9999955555
    const tutor = await prisma.user.findFirst({
      where: {
        phone: '9999955555',
      },
      include: {
        tutor: true,
      },
    });

    if (!tutor || !tutor.tutor) {
      console.error('❌ Tutor with phone 9999955555 not found!');
      console.log('Please ensure the tutor exists with this phone number.');
      return;
    }

    // Handle tutor relation - it might be an array or single object
    const tutorRecord = Array.isArray(tutor.tutor) ? tutor.tutor[0] : tutor.tutor;
    
    if (!tutorRecord || !tutorRecord.id) {
      console.error('❌ Tutor record not found properly!');
      return;
    }
    console.log(`✅ Found tutor: ${tutor.firstName} ${tutor.lastName} (ID: ${tutorRecord.id})`);

    // Find some students
    const students = await prisma.student.findMany({
      take: 3,
      include: {
        user: true,
      },
    });

    if (students.length === 0) {
      console.error('❌ No students found in database!');
      return;
    }

    console.log(`✅ Found ${students.length} students`);

    // Create conversations and messages for each student
    for (const student of students) {
      console.log(`\n📝 Creating conversation with student: ${student.user?.firstName} ${student.user?.lastName}`);

      // Get or create conversation
      let conversation = await prisma.conversation.findUnique({
        where: {
          tutorId_studentId: {
            tutorId: tutorRecord.id,
            studentId: student.id,
          },
        },
      });

      if (!conversation) {
        conversation = await prisma.conversation.create({
          data: {
            tutorId: tutorRecord.id,
            studentId: student.id,
          },
        });
        console.log(`   ✅ Created conversation: ${conversation.id}`);
      } else {
        console.log(`   ℹ️  Conversation already exists: ${conversation.id}`);
      }

      // Create some messages
      const messages = [
        {
          conversationId: conversation.id,
          senderId: tutor.id,
          senderRole: 'tutor',
          content: `Hi ${student.user?.firstName || 'Student'}! I saw your profile and I'd love to help you with your studies.`,
          messageType: 'TEXT',
          isRead: false,
        },
        {
          conversationId: conversation.id,
          senderId: '', // Will be set to studentUserId in loop
          senderRole: 'student',
          content: 'Hi! Thank you for reaching out. I would be interested in classes.',
          messageType: 'TEXT',
          isRead: true,
        },
        {
          conversationId: conversation.id,
          senderId: tutor.id,
          senderRole: 'tutor',
          content: 'Great! What subjects are you looking for help with?',
          messageType: 'TEXT',
          isRead: false,
        },
        {
          conversationId: conversation.id,
          senderId: '', // Will be set to studentUserId in loop
          senderRole: 'student',
          content: `I need help with ${student.subjectsNeeded?.join(', ') || 'Mathematics'}.`,
          messageType: 'TEXT',
          isRead: false,
        },
        {
          conversationId: conversation.id,
          senderId: tutor.id,
          senderRole: 'tutor',
          content: 'Perfect! I can definitely help you with that. When would be a good time to schedule our first class?',
          messageType: 'TEXT',
          isRead: false,
        },
      ];

      // Check existing messages count
      const existingCount = await prisma.message.count({
        where: { conversationId: conversation.id },
      });

      if (existingCount === 0) {
        // Get student's userId - if not available, we'll use the tutor's userId but mark as student role
        const studentUserId = student.userId || tutor.id;
        
        // Create messages with timestamps
        const now = new Date();
        for (let i = 0; i < messages.length; i++) {
          // Fix senderId for student messages
          const messageData = {
            ...messages[i],
            senderId: messages[i].senderRole === 'student' ? studentUserId : tutor.id,
            createdAt: new Date(now.getTime() - (messages.length - i) * 60000), // 1 minute apart
            updatedAt: new Date(now.getTime() - (messages.length - i) * 60000),
          };
          
          await prisma.message.create({
            data: messageData,
          });
        }

        // Update conversation lastMessageAt
        await prisma.conversation.update({
          where: { id: conversation.id },
          data: { lastMessageAt: new Date() },
        });

        console.log(`   ✅ Created ${messages.length} messages`);
      } else {
        console.log(`   ℹ️  Conversation already has ${existingCount} messages`);
      }
    }

    console.log('\n✅ Message seeding completed!');
  } catch (error) {
    console.error('❌ Error seeding messages:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedMessages()
  .then(() => {
    console.log('✨ Seed script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed script failed:', error);
    process.exit(1);
  });


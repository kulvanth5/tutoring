const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Available subjects and classes from the app
const AVAILABLE_SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Hindi',
  'History',
  'Geography',
  'Economics',
  'Computer Science',
  'Accountancy',
  'Business Studies',
];

const AVAILABLE_CLASSES = [6, 7, 8, 9, 10, 11, 12];

// Common Indian first and last names for variety
const FIRST_NAMES = [
  'Aarav', 'Ishita', 'Kabir', 'Ananya', 'Arjun', 'Priya', 'Rohan', 'Sneha',
  'Rahul', 'Kavya', 'Vikram', 'Meera', 'Aditya', 'Diya', 'Karan', 'Neha',
  'Raj', 'Riya', 'Sameer', 'Tara', 'Akash', 'Pooja', 'Yash', 'Sonia',
  'Dev', 'Anjali', 'Harsh', 'Maya', 'Ravi', 'Nisha', 'Kiran', 'Aisha',
  'Varun', 'Shreya', 'Manish', 'Kritika', 'Rohit', 'Sakshi', 'Amit', 'Deepika'
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Verma', 'Shah', 'Mehta',
  'Reddy', 'Joshi', 'Desai', 'Nair', 'Iyer', 'Malhotra', 'Chopra', 'Agarwal',
  'Rao', 'Mishra', 'Dubey', 'Yadav', 'Pandey', 'Kapoor', 'Thakur', 'Trivedi'
];

// Learning goals templates
const LEARNING_GOALS = [
  'Improve grades and exam performance',
  'Prepare for competitive exams',
  'Strengthen fundamentals and build confidence',
  'Clear concepts and improve problem-solving skills',
  'Get personalized attention and doubt clearing',
  'Prepare for board exams with expert guidance',
  'Enhance understanding of complex topics',
  'Get help with homework and assignments'
];

// Preferred schedule templates
const SCHEDULE_TEMPLATES = [
  {
    weekdays: ['Monday', 'Wednesday', 'Friday'],
    timeSlots: ['4:00 PM - 6:00 PM', '7:00 PM - 9:00 PM']
  },
  {
    weekdays: ['Tuesday', 'Thursday', 'Saturday'],
    timeSlots: ['5:00 PM - 7:00 PM']
  },
  {
    weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    timeSlots: ['6:00 PM - 8:00 PM']
  },
  {
    weekdays: ['Saturday', 'Sunday'],
    timeSlots: ['10:00 AM - 12:00 PM', '2:00 PM - 4:00 PM']
  },
  {
    weekdays: ['Monday', 'Wednesday', 'Friday'],
    timeSlots: ['5:00 PM - 7:00 PM']
  }
];

// Helper function to get random element from array
function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// Helper function to get random subset from array
function getRandomSubset(array, minCount = 1, maxCount = null) {
  const count = maxCount === null
    ? array.length
    : Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount;
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, array.length));
}

// Generate student data
function generateStudentData(index) {
  const firstName = getRandomElement(FIRST_NAMES);
  const lastName = getRandomElement(LAST_NAMES);
  const gradeLevel = getRandomElement(AVAILABLE_CLASSES).toString();
  
  // Determine subjects based on grade level (higher classes have more variety)
  const gradeNum = parseInt(gradeLevel);
  let availableSubjectsForGrade = [...AVAILABLE_SUBJECTS];
  
  // Lower classes typically don't need advanced subjects
  if (gradeNum <= 8) {
    availableSubjectsForGrade = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'History', 'Geography'];
  }
  
  // Select 1-4 subjects (more variety)
  const subjectCount = Math.floor(Math.random() * 4) + 1;
  const subjectsNeeded = getRandomSubset(availableSubjectsForGrade, 1, subjectCount);
  
  const email = `student${index}.${firstName.toLowerCase()}.${lastName.toLowerCase()}@demo.com`;
  const phone = `98765${String(10000 + index).padStart(5, '0')}`;
  
  return {
    email,
    phone,
    firstName,
    lastName,
    gradeLevel,
    subjectsNeeded,
    learningGoals: getRandomElement(LEARNING_GOALS),
    preferredSchedule: getRandomElement(SCHEDULE_TEMPLATES)
  };
}

async function seedExploreStudents() {
  try {
    console.log('🚀 Starting to seed students for explore feature...\n');

    const NUM_STUDENTS = 50; // Create 50 students for good variety
    const passwordHash = await bcrypt.hash('password123', 12);

    let createdCount = 0;
    let skippedCount = 0;

    for (let i = 0; i < NUM_STUDENTS; i++) {
      const studentData = generateStudentData(i);

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: studentData.email }
      });

      if (existingUser) {
        console.log(`⏭️  Skipping ${studentData.email} (already exists)`);
        skippedCount++;
        continue;
      }

      // Create user and student in transaction
      await prisma.$transaction(async (tx) => {
        // Create user
        const user = await tx.user.create({
          data: {
            email: studentData.email,
            passwordHash,
            firstName: studentData.firstName,
            lastName: studentData.lastName,
            phone: studentData.phone,
            role: 'student',
            isVerified: true,
            isActive: true
          }
        });

        // Create student profile
        await tx.student.create({
          data: {
            userId: user.id,
            gradeLevel: studentData.gradeLevel,
            subjectsNeeded: studentData.subjectsNeeded,
            learningGoals: studentData.learningGoals,
            preferredSchedule: studentData.preferredSchedule,
            guardianId: null
          }
        });
      });

      createdCount++;
      if (createdCount % 10 === 0) {
        console.log(`✅ Created ${createdCount} students...`);
      }
    }

    // Add some activity data (classes and payments) for a subset of students
    // This helps test the scoring algorithm which considers activity
    console.log('\n📚 Adding activity data (classes & payments) to some students...');
    
    const allStudents = await prisma.student.findMany({
      include: { user: true },
      take: 20 // Add activity to first 20 students
    });

    // Get a tutor for creating classes
    const tutor = await prisma.tutor.findFirst({
      include: { user: true }
    });

    if (tutor && allStudents.length > 0) {
      for (let i = 0; i < Math.min(15, allStudents.length); i++) {
        const student = allStudents[i];
        
        // Create 1-3 classes per student (mix of scheduled, completed, cancelled)
        const numClasses = Math.floor(Math.random() * 3) + 1;
        const subjects = student.subjectsNeeded.length > 0
          ? student.subjectsNeeded
          : ['Mathematics'];
        
        for (let j = 0; j < numClasses; j++) {
          const statuses = ['scheduled', 'completed', 'completed', 'cancelled']; // More completed
          const status = getRandomElement(statuses);
          
          const scheduledAt = status === 'completed'
            ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Past 30 days
            : new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000); // Next 14 days
          
          const classRecord = await prisma.class.create({
            data: {
              tutorId: tutor.id,
              studentId: student.id,
              subject: getRandomElement(subjects),
              scheduledAt,
              durationMinutes: [60, 90, 120][Math.floor(Math.random() * 3)],
              status,
              meetingLink: status !== 'cancelled' 
                ? `https://meet.google.com/class-${student.id.substring(0, 8)}-${j}`
                : null
            }
          });

          // Create payment for completed classes
          if (status === 'completed') {
            await prisma.payment.create({
              data: {
                classId: classRecord.id,
                tutorId: tutor.id,
                studentId: student.id,
                amount: Math.floor(Math.random() * 500) + 500, // 500-1000
                currency: 'INR',
                status: 'completed',
                paymentMethod: 'razorpay',
                razorpayPaymentId: `pay_${classRecord.id.substring(0, 12)}`,
                razorpayOrderId: `order_${classRecord.id.substring(0, 12)}`
              }
            });
          }
        }
      }
      console.log(`✅ Added activity data to ${Math.min(15, allStudents.length)} students`);
    } else {
      console.log('⚠️  No tutor found. Skipping activity data creation.');
    }

    console.log('\n🎉 Seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`  - Students created: ${createdCount}`);
    console.log(`  - Students skipped (already exist): ${skippedCount}`);
    console.log(`  - Total students in database: ${createdCount + skippedCount}`);
    
    // Show distribution
    const distribution = await prisma.student.groupBy({
      by: ['gradeLevel'],
      _count: true
    });
    
    console.log('\n📈 Grade Level Distribution:');
    distribution.forEach(item => {
      console.log(`  - Class ${item.gradeLevel}: ${item._count} students`);
    });

    // Show subject distribution
    const allStudentsForStats = await prisma.student.findMany({
      select: { subjectsNeeded: true }
    });
    
    const subjectCounts = {};
    allStudentsForStats.forEach(student => {
      student.subjectsNeeded.forEach(subject => {
        subjectCounts[subject] = (subjectCounts[subject] || 0) + 1;
      });
    });
    
    console.log('\n📚 Subject Demand:');
    Object.entries(subjectCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .forEach(([subject, count]) => {
        console.log(`  - ${subject}: ${count} students`);
      });

  } catch (error) {
    console.error('❌ Error seeding students:', error);
    console.error('Stack trace:', error.stack);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
if (require.main === module) {
  seedExploreStudents()
    .catch((error) => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { seedExploreStudents };


const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function importQuestions() {
  console.log('🚀 Starting question import...');
  
  try {
    // Check if data directory exists
    const dataDir = path.join(__dirname, '../../qa_curation/data');
    console.log(`Looking for data directory: ${dataDir}`);
    
    if (!fs.existsSync(dataDir)) {
      console.error(`❌ Data directory not found: ${dataDir}`);
      return;
    }
    
    const files = fs.readdirSync(dataDir)
      .filter(file => file.endsWith('.json'))
      .sort();
    
    console.log(`Found ${files.length} files: ${files.join(', ')}`);
    
    if (files.length === 0) {
      console.log('❌ No JSON files found in data directory');
      return;
    }
    
    let totalInserted = 0;
    
    for (const fileName of files) {
      console.log(`\n📁 Processing ${fileName}...`);
      
      const filePath = path.join(dataDir, fileName);
      
      try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const data = JSON.parse(fileContent);
        
        const classNumber = data.class;
        console.log(`  Class: ${classNumber}`);
        
        let fileInserted = 0;
        
        // Process each subject
        for (const [subjectName, subjectData] of Object.entries(data.subjects)) {
          console.log(`  📚 Subject: ${subjectName}`);
          
          // Process each topic
          for (const [topicKey, questions] of Object.entries(subjectData)) {
            console.log(`    📖 Topic: ${topicKey} (${questions.length} questions)`);
            
            // Process questions in small batches
            for (let i = 0; i < questions.length; i += 20) {
              const batch = questions.slice(i, i + 20);
              const processedBatch = [];
              
              for (const question of batch) {
                try {
                  // Extract correct answer
                  const answerMatch = question.answer.match(/Answer:\s*\(([a-d])\)/i);
                  const correctAnswer = answerMatch ? answerMatch[1].toLowerCase() : 'a';
                  
                  // Transform options
                  const options = {};
                  question.options.forEach((option, index) => {
                    const letter = String.fromCharCode(65 + index);
                    options[letter] = option.trim();
                  });
                  
                  // Determine difficulty
                  const difficulty = classNumber <= 8 ? 'EASY' : classNumber <= 10 ? 'MEDIUM' : 'HARD';
                  
                  // Clean topic name
                  const cleanTopic = topicKey
                    .replace(/_class_\d+_mcq$/, '')
                    .replace(/_/g, ' ')
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');
                  
                  processedBatch.push({
                    classNumber: classNumber,
                    subject: subjectName.charAt(0).toUpperCase() + subjectName.slice(1),
                    topic: cleanTopic,
                    questionText: question.question.trim(),
                    options: options,
                    correctAnswer: correctAnswer,
                    difficulty: difficulty,
                    explanation: null,
                    tags: [subjectName, cleanTopic.toLowerCase()],
                    isActive: true
                  });
                } catch (error) {
                  console.error(`    ❌ Error processing question: ${error.message}`);
                }
              }
              
              // Insert batch
              if (processedBatch.length > 0) {
                try {
                  const result = await prisma.question.createMany({
                    data: processedBatch,
                    skipDuplicates: true
                  });
                  fileInserted += result.count;
                  console.log(`      ✅ Inserted ${result.count} questions`);
                } catch (error) {
                  console.error(`      ❌ Error inserting batch: ${error.message}`);
                }
              }
            }
          }
        }
        
        console.log(`  📊 Total inserted from ${fileName}: ${fileInserted}`);
        totalInserted += fileInserted;
        
      } catch (error) {
        console.error(`❌ Error processing file ${fileName}: ${error.message}`);
      }
    }
    
    console.log(`\n🎉 Import completed! Total questions inserted: ${totalInserted}`);
    
    // Show statistics
    if (totalInserted > 0) {
      console.log('\n📈 Getting database statistics...');
      
      const stats = await prisma.question.groupBy({
        by: ['classNumber', 'subject'],
        _count: { id: true },
        orderBy: [{ classNumber: 'asc' }, { subject: 'asc' }]
      });
      
      console.log('\n📊 Database Statistics:');
      stats.forEach(stat => {
        console.log(`  Class ${stat.classNumber} - ${stat.subject}: ${stat._count.id} questions`);
      });
      
      const totalQuestions = await prisma.question.count();
      console.log(`\n  Total questions in database: ${totalQuestions}`);
    }
    
  } catch (error) {
    console.error('❌ Import failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the import
console.log('Starting import process...');
importQuestions().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

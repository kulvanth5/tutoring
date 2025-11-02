#!/usr/bin/env node

const NCERTMCQScraper = require('./scraper');

async function testScraper() {
  console.log('🧪 Testing NCERT MCQ Scraper...');
  console.log('================================');
  
  try {
    const scraper = new NCERTMCQScraper();
    
    // Test with Class 10 (smaller dataset)
    console.log('\n📚 Testing with Class 10...');
    const classData = await scraper.scrapeClass(10);
    
    if (classData) {
      console.log('\n✅ Test successful!');
      console.log(`📊 Found ${Object.keys(classData.subjects).length} subjects`);
      
      let totalQuestions = 0;
      for (const [subjectKey, subjectData] of Object.entries(classData.subjects)) {
        let subjectQuestions = 0;
        for (const topicData of Object.values(subjectData)) {
          subjectQuestions += topicData.length;
        }
        console.log(`  ${subjectKey}: ${subjectQuestions} questions`);
        totalQuestions += subjectQuestions;
      }
      
      console.log(`📊 Total questions found: ${totalQuestions}`);
      
      // Show sample question
      if (totalQuestions > 0) {
        console.log('\n📝 Sample question:');
        const firstSubject = Object.values(classData.subjects)[0];
        const firstTopic = Object.values(firstSubject)[0];
        if (firstTopic && firstTopic.length > 0) {
          const sampleQuestion = firstTopic[0];
          console.log(`Question: ${sampleQuestion.question}`);
          if (sampleQuestion.options) {
            console.log(`Options: ${sampleQuestion.options.join(', ')}`);
          }
          console.log(`Answer: ${sampleQuestion.answer}`);
        }
      }
    } else {
      console.log('⚠️  No data found during test');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testScraper();

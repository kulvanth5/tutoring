#!/usr/bin/env node

const NCERTMCQScraper = require('./scraper');
const { CLASSES } = require('../config/config');

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length < 1) {
  console.log('Usage: node scrape_class.js <class_number>');
  console.log('');
  console.log('Examples:');
  console.log('  node scrape_class.js 10       # Scrape Class 10');
  console.log('  node scrape_class.js 9        # Scrape Class 9');
  console.log('');
  console.log('Available classes:', Object.keys(CLASSES).join(', '));
  process.exit(1);
}

const classNumber = parseInt(args[0]);

if (!CLASSES[classNumber]) {
  console.error(`❌ Class ${classNumber} not found in configuration`);
  console.log('Available classes:', Object.keys(CLASSES).join(', '));
  process.exit(1);
}

async function main() {
  try {
    console.log(`🎯 Starting to scrape Class ${classNumber}...`);
    
    const scraper = new NCERTMCQScraper();
    const classData = await scraper.scrapeClass(classNumber);
    
    if (classData) {
      const filepath = await scraper.saveClassData(classData, classNumber);
      console.log(`\n✅ Successfully scraped Class ${classNumber}!`);
      console.log(`📁 Data saved to: ${filepath}`);
      
      // Display summary
      console.log('\n📊 Summary:');
      console.log(`Class: ${classNumber}`);
      console.log(`Subjects: ${Object.keys(classData.subjects).length}`);
      
      let totalQuestions = 0;
      for (const [subjectKey, subjectData] of Object.entries(classData.subjects)) {
        let subjectQuestions = 0;
        for (const topicData of Object.values(subjectData)) {
          subjectQuestions += topicData.length;
        }
        console.log(`  ${subjectKey}: ${subjectQuestions} questions`);
        totalQuestions += subjectQuestions;
      }
      
      console.log(`Total Questions: ${totalQuestions}`);
    } else {
      console.log(`⚠️  No data found for Class ${classNumber}`);
    }
    
  } catch (error) {
    console.error('❌ Error during scraping:', error.message);
    process.exit(1);
  }
}

main();

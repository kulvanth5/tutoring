#!/usr/bin/env node

const NCERTMCQScraper = require('./scraper');
const { CLASSES } = require('../config/config');

// Parse command line arguments
const args = process.argv.slice(2);

const classNumber = args[0] ? parseInt(args[0]) : null;

if (args.length > 0 && !CLASSES[classNumber]) {
  console.log('Usage: node scrape_questions.js [class_number]');
  console.log('');
  console.log('Examples:');
  console.log('  node scrape_questions.js          # Scrape all classes');
  console.log('  node scrape_questions.js 10       # Scrape only Class 10');
  console.log('  node scrape_questions.js 9        # Scrape only Class 9');
  console.log('');
  console.log('Available classes:', Object.keys(CLASSES).join(', '));
  process.exit(1);
}

async function main() {
  try {
    const scraper = new NCERTMCQScraper();
    
    if (classNumber) {
      // Scrape specific class
      if (!CLASSES[classNumber]) {
        console.error(`❌ Class ${classNumber} not found in configuration`);
        console.log('Available classes:', Object.keys(CLASSES).join(', '));
        process.exit(1);
      }
      
      console.log(`🎯 Scraping Class ${classNumber} only...`);
      const classData = await scraper.scrapeClass(classNumber);
      
      if (classData) {
        await scraper.saveClassData(classData, classNumber);
        console.log(`✅ Successfully scraped Class ${classNumber}!`);
      } else {
        console.log(`⚠️  No data found for Class ${classNumber}`);
      }
    } else {
      // Scrape all classes
      console.log('🎯 Scraping all classes...');
      const results = await scraper.scrapeAllClasses();
      
      console.log(`✅ Successfully scraped ${Object.keys(results).length} classes!`);
    }
    
  } catch (error) {
    console.error('❌ Error during scraping:', error.message);
    process.exit(1);
  }
}

main();

const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs-extra');
const path = require('path');
const { CLASSES, SUBJECTS, SCRAPING_CONFIG } = require('../config/config');

class NCERTMCQScraper {
  constructor() {
    this.session = axios.create({
      timeout: SCRAPING_CONFIG.timeout,
      headers: {
        'User-Agent': SCRAPING_CONFIG.userAgent
      }
    });
    this.results = {};
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async makeRequest(url, retries = SCRAPING_CONFIG.maxRetries) {
    try {
      console.log(`Fetching: ${url}`);
      const response = await this.session.get(url);
      return response.data;
    } catch (error) {
      if (retries > 0) {
        console.log(`Retrying ${url}, ${retries} attempts left`);
        await this.delay(SCRAPING_CONFIG.delayBetweenRequests);
        return this.makeRequest(url, retries - 1);
      }
      throw error;
    }
  }

  async scrapeClass(classNumber) {
    console.log(`\n🚀 Starting to scrape Class ${classNumber}...`);
    
    if (!CLASSES[classNumber]) {
      throw new Error(`Class ${classNumber} not found in configuration`);
    }

    const classData = {
      class: classNumber,
      subjects: {}
    };

    try {
      // Get the main class page
      const classUrl = CLASSES[classNumber].url;
      const html = await this.makeRequest(classUrl);
      const $ = cheerio.load(html);

      // Find all subject links
      const subjectLinks = this.extractSubjectLinks($, classNumber);
      console.log(`Found ${subjectLinks.length} subject links for Class ${classNumber}`);

      // Scrape each subject
      for (const subjectLink of subjectLinks) {
        try {
          console.log(`\n📚 Scraping subject: ${subjectLink.name}`);
          const subjectData = await this.scrapeSubject(subjectLink.url, subjectLink.name, classNumber);
          
          if (subjectData && Object.keys(subjectData).length > 0) {
            classData.subjects[subjectLink.key] = subjectData;
            console.log(`✅ Scraped ${Object.keys(subjectData).length} topics for ${subjectLink.name}`);
          }
          
          // Rate limiting
          await this.delay(SCRAPING_CONFIG.delayBetweenRequests);
        } catch (error) {
          console.error(`❌ Error scraping subject ${subjectLink.name}:`, error.message);
        }
      }

      return classData;
    } catch (error) {
      console.error(`❌ Error scraping Class ${classNumber}:`, error.message);
      return null;
    }
  }

  extractSubjectLinks($, classNumber) {
    const subjectLinks = [];
    
    // Look for subject links in various patterns
    $('a[href*="mcq"]').each((i, element) => {
      const href = $(element).attr('href');
      const text = $(element).text().trim().toLowerCase();
      
      if (href && text) {
        // Match subjects based on keywords - prioritize more specific matches
        let matchedSubject = null;
        
        // First, check for exact matches (more specific) - ALL SUBJECTS FOR CLASS 11
        if (text.includes('social science')) {
          matchedSubject = 'social_science';
        } else if (text.includes('mathematics') || text.includes('maths')) {
          matchedSubject = 'mathematics';
        } else if (text.includes('science') && !text.includes('social')) {
          matchedSubject = 'science';
        } else if (text.includes('physics')) {
          matchedSubject = 'physics';
        } else if (text.includes('chemistry')) {
          matchedSubject = 'chemistry';
        } else if (text.includes('biology')) {
          matchedSubject = 'biology';
        } else if (text.includes('geography')) {
          matchedSubject = 'geography';
        } else if (text.includes('history')) {
          matchedSubject = 'history';
        } else if (text.includes('political science')) {
          matchedSubject = 'political_science';
        } else if (text.includes('economics')) {
          matchedSubject = 'economics';
        } else if (text.includes('english') && classNumber !== 12) {
          matchedSubject = 'english';
        } else if (text.includes('accountancy')) {
          matchedSubject = 'accountancy';
        } else if (text.includes('business studies')) {
          matchedSubject = 'business_studies';
        } else if (text.includes('sociology')) {
          matchedSubject = 'sociology';
        }
        
        // If no exact match, fall back to keyword matching - ALL SUBJECTS (EXCLUDE ENGLISH FOR CLASS 12)
        if (!matchedSubject) {
          const allSubjects = ['mathematics', 'science', 'physics', 'chemistry', 'biology', 'geography', 'history', 'political_science', 'economics', 'accountancy', 'business_studies', 'sociology'];
          // Add English only if not Class 12
          if (classNumber !== 12) {
            allSubjects.push('english');
          }
          for (const subjectKey of allSubjects) {
            if (SUBJECTS[subjectKey] && SUBJECTS[subjectKey].keywords.some(keyword => text.includes(keyword))) {
              matchedSubject = subjectKey;
              break;
            }
          }
        }
        
        if (matchedSubject) {
          subjectLinks.push({
            key: matchedSubject,
            name: SUBJECTS[matchedSubject].name,
            url: href.startsWith('http') ? href : `${SCRAPING_CONFIG.baseUrl}${href}`
          });
        }
      }
    });

    // Remove duplicates
    const uniqueLinks = subjectLinks.filter((link, index, self) => 
      index === self.findIndex(l => l.key === link.key)
    );

    return uniqueLinks;
  }

  async scrapeSubject(subjectUrl, subjectName, classNumber) {
    try {
      const html = await this.makeRequest(subjectUrl);
      const $ = cheerio.load(html);
      const subjectData = {};

      // Find topic links within the subject
      const topicLinks = this.extractTopicLinks($, subjectUrl);
      console.log(`  Found ${topicLinks.length} topic links for ${subjectName}`);

      // Scrape each topic
      for (const topicLink of topicLinks) {
        try {
          console.log(`    📖 Scraping topic: ${topicLink.name}`);
          const topicData = await this.scrapeTopic(topicLink.url, topicLink.name);
          
          if (topicData && topicData.length > 0) {
            subjectData[topicLink.key] = topicData;
            console.log(`    ✅ Scraped ${topicData.length} questions for ${topicLink.name}`);
          }
          
          // Rate limiting
          await this.delay(SCRAPING_CONFIG.delayBetweenRequests);
        } catch (error) {
          console.error(`    ❌ Error scraping topic ${topicLink.name}:`, error.message);
        }
      }

      return subjectData;
    } catch (error) {
      console.error(`❌ Error scraping subject ${subjectName}:`, error.message);
      return {};
    }
  }

  extractTopicLinks($, subjectUrl) {
    const topicLinks = [];
    const chapterLinks = [];
    
    // Look for topic links
    $('a[href*="mcq"]').each((i, element) => {
      const href = $(element).attr('href');
      const text = $(element).text().trim();
      
      if (href && text && href !== subjectUrl) {
        // Extract topic key from URL or text
        const topicKey = this.generateTopicKey(text);
        
        const linkData = {
          key: topicKey,
          name: text,
          url: href.startsWith('http') ? href : `${SCRAPING_CONFIG.baseUrl}${href}`
        };
        
        // Prioritize chapter-specific URLs (they have actual questions)
        if (href.includes('-chapter-')) {
          chapterLinks.push(linkData);
        } else {
          topicLinks.push(linkData);
        }
      }
    });

    // Remove duplicates
    const uniqueChapterLinks = chapterLinks.filter((link, index, self) => 
      index === self.findIndex(l => l.key === link.key)
    );
    
    const uniqueTopicLinks = topicLinks.filter((link, index, self) => 
      index === self.findIndex(l => l.key === link.key)
    );

    // Return chapter links first, then other topic links, limit to 30 total to ensure all topics covered
    return [...uniqueChapterLinks, ...uniqueTopicLinks].slice(0, 30);
  }

  generateTopicKey(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '_')
      .substring(0, 50);
  }

  async scrapeTopic(topicUrl, topicName) {
    try {
      const html = await this.makeRequest(topicUrl);
      const $ = cheerio.load(html);
      const questions = [];

      // Extract questions from the main content area
      const content = $('article, .entry-content, .post-content, .content').first();
      
      // Try HTML-based extraction first (for Science pages)
      const htmlQuestions = this.extractQuestionsFromHTML($, content);
      if (htmlQuestions.length > 0) {
        return htmlQuestions;
      }
      
      // Fallback to text-based extraction (for Math pages)
      const textContent = content.text();
      const questionBlocks = this.splitIntoQuestionBlocks(textContent);
      
      for (const block of questionBlocks) {
        const question = this.parseQuestionBlock(block);
        if (question && question.type === 'multiple_choice') {
          questions.push(question);
        }
      }

      return questions;
    } catch (error) {
      console.error(`❌ Error scraping topic ${topicName}:`, error.message);
      return [];
    }
  }

  extractQuestionsFromHTML($, content) {
    const questions = [];
    
    // Look for question patterns in HTML structure (Science pages)
    content.find('p').each((i, element) => {
      const $p = $(element);
      const text = $p.text().trim();
      
      // Check if this paragraph contains a question
      if (text.match(/^Question\s+\d+\./)) {
        const questionData = this.parseHTMLQuestion($, $p);
        if (questionData && questionData.type === 'multiple_choice') {
          questions.push(questionData);
        }
      }
    });
    
    return questions;
  }

  parseHTMLQuestion($, questionElement) {
    try {
      const text = questionElement.text().trim();
      const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      
      if (lines.length < 3) return null;

      // Extract question text (first line after "Question X.")
      let questionText = '';
      let options = [];
      
      let i = 0;
      
      // Skip "Question X." line
      if (lines[0].match(/^Question\s+\d+\./)) {
        i = 1;
      }
      
      // Extract question text (until we hit options)
      while (i < lines.length && !this.isOptionLine(lines[i])) {
        if (lines[i] && !lines[i].match(/^Answer$/i)) {
          questionText += (questionText ? ' ' : '') + lines[i];
        }
        i++;
      }
      
      // Extract options
      while (i < lines.length && this.isOptionLine(lines[i])) {
        options.push(lines[i]);
        i++;
      }
      
      // Find answer in the next details element
      let answer = '';
      const nextElement = questionElement.nextAll('details').first();
      if (nextElement.length > 0) {
        const answerText = nextElement.find('p').text().trim();
        if (answerText) {
          answer = answerText;
        }
      }
      
      // Only return if we have a proper MCQ
      if (questionText && options.length >= 2 && answer) {
        return {
          question: questionText.trim(),
          options: options,
          answer: answer,
          type: 'multiple_choice'
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error parsing HTML question:', error.message);
      return null;
    }
  }

  splitIntoQuestionBlocks(textContent) {
    // Split text by "Question X." pattern
    const questionRegex = /Question\s+\d+\./gi;
    const parts = textContent.split(questionRegex);
    
    const blocks = [];
    for (let i = 1; i < parts.length; i++) {
      const block = parts[i].trim();
      if (block.length > 50) { // Only include substantial blocks
        blocks.push(block);
      }
    }
    
    return blocks;
  }

  parseQuestionBlock(block) {
    try {
      const lines = block.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      
      if (lines.length < 3) return null;

      // Find the question text (first line after "Question X.")
      let questionText = '';
      let options = [];
      let answer = '';
      
      let i = 0;
      
      // Extract question text (until we hit options)
      while (i < lines.length && !this.isOptionLine(lines[i])) {
        if (lines[i] && !lines[i].match(/^Answer$/i)) {
          questionText += (questionText ? ' ' : '') + lines[i];
        }
        i++;
      }
      
      // Extract options
      while (i < lines.length && this.isOptionLine(lines[i])) {
        options.push(lines[i]);
        i++;
      }
      
      // Find answer
      while (i < lines.length) {
        if (lines[i].match(/^Answer:\s*/i)) {
          answer = lines[i].replace(/^Answer:\s*/i, '').trim();
          break;
        }
        i++;
      }
      
      // Only return if we have a proper MCQ
      if (questionText && options.length >= 2 && answer) {
        return {
          question: questionText.trim(),
          options: options,
          answer: answer,
          type: 'multiple_choice'
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error parsing question block:', error.message);
      return null;
    }
  }

  isOptionLine(line) {
    // Check if line starts with (a), (b), (c), (d) or a., b., c., d.
    return /^\([a-d]\)|^[a-d]\./.test(line);
  }


  async saveClassData(classData, classNumber) {
    try {
      const filename = `class_${classNumber}.json`;
      const filepath = path.join(__dirname, '..', 'data', filename);
      
      await fs.ensureDir(path.dirname(filepath));
      await fs.writeJson(filepath, classData, { spaces: 2 });
      
      console.log(`\n💾 Saved Class ${classNumber} data to ${filename}`);
      console.log(`📊 Total subjects: ${Object.keys(classData.subjects).length}`);
      
      let totalQuestions = 0;
      for (const subject of Object.values(classData.subjects)) {
        for (const topic of Object.values(subject)) {
          totalQuestions += topic.length;
        }
      }
      console.log(`📊 Total questions: ${totalQuestions}`);
      
      return filepath;
    } catch (error) {
      console.error(`❌ Error saving Class ${classNumber} data:`, error.message);
      return null;
    }
  }

  async scrapeAllClasses() {
    console.log('🚀 Starting to scrape all NCERT MCQ questions...');
    
    const results = {};
    
    for (const classNumber of Object.keys(CLASSES)) {
      try {
        const classData = await this.scrapeClass(parseInt(classNumber));
        if (classData) {
          await this.saveClassData(classData, classNumber);
          results[classNumber] = classData;
        }
        
        // Longer delay between classes
        await this.delay(5000);
      } catch (error) {
        console.error(`❌ Error processing Class ${classNumber}:`, error.message);
      }
    }
    
    console.log('\n🎉 Scraping completed!');
    return results;
  }
}

module.exports = NCERTMCQScraper;

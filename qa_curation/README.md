# NCERT MCQ Questions Scraper

This tool scrapes NCERT MCQ questions and answers from [LearnCBSE.in](https://www.learncbse.in/mcq-questions/) and organizes them into structured JSON files.

## 🎯 Features

- **Class-wise scraping**: Scrape questions for Classes 6-12
- **Subject-wise organization**: Mathematics, Science, Social Science, English, Hindi
- **Topic-wise categorization**: Questions organized by topics within each subject
- **Structured JSON output**: Clean, organized data structure
- **Rate limiting**: Respectful scraping with delays between requests
- **Error handling**: Robust error handling and retry mechanisms

## 📁 Project Structure

```
qa_curation/
├── config/
│   └── config.js          # Configuration for classes, subjects, and scraping
├── scripts/
│   ├── scraper.js         # Main scraper class
│   ├── scrape_questions.js # Scrape all or specific classes
│   ├── scrape_class.js    # Scrape a specific class
│   └── test_scraper.js    # Test the scraper
├── data/                  # Output directory for JSON files
└── package.json
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd qa_curation
npm install
```

### 2. Test the Scraper

```bash
npm run test
```

### 3. Scrape Questions

```bash
# Scrape all classes
npm run scrape

# Scrape specific class
node scripts/scrape_class.js 10
```

## 📊 Output Format

Each class generates a JSON file with the following structure:

```json
{
  "class": 10,
  "subjects": {
    "mathematics": {
      "algebra": [
        {
          "question": "What is the value of x in 2x + 5 = 15?",
          "options": ["3", "5", "7", "10"],
          "answer": "5",
          "type": "multiple_choice"
        }
      ],
      "geometry": [
        {
          "question": "What is the area of a circle with radius 7cm?",
          "options": null,
          "answer": "154 cm²",
          "type": "short_answer"
        }
      ]
    },
    "science": {
      "physics": [...],
      "chemistry": [...],
      "biology": [...]
    }
  }
}
```

## 🛠️ Usage Examples

### Scrape All Classes
```bash
node scripts/scrape_questions.js
```

### Scrape Specific Class
```bash
node scripts/scrape_class.js 10
```

### Test Scraper
```bash
node scripts/test_scraper.js
```

## ⚙️ Configuration

Edit `config/config.js` to:

- **Add new classes**: Modify the `CLASSES` object
- **Add new subjects**: Update the `SUBJECTS` object
- **Adjust scraping settings**: Modify `SCRAPING_CONFIG`

## 📈 Features

### **Smart Question Detection**
- Automatically identifies MCQ questions
- Extracts options and correct answers
- Handles both multiple choice and short answer questions

### **Rate Limiting**
- 2-second delay between requests
- Respectful scraping practices
- Retry mechanism for failed requests

### **Error Handling**
- Graceful handling of network errors
- Continues scraping even if some pages fail
- Detailed error logging

### **Data Validation**
- Validates question quality
- Filters out incomplete questions
- Ensures proper JSON structure

## 🔧 Customization

### **Add New Subjects**
```javascript
// In config/config.js
const SUBJECTS = {
  // ... existing subjects
  computer_science: {
    name: 'Computer Science',
    keywords: ['computer', 'programming', 'cs'],
    topics: {
      'programming': 'Programming',
      'algorithms': 'Algorithms',
      'data_structures': 'Data Structures'
    }
  }
};
```

### **Modify Scraping Behavior**
```javascript
// In config/config.js
const SCRAPING_CONFIG = {
  delayBetweenRequests: 3000, // 3 seconds
  maxRetries: 5,
  timeout: 45000
};
```

## 📝 Notes

- **Respectful Scraping**: Built with rate limiting and respectful practices
- **Data Quality**: Focuses on extracting high-quality, complete questions
- **Scalable**: Can handle large datasets efficiently
- **Maintainable**: Clean, modular code structure

## 🚨 Important

- **Respect robots.txt**: Always check website's robots.txt before scraping
- **Rate Limiting**: Don't modify delays to be too aggressive
- **Terms of Service**: Ensure compliance with website terms
- **Data Usage**: Use scraped data responsibly and ethically

## 📊 Expected Output

After running the scraper, you'll have:

- `class_6.json` - All questions for Class 6
- `class_7.json` - All questions for Class 7
- `class_8.json` - All questions for Class 8
- `class_9.json` - All questions for Class 9
- `class_10.json` - All questions for Class 10
- `class_11.json` - All questions for Class 11
- `class_12.json` - All questions for Class 12

Each file contains thousands of questions organized by subject and topic, ready for use in your tutoring application!

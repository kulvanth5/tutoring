// Configuration for NCERT MCQ scraping
const CLASSES = {
  6: { name: 'Class 6', url: 'https://ncertsolutions.guru/mcq-questions-for-class-6-with-answers/' },
  7: { name: 'Class 7', url: 'https://ncertsolutions.guru/mcq-questions-for-class-7-with-answers/' },
  8: { name: 'Class 8', url: 'https://ncertsolutions.guru/mcq-questions-for-class-8-with-answers/' },
  9: { name: 'Class 9', url: 'https://ncertsolutions.guru/mcq-questions-for-class-9-with-answers/' },
  10: { name: 'Class 10', url: 'https://ncertsolutions.guru/mcq-questions-for-class-10-with-answers/' },
  11: { name: 'Class 11', url: 'https://ncertsolutions.guru/mcq-questions-for-class-11-with-answers/' },
  12: { name: 'Class 12', url: 'https://ncertsolutions.guru/mcq-questions-for-class-12-with-answers/' }
};

const SUBJECTS = {
  mathematics: {
    name: 'Mathematics',
    keywords: ['math', 'mathematics', 'maths'],
    topics: {
      'number_system': 'Number System',
      'algebra': 'Algebra',
      'geometry': 'Geometry',
      'mensuration': 'Mensuration',
      'statistics': 'Statistics',
      'probability': 'Probability',
      'trigonometry': 'Trigonometry',
      'calculus': 'Calculus'
    }
  },
  science: {
    name: 'Science',
    keywords: ['science', 'physics', 'chemistry', 'biology'],
    topics: {
      'physics': 'Physics',
      'chemistry': 'Chemistry',
      'biology': 'Biology',
      'motion': 'Motion',
      'force': 'Force',
      'energy': 'Energy',
      'light': 'Light',
      'sound': 'Sound',
      'electricity': 'Electricity',
      'magnetism': 'Magnetism'
    }
  },
  social_science: {
    name: 'Social Science',
    keywords: ['social', 'history', 'geography', 'civics', 'economics'],
    topics: {
      'history': 'History',
      'geography': 'Geography',
      'civics': 'Civics',
      'economics': 'Economics',
      'political_science': 'Political Science'
    }
  },
  english: {
    name: 'English',
    keywords: ['english', 'literature', 'grammar'],
    topics: {
      'grammar': 'Grammar',
      'literature': 'Literature',
      'comprehension': 'Comprehension',
      'writing': 'Writing'
    }
  },
  hindi: {
    name: 'Hindi',
    keywords: ['hindi'],
    topics: {
      'grammar': 'Grammar',
      'literature': 'Literature',
      'comprehension': 'Comprehension'
    }
  },
  physics: {
    name: 'Physics',
    keywords: ['physics'],
    topics: {
      'mechanics': 'Mechanics',
      'thermodynamics': 'Thermodynamics',
      'waves': 'Waves',
      'electricity': 'Electricity',
      'magnetism': 'Magnetism',
      'optics': 'Optics'
    }
  },
  chemistry: {
    name: 'Chemistry',
    keywords: ['chemistry'],
    topics: {
      'organic': 'Organic Chemistry',
      'inorganic': 'Inorganic Chemistry',
      'physical': 'Physical Chemistry',
      'analytical': 'Analytical Chemistry'
    }
  },
  biology: {
    name: 'Biology',
    keywords: ['biology'],
    topics: {
      'botany': 'Botany',
      'zoology': 'Zoology',
      'cell_biology': 'Cell Biology',
      'genetics': 'Genetics',
      'ecology': 'Ecology'
    }
  },
  geography: {
    name: 'Geography',
    keywords: ['geography'],
    topics: {
      'physical': 'Physical Geography',
      'human': 'Human Geography',
      'economic': 'Economic Geography',
      'environmental': 'Environmental Geography'
    }
  },
  history: {
    name: 'History',
    keywords: ['history'],
    topics: {
      'ancient': 'Ancient History',
      'medieval': 'Medieval History',
      'modern': 'Modern History',
      'world': 'World History'
    }
  },
  political_science: {
    name: 'Political Science',
    keywords: ['political', 'politics'],
    topics: {
      'political_theory': 'Political Theory',
      'constitution': 'Constitution',
      'democracy': 'Democracy',
      'governance': 'Governance'
    }
  },
  economics: {
    name: 'Economics',
    keywords: ['economics'],
    topics: {
      'microeconomics': 'Microeconomics',
      'macroeconomics': 'Macroeconomics',
      'development': 'Development Economics',
      'international': 'International Economics'
    }
  },
  accountancy: {
    name: 'Accountancy',
    keywords: ['accountancy', 'accounting'],
    topics: {
      'financial': 'Financial Accounting',
      'cost': 'Cost Accounting',
      'management': 'Management Accounting',
      'auditing': 'Auditing'
    }
  },
  business_studies: {
    name: 'Business Studies',
    keywords: ['business', 'commerce'],
    topics: {
      'management': 'Management',
      'marketing': 'Marketing',
      'finance': 'Finance',
      'operations': 'Operations'
    }
  },
  sociology: {
    name: 'Sociology',
    keywords: ['sociology'],
    topics: {
      'social_structure': 'Social Structure',
      'social_change': 'Social Change',
      'social_institutions': 'Social Institutions',
      'social_problems': 'Social Problems'
    }
  }
};

const SCRAPING_CONFIG = {
  baseUrl: 'https://ncertsolutions.guru',
  delayBetweenRequests: 2000, // 2 seconds
  maxRetries: 3,
  timeout: 30000,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
};

module.exports = {
  CLASSES,
  SUBJECTS,
  SCRAPING_CONFIG
};

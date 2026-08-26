const logger = require('../utils/logger');

class AIService {
  hasOpenAI() {
    return !!process.env.OPENAI_API_KEY;
  }

  hasGemini() {
    return !!process.env.GEMINI_API_KEY;
  }

  async callAI(prompt, systemInstruction = '') {
    const fullPrompt = systemInstruction ? `${systemInstruction}\n\nUser Input: ${prompt}` : prompt;

    // 1. Try Gemini if configured
    if (this.hasGemini()) {
      try {
        const key = process.env.GEMINI_API_KEY;
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: fullPrompt }] }]
          })
        });
        if (res.ok) {
          const data = await res.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return text.trim();
        } else {
          logger.error(`Gemini API error: ${res.status} ${res.statusText}`);
        }
      } catch (err) {
        logger.error(`Gemini call failed: ${err.message}`);
      }
    }

    // 2. Try OpenAI if configured
    if (this.hasOpenAI()) {
      try {
        const key = process.env.OPENAI_API_KEY;
        const model = process.env.OPENAI_MODEL || 'gpt-4';
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: fullPrompt }],
            temperature: 0.3
          })
        });
        if (res.ok) {
          const data = await res.json();
          const text = data.choices?.[0]?.message?.content;
          if (text) return text.trim();
        } else {
          logger.error(`OpenAI API error: ${res.status} ${res.statusText}`);
        }
      } catch (err) {
        logger.error(`OpenAI call failed: ${err.message}`);
      }
    }

    // 3. Fallback to Local Mock Engine
    return null;
  }

  // Parses natural language goal and extracts structured fields
  async extractGoal(goalText) {
    const sys = `You are a career mapping AI. Analyze this goal and return a JSON object with:
    {
      "targetJob": "Extracted standard job title (Data Scientist, Web Developer, DevOps Engineer, etc)",
      "timeline": "Estimated timeframe in months (default 6)",
      "background": "Assumed background (beginner/intermediate/advanced)",
      "justification": "Why this path makes sense in one sentence"
    }
    Return ONLY raw JSON, no markdown formatting.`;

    const aiRes = await this.callAI(goalText, sys);
    if (aiRes) {
      try {
        const cleaned = aiRes.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (parsed && (parsed.targetJob || parsed.timeline)) return parsed;
        logger.error('AI goal extraction response is invalid: ' + aiRes);
      } catch (e) {
        logger.error('Failed to parse AI goal extraction response: ' + aiRes);
      }
    }

    // Heuristic extraction fallback
    const cleanText = goalText.replace(/[\.\,\?]/g, '').trim();
    let targetJob = '';
    const textLower = cleanText.toLowerCase();
    
    if (textLower.includes('systems & embedded') || textLower.includes('systems engineer') || textLower.includes('embedded') || textLower.includes('firmware') || textLower.includes('rtos') || textLower.includes('microcontroller')) {
      targetJob = 'Systems & Embedded Engineer';
    } else if (textLower.includes('blockchain') || textLower.includes('web3') || textLower.includes('solidity') || textLower.includes('smart contract') || textLower.includes('ethereum')) {
      targetJob = 'Blockchain Developer';
    } else if (textLower.includes('site reliability') || textLower.includes('sre')) {
      targetJob = 'Site Reliability Engineer';
    } else if (textLower.includes('technical program manager') || textLower.includes('tpm')) {
      targetJob = 'Technical Program Manager';
    } else if (textLower.includes('product manager') || textLower.includes('apm') || textLower.includes('product management')) {
      targetJob = 'Product Manager';
    } else if (textLower.includes('founding engineer')) {
      targetJob = 'Founding Engineer';
    } else if (textLower.includes('founder') || textLower.includes('co-founder') || textLower.includes('startup') || textLower.includes('entrepreneur')) {
      targetJob = 'Startup Founder';
    } else if (textLower.includes('psu') || textLower.includes('isro') || textLower.includes('drdo') || textLower.includes('barc') || textLower.includes('scientist')) {
      targetJob = 'PSU Scientist';
    } else if (textLower.includes('engineering services') || textLower.includes('ies') || textLower.includes('cdac') || textLower.includes('nic') || textLower.includes('gate')) {
      targetJob = 'Engineering Services Officer';
    } else if (textLower.includes('research scientist') || textLower.includes('researcher') || textLower.includes('academic') || textLower.includes('systems researcher')) {
      targetJob = 'Research Scientist';
    } else if (textLower.includes('doctoral') || textLower.includes('phd') || textLower.includes('ph.d') || textLower.includes('doctoral scholar') || textLower.includes('scholar')) {
      targetJob = 'Doctoral Scholar';
    } else if (textLower.includes('game') || textLower.includes('unity') || textLower.includes('unreal')) {
      targetJob = 'Game Developer';
    } else if (textLower.includes('ios') || textLower.includes('android') || textLower.includes('mobile') || textLower.includes('flutter')) {
      targetJob = 'Mobile Developer';
    } else if (textLower.includes('cyber') || textLower.includes('security') || textLower.includes('hack') || textLower.includes('pentest')) {
      targetJob = 'Cybersecurity Analyst';
    } else if (textLower.includes('database') || textLower.includes('db ') || textLower.includes('dba')) {
      targetJob = 'Database Administrator';
    } else if (textLower.includes('ui/') || textLower.includes('ux') || textLower.includes('designer') || textLower.includes('design')) {
      targetJob = 'UI/UX Designer';
    } else if (textLower.includes('qa') || textLower.includes('test')) {
      targetJob = 'QA Engineer';
    } else if (textLower.includes('devops') || textLower.includes('infrastructure')) {
      targetJob = 'DevOps Engineer';
    } else if (textLower.includes('data scientist') || textLower.includes('machine learning') || textLower.includes('data science')) {
      targetJob = 'Data Scientist';
    } else if (textLower.includes('web') || textLower.includes('frontend') || textLower.includes('backend') || textLower.includes('fullstack') || textLower.includes('full-stack')) {
      targetJob = 'Full-Stack Developer';
    } else {
      // General match
      const match = goalText.match(/(?:become|be|as|target|want\s+to\s+be)\s+a[n]?\s+([a-zA-Z\s\-&]{3,30})/i);
      if (match) {
        targetJob = match[1].replace(/\b\w/g, c => c.toUpperCase()).trim();
      } else {
        targetJob = 'Software Developer';
      }
    }

    const justification = `Dynamic curriculum designed for a career as a ${targetJob}.`;
    const background = textLower.includes('experienced') || textLower.includes('advanced') || textLower.includes('already') ? 'intermediate' : 'beginner';
    
    let timeline = '6 months';
    const timeMatch = goalText.match(/(\d+)\s*(?:month|week|yr)/i);
    if (timeMatch) timeline = timeMatch[0];

    return { targetJob, timeline, background, justification };
  }

  // Generates 3 dynamic clarifying questions based on goal
  async generateQuestions(goalText, targetJob) {
    const sys = `You are an onboarding assistant. Generate exactly 3 clarifying questions in JSON format:
    [
      {"id": "q1", "question": "Question text"},
      {"id": "q2", "question": "Question text"},
      {"id": "q3", "question": "Question text"}
    ]
    Return ONLY raw JSON.`;

    const aiRes = await this.callAI(`Goal: "${goalText}", Target: "${targetJob}"`, sys);
    if (aiRes) {
      try {
        const cleaned = aiRes.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        logger.error('AI onboarding questions response is not a valid array: ' + aiRes);
      } catch (e) {
        logger.error('Failed to parse AI onboarding questions: ' + aiRes);
      }
    }

    // Heuristic Clarifying Questions Fallbacks
    const job = targetJob.toLowerCase();
    
    if (job.includes('embedded') || job.includes('systems & embedded')) {
      return [
        { id: 'q1', question: 'Do you have any experience with C or C++ programming?' },
        { id: 'q2', question: 'Are you familiar with basic digital electronics and microcontrollers (e.g. Arduino, 8051)?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('blockchain') || job.includes('web3')) {
      return [
        { id: 'q1', question: 'Do you have baseline knowledge of cryptography and web development basics?' },
        { id: 'q2', question: 'Would you prefer focusing on Ethereum/Solidity or Rust/Solana development?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('site reliability') || job.includes('sre')) {
      return [
        { id: 'q1', question: 'Are you comfortable with Linux administration and networking essentials?' },
        { id: 'q2', question: 'Do you know any scripting languages (e.g., Python, Go, or Bash)?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('program manager') || job.includes('tpm')) {
      return [
        { id: 'q1', question: 'Do you have experience managing software projects or cross-functional teams?' },
        { id: 'q2', question: 'How familiar are you with system architecture, APIs, and cloud economics?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('founder') || job.includes('startup') || job.includes('founding engineer')) {
      return [
        { id: 'q1', question: 'Do you have a specific startup idea or workflow you want to build right now?' },
        { id: 'q2', question: 'Are you looking to build a SaaS, mobile app, or developer tool?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('scientist') || job.includes('psu') || job.includes('officer') || job.includes('gate')) {
      return [
        { id: 'q1', question: 'Are you preparing for the GATE CS exam or general PSU technical interviews?' },
        { id: 'q2', question: 'Do you need to focus on theoretical computer science (compiler design, automata) or systems software?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('research') || job.includes('scholar') || job.includes('phd') || job.includes('doctoral')) {
      return [
        { id: 'q1', question: 'Are you planning to publish research papers or apply to postgrad studies abroad?' },
        { id: 'q2', question: 'What is your primary research interest (e.g., Applied AI, Systems, or Theory)?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('game')) {
      return [
        { id: 'q1', question: 'Do you have foundational knowledge in vector math and physics?' },
        { id: 'q2', question: 'Which game engine do you prefer: Unity (C#) or Unreal Engine (C++)?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('mobile') || job.includes('ios') || job.includes('android')) {
      return [
        { id: 'q1', question: 'Are you interested in native iOS (Swift), native Android (Kotlin), or cross-platform (Flutter)?' },
        { id: 'q2', question: 'Do you have previous experience with Object-Oriented Programming (OOP)?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('security') || job.includes('cyber') || job.includes('hack')) {
      return [
        { id: 'q1', question: 'Are you familiar with basic network protocols like TCP/IP, DNS, and HTTP?' },
        { id: 'q2', question: 'Would you like to focus on offensive security (Red Team) or defensive security (Blue Team)?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('design') || job.includes('ui') || job.includes('ux')) {
      return [
        { id: 'q1', question: 'Do you have prior experience using Figma, Adobe XD, or Sketch?' },
        { id: 'q2', question: 'Are you more interested in user research, wireframing, or high-fidelity UI styling?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('product') || job.includes('management') || job.includes('project')) {
      return [
        { id: 'q1', question: 'Do you have experience with Agile methodologies (Scrum/Kanban)?' },
        { id: 'q2', question: 'Do you have a technical background or are you transitioning from business/non-tech?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('database') || job.includes('dba') || job.includes('sql')) {
      return [
        { id: 'q1', question: 'Have you written SQL queries or worked with databases like MySQL or PostgreSQL?' },
        { id: 'q2', question: 'Are you interested in relational databases or NoSQL/Big Data systems (MongoDB, Hadoop)?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('qa') || job.includes('test')) {
      return [
        { id: 'q1', question: 'Are you interested in manual testing, automated testing, or writing test plans?' },
        { id: 'q2', question: 'Do you know any scripting languages (like JavaScript or Python) for test automation?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('devops') || job.includes('sre') || job.includes('infrastructure')) {
      return [
        { id: 'q1', question: 'Are you comfortable using the Linux command line?' },
        { id: 'q2', question: 'Do you have any experience with AWS, Azure, or Docker?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }
    if (job.includes('data scientist') || job.includes('machine learning') || job.includes('data science')) {
      return [
        { id: 'q1', question: 'Do you have prior experience with linear algebra and statistics?' },
        { id: 'q2', question: 'Have you programmed in Python or R before?' },
        { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
      ];
    }

    // Default general questions
    return [
      { id: 'q1', question: `Do you have any prior experience or background in ${targetJob}?` },
      { id: 'q2', question: `Which specific tools, languages, or aspects of ${targetJob} interest you most?` },
      { id: 'q3', question: 'How many hours per week can you dedicate to learning? (e.g. 15)' }
    ];
  }

  // Generates 5 multiple choice questions for the onboarding assessment
  async generateQuiz(targetJob, level) {
    const sys = `You are an expert technical interviewer. Generate a quiz of exactly 5 multiple choice questions for a ${level} level ${targetJob} role. Format as JSON:
    [
      {
        "question": "Question text",
        "options": ["A", "B", "C", "D"],
        "correctIndex": 0,
        "explanation": "Brief explanation of correct answer"
      }
    ]
    Return ONLY raw JSON.`;

    const aiRes = await this.callAI(`Target Job: ${targetJob}, Level: ${level}`, sys);
    if (aiRes) {
      try {
        const cleaned = aiRes.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        logger.error('AI quiz response is not a valid array: ' + aiRes);
      } catch (e) {
        logger.error('Failed to parse AI quiz: ' + aiRes);
      }
    }

    // Heuristic Quiz Generator
    const job = targetJob.toLowerCase();

    if (job.includes('data scientist') || job.includes('machine learning')) {
      return [
        { question: 'Which of the following is commonly used to handle missing numerical values in a dataset?', options: ['Dropping columns with any null value', 'Imputation using mean/median values', 'Replacing them with zero', 'Ignoring them entirely'], correctIndex: 1, explanation: 'Mean or median imputation maintains the distribution of values better than dropping columns or placing zeros.' },
        { question: 'What is the primary purpose of regularization (L1/L2) in linear models?', options: ['To increase computing speed', 'To prevent overfitting by penalizing large weights', 'To handle categorical data', 'To calculate the correlation coefficient'], correctIndex: 1, explanation: 'Regularization adds a penalty to the loss function based on the size of weights to prevent overfitting.' },
        { question: 'Which Python library is specialized for multidimensional arrays and matrix math operations?', options: ['Pandas', 'NumPy', 'Matplotlib', 'Scikit-learn'], correctIndex: 1, explanation: 'NumPy stands for Numerical Python and is optimized for high-performance vector and matrix operations.' },
        { question: 'What type of learning does clustering (like K-means) fall under?', options: ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Semi-supervised learning'], correctIndex: 1, explanation: 'Clustering partitions data without predefined labels, which is a classic unsupervised learning task.' },
        { question: 'What SQL clause is used to filter records aggregated by a GROUP BY clause?', options: ['WHERE', 'HAVING', 'ORDER BY', 'FILTER'], correctIndex: 1, explanation: 'HAVING is used to filter records that are grouped; WHERE is used to filter records before grouping.' }
      ];
    }

    if (job.includes('devops') || job.includes('cloud') || job.includes('infrastructure')) {
      return [
        { question: 'What is the main advantage of Docker containers over virtual machines?', options: ['They are more secure', 'They share the host OS kernel and are much lighter', 'They have dedicated virtual hardware', 'They run faster on Windows only'], correctIndex: 1, explanation: 'Containers share the host kernel instead of running an entire guest OS, making them faster and smaller.' },
        { question: 'Which tool is primarily used to build and manage Infrastructure as Code (IaC)?', options: ['Docker', 'Kubernetes', 'Terraform', 'Jenkins'], correctIndex: 2, explanation: 'Terraform allows developers to define and provision data center infrastructure using a declarative configuration language.' },
        { question: 'In Kubernetes, what is the smallest deployable object?', options: ['Container', 'Pod', 'Service', 'Deployment'], correctIndex: 1, explanation: 'A Pod represents a single instance of a running process in your cluster and can hold one or more containers.' },
        { question: 'What does the C and D stand for in CI/CD?', options: ['Continuous Integration / Continuous Delivery (or Deployment)', 'Code Integration / Code Deployment', 'Continuous Installation / Continuous Distribution', 'Cloud Integration / Cloud Deployment'], correctIndex: 0, explanation: 'CI/CD stands for Continuous Integration and Continuous Delivery/Continuous Deployment.' },
        { question: 'Which of the following ports is standard for SSH connections?', options: ['80', '443', '22', '8080'], correctIndex: 2, explanation: 'Port 22 is the standard default port reserved for Secure Shell (SSH) communication.' }
      ];
    }

    if (job.includes('game') || job.includes('unity') || job.includes('unreal')) {
      return [
        { question: 'Which component in Unity is responsible for physics calculations and responding to gravity?', options: ['Transform', 'Rigidbody', 'Collider', 'Mesh Renderer'], correctIndex: 1, explanation: 'A Rigidbody component gives a GameObject physics behavior, allowing it to respond to gravity and forces.' },
        { question: 'What programming language is primarily used in Unreal Engine for native, high-performance gameplay code?', options: ['C#', 'C++', 'Python', 'Blueprints Script'], correctIndex: 1, explanation: 'C++ is the standard high-performance language used in Unreal Engine, supplemented by the Blueprints visual scripting system.' },
        { question: 'What is the purpose of the Update() method in a Unity script?', options: ['It runs once when the game loads', 'It is called once per frame', 'It handles physics updates at fixed intervals', 'It is called only when an object is destroyed'], correctIndex: 1, explanation: 'Update() is the standard frame-rate dependent method called on every frame of the game loop.' },
        { question: 'Which design pattern is commonly used in games to reuse objects (like bullets or enemies) instead of constantly creating and destroying them?', options: ['Singleton Pattern', 'Object Pooling Pattern', 'Observer Pattern', 'Factory Pattern'], correctIndex: 1, explanation: 'Object Pooling instantiates a pool of objects once and reuses them to avoid garbage collection spikes and CPU overhead.' },
        { question: 'What does the term "Draw Call" represent in game optimization?', options: ['A function call to draw a card', 'A command sent by the CPU to the GPU to render a set of polygons', 'A script that updates animations', 'Saving the game state to disk'], correctIndex: 1, explanation: 'A draw call tells the graphics API to render geometry. Minimizing draw calls is a key optimization technique for game performance.' }
      ];
    }

    if (job.includes('mobile') || job.includes('ios') || job.includes('android')) {
      return [
        { question: 'Which language is currently the official, Google-recommended language for native Android development?', options: ['Java', 'Kotlin', 'Swift', 'Dart'], correctIndex: 1, explanation: 'Google announced Kotlin as the preferred language for Android app development in 2017.' },
        { question: 'Which language is the standard for native iOS development in modern Apple environments?', options: ['Objective-C', 'Swift', 'C++', 'Flutter'], correctIndex: 1, explanation: 'Swift is Apple\'s modern programming language introduced in 2014 to replace Objective-C.' },
        { question: 'What is the primary role of a "Layout" (e.g. XML or SwiftUI) in mobile development?', options: ['To fetch data from backend servers', 'To define the visual structure and interface of a screen', 'To store user settings locally', 'To run background notification services'], correctIndex: 1, explanation: 'Layouts are declarative UI structures that describe how elements are organized on a screen.' },
        { question: 'What architectural pattern is widely used in iOS and Android to separate UI from data and business logic?', options: ['Observer', 'MVVM (Model-View-ViewModel)', 'Singleton', 'Decorator'], correctIndex: 1, explanation: 'MVVM is highly popular in modern mobile development (e.g., with Jetpack Compose or SwiftUI) for separation of concerns.' },
        { question: 'What is the purpose of the App Store / Google Play Console?', options: ['To write Kotlin and Swift code', 'To build and test local packages', 'To publish, manage, and track analytics of mobile applications', 'To store relational user databases'], correctIndex: 2, explanation: 'These consoles are developer portals used to publish apps to consumers and track app store metrics.' }
      ];
    }

    if (job.includes('security') || job.includes('cyber') || job.includes('hack')) {
      return [
        { question: 'What is the primary difference between hashing and encryption?', options: ['Hashing is two-way (reversible), encryption is one-way', 'Hashing is one-way (non-reversible), encryption is two-way', 'Hashing requires a public certificate, encryption does not', 'There is no difference'], correctIndex: 1, explanation: 'Hashing takes an input and produces a fixed-size string that cannot be reversed. Encryption is meant to be decrypted using a key.' },
        { question: 'Which of the following represents a "phishing" attack?', options: ['Overwhelming a server with traffic to crash it', 'Tricking users into sharing sensitive credentials via deceptive emails', 'Intercepting packets on a local network', 'Exploiting code vulnerabilities to gain root access'], correctIndex: 1, explanation: 'Phishing is a social engineering attack that mimics legitimate sources to steal credentials.' },
        { question: 'What is the main purpose of a Firewall in computer networks?', options: ['To encrypt outgoing database requests', 'To monitor and filter incoming/outgoing traffic based on security rules', 'To speed up web page loading times', 'To prevent hardware overheating'], correctIndex: 1, explanation: 'Firewalls act as network barriers that permit or block traffic according to set rules.' },
        { question: 'What type of vulnerability occurs when user input is concatenated directly into a query string and executed by a database?', options: ['Cross-Site Scripting (XSS)', 'SQL Injection (SQLi)', 'Buffer Overflow', 'Broken Authentication'], correctIndex: 1, explanation: 'SQL Injection allows attackers to manipulate SQL queries by injecting malicious SQL statements into input fields.' },
        { question: 'What does the abbreviation HTTPS stand for?', options: ['Hypertext Transfer Protocol Standard', 'Hypertext Transfer Protocol Secure', 'High Traffic Protection System', 'Hyperlink Tunnel Protocol Security'], correctIndex: 1, explanation: 'HTTPS is the secure version of HTTP, encrypting traffic using TLS/SSL.' }
      ];
    }

    if (job.includes('design') || job.includes('ui') || job.includes('ux')) {
      return [
        { question: 'What is the primary purpose of a "Wireframe" in UI/UX design?', options: ['To define color palettes and typography scales', 'To lay out the basic structural flow and content hierarchy of a screen', 'To compile frontend HTML code', 'To run click-tracking experiments'], correctIndex: 1, explanation: 'Wireframes are low-fidelity structural blueprints of screens, focusing on layout and flow rather than visual styling.' },
        { question: 'In Figma, what feature allows you to define reusable UI elements (like buttons or cards) across pages?', options: ['Frames', 'Components', 'Grids', 'Vector Paths'], correctIndex: 1, explanation: 'Components are elements that can be reused across designs, where changes to the master component update all instances.' },
        { question: 'What does "Usability Testing" refer to?', options: ['Checking if code is bug-free', 'Observing real users interact with a prototype to identify pain points', 'Running database stress-tests', 'Validating server responses'], correctIndex: 1, explanation: 'Usability testing evaluates a product by testing it with representative users to verify ease of use.' },
        { question: 'What is the significance of "Color Contrast" in design accessibility?', options: ['It makes screens look more premium', 'It ensures text is readable for users with visual impairments', 'It speeds up rendering in browsers', 'It reduces image file sizes'], correctIndex: 1, explanation: 'Contrast ratios ensure that text stands out from backgrounds, making it accessible to all users.' },
        { question: 'What is a "User Persona"?', options: ['A mock login credentials for tests', 'A semi-fictional representation of your ideal customer based on data', 'A designer\'s professional portfolio profile', 'An administrative dashboard user profile'], correctIndex: 1, explanation: 'Personas represent key user segments to help guide design decisions based on user needs.' }
      ];
    }

    // Default Fallback: Dynamically generate questions using targetJob
    return [
      { question: `What is the primary objective of a professional ${targetJob}?`, options: [`To write code for unrelated topics`, `To coordinate, design, and deliver key goals related to ${targetJob}`, `To manage database networks exclusively`, `To design server hardware specifications`], correctIndex: 1, explanation: `The main goal of a ${targetJob} is to coordinate and successfully execute core ${targetJob} responsibilities.` },
      { question: `Which of the following is considered a crucial skill or tool for a ${targetJob}?`, options: ['Basic tools & domain knowledge specific to the role', 'Unrelated administrative software', 'Physical manufacturing techniques', 'General hardware engineering'], correctIndex: 0, explanation: `A successful ${targetJob} requires specialized domain tools and solid foundational knowledge.` },
      { question: `What is a core best practice when working as a ${targetJob}?`, options: ['Working in isolation without documentation', 'Documenting procedures, testing outputs, and collaborating with teams', 'Ignoring security standards', 'Using outdated legacy tools'], correctIndex: 1, explanation: `Documentation, testing, and collaboration are essential best practices for a professional ${targetJob}.` },
      { question: `What is a common challenge typically faced in a ${targetJob} role?`, options: ['Having too much automated documentation', 'Adapting to changing requirements and scaling workloads', 'Not having access to a computer', 'Working with too many physical materials'], correctIndex: 1, explanation: `Managing scope changes, scaling systems, and handling requirements are typical challenges.` },
      { question: `How do you best measure success in a ${targetJob} project?`, options: ['By counting the number of emails sent', 'By verifying system correctness, timeline compliance, and business value', 'By completing the project in isolation', 'By deleting the workspace files'], correctIndex: 1, explanation: `Delivering clean, correct, and valuable solutions on time defines success for a ${targetJob}.` }
    ];
  }

  // Explains why a course is recommended in plain language
  async explainRecommendation(courseTitle, targetJob) {
    const sys = `You are a helpful learning mentor. Explain why the course "${courseTitle}" is critical to learn for a student who wants to become a "${targetJob}". Write a friendly, encouraging explanation of 2 sentences.`;
    const aiRes = await this.callAI('', sys);
    if (aiRes) return aiRes;

    return `This course gives you direct, practical skills in ${courseTitle.split(' ')[0]}. Mastering this will bridge the gap between basic concepts and real-world deployment in a ${targetJob} role.`;
  }

  // Dynamically designs custom course modules, skill nodes, and skip list recommendations based on natural language goals
  async generatePathAndSkillsViaLLM(goalText, targetJob, currentSkills, pathType) {
    const sys = `You are an AI-powered personalized curriculum architect.
    Design a custom, backward-designed learning path (roadmap) and skill dependency graph for a student whose goal is: "${goalText}" (Target Job: "${targetJob}").
    Their current skills: [${currentSkills.join(', ')}].
    The requested pedagogy style is: "${pathType}" (e.g., project-based, theory-first, or career-focused).
    
    You MUST return a JSON object containing exactly two main arrays, "courses" and "skills", and one array "dontLearn". Example structure:
    {
      "courses": [
        {
          "title": "Full Course Title (e.g. React & State Management)",
          "description": "Comprehensive course description detailing what they will learn, custom-tailored to the style",
          "skillsGained": ["React", "State Management"],
          "estimatedHours": 24,
          "difficulty": "beginner/intermediate/advanced"
        }
      ],
      "skills": [
        {
          "name": "React",
          "category": "Frontend Development",
          "demandScore": 92,
          "growthRate": 18,
          "prerequisites": ["JavaScript"]
        }
      ],
      "dontLearn": [
        {
          "skill": "Gatsby",
          "reason": "Gatsby has declining demand compared to Next.js; skipping it optimizes your study timeline.",
          "alternative": "Next.js"
        }
      ]
    }
    
    Design Rules:
    1. Organize the courses in chronological order, starting from foundational topics and leading to advanced domain subjects and projects.
    2. Tailor all course descriptions to the pedagogy style:
       - "project-based": Focus on projects, labs, code-alongs, building portfolios.
       - "theory-first": Focus on mathematical foundations, computer science theory, concepts, and algorithm trace.
       - "career-focused": Focus on high-demand core competencies, interview prep, resumes, and industry standards.
    3. Ensure any skill listed in "skillsGained" of a course is defined in the "skills" array.
    4. Provide 3-5 bypassed topics in "dontLearn" that the student can skip to save time.
    
    Return ONLY raw JSON, no markdown formatting.`;

    const prompt = `Goal: "${goalText}", Target Job: "${targetJob}", Current Skills: [${currentSkills.join(', ')}], Pedagogy Style: "${pathType}"`;
    const aiRes = await this.callAI(prompt, sys);
    if (aiRes) {
      try {
        const cleaned = aiRes.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (parsed && Array.isArray(parsed.courses) && Array.isArray(parsed.skills)) {
          return parsed;
        }
      } catch (e) {
        logger.error('Failed to parse AI dynamic curriculum response: ' + aiRes);
      }
    }
    return null;
  }
}

module.exports = new AIService();

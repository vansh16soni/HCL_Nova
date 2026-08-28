const Course = require('../models/Course');
const SkillNode = require('../models/SkillGraph');

function escapeRegExp(string) {
  if (!string) return '';
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class BackwardLearningService {
  async generateBackwardPath(userId, targetJob, currentSkills = [], pathType = 'theory-first', goalText = '') {
    const aiService = require('./aiService');
    const Profile = require('../models/Profile');
    const SkillNode = require('../models/SkillGraph');
    const Course = require('../models/Course');

    // 1. Try to generate curriculum via LLM if configured
    if (aiService.hasGemini() || aiService.hasOpenAI()) {
      try {
        console.log(`Generating personalized curriculum via AI for goal: "${goalText}"`);
        const aiOutput = await aiService.generatePathAndSkillsViaLLM(
          goalText || `Become a ${targetJob}`,
          targetJob,
          currentSkills,
          pathType
        );

        if (aiOutput && Array.isArray(aiOutput.courses) && Array.isArray(aiOutput.skills)) {
          // Upsert skills in the database
          for (const sk of aiOutput.skills) {
            await SkillNode.findOneAndUpdate(
              { name: { $regex: new RegExp(`^${escapeRegExp(sk.name)}$`, 'i') } },
              {
                name: sk.name,
                category: sk.category || 'General',
                demandScore: sk.demandScore || 50,
                growthRate: sk.growthRate || 0,
                prerequisites: sk.prerequisites || [],
                dependencies: []
              },
              { new: true, upsert: true }
            );
          }

          // Upsert courses and build path list
          const coursesList = [];
          let order = 1;
          for (const c of aiOutput.courses) {
            const docId = `course-${c.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '')}`;
            const dbCourse = await Course.findOneAndUpdate(
              { title: { $regex: new RegExp(`^${escapeRegExp(c.title)}$`, 'i') } },
              {
                id: docId,
                title: c.title,
                description: c.description,
                skillsGained: c.skillsGained || [],
                estimatedHours: c.estimatedHours || 20,
                difficulty: c.difficulty || 'intermediate'
              },
              { new: true, upsert: true }
            );

            coursesList.push({
              ...dbCourse.toObject(),
              order: order++,
              priority: 'high',
              required: true
            });
          }

          // Save exclusions to User Profile if present
          if (aiOutput.dontLearn && aiOutput.dontLearn.length > 0) {
            const mappedExclusions = aiOutput.dontLearn.map((item) => ({
              skill: item.skill,
              reason: item.reason,
              alternative: item.alternative,
              priority: 50
            }));
            await Profile.findOneAndUpdate({ userId }, { dontLearnExclusions: mappedExclusions });
          }

          return this.addMilestones(coursesList, pathType);
        }
      } catch (err) {
        console.error('Failed to generate learning path via AI, falling back to rule-based engine:', err.message);
      }
    }

    // 2. Local fallback rule-based generation
    const requiredSkills = await this.getRequiredSkillsForJob(targetJob);
    
    // In career-focused, filter out less critical skills to make it highly compact
    let filteredSkills = { ...requiredSkills };
    if (pathType === 'career-focused') {
      filteredSkills.required = requiredSkills.required;
      filteredSkills.recommended = []; // focus strictly on essential required skills
    }

    const currentSkillsSet = new Set(currentSkills.map(s => s.toLowerCase()));
    
    const gaps = [];
    for (const skill of filteredSkills.required) {
      if (!currentSkillsSet.has(skill.toLowerCase())) gaps.push({ skill, priority: 'high', required: true });
    }
    for (const skill of filteredSkills.recommended || []) {
      if (!currentSkillsSet.has(skill.toLowerCase())) gaps.push({ skill, priority: 'medium', required: false });
    }

    const topologicalSkills = await this.findPrerequisiteChains(gaps);
    let path = await this.buildLearningPath(topologicalSkills, gaps);

    // Apply adjustments based on learning path style/universe
    if (pathType === 'project-based') {
      path = path.map(c => ({
        ...c,
        estimatedHours: Math.round(c.estimatedHours * 0.8), // shorter reading time
        description: `${c.description} (Optimized for hands-on labs and project building)`
      }));
    } else if (pathType === 'theory-first') {
      path = path.map(c => ({
        ...c,
        estimatedHours: Math.round(c.estimatedHours * 1.2), // deeper reading/foundations time
        description: `${c.description} (Includes deep-dive theoretical foundations and math)`
      }));
    }

    return this.addMilestones(path, pathType);
  }

  async getRequiredSkillsForJob(jobTitle) {
    if (!jobTitle) {
      return {
        required: ['Programming Basics', 'Data Structures', 'Algorithms', 'SQL', 'Git & GitHub', 'System Design'],
        recommended: ['OOP Principles', 'Software Testing', 'Containerization'],
        projects: ['Task Manager API', 'Inventory Management System'],
      };
    }

    const title = jobTitle.trim().toLowerCase();

    // 1. Systems & Embedded Engineer
    if (title.includes('embedded') || title.includes('systems & embedded') || title.includes('firmware')) {
      return {
        required: ['C & C++ Programming', 'Embedded C', 'Computer Architecture', 'Operating Systems', 'RTOS & Microcontrollers'],
        recommended: ['Rust Programming', 'Linux Kernel Internals', 'Socket Programming'],
        projects: ['Embedded Firmware Controller', 'Custom Linux Driver'],
      };
    }

    // 2. Blockchain Developer
    if (title.includes('blockchain') || title.includes('web3') || title.includes('solidity')) {
      return {
        required: ['Cryptography Basics', 'Blockchain Fundamentals', 'Solidity Smart Contracts', 'Web3.js & Ethers.js', 'Decentralized Applications'],
        recommended: ['DeFi Frameworks', 'Security Auditing', 'IPFS & Storage'],
        projects: ['Token Minting Contract', 'NFT Marketplace DApp'],
      };
    }

    // 3. Site Reliability Engineer
    if (title.includes('reliability') || title.includes('sre')) {
      return {
        required: ['Linux Administration', 'Python/Go Scripting', 'Prometheus & Grafana', 'Log Analysis (ELK Stack)', 'Systems Trouble-Shooting'],
        recommended: ['Chaos Engineering', 'PostgreSQL Scaling', 'Network Traffic Analysis'],
        projects: ['High-Availability Cluster Monitor', 'Fault Injection Test Suite'],
      };
    }

    // 4. Technical Program Manager
    if (title.includes('program manager') || title.includes('tpm')) {
      return {
        required: ['System Architecture Literacy', 'Agile & Scrum', 'Program Roadmapping', 'Risk Management', 'Cross-Functional Alignment'],
        recommended: ['SQL for Analytics', 'Cloud Economics', 'Resource Planning'],
        projects: ['Cross-Team Integration Schedule', 'System Migration Plan'],
      };
    }

    // 5. Startup Founder
    if (title.includes('founder') || title.includes('co-founder') || title.includes('startup') || title.includes('entrepreneur')) {
      return {
        required: ['Next.js Rapid Prototyping', 'Full-Stack Delivery', 'Empathy Mapping & JTBD', 'Market Validation', 'MVP Development'],
        recommended: ['Supabase & Firebase', 'User Analytics', 'Pitch Strategy'],
        projects: ['SaaS Landing Page & Stripe Billing', 'Minimal Viable Product (MVP)'],
      };
    }

    // 6. Founding Engineer
    if (title.includes('founding engineer')) {
      return {
        required: ['Full-Stack Frameworks', 'Database Schema Design', 'Vite & React', 'Node.js Backend', 'Continuous Deployment'],
        recommended: ['Performance Optimization', 'Product Sense', 'Supabase Integration'],
        projects: ['Rapid Prototyped Social Platform', 'API Gateway with Rate Limiter'],
      };
    }

    // 7. PSU Scientist
    if (title.includes('psu') || title.includes('isro') || title.includes('drdo') || title.includes('barc') || title.includes('scientist')) {
      return {
        required: ['GATE CS Curriculum', 'Computer Organization', 'Theory of Computation', 'Compiler Design', 'Digital Electronics'],
        recommended: ['Embedded Systems', 'C++ Fundamentals', 'Numerical Methods'],
        projects: ['GATE Test Simulator', 'Satellite Telemetry Parser'],
      };
    }

    // 8. Engineering Services Officer
    if (title.includes('services officer') || title.includes('ies') || title.includes('cdac') || title.includes('nic')) {
      return {
        required: ['GATE CS Curriculum', 'Systems Software', 'Information Security', 'Database Management Systems', 'Public Infrastructure Protocols'],
        recommended: ['Linux Networking', 'Software Engineering Principles', 'Technical Writing'],
        projects: ['Government Portal Mockup', 'Public Key Infrastructure (PKI) Lab'],
      };
    }

    // 9. Research Scientist / Applied AI Researcher
    if (title.includes('research scientist') || title.includes('researcher') || title.includes('applied ai')) {
      return {
        required: ['Research Methodology', 'Academic Writing', 'IEEE/ACM Publishing Standards', 'Mathematical Modeling', 'Advanced Deep Learning'],
        recommended: ['LaTeX Documentation', 'Statistical Significance', 'High Performance Computing'],
        projects: ['Applied AI Research Paper', 'Transformer Optimization Experiment'],
      };
    }

    // 10. Doctoral Scholar
    if (title.includes('doctoral') || title.includes('scholar') || title.includes('phd')) {
      return {
        required: ['IEEE/ACM Formatting', 'Mathematical Modeling', 'Literature Review Principles', 'Data Analysis (R/Python)', 'Research Paper Analysis'],
        recommended: ['GRE/TOEFL Prep', 'Grant Writing', 'Python NumPy/Pandas'],
        projects: ['Doctoral Thesis Proposal', 'Comparative Benchmark Study'],
      };
    }

    // 11. Data Scientist / ML Engineer
    if (title.includes('data') || title.includes('machine learning') || title.includes('analytics') || title.includes('science') || title.includes('ai ')) {
      return {
        required: ['Python', 'Statistics', 'Machine Learning', 'SQL', 'Data Visualization'],
        recommended: ['Deep Learning', 'Big Data', 'Cloud Computing'],
        projects: ['Predictive Analytics', 'Recommendation System'],
      };
    }

    // 12. DevOps / Cloud / Infrastructure
    if (title.includes('devops') || title.includes('cloud') || title.includes('sre') || title.includes('sysadmin')) {
      return {
        required: ['Linux', 'Docker', 'Kubernetes', 'CI/CD', 'AWS'],
        recommended: ['Terraform', 'Monitoring', 'Security'],
        projects: ['CI/CD Pipeline', 'Infrastructure Automation'],
      };
    }

    // 13. Front-End / Web Developer
    if (title.includes('web') || title.includes('frontend') || title.includes('front-end') || title.includes('fullstack') || title.includes('full-stack')) {
      return {
        required: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
        recommended: ['TypeScript', 'Next.js', 'GraphQL'],
        projects: ['Full Stack Application', 'E-commerce Site'],
      };
    }

    // 14. Game Developer
    if (title.includes('game') || title.includes('unity') || title.includes('unreal')) {
      return {
        required: ['C#', 'Unity Engine', 'Game Physics', '3D Math', 'Game Design'],
        recommended: ['Unreal Engine', 'Shaders', 'Blender'],
        projects: ['2D Platformer Game', '3D Multiplayer Arena'],
      };
    }

    // 15. Mobile Developer
    if (title.includes('mobile') || title.includes('ios') || title.includes('android') || title.includes('flutter')) {
      return {
        required: ['Mobile Architecture', 'Swift & SwiftUI', 'Kotlin & XML', 'APIs & Data Store', 'Mobile UI Layout'],
        recommended: ['Flutter', 'React Native', 'App Store Guidelines'],
        projects: ['Social Media Mobile App', 'Task Management App'],
      };
    }

    // 16. Cybersecurity Analyst
    if (title.includes('cyber') || title.includes('security') || title.includes('hack') || title.includes('pentest')) {
      return {
        required: ['Networking Basics', 'Cryptography', 'Ethical Hacking', 'Securing Infrastructure', 'Penetration Testing'],
        recommended: ['Incident Response', 'Compliance & GDPR', 'Linux Hardening'],
        projects: ['Vulnerability Scan Lab', 'Secure Network Setup'],
      };
    }

    // 17. UI/UX Designer
    if (title.includes('design') || title.includes('ui') || title.includes('ux')) {
      return {
        required: ['Design Principles', 'Figma Wireframing', 'User Research', 'Prototyping', 'Design Systems'],
        recommended: ['HTML/CSS Basics', 'Interactive Micro-Animations', 'Usability Testing'],
        projects: ['E-Commerce UI Redesign', 'Mobile App High-Fidelity Prototype'],
      };
    }

    // 18. Product Manager / Project Manager
    if (title.includes('product') || title.includes('project') || title.includes('management')) {
      return {
        required: ['Agile & Scrum', 'Product Roadmap', 'Requirement Gathering', 'Market Analysis', 'KPIs & Metrics'],
        recommended: ['User Persona Design', 'Tech Foundations', 'Stakeholder Communication'],
        projects: ['Product Launch Strategy', 'Agile Roadmap Dashboard'],
      };
    }

    // 19. Database Administrator
    if (title.includes('database') || title.includes('dba') || title.includes('sql')) {
      return {
        required: ['SQL Essentials', 'Relational Databases', 'Database Optimization', 'NoSQL Architectures', 'Backup & Security'],
        recommended: ['PostgreSQL & MongoDB', 'Data Modeling', 'Scaling Databases'],
        projects: ['Database Performance Tuning', 'Distributed Schema Design'],
      };
    }

    // 20. QA Engineer
    if (title.includes('qa') || title.includes('test')) {
      return {
        required: ['Software Testing Basics', 'Test Plan Writing', 'Automation Scripting', 'Selenium & Cypress', 'Bug Lifecycle'],
        recommended: ['CI/CD Integration', 'API Testing', 'Performance Testing'],
        projects: ['Automated Regression Suite', 'REST API Test Coverage'],
      };
    }

    // 21. Fully Dynamic Heuristic Fallback for any other custom job
    const formattedJob = jobTitle.replace(/\b\w/g, c => c.toUpperCase()).trim();
    return {
      required: [`${formattedJob} Basics`, `${formattedJob} Tools`, 'Core Problem Solving', 'Git & GitHub', 'System Design'],
      recommended: [`${formattedJob} Advanced`, 'Software Testing', 'Containerization'],
      projects: [`${formattedJob} Capstone Project`, 'Mini Portfolio Application'],
    };
  }

  async findPrerequisiteChains(skillGaps) {
    const visited = new Set();
    const skillsToSort = [];

    const visit = async (skillName) => {
      const lower = skillName.toLowerCase();
      if (visited.has(lower)) return;
      visited.add(lower);

      const node = await SkillNode.findOne({ name: { $regex: new RegExp(`^${escapeRegExp(skillName)}$`, 'i') } });
      if (node && node.prerequisites) {
        for (const prereq of node.prerequisites) {
          await visit(prereq);
        }
      }
      skillsToSort.push(skillName);
    };

    for (const gap of skillGaps) {
      await visit(gap.skill);
    }

    return skillsToSort;
  }

  async buildLearningPath(topologicalSkills, gaps) {
    const courses = [];
    const gapMap = {};
    gaps.forEach(g => { gapMap[g.skill.toLowerCase()] = g; });

    let order = 1;
    for (const skillName of topologicalSkills) {
      const course = await this.findOrCreateCourseForSkill(skillName);
      const gapInfo = gapMap[skillName.toLowerCase()] || { priority: 'medium', required: false };
      courses.push({
        ...course,
        order: order++,
        priority: gapInfo.priority,
        required: gapInfo.required
      });
    }
    return courses;
  }

  async findOrCreateCourseForSkill(skillName) {
    let course = await Course.findOne({ skillsGained: { $in: [skillName] } });
    if (!course) {
      const docId = `course-${skillName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '')}`;
      course = await Course.findOneAndUpdate(
        { title: `${skillName} Fundamentals` },
        {
          title: `${skillName} Fundamentals`,
          description: `Master ${skillName} from basics to advanced`,
          skillsGained: [skillName],
          estimatedHours: 20,
          difficulty: 'intermediate',
        },
        { new: true, upsert: true }
      );
    }
    return course.toObject ? course.toObject() : course;
  }

  addMilestones(path, pathType = 'theory-first') {
    const milestones = [];
    const totalCourses = path.length;
    const milestonePoints = [
      Math.floor(totalCourses * 0.25), Math.floor(totalCourses * 0.50),
      Math.floor(totalCourses * 0.75), totalCourses,
    ];
    
    let milestoneLabels = ['Foundation Complete', 'Core Skills Mastered', 'Advanced Concepts', 'Career Ready'];
    if (pathType === 'project-based') {
      milestoneLabels = ['Initial Project Lab', 'Mid-term Prototype Done', 'Advanced Labs Complete', 'Full Portfolio Ready'];
    }

    for (let i = 0; i < milestonePoints.length; i++) {
      const idx = Math.max(1, milestonePoints[i]);
      milestones.push({
        label: milestoneLabels[i],
        courseIndex: idx,
        description: `Complete up to course #${idx}`,
      });
    }

    return {
      courses: path,
      milestones,
      totalCourses,
      estimatedTotalHours: path.reduce((sum, c) => sum + (c.estimatedHours || 20), 0),
    };
  }
}

module.exports = new BackwardLearningService();

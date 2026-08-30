const SkillNode = require('../models/SkillGraph');
const Profile = require('../models/Profile');

class DontLearnService {
  async getDontLearnRecommendations(userId) {
    const profile = await Profile.findOne({ userId });
    if (!profile) throw new Error('Profile not found');

    if (profile.dontLearnExclusions && profile.dontLearnExclusions.length > 0) {
      return profile.dontLearnExclusions;
    }

    const allSkills = await this.getAllDomainSkills(profile.targetJob);
    const recommendedSkills = await this.getRecommendedSkills(profile.targetJob);
    const currentSkills = profile.currentSkills.map((s) => s.name || s);

    // Batch fetch skill nodes to avoid N+1 queries
    const skillNodes = await SkillNode.find({ name: { $in: recommendedSkills } });
    const skillNodesMap = {};
    skillNodes.forEach(n => { skillNodesMap[n.name] = n; });

    const notNeeded = [];
    for (const skill of allSkills) {
      if (recommendedSkills.includes(skill)) continue;
      if (currentSkills.includes(skill)) continue;
      if (this.checkIsPrerequisite(skill, recommendedSkills, skillNodesMap)) continue;
      if (this.alignsWithGoal(skill, profile.targetJob)) continue;
      notNeeded.push(skill);
    }

    const recommendations = [];
    for (const skill of notNeeded) {
      const reason = this.getQuickSkipReason(skill, profile);
      const alternative = this.suggestAlternative(skill, profile.targetJob);
      recommendations.push({ skill, reason, alternative, priority: this.calculatePriority(skill, profile) });
    }

    return recommendations.sort((a, b) => a.priority - b.priority);
  }

  checkIsPrerequisite(skill, recommendedSkills, skillNodesMap) {
    for (const recSkill of recommendedSkills) {
      const node = skillNodesMap[recSkill];
      if (node && node.prerequisites && node.prerequisites.includes(skill)) return true;
    }
    return false;
  }

  getQuickSkipReason(skill, profile) {
    const reasons = [];
    if (profile.weeklyHours < 15) reasons.push(`Requires 50+ hours. Focus on high-impact core skills first.`);
    if (profile.experienceLevel === 'beginner' && this.isAdvancedSkill(skill)) reasons.push(`Advanced topic. Build foundation in core concepts first.`);
    const relevance = this.getStaticJobRelevance(skill, profile.targetJob);
    if (relevance < 30) reasons.push(`Not commonly required for current ${profile.targetJob} standards.`);
    if (reasons.length === 0) reasons.push(`Based on your goal, this is secondary and can be skipped.`);
    return reasons.join(' ');
  }

  getStaticJobRelevance(skill, jobTitle) {
    const relevanceMap = {
      'Web Developer': { HTML: 95, CSS: 95, JavaScript: 98, React: 90, Vue: 50, Angular: 40, 'Node.js': 85, Express: 80, MongoDB: 70, PostgreSQL: 75, GraphQL: 50, TypeScript: 80 },
      'Data Scientist': { Python: 98, R: 40, SQL: 90, Statistics: 95, 'Machine Learning': 92, 'Deep Learning': 70, NLP: 60, 'Computer Vision': 50, Tableau: 65, Excel: 60, Hadoop: 30, Spark: 65 },
      'DevOps Engineer': { Linux: 98, Docker: 95, Kubernetes: 92, AWS: 90, Terraform: 85, CI_CD: 90, Prometheus: 75, Python: 70, Ansible: 60, Jenkins: 65 },
    };
    return (relevanceMap[jobTitle] && relevanceMap[jobTitle][skill]) || 20;
  }

  async getAllDomainSkills(jobTitle) {
    const domainSkillsMap = {
      'Systems & Embedded Engineer': ['C & C++ Programming', 'Embedded C', 'Computer Architecture', 'Operating Systems', 'RTOS & Microcontrollers', 'Rust Programming', 'Linux Kernel Internals', 'Socket Programming', 'Assembly Language', 'FPGA Design'],
      'Blockchain Developer': ['Cryptography Basics', 'Blockchain Fundamentals', 'Solidity Smart Contracts', 'Web3.js & Ethers.js', 'Decentralized Applications', 'DeFi Frameworks', 'Security Auditing', 'IPFS & Storage', 'Go Programming', 'Rust Programming'],
      'Site Reliability Engineer': ['Linux Administration', 'Python/Go Scripting', 'Prometheus & Grafana', 'Log Analysis (ELK Stack)', 'Systems Trouble-Shooting', 'Chaos Engineering', 'PostgreSQL Scaling', 'Network Traffic Analysis', 'Ruby', 'Windows Server'],
      'Technical Program Manager': ['System Architecture Literacy', 'Agile & Scrum', 'Program Roadmapping', 'Risk Management', 'Cross-Functional Alignment', 'SQL for Analytics', 'Cloud Economics', 'Resource Planning', 'Jira Administration', 'Financial Accounting'],
      'Product Manager': ['Agile & Scrum', 'Product Roadmap', 'Requirement Gathering', 'Market Analysis', 'KPIs & Metrics', 'User Persona Design', 'Tech Foundations', 'Stakeholder Communication', 'SQL for Analytics', 'Excel Modelling'],
      'Startup Founder': ['Next.js Rapid Prototyping', 'Full-Stack Delivery', 'Empathy Mapping & JTBD', 'Market Validation', 'MVP Development', 'Supabase & Firebase', 'User Analytics', 'Pitch Strategy', 'Taxation & Laws', 'Public Relations'],
      'Founding Engineer': ['Full-Stack Frameworks', 'Database Schema Design', 'Vite & React', 'Node.js Backend', 'Continuous Deployment', 'Performance Optimization', 'Product Sense', 'Supabase Integration', 'Docker Containers', 'AWS Lambda'],
      'PSU Scientist': ['GATE CS Curriculum', 'Computer Organization', 'Theory of Computation', 'Compiler Design', 'Digital Electronics', 'Embedded Systems', 'C++ Fundamentals', 'Numerical Methods', 'Fortran', 'Matlab'],
      'Engineering Services Officer': ['GATE CS Curriculum', 'Systems Software', 'Information Security', 'Database Management Systems', 'Public Infrastructure Protocols', 'Linux Networking', 'Software Engineering Principles', 'Technical Writing', 'Oracle DB', 'Java Enterprise'],
      'Research Scientist': ['Research Methodology', 'Academic Writing', 'IEEE/ACM Publishing Standards', 'Mathematical Modeling', 'Advanced Deep Learning', 'LaTeX Documentation', 'Statistical Significance', 'High Performance Computing', 'R Language', 'Hadoop'],
      'Doctoral Scholar': ['IEEE/ACM Formatting', 'Mathematical Modeling', 'Literature Review Principles', 'Data Analysis (R/Python)', 'Research Paper Analysis', 'GRE/TOEFL Prep', 'Grant Writing', 'Python NumPy/Pandas', 'Word Processing', 'Library Science'],
      'Data Scientist': ['Python', 'R', 'SQL', 'Statistics', 'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Big Data', 'Hadoop', 'Spark', 'Tableau', 'PowerBI', 'Excel', 'Java', 'C++', 'Scala', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy'],
      'Web Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Vue', 'Angular', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'GraphQL', 'REST', 'TypeScript', 'Next.js', 'Gatsby', 'PHP', 'Ruby', 'Python', 'AWS', 'Docker', 'Git'],
      'DevOps Engineer': ['Linux', 'Windows', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Terraform', 'Ansible', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'Prometheus', 'Grafana', 'ELK', 'Python', 'Go', 'Shell Scripting', 'Networking', 'Security'],
    };
    return domainSkillsMap[jobTitle] || ['Python', 'Problem Solving', 'Communication', 'Teamwork'];
  }

  async getRecommendedSkills(jobTitle) {
    const jobSkillsMap = {
      'Systems & Embedded Engineer': ['C & C++ Programming', 'Embedded C', 'Computer Architecture', 'Operating Systems', 'RTOS & Microcontrollers'],
      'Blockchain Developer': ['Cryptography Basics', 'Blockchain Fundamentals', 'Solidity Smart Contracts', 'Web3.js & Ethers.js', 'Decentralized Applications'],
      'Site Reliability Engineer': ['Linux Administration', 'Python/Go Scripting', 'Prometheus & Grafana', 'Log Analysis (ELK Stack)', 'Systems Trouble-Shooting'],
      'Technical Program Manager': ['System Architecture Literacy', 'Agile & Scrum', 'Program Roadmapping', 'Risk Management', 'Cross-Functional Alignment'],
      'Product Manager': ['Agile & Scrum', 'Product Roadmap', 'Requirement Gathering', 'Market Analysis', 'KPIs & Metrics'],
      'Startup Founder': ['Next.js Rapid Prototyping', 'Full-Stack Delivery', 'Empathy Mapping & JTBD', 'Market Validation', 'MVP Development'],
      'Founding Engineer': ['Full-Stack Frameworks', 'Database Schema Design', 'Vite & React', 'Node.js Backend', 'Continuous Deployment'],
      'PSU Scientist': ['GATE CS Curriculum', 'Computer Organization', 'Theory of Computation', 'Compiler Design', 'Digital Electronics'],
      'Engineering Services Officer': ['GATE CS Curriculum', 'Systems Software', 'Information Security', 'Database Management Systems', 'Public Infrastructure Protocols'],
      'Research Scientist': ['Research Methodology', 'Academic Writing', 'IEEE/ACM Publishing Standards', 'Mathematical Modeling', 'Advanced Deep Learning'],
      'Doctoral Scholar': ['IEEE/ACM Formatting', 'Mathematical Modeling', 'Literature Review Principles', 'Data Analysis (R/Python)', 'Research Paper Analysis'],
      'Data Scientist': ['Python', 'Statistics', 'Machine Learning', 'SQL', 'Data Visualization'],
      'Web Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
      'DevOps Engineer': ['Linux', 'Docker', 'Kubernetes', 'CI/CD', 'AWS'],
    };
    return jobSkillsMap[jobTitle] || ['Python', 'Problem Solving'];
  }

  async isPrerequisite(skill, recommendedSkills) {
    for (const recSkill of recommendedSkills) {
      const node = await SkillNode.findOne({ name: recSkill });
      if (node && node.prerequisites && node.prerequisites.includes(skill)) return true;
    }
    return false;
  }

  alignsWithGoal(skill, jobTitle) {
    const alignments = {
      'Systems & Embedded Engineer': ['Embedded', 'Systems', 'C', 'RTOS', 'Microcontroller', 'Architecture'],
      'Blockchain Developer': ['Blockchain', 'Web3', 'Solidity', 'Contract', 'Crypto'],
      'Site Reliability Engineer': ['SRE', 'Reliability', 'Linux', 'Trouble', 'Metrics', 'Grafana'],
      'Technical Program Manager': ['TPM', 'Program', 'Agile', 'Scrum', 'Risk', 'Roadmap'],
      'Product Manager': ['Product', 'Agile', 'Scrum', 'Roadmap', 'Metrics'],
      'Startup Founder': ['Founder', 'Startup', 'MVP', 'Pitch', 'Validation'],
      'Founding Engineer': ['Full', 'React', 'Node', 'Vite', 'Schema', 'Deployment'],
      'PSU Scientist': ['GATE', 'Computer', 'Automata', 'Compiler', 'Digital'],
      'Engineering Services Officer': ['GATE', 'Systems', 'Security', 'Database', 'Infrastructure'],
      'Research Scientist': ['Research', 'Academic', 'Publishing', 'Deep', 'Modeling'],
      'Doctoral Scholar': ['IEEE', 'ACM', 'Modeling', 'Literature', 'Scholar'],
      'Data Scientist': ['Analytics', 'Statistics', 'Data', 'ML', 'AI', 'Python', 'SQL'],
      'Web Developer': ['Web', 'Frontend', 'Backend', 'Full Stack', 'JavaScript', 'React', 'Node'],
      'DevOps Engineer': ['Cloud', 'Infrastructure', 'Automation', 'Kubernetes', 'Docker', 'AWS'],
    };
    const keywords = alignments[jobTitle] || [];
    return keywords.some((k) => skill.toLowerCase().includes(k.toLowerCase()));
  }

  async generateSkipReason(skill, profile) {
    const reasons = [];
    if (profile.weeklyHours < 15) reasons.push(`Learning ${skill} requires 50+ hours. Given your ${profile.weeklyHours} hours/week, it's better to focus on high-impact skills first.`);
    if (profile.experienceLevel === 'beginner' && this.isAdvancedSkill(skill)) reasons.push(`${skill} is an advanced topic. You need to build foundation in core concepts first.`);

    const relevance = await this.calculateJobRelevance(skill, profile.targetJob);
    if (relevance < 30) reasons.push(`${skill} is not commonly required for ${profile.targetJob} roles. Only ${relevance}% of job postings mention it.`);

    if (reasons.length === 0) reasons.push(`Based on your goal of ${profile.targetJob}, ${skill} is not a critical skill. You can revisit it later.`);
    return reasons.join(' ');
  }

  suggestAlternative(skill, targetJob) {
    const alternatives = {
      R: 'Python (more widely used in industry)',
      Hadoop: 'Spark (more modern and faster)',
      Excel: 'Python/Pandas (more powerful)',
      Java: 'Python (better for data science)',
      PHP: 'Node.js or Python (more modern)',
      Ruby: 'Python (more versatile)',
      Gatsby: 'Next.js (more popular)',
      Ansible: 'Terraform (more modern)',
      Assembly: 'C/C++ (higher level abstraction)',
      Fortran: 'Python (modern data ecosystem)',
      Matlab: 'Python (open source standard)',
    };
    return alternatives[skill] || `Focus on core ${targetJob} skills`;
  }

  isAdvancedSkill(skill) {
    const advanced = ['Deep Learning', 'NLP', 'Computer Vision', 'Kubernetes', 'Terraform', 'GraphQL', 'RTOS', 'DeFi', 'Chaos', 'Kernel'];
    return advanced.some((s) => skill.includes(s));
  }

  async calculateJobRelevance(skill, jobTitle) {
    const relevanceMap = {
      'Systems & Embedded Engineer': { 'C & C++ Programming': 98, 'Embedded C': 95, 'Computer Architecture': 90, 'Operating Systems': 85, 'RTOS & Microcontrollers': 92, 'Assembly Language': 40, 'Rust Programming': 70 },
      'Blockchain Developer': { 'Cryptography Basics': 92, 'Blockchain Fundamentals': 95, 'Solidity Smart Contracts': 98, 'Web3.js & Ethers.js': 90, 'Decentralized Applications': 85, 'Go Programming': 60, 'Rust Programming': 70 },
      'Site Reliability Engineer': { 'Linux Administration': 92, 'Python/Go Scripting': 85, 'Prometheus & Grafana': 90, 'Log Analysis (ELK Stack)': 80, 'Systems Trouble-Shooting': 95, 'Chaos Engineering': 50 },
      'Technical Program Manager': { 'System Architecture Literacy': 90, 'Agile & Scrum': 95, 'Program Roadmapping': 92, 'Risk Management': 80, 'Cross-Functional Alignment': 95, 'Cloud Economics': 70 },
      'Product Manager': { 'Agile & Scrum': 96, 'Product Roadmap': 98, 'Requirement Gathering': 92, 'Market Analysis': 85, 'KPIs & Metrics': 90, 'User Persona Design': 75 },
      'Startup Founder': { 'Next.js Rapid Prototyping': 90, 'Full-Stack Delivery': 95, 'Empathy Mapping & JTBD': 85, 'Market Validation': 95, 'MVP Development': 92, 'Pitch Strategy': 70 },
      'Founding Engineer': { 'Full-Stack Frameworks': 95, 'Database Schema Design': 92, 'Vite & React': 85, 'Node.js Backend': 90, 'Continuous Deployment': 88, 'Performance Optimization': 75 },
      'PSU Scientist': { 'GATE CS Curriculum': 98, 'Computer Organization': 92, 'Theory of Computation': 85, 'Compiler Design': 80, 'Digital Electronics': 75, 'Embedded Systems': 60 },
      'Engineering Services Officer': { 'GATE CS Curriculum': 95, 'Systems Software': 90, 'Information Security': 88, 'Database Management Systems': 85, 'Public Infrastructure Protocols': 92, 'Software Engineering Principles': 75 },
      'Research Scientist': { 'Research Methodology': 96, 'Academic Writing': 98, 'IEEE/ACM Publishing Standards': 95, 'Mathematical Modeling': 90, 'Advanced Deep Learning': 92, 'LaTeX Documentation': 80 },
      'Doctoral Scholar': { 'IEEE/ACM Formatting': 98, 'Mathematical Modeling': 90, 'Literature Review Principles': 95, 'Data Analysis (R/Python)': 92, 'Research Paper Analysis': 95, 'GRE/TOEFL Prep': 85 },
      'Data Scientist': { Python: 95, R: 60, SQL: 90, Statistics: 85, 'Machine Learning': 90, 'Deep Learning': 70, NLP: 65, 'Computer Vision': 55, 'Big Data': 75, Hadoop: 50, Spark: 70, Tableau: 60, PowerBI: 55, Excel: 40 },
      'Web Developer': { HTML: 95, CSS: 95, JavaScript: 98, React: 90, Vue: 50, Angular: 40, 'Node.js': 85, Express: 80, MongoDB: 70, PostgreSQL: 75, GraphQL: 50, TypeScript: 80 },
    };
    const relevance = relevanceMap[jobTitle];
    return relevance ? (relevance[skill] || 30) : 30;
  }

  calculatePriority(skill, profile) {
    let priority = 50;
    if (profile.weeklyHours < 10) priority -= 20;
    if (profile.experienceLevel === 'beginner' && this.isAdvancedSkill(skill)) priority -= 30;
    return Math.max(0, priority);
  }
}

module.exports = new DontLearnService();

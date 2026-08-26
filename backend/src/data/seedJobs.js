const JobMarketData = require('../models/JobMarketData');

const jobs = [
  // 1. Core Software Engineering
  { jobTitle: 'Full-Stack Developer', skillsRequired: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'SQL', 'Git & GitHub'], salaryRange: { min: 500000, max: 2000000 }, demandScore: 92, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Backend Developer', skillsRequired: ['JavaScript', 'Node.js', 'SQL', 'Git & GitHub', 'System Design', 'PostgreSQL', 'Redis'], salaryRange: { min: 600000, max: 2200000 }, demandScore: 90, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Frontend Developer', skillsRequired: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Next.js'], salaryRange: { min: 450000, max: 1800000 }, demandScore: 88, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Mobile App Developer', skillsRequired: ['Mobile Architecture', 'Swift & SwiftUI', 'Kotlin & XML', 'APIs & Data Store', 'Mobile UI Layout', 'Flutter'], salaryRange: { min: 550000, max: 2000000 }, demandScore: 86, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Systems & Embedded Engineer', skillsRequired: ['C & C++ Programming', 'Embedded C', 'Computer Architecture', 'Operating Systems', 'RTOS & Microcontrollers', 'Rust Programming'], salaryRange: { min: 700000, max: 2500000 }, demandScore: 85, location: 'India', marketTrend: 'stable', source: 'seed' },

  // 2. AI, Data & Emerging Tech
  { jobTitle: 'AI/ML Engineer', skillsRequired: ['Python Programming', 'Linear Algebra & Stats', 'Classical Machine Learning', 'Deep Learning Foundations', 'PyTorch & TensorFlow', 'MLOps'], salaryRange: { min: 900000, max: 3200000 }, demandScore: 95, location: 'India', marketTrend: 'booming', source: 'seed' },
  { jobTitle: 'Data Scientist', skillsRequired: ['Python Programming', 'Advanced SQL', 'Data Pipelines & ETL', 'Statistics & Analysis', 'Data Visualization', 'Big Data Foundations'], salaryRange: { min: 800000, max: 2800000 }, demandScore: 91, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Blockchain Developer', skillsRequired: ['Cryptography Basics', 'Blockchain Fundamentals', 'Solidity Smart Contracts', 'Web3.js & Ethers.js', 'Decentralized Applications'], salaryRange: { min: 1000000, max: 3500000 }, demandScore: 84, location: 'India', marketTrend: 'growing', source: 'seed' },

  // 3. Infrastructure & Security
  { jobTitle: 'DevOps Engineer', skillsRequired: ['Linux Administration', 'Docker Containers', 'Kubernetes Orchestration', 'CI/CD Pipelines', 'AWS Cloud Services', 'Terraform IaC'], salaryRange: { min: 750000, max: 2600000 }, demandScore: 89, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Site Reliability Engineer', skillsRequired: ['Linux Administration', 'Python/Go Scripting', 'Prometheus & Grafana', 'Log Analysis (ELK Stack)', 'Systems Trouble-Shooting', 'Chaos Engineering'], salaryRange: { min: 900000, max: 3000000 }, demandScore: 87, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Cybersecurity Analyst', skillsRequired: ['Networking Basics', 'Cryptography', 'Ethical Hacking', 'Securing Infrastructure', 'Penetration Testing', 'Linux Hardening'], salaryRange: { min: 600000, max: 2200000 }, demandScore: 88, location: 'India', marketTrend: 'growing', source: 'seed' },

  // 4. Techno-Managerial & Product
  { jobTitle: 'Product Manager', skillsRequired: ['Agile & Scrum', 'Product Roadmap', 'Requirement Gathering', 'Market Analysis', 'KPIs & Metrics', 'Figma Wireframing'], salaryRange: { min: 1200000, max: 4000000 }, demandScore: 93, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Technical Program Manager', skillsRequired: ['System Architecture Literacy', 'Agile & Scrum', 'Program Roadmapping', 'Risk Management', 'Cross-Functional Alignment', 'Cloud Economics'], salaryRange: { min: 1400000, max: 4200000 }, demandScore: 86, location: 'India', marketTrend: 'stable', source: 'seed' },
  { jobTitle: 'UI/UX Designer', skillsRequired: ['Design Principles', 'Figma Wireframing', 'User Research', 'Prototyping', 'Design Systems', 'Usability Testing'], salaryRange: { min: 500000, max: 2000000 }, demandScore: 90, location: 'India', marketTrend: 'growing', source: 'seed' },

  // 5. Tech Entrepreneurship & Startups
  { jobTitle: 'Startup Founder', skillsRequired: ['Next.js Rapid Prototyping', 'Full-Stack Delivery', 'Empathy Mapping & JTBD', 'Market Validation', 'MVP Development', 'Pitch Strategy'], salaryRange: { min: 300000, max: 5000000 }, demandScore: 82, location: 'India', marketTrend: 'volatile', source: 'seed' },
  { jobTitle: 'Founding Engineer', skillsRequired: ['Full-Stack Frameworks', 'Database Schema Design', 'Vite & React', 'Node.js Backend', 'Continuous Deployment', 'Supabase Integration'], salaryRange: { min: 800000, max: 3500000 }, demandScore: 85, location: 'India', marketTrend: 'growing', source: 'seed' },

  // 6. Public Sector & Core R&D
  { jobTitle: 'PSU Scientist', skillsRequired: ['GATE CS Curriculum', 'Computer Organization', 'Theory of Computation', 'Compiler Design', 'Digital Electronics', 'Embedded Systems'], salaryRange: { min: 900000, max: 1800000 }, demandScore: 80, location: 'India', marketTrend: 'stable', source: 'seed' },
  { jobTitle: 'Engineering Services Officer', skillsRequired: ['GATE CS Curriculum', 'Systems Software', 'Information Security', 'Database Management Systems', 'Public Infrastructure Protocols', 'Software Engineering Principles'], salaryRange: { min: 850000, max: 1700000 }, demandScore: 78, location: 'India', marketTrend: 'stable', source: 'seed' },

  // 7. Academia & Higher Research
  { jobTitle: 'Research Scientist', skillsRequired: ['Research Methodology', 'Academic Writing', 'IEEE/ACM Publishing Standards', 'Mathematical Modeling', 'Advanced Deep Learning', 'LaTeX Documentation'], salaryRange: { min: 700000, max: 2200000 }, demandScore: 81, location: 'India', marketTrend: 'growing', source: 'seed' },
  { jobTitle: 'Doctoral Scholar', skillsRequired: ['IEEE/ACM Formatting', 'Mathematical Modeling', 'Literature Review Principles', 'Data Analysis (R/Python)', 'Research Paper Analysis', 'GRE/TOEFL Prep'], salaryRange: { min: 400000, max: 1000000 }, demandScore: 75, location: 'India', marketTrend: 'stable', source: 'seed' }
];

const seedJobs = async () => {
  await JobMarketData.deleteMany({});
  await JobMarketData.insertMany(jobs);
  console.log('Jobs seeded');
};

module.exports = seedJobs;

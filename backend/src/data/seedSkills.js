const SkillNode = require('../models/SkillGraph');

const skills = [
  { name: 'Python', category: 'Programming Languages', demandScore: 95, growthRate: 15, prerequisites: [], dependencies: ['Statistics', 'Machine Learning'] },
  { name: 'Statistics', category: 'Mathematics', demandScore: 85, growthRate: 10, prerequisites: ['Python'], dependencies: ['Machine Learning'] },
  { name: 'Machine Learning', category: 'Data Science', demandScore: 90, growthRate: 25, prerequisites: ['Python', 'Statistics'], dependencies: ['Deep Learning'] },
  { name: 'SQL', category: 'Data', demandScore: 88, growthRate: 8, prerequisites: [], dependencies: [] },
  { name: 'Data Visualization', category: 'Data', demandScore: 75, growthRate: 12, prerequisites: ['SQL'], dependencies: [] },
  { name: 'Deep Learning', category: 'Data Science', demandScore: 80, growthRate: 30, prerequisites: ['Machine Learning'], dependencies: [] },
  { name: 'Big Data', category: 'Data Engineering', demandScore: 70, growthRate: 14, prerequisites: ['SQL'], dependencies: [] },
  { name: 'Cloud Computing', category: 'Infrastructure', demandScore: 82, growthRate: 20, prerequisites: [], dependencies: [] },
  { name: 'HTML', category: 'Web', demandScore: 90, growthRate: 2, prerequisites: [], dependencies: ['CSS'] },
  { name: 'CSS', category: 'Web', demandScore: 88, growthRate: 3, prerequisites: ['HTML'], dependencies: ['JavaScript'] },
  { name: 'JavaScript', category: 'Programming Languages', demandScore: 96, growthRate: 10, prerequisites: ['CSS'], dependencies: ['React', 'Node.js'] },
  { name: 'React', category: 'Web', demandScore: 92, growthRate: 18, prerequisites: ['JavaScript'], dependencies: ['TypeScript', 'Next.js'] },
  { name: 'Node.js', category: 'Web', demandScore: 85, growthRate: 12, prerequisites: ['JavaScript'], dependencies: ['GraphQL'] },
  { name: 'TypeScript', category: 'Programming Languages', demandScore: 80, growthRate: 22, prerequisites: ['React'], dependencies: [] },
  { name: 'Next.js', category: 'Web', demandScore: 74, growthRate: 25, prerequisites: ['React'], dependencies: [] },
  { name: 'GraphQL', category: 'Web', demandScore: 60, growthRate: 15, prerequisites: ['Node.js'], dependencies: [] },
  { name: 'Linux', category: 'Infrastructure', demandScore: 80, growthRate: 5, prerequisites: [], dependencies: ['Docker'] },
  { name: 'Docker', category: 'Infrastructure', demandScore: 84, growthRate: 16, prerequisites: ['Linux'], dependencies: ['Kubernetes'] },
  { name: 'Kubernetes', category: 'Infrastructure', demandScore: 78, growthRate: 24, prerequisites: ['Docker'], dependencies: [] },
  { name: 'CI/CD', category: 'DevOps', demandScore: 76, growthRate: 14, prerequisites: ['Docker'], dependencies: [] },
  { name: 'AWS', category: 'Cloud', demandScore: 88, growthRate: 18, prerequisites: [], dependencies: ['Terraform'] },
  { name: 'Terraform', category: 'DevOps', demandScore: 68, growthRate: 20, prerequisites: ['AWS'], dependencies: [] },
  { name: 'Monitoring', category: 'DevOps', demandScore: 62, growthRate: 10, prerequisites: [], dependencies: [] },
  { name: 'Security', category: 'DevOps', demandScore: 79, growthRate: 17, prerequisites: [], dependencies: [] },
];

const seedSkills = async () => {
  await SkillNode.deleteMany({});
  await SkillNode.insertMany(skills);
  console.log('Skills seeded');
};

module.exports = seedSkills;

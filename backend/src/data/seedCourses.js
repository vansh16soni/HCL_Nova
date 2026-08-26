const Course = require('../models/Course');

const courses = [
  { title: 'Python Programming Fundamentals', description: 'Learn Python from scratch with hands-on projects.', topics: ['Python', 'Programming Basics', 'Data Types', 'Functions'], difficulty: 'beginner', prerequisites: [], estimatedHours: 40, skillsGained: ['Python'], learningObjectives: ['Write Python programs', 'Understand data types', 'Use functions'] },
  { title: 'Statistics for Data Science', description: 'Master statistical concepts essential for data science.', topics: ['Statistics', 'Probability', 'Hypothesis Testing', 'Regression'], difficulty: 'intermediate', prerequisites: [], estimatedHours: 45, skillsGained: ['Statistics'], learningObjectives: ['Apply statistical methods', 'Interpret data', 'Make predictions'] },
  { title: 'Machine Learning Fundamentals', description: 'Learn core machine learning algorithms and their applications.', topics: ['Machine Learning', 'Supervised Learning', 'Unsupervised Learning', 'Evaluation'], difficulty: 'intermediate', prerequisites: [], estimatedHours: 50, skillsGained: ['Machine Learning'], learningObjectives: ['Implement ML algorithms', 'Evaluate models', 'Tune hyperparameters'] },
  { title: 'SQL for Data Analysis', description: 'Query and analyze data using SQL.', topics: ['SQL', 'Databases'], difficulty: 'beginner', prerequisites: [], estimatedHours: 25, skillsGained: ['SQL'], learningObjectives: ['Write SQL queries', 'Join tables', 'Aggregate data'] },
  { title: 'Data Visualization Basics', description: 'Communicate insights through charts and dashboards.', topics: ['Data Visualization'], difficulty: 'beginner', prerequisites: [], estimatedHours: 20, skillsGained: ['Data Visualization'], learningObjectives: ['Build charts', 'Design dashboards'] },
  { title: 'HTML & CSS Foundations', description: 'Build the structure and style of modern web pages.', topics: ['HTML', 'CSS'], difficulty: 'beginner', prerequisites: [], estimatedHours: 20, skillsGained: ['HTML', 'CSS'], learningObjectives: ['Structure pages', 'Style with CSS'] },
  { title: 'JavaScript Essentials', description: 'Core JavaScript for interactive web apps.', topics: ['JavaScript'], difficulty: 'beginner', prerequisites: [], estimatedHours: 35, skillsGained: ['JavaScript'], learningObjectives: ['Write JS logic', 'DOM manipulation'] },
  { title: 'React for Front-End Development', description: 'Build component-based UIs with React.', topics: ['React'], difficulty: 'intermediate', prerequisites: [], estimatedHours: 40, skillsGained: ['React'], learningObjectives: ['Build components', 'Manage state'] },
  { title: 'Node.js & Express APIs', description: 'Build backend APIs with Node.js and Express.', topics: ['Node.js'], difficulty: 'intermediate', prerequisites: [], estimatedHours: 35, skillsGained: ['Node.js'], learningObjectives: ['Build REST APIs', 'Connect databases'] },
  { title: 'Linux & Shell Fundamentals', description: 'Command line basics for developers.', topics: ['Linux'], difficulty: 'beginner', prerequisites: [], estimatedHours: 20, skillsGained: ['Linux'], learningObjectives: ['Navigate the shell', 'Manage processes'] },
  { title: 'Docker Essentials', description: 'Containerize applications with Docker.', topics: ['Docker'], difficulty: 'intermediate', prerequisites: [], estimatedHours: 25, skillsGained: ['Docker'], learningObjectives: ['Build images', 'Run containers'] },
  { title: 'Kubernetes Fundamentals', description: 'Orchestrate containers at scale.', topics: ['Kubernetes'], difficulty: 'advanced', prerequisites: [], estimatedHours: 40, skillsGained: ['Kubernetes'], learningObjectives: ['Deploy pods', 'Manage clusters'] },
  { title: 'CI/CD Pipelines', description: 'Automate build, test, and deploy workflows.', topics: ['CI/CD'], difficulty: 'intermediate', prerequisites: [], estimatedHours: 25, skillsGained: ['CI/CD'], learningObjectives: ['Build pipelines', 'Automate deploys'] },
  { title: 'AWS Cloud Practitioner', description: 'Foundational AWS cloud concepts.', topics: ['AWS'], difficulty: 'beginner', prerequisites: [], estimatedHours: 30, skillsGained: ['AWS'], learningObjectives: ['Understand AWS services', 'Deploy basic infra'] },
];

const seedCourses = async () => {
  await Course.deleteMany({});
  await Course.insertMany(courses);
  console.log('Courses seeded');

  // Clear stale learning paths and progress referencing old ObjectIds
  const LearningPath = require('../models/LearningPath');
  const Progress = require('../models/Progress');
  const Profile = require('../models/Profile');
  await LearningPath.deleteMany({});
  await Progress.deleteMany({});
  
  // Reset onboarding complete flag for profiles so they start fresh
  await Profile.updateMany({}, { onboardingComplete: false, completedCourses: [] });
  console.log('Stale paths and progress cleared, profiles reset');
};

module.exports = seedCourses;

const Project = require('../models/Project');

const projects = [
  { title: 'Predictive Analytics Dashboard', description: 'Build a dashboard predicting churn using ML.', difficulty: 'intermediate', prerequisites: ['Python', 'Machine Learning'], estimatedHours: 20, skillsPracticed: ['Python', 'Machine Learning'] },
  { title: 'Full Stack Task Manager', description: 'Build a task manager with React + Node + Mongo.', difficulty: 'intermediate', prerequisites: ['React', 'Node.js'], estimatedHours: 25, skillsPracticed: ['React', 'Node.js'] },
  { title: 'CI/CD Pipeline for a Web App', description: 'Automate build/test/deploy for a sample app.', difficulty: 'intermediate', prerequisites: ['Docker', 'CI/CD'], estimatedHours: 15, skillsPracticed: ['Docker', 'CI/CD'] },
];

const seedProjects = async () => {
  await Project.deleteMany({});
  await Project.insertMany(projects);
  console.log('Projects seeded');
};

module.exports = seedProjects;

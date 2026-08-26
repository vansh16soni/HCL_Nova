require('dotenv').config();
const mongoose = require('mongoose');
const seedCourses = require('./seedCourses');
const seedSkills = require('./seedSkills');
const seedJobs = require('./seedJobs');
const seedProjects = require('./seedProjects');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Starting database seeding...');
    await seedCourses();
    await seedSkills();
    await seedJobs();
    await seedProjects();
    console.log('Seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();

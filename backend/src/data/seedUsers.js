const User = require('../models/User');
const Profile = require('../models/Profile');

const demoUsers = [
  {
    email: 'demo@learnwise.com',
    password: 'password123',
    name: 'Demo Student',
    role: 'user',
    profile: {
      goal: 'Become a Full-Stack Developer',
      targetJob: 'Full-Stack Developer',
      experienceLevel: 'intermediate',
      weeklyHours: 15,
      learningStyle: 'hands-on',
      interests: ['Web Development', 'React', 'Node.js', 'Python'],
      onboardingComplete: true,
      progress: 35
    }
  },
  {
    email: 'admin@learnwise.com',
    password: 'admin12345',
    name: 'Admin User',
    role: 'admin',
    profile: {
      goal: 'Platform Administration & Curriculum Management',
      targetJob: 'Administrator',
      experienceLevel: 'advanced',
      weeklyHours: 20,
      learningStyle: 'theory-first',
      interests: ['System Architecture', 'DevOps', 'Management'],
      onboardingComplete: true,
      progress: 100
    }
  }
];

const seedUsers = async () => {
  for (const item of demoUsers) {
    let user = await User.findOne({ email: item.email });
    if (!user) {
      user = new User({
        email: item.email,
        passwordHash: item.password,
        name: item.name,
        role: item.role
      });
      await user.save();
      console.log('Created demo user:', item.email);
    } else {
      user.name = item.name;
      user.role = item.role;
      user.passwordHash = item.password;
      await user.save();
      console.log('Updated demo user:', item.email);
    }

    let profile = await Profile.findOne({ userId: user._id });
    if (!profile) {
      profile = new Profile({
        userId: user._id,
        ...item.profile
      });
      await profile.save();
      console.log('Created demo profile for:', item.email);
    } else {
      Object.assign(profile, item.profile);
      await profile.save();
      console.log('Updated demo profile for:', item.email);
    }
  }
  console.log('Users & Profiles seeded successfully');
};

module.exports = seedUsers;

const Simulation = require('../models/Simulation');
const Profile = require('../models/Profile');

class SimulatorService {
  async runSimulation(userId, scenario) {
    const profile = await Profile.findOne({ userId });
    if (!profile) throw new Error('Profile not found');

    const timeline = await this.generateTimeline(scenario, profile);
    const salaryProjection = this.generateSalaryProjection(timeline);
    const jobProspects = await this.generateJobProspects(timeline, profile.targetJob);
    const comparisons = await this.generatePathComparisons(profile);

    const simulation = new Simulation({ userId, scenario, timeline, salaryProjection, jobProspects, comparisons });
    await simulation.save();
    return simulation;
  }

  async generateTimeline(scenario, profile) {
    const timeline = [];
    const totalMonths = this.extractTimeframe(scenario) || 6;
    for (let month = 1; month <= totalMonths; month++) {
      const progress = (month / totalMonths) * 100;
      const skillLevel = Math.min(100, progress * 0.8);
      timeline.push({
        month,
        description: this.getMilestoneDescription(month, totalMonths, profile.targetJob),
        skillLevel: Math.round(skillLevel),
        prerequisites: [],
        milestones: this.getMonthMilestones(month, totalMonths),
      });
    }
    return timeline;
  }

  getMilestoneDescription(month, totalMonths, targetJob) {
    const quarter = Math.floor((month - 1) / (totalMonths / 4)) + 1;
    switch (quarter) {
      case 1: return 'Building foundation skills';
      case 2: return 'Learning core concepts';
      case 3: return 'Applying skills to projects';
      case 4: return `Preparing for ${targetJob || 'target'} roles`;
      default: return 'Progressing in learning journey';
    }
  }

  getMonthMilestones(month, totalMonths) {
    const milestones = [];
    if (month === 1) { milestones.push('Set up learning environment', 'Complete introductory module'); }
    if (month === Math.floor(totalMonths / 2)) { milestones.push('Complete half of the curriculum', 'Build first project'); }
    if (month === totalMonths) { milestones.push('Complete all courses', 'Build portfolio project', 'Ready for job applications'); }
    return milestones;
  }

  generateSalaryProjection(timeline) {
    const projection = [];
    const currentYear = new Date().getFullYear();
    const baseSalary = 500000;
    const marketBase = 550000;

    for (let i = 0; i < timeline.length; i++) {
      const year = currentYear + Math.floor(i / 12);
      const monthProgress = (i + 1) / timeline.length;
      projection.push({
        year,
        amount: Math.round(baseSalary + monthProgress * 300000),
        marketAverage: Math.round(marketBase + (i / timeline.length) * 200000),
      });
    }
    return projection;
  }

  async generateJobProspects(timeline, targetJob = '') {
    const JobMarketData = require('../models/JobMarketData');
    const seededJobs = await JobMarketData.find({});
    
    let prospects = [];
    if (seededJobs && seededJobs.length > 0) {
      const targetLower = targetJob ? targetJob.toLowerCase() : '';
      prospects = seededJobs.map(job => {
        let matchMultiplier = 0.6;
        const jobTitleLower = job.jobTitle.toLowerCase();
        
        if (targetLower) {
          if (jobTitleLower === targetLower) {
            matchMultiplier = 1.0;
          } else if (jobTitleLower.includes(targetLower) || targetLower.includes(jobTitleLower)) {
            matchMultiplier = 0.9;
          } else if (
            (jobTitleLower.includes('developer') && targetLower.includes('developer')) ||
            (jobTitleLower.includes('engineer') && targetLower.includes('engineer')) ||
            (jobTitleLower.includes('scientist') && targetLower.includes('scientist')) ||
            (jobTitleLower.includes('manager') && targetLower.includes('manager')) ||
            (jobTitleLower.includes('scholar') && targetLower.includes('scholar'))
          ) {
            matchMultiplier = 0.8;
          }
        }
        
        const baseScore = 70 + Math.floor(Math.random() * 20);
        const matchScore = Math.min(100, Math.round(baseScore * matchMultiplier));
        
        return {
          title: job.jobTitle,
          matchScore,
          salary: `₹${Math.round(job.salaryRange.min / 100000)}-${Math.round(job.salaryRange.max / 100000)} LPA`,
          demand: job.demandScore > 90 ? 'Very High' : job.demandScore > 80 ? 'High' : 'Medium',
          growthRate: job.growthRate || 12
        };
      });
      
      if (targetLower) {
        prospects.sort((a, b) => b.matchScore - a.matchScore);
      }
      prospects = prospects.slice(0, 3);
    }
    
    if (prospects.length === 0) {
      prospects = [
        { title: targetJob || 'Software Developer', matchScore: 85, salary: '₹6-12 LPA', demand: 'High', growthRate: 15 },
        { title: 'System Analyst', matchScore: 70, salary: '₹5-9 LPA', demand: 'Medium', growthRate: 10 },
        { title: 'Project Coordinator', matchScore: 55, salary: '₹4-8 LPA', demand: 'Medium', growthRate: 8 }
      ];
    }

    const progress = timeline.length > 0 ? timeline[timeline.length - 1].skillLevel / 100 : 0;
    return prospects.map((job) => ({ ...job, matchScore: Math.min(100, Math.round(job.matchScore * (0.5 + progress * 0.5))) }));
  }

  async generatePathComparisons() {
    return [
      { name: 'Theory-First', timeToComplete: '6 months', skillsCount: 15, placementRate: 80, avgSalary: '₹10 LPA', isRecommended: true, description: 'Build strong theoretical foundation first' },
      { name: 'Project-Based', timeToComplete: '5 months', skillsCount: 12, placementRate: 85, avgSalary: '₹9.5 LPA', isRecommended: false, description: 'Learn by building real projects' },
      { name: 'Career-Focused', timeToComplete: '7 months', skillsCount: 18, placementRate: 90, avgSalary: '₹12 LPA', isRecommended: false, description: 'Optimized for specific career roles' },
    ];
  }

  extractTimeframe(scenario) {
    const match = scenario.match(/(\d+)\s*(?:month|year|yr)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      return scenario.toLowerCase().includes('year') ? num * 12 : num;
    }
    return 6;
  }
}

module.exports = new SimulatorService();

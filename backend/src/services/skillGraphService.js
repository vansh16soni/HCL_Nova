const SkillNode = require('../models/SkillGraph');
const Profile = require('../models/Profile');

class SkillGraphService {
  async getSkillGraph(userId) {
    const profile = await Profile.findOne({ userId });
    if (!profile) throw new Error('Profile not found');

    const relevantSkills = await this.getRelevantSkills(profile.targetJob);
    const userSkills = profile.currentSkills || [];

    // Find skills gained from completed courses in user's active learning path
    const completedSkillNames = new Set();
    try {
      const LearningPath = require('../models/LearningPath');
      const Course = require('../models/Course');
      const activePath = await LearningPath.findOne({ userId, status: 'active' });
      if (activePath && activePath.courses) {
        const completedCourses = activePath.courses.filter(c => c.status === 'completed');
        if (completedCourses.length > 0) {
          const completedCourseIds = completedCourses.map(c => c.courseId);
          
          // 1. Process ObjectId courseIds
          const validObjectIds = completedCourseIds.filter(id => /^[0-9a-fA-F]{24}$/.test(id.toString()));
          const coursesData = validObjectIds.length > 0 ? await Course.find({ _id: { $in: validObjectIds } }) : [];
          coursesData.forEach(c => {
            (c.skillsGained || []).forEach(s => {
              completedSkillNames.add(s.toLowerCase());
            });
          });

          // 2. Process string courseIds (fallback mock items)
          const stringIds = completedCourseIds.filter(id => !/^[0-9a-fA-F]{24}$/.test(id.toString()));
          for (const sId of stringIds) {
            const idStr = sId.toString();
            if (idStr.startsWith('course-')) {
              const skillNameRaw = idStr.replace('course-', '').replace(/-/g, ' ');
              completedSkillNames.add(skillNameRaw.toLowerCase());
            }
          }
        }
      }
    } catch (err) {
      console.error('Failed to resolve completed path skills:', err.message);
    }

    const nodes = await this.buildNodes(relevantSkills, userSkills, completedSkillNames);
    const edges = await this.buildEdges(relevantSkills, userId);

    return {
      nodes, edges,
      currentSkills: userSkills.map((s) => s.name || s),
      targetJob: profile.targetJob,
      progress: profile.progress || 0,
    };
  }

  async buildNodes(skills, userSkills, completedSkillNames = new Set()) {
    const userSkillNames = userSkills.map((s) => s.name || s);
    const userSkillLevels = {};
    userSkills.forEach((s) => { userSkillLevels[s.name || s] = s.level || 50; });

    const nodes = [];
    for (const skillName of skills) {
      const isLearned = userSkillNames.some(s => s.toLowerCase() === skillName.toLowerCase()) || 
                       completedSkillNames.has(skillName.toLowerCase());
      const status = isLearned ? 'learned' : 'to-learn';
      const level = isLearned ? (userSkillLevels[skillName] || 100) : 0;

      const node = await SkillNode.findOne({ name: skillName });
      if (node) {
        nodes.push({
          id: node._id || skillName, name: node.name, category: node.category || 'General',
          demandScore: node.demandScore || 50, growthRate: node.growthRate || 0,
          status,
          level,
          prerequisites: node.prerequisites || [], dependencies: node.dependencies || [],
          alternatives: node.alternatives || [],
        });
      } else {
        nodes.push({
          id: skillName, name: skillName, category: 'General', demandScore: 50, growthRate: 0,
          status,
          level,
          prerequisites: [], dependencies: [], alternatives: [],
        });
      }
    }
    return nodes;
  }

  getSkillStatus(skillName, userSkills) {
    return userSkills.includes(skillName) ? 'learned' : 'to-learn';
  }

  async buildEdges(skills, userId) {
    const edges = [];
    
    // 1. Load database-seeded edges
    for (const skillName of skills) {
      const node = await SkillNode.findOne({ name: skillName });
      if (node && node.prerequisites) {
        for (const prereq of node.prerequisites) {
          if (skills.includes(prereq)) {
            edges.push({ source: prereq, target: skillName, type: 'prerequisite' });
          }
        }
      }
    }

    // 2. Load dynamic edges from active path
    try {
      const LearningPath = require('../models/LearningPath');
      const Course = require('../models/Course');
      const activePath = await LearningPath.findOne({ userId, status: 'active' });
      if (activePath && activePath.courses) {
        const sortedCourses = [...activePath.courses].sort((a, b) => a.order - b.order);
        const courseIds = sortedCourses.map(c => c.courseId);
        const validObjectIds = courseIds.filter(id => /^[0-9a-fA-F]{24}$/.test(id.toString()));
        const coursesData = validObjectIds.length > 0 ? await Course.find({ _id: { $in: validObjectIds } }) : [];
         
        const courseSkillsMap = {};
        coursesData.forEach(c => {
          courseSkillsMap[c._id.toString()] = c.skillsGained || [];
        });

        sortedCourses.forEach(sc => {
          const key = sc.courseId.toString();
          if (!courseSkillsMap[key]) {
            const skillName = key.replace('course-', '').replace(/-/g, ' ');
            const formatted = skillName.replace(/\b\w/g, c => c.toUpperCase());
            courseSkillsMap[key] = [formatted];
          }
        });

        let previousSkills = [];
        for (const sc of sortedCourses) {
          const currentSkills = courseSkillsMap[sc.courseId.toString()] || [];
          for (const prev of previousSkills) {
            for (const curr of currentSkills) {
              if (prev !== curr && skills.includes(prev) && skills.includes(curr)) {
                // Avoid duplicates
                const exists = edges.some(e => e.source === prev && e.target === curr);
                if (!exists) {
                  edges.push({ source: prev, target: curr, type: 'prerequisite' });
                }
              }
            }
          }
          if (currentSkills.length > 0) {
            previousSkills = currentSkills;
          }
        }
      }
    } catch (err) {
      console.error('Failed to build dynamic edges:', err.message);
    }

    return edges;
  }

  async getRelevantSkills(jobTitle) {
    try {
      const backwardLearningService = require('./backwardLearningService');
      const skillData = await backwardLearningService.getRequiredSkillsForJob(jobTitle);
      return [...(skillData.required || []), ...(skillData.recommended || [])];
    } catch (err) {
      console.error('Failed to query dynamic skills, using fallback:', err.message);
      return ['Python', 'Problem Solving', 'Communication'];
    }
  }

  async findPathBetweenSkills(fromSkill, toSkill) {
    const nodes = await SkillNode.find();
    const graph = this.buildGraph(nodes);

    const queue = [[fromSkill]];
    const visited = new Set([fromSkill]);

    while (queue.length > 0) {
      const path = queue.shift();
      const last = path[path.length - 1];
      if (last === toSkill) return path;

      const neighbors = graph[last] || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      }
    }
    return [];
  }

  buildGraph(nodes) {
    const graph = {};
    for (const node of nodes) {
      if (!graph[node.name]) graph[node.name] = [];
      if (node.prerequisites) {
        for (const prereq of node.prerequisites) {
          if (!graph[prereq]) graph[prereq] = [];
          graph[prereq].push(node.name);
        }
      }
    }
    return graph;
  }

  async identifyGaps(userId) {
    const profile = await Profile.findOne({ userId });
    if (!profile) throw new Error('Profile not found');

    const requiredSkills = await this.getRelevantSkills(profile.targetJob);
    const currentSkills = profile.currentSkills.map((s) => s.name || s);

    const gaps = [];
    for (const skill of requiredSkills) {
      if (!currentSkills.includes(skill)) {
        const node = await SkillNode.findOne({ name: skill });
        gaps.push({
          skill, priority: 'high', required: true,
          prerequisites: node ? node.prerequisites : [],
          estimatedHours: 20, demandScore: node ? node.demandScore : 50,
        });
      }
    }
    return gaps;
  }
}

module.exports = new SkillGraphService();

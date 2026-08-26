const Diagnosis = require('../models/Diagnosis');
const Mistake = require('../models/Mistake');
const LearningPath = require('../models/LearningPath');
const Course = require('../models/Course');
const aiService = require('./aiService');
const logger = require('../utils/logger');

// Uses Unified AI Service (Gemini/OpenAI/mock fallback).
class LearningDoctorService {
  hasAI() {
    return aiService.hasOpenAI() || aiService.hasGemini();
  }

  async callAI(prompt) {
    return aiService.callAI(prompt);
  }

  async diagnoseProblem(userId, problemDescription) {
    const symptoms = await this.extractSymptoms(problemDescription);
    const rootCause = await this.identifyRootCause(problemDescription, symptoms);
    const fixPlan = await this.generateFixPlan(rootCause, symptoms);
    const recommendations = await this.getRecommendations(rootCause);

    const diagnosis = new Diagnosis({
      userId,
      problemDescription,
      rootCause,
      symptoms,
      fixPlan: fixPlan.map((step) => ({ step, completed: false })),
      recommendations,
    });

    await diagnosis.save();

    // Dynamically adapt active learning path by inserting remedial content
    try {
      const activePath = await LearningPath.findOne({ userId, status: 'active' });
      if (activePath) {
        let insertIndex = 1;
        const currentInProgIdx = activePath.courses.findIndex(c => c.status === 'in-progress');
        if (currentInProgIdx !== -1) {
          insertIndex = activePath.courses[currentInProgIdx].order + 1;
        } else {
          const firstPendingIdx = activePath.courses.findIndex(c => c.status === 'pending');
          if (firstPendingIdx !== -1) {
            insertIndex = activePath.courses[firstPendingIdx].order;
          }
        }

        let remedialCourseId = 'course-remedial-foundation';
        let remedialTitle = 'Remedial Foundations';
        let remedialDesc = 'Revisit core foundational concepts to resolve learning blockers.';

        const causeLower = rootCause.toLowerCase();
        if (causeLower.includes('recursion')) {
          remedialCourseId = 'course-recursion-deep-dive';
          remedialTitle = 'Remedial Lab: Recursion Deep Dive';
          remedialDesc = 'Visualize recursion trees, step through execution stacks, and build tree traversals.';
        } else if (causeLower.includes('graph')) {
          remedialCourseId = 'course-graph-fundamentals';
          remedialTitle = 'Remedial Lab: Graph Algorithm Basics';
          remedialDesc = 'Review DFS/BFS graph representations and solve foundational traversal exercises.';
        } else if (causeLower.includes('dynamic') || causeLower.includes('decomposition') || causeLower.includes('dp')) {
          remedialCourseId = 'course-dp-decomposition';
          remedialTitle = 'Remedial Lab: DP Subproblem Decomposition';
          remedialDesc = 'Master the transition from recursion to memoization and bottom-up DP arrays.';
        }

        const alreadyExists = activePath.courses.some(c => c.courseId.toString() === remedialCourseId || c.courseId === remedialCourseId);
        if (!alreadyExists) {
          // Shift orders of subsequent courses
          activePath.courses.forEach(c => {
            if (c.order >= insertIndex) c.order++;
          });

          let course = await Course.findOne({ id: remedialCourseId });
          if (!course) {
            course = new Course({
              id: remedialCourseId,
              title: remedialTitle,
              description: remedialDesc,
              skillsGained: [remedialTitle.split(':')[1]?.trim() || 'Problem Solving'],
              difficulty: 'beginner',
              estimatedHours: 10,
              prerequisites: []
            });
            await course.save();
          }

          activePath.courses.push({
            courseId: course._id || course.id,
            order: insertIndex,
            status: 'pending'
          });

          activePath.courses.sort((a, b) => a.order - b.order);
          activePath.estimatedTotalHours += 10;
          await activePath.save();
        }
      }
    } catch (err) {
      logger.error('Failed to insert remedial course into active path: ' + err.message);
    }

    return diagnosis;
  }

  async extractSymptoms(problemDescription) {
    const prompt = `Analyze this learning problem and extract specific symptoms.\nProblem: "${problemDescription}"\nReturn ONLY a JSON array of short symptom strings, nothing else.`;
    const aiResult = await this.callAI(prompt);
    if (aiResult) {
      try {
        return JSON.parse(aiResult);
      } catch (e) { /* fall through */ }
    }
    return this.extractKeywords(problemDescription);
  }

  async identifyRootCause(problemDescription, symptoms) {
    const patterns = {
      graph: 'Weak Recursion Understanding',
      recursion: 'Difficulty Tracing Recursive Calls',
      'dynamic programming': 'Problem Decomposition Weakness',
      algorithms: 'Algorithm Design and Analysis Gap',
      'data structures': 'Data Structure Implementation Skills',
      python: 'Python Programming Fundamentals Gap',
      sql: 'Query Logic Understanding',
      statistics: 'Statistical Reasoning Gap',
      'machine learning': 'ML Mathematics Foundation Gap',
    };

    const description = problemDescription.toLowerCase();
    for (const [keyword, cause] of Object.entries(patterns)) {
      if (description.includes(keyword)) return cause;
    }

    const prompt = `Based on this learning problem and symptoms, identify the root cause in one sentence.\nProblem: "${problemDescription}"\nSymptoms: ${JSON.stringify(symptoms)}`;
    const aiResult = await this.callAI(prompt);
    return aiResult || 'Fundamental Concept Understanding Gap';
  }

  async generateFixPlan(rootCause, symptoms) {
    const fixPlanMap = {
      'Weak Recursion Understanding': [
        'Start with Recursion Visualization tool',
        'Practice simple recursive problems (factorial, fibonacci)',
        'Practice Tree Traversals (pre-order, in-order, post-order)',
        'Build Graph Implementation from scratch',
        'Apply to Real Problems (DFS, BFS, backtracking)',
      ],
      'Difficulty Tracing Recursive Calls': [
        'Use a debugger to step through recursive calls',
        'Draw recursion trees on paper',
        'Practice with small inputs first',
        'Implement recursive solutions iteratively',
        'Study common recursion patterns',
      ],
      'Problem Decomposition Weakness': [
        'Learn to identify subproblems',
        'Practice with classic DP problems',
        'Study state definition patterns',
        'Implement from bottom-up approach',
        'Review solutions to understand decomposition',
      ],
    };

    for (const [key, plan] of Object.entries(fixPlanMap)) {
      if (rootCause.includes(key) || key.includes(rootCause)) return plan;
    }

    const prompt = `Generate a 5-step fix plan for this learning problem.\nRoot Cause: ${rootCause}\nSymptoms: ${JSON.stringify(symptoms)}\nReturn ONLY a JSON array of 5 short actionable steps.`;
    const aiResult = await this.callAI(prompt);
    if (aiResult) {
      try {
        return JSON.parse(aiResult);
      } catch (e) { /* fall through */ }
    }

    return [
      'Review fundamental concepts',
      'Practice with guided exercises',
      'Get help from learning resources',
      'Apply to real problems',
      'Review and reinforce understanding',
    ];
  }

  async getRecommendations(rootCause) {
    const recommendations = [
      { title: 'Interactive Problem Solving Platform', type: 'tool', url: '#', description: 'Practice with instant feedback' },
      { title: 'Peer Learning Community', type: 'community', url: '#', description: 'Connect with other learners' },
      { title: 'AI Tutor Assistance', type: 'tutor', url: '#', description: 'Get personalized help 24/7' },
    ];

    if (/recursion/i.test(rootCause)) {
      recommendations.push({ title: 'Recursion Visualizer', type: 'tool', url: '#', description: 'Visualize recursive calls step by step' });
    }
    if (/graph/i.test(rootCause)) {
      recommendations.push({ title: 'Graph Algorithms Course', type: 'course', url: '#', description: 'Master graph algorithms with hands-on practice' });
    }
    return recommendations;
  }

  extractKeywords(text) {
    const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'with', 'without', 'by']);
    return text.split(' ')
      .map((w) => w.toLowerCase().replace(/[^a-z]/g, ''))
      .filter((w) => w.length > 3 && !commonWords.has(w))
      .slice(0, 5);
  }

  async trackMistake(userId, mistakeData) {
    const mistake = new Mistake({
      userId,
      topic: mistakeData.topic,
      mistakeType: mistakeData.mistakeType,
      description: mistakeData.description,
      correctApproach: mistakeData.correctApproach,
      category: mistakeData.category || 'general',
    });
    await mistake.save();

    const recentMistakes = await Mistake.find({
      userId, createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    });

    return { mistake, patterns: this.analyzeMistakePatterns(recentMistakes) };
  }

  analyzeMistakePatterns(mistakes) {
    const topics = {};
    for (const mistake of mistakes) topics[mistake.topic] = (topics[mistake.topic] || 0) + 1;

    let maxTopic = '';
    let maxCount = 0;
    for (const [topic, count] of Object.entries(topics)) {
      if (count > maxCount) { maxCount = count; maxTopic = topic; }
    }

    return {
      totalMistakes: mistakes.length,
      topTopic: maxTopic,
      topTopicCount: maxCount,
      recommendation: maxCount > 5 ? `Focus on ${maxTopic} - you're making consistent mistakes here` : 'Keep practicing!',
    };
  }
}

module.exports = new LearningDoctorService();

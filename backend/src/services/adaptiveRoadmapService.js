const LearningPath = require('../models/LearningPath');
const Course = require('../models/Course');
const Progress = require('../models/Progress');

class AdaptiveRoadmapService {
  async adaptRoadmap(userId, pathId, recentProgress = {}) {
    const path = await LearningPath.findById(pathId);
    if (!path) throw new Error('Learning path not found');

    // Update the status of the course in path.courses and upsert Progress document
    if (recentProgress && recentProgress.courseId) {
      const course = path.courses.find(c => (c.courseId || c._id || c)?.toString() === recentProgress.courseId.toString());
      if (course) {
        course.status = recentProgress.status === 'completed' ? 'completed' : recentProgress.status === 'in-progress' ? 'in-progress' : 'pending';
      }

      const mappedStatus = recentProgress.status === 'completed' ? 'completed' : recentProgress.status === 'in-progress' ? 'in-progress' : 'not-started';
      const percentage = mappedStatus === 'completed' ? 100 : mappedStatus === 'in-progress' ? 50 : 0;
      
      await Progress.findOneAndUpdate(
        { userId, pathId, courseId: recentProgress.courseId },
        { 
          status: mappedStatus, 
          completionPercentage: percentage,
          completedAt: mappedStatus === 'completed' ? new Date() : null,
          lastAccessed: new Date()
        },
        { upsert: true, new: true }
      );

      const completedCount = path.courses.filter(c => c.status === 'completed').length;
      path.progress = path.courses.length > 0 ? Math.round((completedCount / path.courses.length) * 100) : 0;
      
      await path.save();
    }

    const updates = {};

    const paceFactor = this.calculatePaceFactor(recentProgress);
    if (paceFactor < 0.7) {
      updates.paceAdjusted = true;
      updates.estimatedTotalHours = Math.round(path.estimatedTotalHours * 1.2);
      updates.courses = this.simplifyPath(path.courses);
    }

    const stuckTopics = this.detectStuckTopics(recentProgress);
    if (stuckTopics.length > 0) {
      updates.hasRemedial = true;
      updates.remedialCourses = await this.getRemedialCourses(stuckTopics);
      updates.courses = this.insertRemedialPath(updates.courses || path.courses, updates.remedialCourses);
    }

    const missingPrereqs = await this.verifyPrerequisites(path.courses);
    if (missingPrereqs.length > 0) {
      updates.hasMissingPrereqs = true;
      updates.courses = this.prependPrerequisites(updates.courses || path.courses, missingPrereqs);
    }

    if (Object.keys(updates).length > 0) {
      path.courses = updates.courses || path.courses;
      path.estimatedTotalHours = updates.estimatedTotalHours || path.estimatedTotalHours;
      await path.save();
      updates.adaptedAt = new Date();
    }

    return { path, updates, message: this.generateAdaptationMessage(updates) };
  }

  calculatePaceFactor(progress) {
    const expectedProgress = (progress.daysElapsed || 0) / (progress.totalDays || 1) * 100;
    const actualProgress = progress.completionPercentage || 0;
    return actualProgress / (expectedProgress || 1);
  }

  detectStuckTopics(progress) {
    const stuckTopics = [];
    const threshold = 1.5;
    for (const topic of progress.topics || []) {
      if (topic.timeSpent > topic.expectedTime * threshold) stuckTopics.push(topic.id);
    }
    return stuckTopics;
  }

  async getRemedialCourses(topics) {
    const courses = [];
    for (const topic of topics) {
      const course = await Course.findOne({ topics: { $in: [topic] }, difficulty: 'beginner' });
      if (course) courses.push({ ...course.toObject(), isRemedial: true });
    }
    return courses;
  }

  simplifyPath(courses) {
    return courses.filter((c) => c.isCore !== false);
  }

  async verifyPrerequisites(courses) {
    const missing = [];
    const courseIds = courses.map((c) => (c.courseId || c._id || c)?.toString());

    for (const course of courses) {
      const courseData = await Course.findById(course.courseId || course._id || course).catch(() => null);
      if (courseData && courseData.prerequisites) {
        for (const prereq of courseData.prerequisites) {
          if (!courseIds.includes(prereq.toString())) missing.push({ courseId: course._id, missingPrereq: prereq });
        }
      }
    }
    return missing;
  }

  insertRemedialPath(courses, remedialCourses) {
    const result = [...courses];
    const insertIndex = courses.findIndex((c) =>
      c.topics && c.topics.some((t) => remedialCourses.some((r) => (r.topics || []).includes(t))));
    if (insertIndex > -1) result.splice(insertIndex, 0, ...remedialCourses);
    else result.unshift(...remedialCourses);
    return result;
  }

  prependPrerequisites(courses, missingPrereqs) {
    const result = [...courses];
    const missingCourses = missingPrereqs.map((p) => ({ courseId: p.missingPrereq, isPrerequisite: true }));
    result.unshift(...missingCourses);
    return result;
  }

  generateAdaptationMessage(updates) {
    const messages = [];
    if (updates.paceAdjusted) messages.push("We've adjusted the pace to match your learning speed.");
    if (updates.hasRemedial) messages.push("We've added remedial courses for topics you're struggling with.");
    if (updates.hasMissingPrereqs) messages.push("We've added missing prerequisites to ensure you have the right foundation.");
    return messages.length > 0 ? messages.join(' ') : 'Your path is on track! Keep up the good work.';
  }
}

module.exports = new AdaptiveRoadmapService();

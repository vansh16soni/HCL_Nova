const User = require('../models/User');
const Profile = require('../models/Profile');
const LearningPath = require('../models/LearningPath');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const Simulation = require('../models/Simulation');
const Diagnosis = require('../models/Diagnosis');
const Mistake = require('../models/Mistake');
const Feedback = require('../models/Feedback');
const MultiplePath = require('../models/MultiplePath');
const logger = require('../utils/logger');

class AdminController {
  // 1. Get all users with comprehensive learning path & course details
  async getUsers(req, res) {
    try {
      const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });

      const usersWithDetails = await Promise.all(
        users.map(async (user) => {
          const profile = await Profile.findOne({ userId: user._id });
          const learningPaths = await LearningPath.find({ userId: user._id }).sort({ createdAt: -1 });
          const progressRecords = await Progress.find({ userId: user._id }).sort({ updatedAt: -1 });
          const simulationCount = await Simulation.countDocuments({ userId: user._id });
          const diagnosisCount = await Diagnosis.countDocuments({ userId: user._id });

          // Compute course learning statistics
          const completedCourses = progressRecords.filter(p => p.status === 'completed');
          const inProgressCourses = progressRecords.filter(p => p.status === 'in-progress');
          const totalTimeSpent = progressRecords.reduce((acc, curr) => acc + (curr.timeSpent || 0), 0);

          // Compute learning path statistics
          const activePath = learningPaths.find(p => p.status === 'active' || p.isActive) || learningPaths[0] || null;
          const completedPaths = learningPaths.filter(p => p.status === 'completed' || p.progress === 100);

          return {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            createdAt: user.createdAt,
            lastLogin: user.lastLogin,
            profile: profile || {
              goal: 'Not configured',
              targetJob: 'Not configured',
              experienceLevel: 'beginner',
              weeklyHours: 10,
              learningStyle: 'visual',
              currentSkills: [],
              targetSkills: [],
              progress: 0,
              onboardingComplete: false
            },
            learningSummary: {
              totalPaths: learningPaths.length,
              completedPathsCount: completedPaths.length,
              activePath: activePath ? {
                id: activePath._id,
                name: activePath.name,
                targetJob: activePath.targetJob,
                pathType: activePath.pathType,
                progress: activePath.progress,
                status: activePath.status,
                estimatedTotalHours: activePath.estimatedTotalHours,
                currentMilestone: activePath.currentMilestone,
                milestonesTotal: (activePath.milestones || []).length,
                milestonesAchieved: (activePath.milestones || []).filter(m => m.achieved).length,
                milestones: activePath.milestones || [],
                courses: activePath.courses || [],
                projects: activePath.projects || []
              } : null,
              allPaths: learningPaths.map(lp => ({
                id: lp._id,
                name: lp.name,
                targetJob: lp.targetJob,
                pathType: lp.pathType,
                progress: lp.progress,
                status: lp.status,
                estimatedTotalHours: lp.estimatedTotalHours,
                currentMilestone: lp.currentMilestone,
                milestonesTotal: (lp.milestones || []).length,
                milestonesAchieved: (lp.milestones || []).filter(m => m.achieved).length,
                milestones: lp.milestones || [],
                courses: lp.courses || [],
                projects: lp.projects || []
              })),
              coursesCount: {
                totalEnrolled: progressRecords.length,
                completed: completedCourses.length,
                inProgress: inProgressCourses.length,
                totalHoursLearned: totalTimeSpent
              },
              progressRecords: progressRecords.map(pr => ({
                id: pr._id,
                courseId: pr.courseId,
                status: pr.status,
                completionPercentage: pr.completionPercentage,
                timeSpent: pr.timeSpent,
                assessmentScore: pr.assessmentScore,
                completedAt: pr.completedAt,
                lastAccessed: pr.lastAccessed
              })),
              activityCount: {
                simulations: simulationCount,
                diagnoses: diagnosisCount
              }
            }
          };
        })
      );

      res.json({ success: true, data: usersWithDetails });
    } catch (error) {
      logger.error(`Error in admin getUsers: ${error.message}`);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 2. Get single user deep-dive details
  async getUserDetail(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id).select('-passwordHash');
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      const profile = await Profile.findOne({ userId: id });
      const learningPaths = await LearningPath.find({ userId: id }).sort({ createdAt: -1 });
      const progressRecords = await Progress.find({ userId: id }).sort({ updatedAt: -1 });
      const simulations = await Simulation.find({ userId: id }).sort({ createdAt: -1 });
      const diagnoses = await Diagnosis.find({ userId: id }).sort({ createdAt: -1 });
      const mistakes = await Mistake.find({ userId: id }).sort({ createdAt: -1 });

      res.json({
        success: true,
        data: {
          user,
          profile,
          learningPaths,
          progressRecords,
          simulations,
          diagnoses,
          mistakes
        }
      });
    } catch (error) {
      logger.error(`Error in admin getUserDetail: ${error.message}`);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 3. Delete user & cascade cleanup of associated learner data
  async deleteUser(req, res) {
    try {
      const { id } = req.params;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      // Safeguard: Prevent admin from accidentally deleting their current logged-in account
      if (req.user && req.user._id && req.user._id.toString() === id.toString()) {
        return res.status(400).json({ 
          success: false, 
          message: 'Cannot delete your own active Admin account. Another admin must perform this action.' 
        });
      }

      // Cascade delete all associated learner documents
      await Promise.all([
        User.findByIdAndDelete(id),
        Profile.deleteMany({ userId: id }),
        LearningPath.deleteMany({ userId: id }),
        Progress.deleteMany({ userId: id }),
        Simulation.deleteMany({ userId: id }),
        Diagnosis.deleteMany({ userId: id }),
        Mistake.deleteMany({ userId: id }),
        Feedback.deleteMany({ userId: id }),
        MultiplePath.deleteMany({ userId: id })
      ]);

      logger.info(`Admin ${req.user?.email || 'admin'} deleted user ${user.email} (${id}) and all associated records.`);
      res.json({ success: true, message: `User ${user.email} and all associated data successfully deleted.` });
    } catch (error) {
      logger.error(`Error in admin deleteUser: ${error.message}`);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 4. Update user role
  async updateUserRole(req, res) {
    try {
      const { role } = req.body;
      if (!['user', 'admin'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid role. Allowed values: user, admin' });
      }

      const user = await User.findByIdAndUpdate(
        req.params.id, 
        { role }, 
        { new: true }
      ).select('-passwordHash');

      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      res.json({ success: true, message: `Role updated to ${role}`, data: user });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 5. System Analytics
  async getAnalytics(req, res) {
    try {
      const [userCount, courseCount, pathCount, completedPathCount] = await Promise.all([
        User.countDocuments(),
        Course.countDocuments(),
        LearningPath.countDocuments(),
        LearningPath.countDocuments({ $or: [{ status: 'completed' }, { progress: 100 }] })
      ]);

      const adminCount = await User.countDocuments({ role: 'admin' });
      const studentCount = await User.countDocuments({ role: 'user' });

      // Recent users
      const recentUsers = await User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(5);

      res.json({
        success: true,
        data: {
          userCount,
          studentCount,
          adminCount,
          courseCount,
          pathCount,
          completedPathCount,
          completionRate: pathCount > 0 ? Math.round((completedPathCount / pathCount) * 100) : 0,
          recentUsers
        }
      });
    } catch (error) {
      logger.error(`Error in admin getAnalytics: ${error.message}`);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Course management endpoints (retained)
  async getCourses(req, res) {
    try {
      const courses = await Course.find();
      res.json({ success: true, data: courses });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async addCourse(req, res) {
    try {
      const course = new Course(req.body);
      await course.save();
      res.status(201).json({ success: true, data: course });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateCourse(req, res) {
    try {
      const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
      res.json({ success: true, data: course });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteCourse(req, res) {
    try {
      await Course.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Course deleted' });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async bulkUpload(req, res) {
    try {
      const courses = await Course.insertMany(req.body.courses || []);
      res.status(201).json({ success: true, data: courses });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new AdminController();

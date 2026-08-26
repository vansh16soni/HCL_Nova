const Course = require('../models/Course');
const User = require('../models/User');

class AdminController {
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

  async getUsers(req, res) {
    try {
      const users = await User.find().select('-passwordHash');
      res.json({ success: true, data: users });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateUserRole(req, res) {
    try {
      const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-passwordHash');
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      res.json({ success: true, data: user });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getAnalytics(req, res) {
    try {
      const userCount = await User.countDocuments();
      const courseCount = await Course.countDocuments();
      res.json({ success: true, data: { userCount, courseCount } });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new AdminController();

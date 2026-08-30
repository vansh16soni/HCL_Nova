const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const adminOnly = require('../middleware/adminOnly');

// All admin routes require admin role authentication
router.use(adminOnly);

// User & Learning Trackers
router.get('/users', (req, res) => adminController.getUsers(req, res));
router.get('/users/:id', (req, res) => adminController.getUserDetail(req, res));
router.delete('/users/:id', (req, res) => adminController.deleteUser(req, res));
router.put('/users/:id/role', (req, res) => adminController.updateUserRole(req, res));

// System Analytics
router.get('/analytics', (req, res) => adminController.getAnalytics(req, res));

// Courses Management
router.get('/courses', (req, res) => adminController.getCourses(req, res));
router.post('/courses', (req, res) => adminController.addCourse(req, res));
router.put('/courses/:id', (req, res) => adminController.updateCourse(req, res));
router.delete('/courses/:id', (req, res) => adminController.deleteCourse(req, res));
router.post('/courses/bulk', (req, res) => adminController.bulkUpload(req, res));

module.exports = router;

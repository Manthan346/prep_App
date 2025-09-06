import express from 'express';
import {
  getAllStudents,
  getStudentDashboard,
  getStudentResults,
  getStudentPerformance
} from '../controllers/studentController.js';
import { authenticate, teacherOrAdmin } from '../middleware/auth.js';

const router = express.Router();

// All routes protected by authentication
router.use(authenticate);

// GET /api/dashboard/student/ - List all students (for MarksEntryModal.jsx)
router.get('/', getAllStudents);

// GET /api/dashboard/student/dashboard - Dashboard data for authenticated student
router.get('/dashboard', getStudentDashboard);

// GET /api/dashboard/student/results - Test results for authenticated student
router.get('/results', getStudentResults); // ACCESSIBLE by student

// GET /api/dashboard/student/performance - Performance for authenticated student (without teacherOrAdmin guard)
router.get('/performance', async (req, res) => {
  try {
    req.params = { id: req.user.id }; // Use id string from authenticate middleware
    await getStudentPerformance(req, res);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching performance data' });
  }
});

// GET /api/dashboard/student/:id/performance - Performance of student by ID (TEACHER/ADMIN only)
router.get('/performance/:id', teacherOrAdmin, getStudentPerformance);

export default router;

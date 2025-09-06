import express from 'express';
import { 
  getAllStudents, 
  getStudentDashboard, 
  getStudentResults, 
  getStudentPerformance 
} from '../controllers/studentController.js';
import { authenticate,  teacherOrAdmin } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// Routes matching frontend expectations
router.get('/', getAllStudents);  // MarksEntryModal.jsx expects this endpoint
router.get('/dashboard/student/:id',  getStudentDashboard);
router.get('/results',  getStudentResults);
router.get('/:id/performance', teacherOrAdmin, getStudentPerformance);

export default router;

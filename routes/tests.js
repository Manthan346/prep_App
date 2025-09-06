import express from 'express';
import { body } from 'express-validator';
import {
  getAllTests,
  getTestById,
  createTest,
  updateTest,
  deleteTest,
  getTestResults,
  addTestMarks
} from '../controllers/testController.js';
import { authenticate, teacherOrAdmin } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

router.use(authenticate);

const testValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('subject')
    .isMongoId()
    .withMessage('Valid subject ID is required'),
  body('testType')
    .isIn(['quiz', 'midterm', 'final', 'assignment'])
    .withMessage('Test type must be quiz, midterm, final, or assignment'),
  body('maxMarks')
    .isInt({ min: 1, max: 1000 })
    .withMessage('Max marks must be between 1 and 1000'),
  body('passingMarks')
    .isInt({ min: 0 })
    .withMessage('Passing marks must be a positive integer'),
  body('testDate')
    .isISO8601()
    .withMessage('Valid test date is required'),
  body('duration')
    .optional()
    .isInt({ min: 1, max: 300 })
    .withMessage('Duration must be between 1 and 300 minutes')
];

// GET - Get all tests (accessible to authenticated users, including students)
router.get('/', getAllTests);

// GET - Get test by ID
router.get('/:id', getTestById);

// POST - Create new test (teacher or admin only)
router.post('/', teacherOrAdmin, testValidation, handleValidationErrors, createTest);

// PUT - Update test (teacher or admin only)
router.put('/:id', teacherOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subject, testType, maxMarks, passingMarks, testDate, duration, description, instructions } = req.body;

    const test = await Test.findById(id);
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // Teachers only update their own tests
    if (req.user.role === 'teacher' && test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only update your own tests' });
    }

    // Verify subject exists and permissions
    if (subject && subject !== test.subject.toString()) {
      const subjectDoc = await Subject.findById(subject);
      if (!subjectDoc) {
        return res.status(404).json({ message: 'Subject not found' });
      }

      if (req.user.role === 'teacher' && !req.user.subjects.includes(subject)) {
        return res.status(403).json({ message: 'You can only create tests for your subjects' });
      }
    }

    const updateData = {
      title,
      subject,
      testType,
      maxMarks: parseInt(maxMarks),
      passingMarks: parseInt(passingMarks),
      testDate,
      duration: duration ? parseInt(duration) : test.duration,
      description,
      instructions,
    };

    const updatedTest = await Test.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
    .populate('subject', 'name code')
    .populate('createdBy', 'name');

    res.json({
      message: 'Test updated successfully',
      test: updatedTest,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: 'Validation failed', errors });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid ID format' });
    }
    res.status(500).json({
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// DELETE - Delete test (teacher or admin only)
router.delete('/:id', teacherOrAdmin, deleteTest);

// Test results routes - teacher or admin only
router.get('/:id/results', teacherOrAdmin, getTestResults);
router.post('/:id/marks', teacherOrAdmin, addTestMarks);

export default router;

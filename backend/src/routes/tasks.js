const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const tasksController = require('../controllers/tasksController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

const taskValidation = [
  body('title').trim().notEmpty().withMessage('Title is required.').isLength({ max: 200 }),
  body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Invalid status.'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority.'),
  body('due_date').optional({ nullable: true, checkFalsy: true }).isDate().withMessage('Invalid date format.'),
];

router.get('/', tasksController.getTasks);
router.get('/:id', tasksController.getTask);
router.post('/', taskValidation, tasksController.createTask);
router.put('/:id', taskValidation, tasksController.updateTask);
router.patch('/:id/status', tasksController.updateStatus);
router.delete('/:id', tasksController.deleteTask);

module.exports = router;

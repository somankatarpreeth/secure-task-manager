const express = require('express');
const taskController = require('../controllers/task.controller');
const validate = require('../middleware/validate.middleware');
const { createTaskSchema, updateTaskSchema } = require('../models/task.model');
const { authenticateJWT } = require('../middleware/auth.middleware');

const router = express.Router();

// Apply JWT authentication globally to all task operations
router.use(authenticateJWT);

/**
 * @route GET /api/v1/tasks
 * @desc Get all tasks (paginated, sorted, and filtered)
 */
router.get('/', taskController.getAllTasks);

/**
 * @route GET /api/v1/tasks/:id
 * @desc Get a single task by ID
 */
router.get('/:id', taskController.getTaskById);

/**
 * @route POST /api/v1/tasks
 * @desc Create a new task
 */
router.post('/', validate(createTaskSchema), taskController.createTask);

/**
 * @route PUT /api/v1/tasks/:id
 * @desc Update an existing task
 */
router.put('/:id', validate(updateTaskSchema), taskController.updateTask);

/**
 * @route DELETE /api/v1/tasks/:id
 * @desc Delete a task by ID
 */
router.delete('/:id', taskController.deleteTask);

module.exports = router;

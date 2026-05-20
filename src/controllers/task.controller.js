const taskRepository = require('../repositories/task.repository');
const ROLES = require('../constants/roles');

class TaskController {
  /**
   * Fetches all tasks based on filters, pagination, and roles
   */
  async getAllTasks(req, res, next) {
    try {
      const { 
        status, 
        priority, 
        search, 
        sortBy, 
        sortOrder, 
        page, 
        limit,
        userId // Admin can pass specific userId to filter
      } = req.query;

      const queryParams = {
        status,
        priority,
        search,
        sortBy,
        sortOrder,
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 10
      };

      // Role-Based Access Control Filtering
      if (req.user.role === ROLES.ADMIN) {
        // Admins can see all tasks, or filter by a specific user if userId query param is provided
        if (userId) {
          queryParams.userId = parseInt(userId, 10);
        }
      } else {
        // Standard users are strictly jailed to see only their own tasks
        queryParams.userId = req.user.id;
      }

      const result = await taskRepository.findAdvanced(queryParams);

      return res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Fetch a single task by ID with ownership checks
   */
  async getTaskById(req, res, next) {
    try {
      const { id } = req.params;
      const task = await taskRepository.findById(id);

      if (!task) {
        return res.status(404).json({
          success: false,
          error: `Task with ID ${id} not found.`
        });
      }

      // Security check: Standard users can only view their own tasks
      if (req.user.role !== ROLES.ADMIN && task.userId !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. You do not have permission to view this task.'
        });
      }

      return res.status(200).json({
        success: true,
        task
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new task tied to the authenticated user
   */
  async createTask(req, res, next) {
    try {
      const { title, description, status, priority, dueDate } = req.body;

      const newTask = await taskRepository.create({
        title,
        description,
        status,
        priority,
        dueDate,
        userId: req.user.id // Task strictly linked to current user
      });

      return res.status(201).json({
        success: true,
        message: 'Task created successfully.',
        task: newTask
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update an existing task with ownership checks
   */
  async updateTask(req, res, next) {
    try {
      const { id } = req.params;
      const task = await taskRepository.findById(id);

      if (!task) {
        return res.status(404).json({
          success: false,
          error: `Task with ID ${id} not found.`
        });
      }

      // Security check: Standard users can only edit their own tasks
      if (req.user.role !== ROLES.ADMIN && task.userId !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. You do not have permission to modify this task.'
        });
      }

      const updatedTask = await taskRepository.update(id, req.body);

      return res.status(200).json({
        success: true,
        message: 'Task updated successfully.',
        task: updatedTask
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a task with ownership checks
   */
  async deleteTask(req, res, next) {
    try {
      const { id } = req.params;
      const task = await taskRepository.findById(id);

      if (!task) {
        return res.status(404).json({
          success: false,
          error: `Task with ID ${id} not found.`
        });
      }

      // Security check: Standard users can only delete their own tasks
      if (req.user.role !== ROLES.ADMIN && task.userId !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. You do not have permission to delete this task.'
        });
      }

      await taskRepository.delete(id);

      return res.status(200).json({
        success: true,
        message: `Task with ID ${id} was deleted successfully.`
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TaskController();

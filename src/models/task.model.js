/**
 * Validation schema for creating a new Task
 */
const createTaskSchema = {
  title: {
    type: 'string',
    required: true,
    minLength: 3,
    maxLength: 100,
    sanitize: true
  },
  description: {
    type: 'string',
    required: false,
    default: '',
    maxLength: 500,
    sanitize: true
  },
  status: {
    type: 'string',
    required: false,
    default: 'pending',
    enum: ['pending', 'in_progress', 'completed']
  },
  priority: {
    type: 'string',
    required: false,
    default: 'medium',
    enum: ['low', 'medium', 'high']
  },
  dueDate: {
    type: 'date',
    required: true
  }
};

/**
 * Validation schema for updating an existing Task (all fields optional)
 */
const updateTaskSchema = {
  title: {
    type: 'string',
    required: false,
    minLength: 3,
    maxLength: 100,
    sanitize: true
  },
  description: {
    type: 'string',
    required: false,
    maxLength: 500,
    sanitize: true
  },
  status: {
    type: 'string',
    required: false,
    enum: ['pending', 'in_progress', 'completed']
  },
  priority: {
    type: 'string',
    required: false,
    enum: ['low', 'medium', 'high']
  },
  dueDate: {
    type: 'date',
    required: false
  }
};

module.exports = {
  createTaskSchema,
  updateTaskSchema
};

const BaseRepository = require('./base.repository');

class TaskRepository extends BaseRepository {
  constructor() {
    super('tasks');
  }

  /**
   * Fetch tasks for a specific user
   */
  async findByUserId(userId) {
    const tasks = await this.findAll();
    return tasks.filter(task => task.userId === parseInt(userId, 10));
  }

  /**
   * Advanced Query: filtering, searching, sorting, and pagination
   */
  async findAdvanced({
    userId = null,
    status = null,
    priority = null,
    search = '',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10
  } = {}) {
    let tasks = await this.findAll();

    // 1. Filter by owner (User-level access limit)
    if (userId !== null) {
      tasks = tasks.filter(task => task.userId === parseInt(userId, 10));
    }

    // 2. Filter by status
    if (status) {
      tasks = tasks.filter(task => task.status.toLowerCase() === status.toLowerCase());
    }

    // 3. Filter by priority
    if (priority) {
      tasks = tasks.filter(task => task.priority.toLowerCase() === priority.toLowerCase());
    }

    // 4. Case-insensitive Text Search
    if (search && search.trim() !== '') {
      const query = search.toLowerCase().trim();
      tasks = tasks.filter(task => 
        (task.title && task.title.toLowerCase().includes(query)) ||
        (task.description && task.description.toLowerCase().includes(query))
      );
    }

    // 5. Sorting
    tasks.sort((a, b) => {
      let valA = a[sortBy] || '';
      let valB = b[sortBy] || '';

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    // 6. Pagination Calculations
    const totalRecords = tasks.length;
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const totalPages = Math.ceil(totalRecords / limitNum);
    const offset = (pageNum - 1) * limitNum;

    const paginatedTasks = tasks.slice(offset, offset + limitNum);

    return {
      tasks: paginatedTasks,
      pagination: {
        total: totalRecords,
        page: pageNum,
        limit: limitNum,
        totalPages: totalPages
      }
    };
  }
}

module.exports = new TaskRepository();

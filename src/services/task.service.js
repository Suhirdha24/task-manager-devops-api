const Task = require('../models/task.model');
const AppError = require('../utils/appError');

class TaskService {
  /**
   * Create a new task
   */
  async createTask(taskData) {
    return await Task.create(taskData);
  }

  /**
   * Get all tasks with pagination, filtering, and sorting
   */
  async getAllTasks(queryParams) {
    const { page = 1, limit = 10, status, priority, sortBy = 'createdAt', order = 'desc' } = queryParams;

    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    const sortOrder = order === 'asc' ? 1 : -1;

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Task.countDocuments(filter)
    ]);

    return {
      tasks,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    };
  }

  /**
   * Search tasks across title, description, and tags
   */
  async searchTasks(query, queryParams = {}) {
    if (!query || query.trim() === '') {
      return this.getAllTasks(queryParams);
    }

    const { page = 1, limit = 10 } = queryParams;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Use regex for partial fuzzy matching across title, description, and tags
    const searchRegex = new RegExp(query.trim(), 'i');
    const filter = {
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { tags: searchRegex }
      ]
    };

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Task.countDocuments(filter)
    ]);

    return {
      tasks,
      query,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    };
  }

  /**
   * Get task by ID
   */
  async getTaskById(taskId) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new AppError(`No task found with ID: ${taskId}`, 404);
    }
    return task;
  }

  /**
   * Update task by ID
   */
  async updateTask(taskId, updateData) {
    const task = await Task.findByIdAndUpdate(taskId, updateData, {
      new: true,
      runValidators: true
    });

    if (!task) {
      throw new AppError(`No task found with ID: ${taskId}`, 404);
    }
    return task;
  }

  /**
   * Delete task by ID
   */
  async deleteTask(taskId) {
    const task = await Task.findByIdAndDelete(taskId);
    if (!task) {
      throw new AppError(`No task found with ID: ${taskId}`, 404);
    }
    return task;
  }
}

module.exports = new TaskService();

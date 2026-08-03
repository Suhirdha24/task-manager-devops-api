const taskService = require('../../src/services/task.service');
const Task = require('../../src/models/task.model');
const AppError = require('../../src/utils/appError');

jest.mock('../../src/models/task.model');

describe('TaskService Unit Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createTask', () => {
    it('should successfully create a task', async () => {
      const mockTaskData = { title: 'Test Task', description: 'Sample' };
      const mockCreatedTask = { _id: '12345', ...mockTaskData };

      Task.create.mockResolvedValue(mockCreatedTask);

      const result = await taskService.createTask(mockTaskData);

      expect(Task.create).toHaveBeenCalledWith(mockTaskData);
      expect(result).toEqual(mockCreatedTask);
    });
  });

  describe('getAllTasks', () => {
    it('should retrieve tasks with filters, sorting, and pagination defaults', async () => {
      const mockTasks = [{ _id: '1', title: 'Task 1', status: 'pending' }];
      Task.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockTasks)
      });
      Task.countDocuments.mockResolvedValue(1);

      const result = await taskService.getAllTasks({ status: 'pending', priority: 'high', page: 2, limit: 5, sortBy: 'title', order: 'asc' });

      expect(Task.find).toHaveBeenCalledWith({ status: 'pending', priority: 'high' });
      expect(result.pagination).toEqual({
        total: 1,
        page: 2,
        limit: 5,
        totalPages: 1
      });
      expect(result.tasks).toEqual(mockTasks);
    });
  });

  describe('searchTasks', () => {
    it('should search tasks matching query string using regex', async () => {
      const mockTasks = [{ _id: '1', title: 'Deploy Jenkins Pipeline' }];
      Task.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockTasks)
      });
      Task.countDocuments.mockResolvedValue(1);

      const result = await taskService.searchTasks('Jenkins', { page: 1, limit: 10 });

      expect(result.query).toEqual('Jenkins');
      expect(result.tasks).toEqual(mockTasks);
      expect(result.pagination.total).toEqual(1);
    });

    it('should fallback to getAllTasks when search query is empty or whitespace', async () => {
      const getAllSpy = jest.spyOn(taskService, 'getAllTasks').mockResolvedValue({
        tasks: [],
        pagination: { total: 0, page: 1, limit: 10, totalPages: 0 }
      });

      const result = await taskService.searchTasks('   ', { page: 1, limit: 10 });

      expect(getAllSpy).toHaveBeenCalledWith({ page: 1, limit: 10 });
      expect(result.tasks).toEqual([]);
      getAllSpy.mockRestore();
    });
  });

  describe('getTaskById', () => {
    it('should return task when found', async () => {
      const mockTask = { _id: '12345', title: 'Existing Task' };
      Task.findById.mockResolvedValue(mockTask);

      const result = await taskService.getTaskById('12345');

      expect(Task.findById).toHaveBeenCalledWith('12345');
      expect(result).toEqual(mockTask);
    });

    it('should throw AppError 404 when task is not found', async () => {
      Task.findById.mockResolvedValue(null);

      await expect(taskService.getTaskById('nonexistent')).rejects.toThrow(AppError);
    });
  });

  describe('updateTask', () => {
    it('should update and return task', async () => {
      const mockUpdated = { _id: '12345', title: 'Updated Title' };
      Task.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      const result = await taskService.updateTask('12345', { title: 'Updated Title' });

      expect(Task.findByIdAndUpdate).toHaveBeenCalledWith('12345', { title: 'Updated Title' }, { new: true, runValidators: true });
      expect(result).toEqual(mockUpdated);
    });

    it('should throw AppError 404 if updating non-existent task', async () => {
      Task.findByIdAndUpdate.mockResolvedValue(null);

      await expect(taskService.updateTask('invalid_id', { title: 'Fail' })).rejects.toThrow(AppError);
    });
  });

  describe('deleteTask', () => {
    it('should delete task successfully', async () => {
      const mockTask = { _id: '12345', title: 'To Delete' };
      Task.findByIdAndDelete.mockResolvedValue(mockTask);

      const result = await taskService.deleteTask('12345');

      expect(Task.findByIdAndDelete).toHaveBeenCalledWith('12345');
      expect(result).toEqual(mockTask);
    });

    it('should throw AppError 404 if deleting non-existent task', async () => {
      Task.findByIdAndDelete.mockResolvedValue(null);

      await expect(taskService.deleteTask('invalid_id')).rejects.toThrow(AppError);
    });
  });
});

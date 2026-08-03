const request = require('supertest');
const app = require('../../src/app');
const Task = require('../../src/models/task.model');

jest.mock('../../src/models/task.model');

describe('Task API Endpoints', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/tasks', () => {
    it('should create a new task when given valid payload', async () => {
      const payload = {
        title: 'CI/CD Setup Task',
        description: 'Configure Jenkins pipeline',
        priority: 'high',
        status: 'pending'
      };

      const createdMock = { _id: '654321', ...payload };
      Task.create.mockResolvedValue(createdMock);

      const res = await request(app)
        .post('/api/v1/tasks')
        .send(payload);

      expect(res.statusCode).toEqual(201);
      expect(res.body.status).toEqual('success');
      expect(res.body.data.task).toEqual(createdMock);
    });

    it('should fail with 400 when title is missing', async () => {
      const payload = {
        description: 'Missing title'
      };

      const res = await request(app)
        .post('/api/v1/tasks')
        .send(payload);

      expect(res.statusCode).toEqual(400);
      expect(res.body.status).toEqual('fail');
    });
  });

  describe('GET /api/v1/tasks', () => {
    it('should return list of tasks with pagination', async () => {
      const mockTasks = [{ _id: '1', title: 'Task 1' }, { _id: '2', title: 'Task 2' }];
      Task.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockTasks)
      });
      Task.countDocuments.mockResolvedValue(2);

      const res = await request(app).get('/api/v1/tasks');

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('success');
      expect(res.body.results).toEqual(2);
      expect(res.body.pagination.total).toEqual(2);
    });
  });

  describe('GET /api/v1/tasks/search', () => {
    it('should return search results', async () => {
      const mockTasks = [{ _id: '1', title: 'Deploy Jenkins' }];
      Task.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockTasks)
      });
      Task.countDocuments.mockResolvedValue(1);

      const res = await request(app).get('/api/v1/tasks/search?q=Jenkins');

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('success');
      expect(res.body.query).toEqual('Jenkins');
      expect(res.body.results).toEqual(1);
    });
  });

  describe('GET /api/v1/tasks/:id', () => {
    it('should return task details by ID', async () => {
      const mockTask = { _id: '654321', title: 'Specific Task' };
      Task.findById.mockResolvedValue(mockTask);

      const res = await request(app).get('/api/v1/tasks/654321');

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('success');
      expect(res.body.data.task).toEqual(mockTask);
    });
  });

  describe('PATCH /api/v1/tasks/:id', () => {
    it('should update task details', async () => {
      const mockUpdated = { _id: '654321', title: 'Updated Title' };
      Task.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      const res = await request(app)
        .patch('/api/v1/tasks/654321')
        .send({ title: 'Updated Title' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('success');
      expect(res.body.data.task.title).toEqual('Updated Title');
    });
  });

  describe('DELETE /api/v1/tasks/:id', () => {
    it('should delete task and return 204', async () => {
      Task.findByIdAndDelete.mockResolvedValue({ _id: '654321' });

      const res = await request(app).delete('/api/v1/tasks/654321');

      expect(res.statusCode).toEqual(204);
    });
  });

  describe('Unhandled Routes 404', () => {
    it('should return 404 for non-existent route', async () => {
      const res = await request(app).get('/api/v1/non-existent-route');
      expect(res.statusCode).toEqual(404);
      expect(res.body.status).toEqual('fail');
    });
  });
});

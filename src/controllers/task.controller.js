const taskService = require('../services/task.service');
const asyncHandler = require('../utils/asyncHandler');

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body);
  res.status(201).json({
    status: 'success',
    data: { task }
  });
});

const getAllTasks = asyncHandler(async (req, res) => {
  const result = await taskService.getAllTasks(req.query);
  res.status(200).json({
    status: 'success',
    results: result.tasks.length,
    pagination: result.pagination,
    data: { tasks: result.tasks }
  });
});

const searchTasks = asyncHandler(async (req, res) => {
  const { q } = req.query;
  const result = await taskService.searchTasks(q, req.query);
  res.status(200).json({
    status: 'success',
    query: q || '',
    results: result.tasks.length,
    pagination: result.pagination,
    data: { tasks: result.tasks }
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id);
  res.status(200).json({
    status: 'success',
    data: { task }
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body);
  res.status(200).json({
    status: 'success',
    data: { task }
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id);
  res.status(204).json({
    status: 'success',
    data: null
  });
});

module.exports = {
  createTask,
  getAllTasks,
  searchTasks,
  getTaskById,
  updateTask,
  deleteTask
};

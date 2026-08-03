const express = require('express');
const taskController = require('../controllers/task.controller');
const { validate, createTaskSchema, updateTaskSchema } = require('../middlewares/validation.middleware');

const router = express.Router();

router.get('/search', taskController.searchTasks);

router
  .route('/')
  .post(validate(createTaskSchema), taskController.createTask)
  .get(taskController.getAllTasks);

router
  .route('/:id')
  .get(taskController.getTaskById)
  .patch(validate(updateTaskSchema), taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;

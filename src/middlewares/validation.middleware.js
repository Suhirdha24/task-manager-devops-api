const Joi = require('joi');
const AppError = require('../utils/appError');

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errorMessage = error.details.map((detail) => detail.message).join(', ');
    return next(new AppError(errorMessage, 400));
  }

  req.body = value;
  next();
};

const createTaskSchema = Joi.object({
  title: Joi.string().trim().max(100).required().messages({
    'string.empty': 'Title cannot be empty',
    'string.max': 'Title cannot exceed 100 characters',
    'any.required': 'Title is required'
  }),
  description: Joi.string().trim().max(1000).allow('').optional(),
  status: Joi.string().valid('pending', 'in-progress', 'completed').default('pending'),
  priority: Joi.string().valid('low', 'medium', 'high').default('medium'),
  dueDate: Joi.date().iso().allow(null).optional(),
  tags: Joi.array().items(Joi.string().trim()).optional()
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().max(100).optional(),
  description: Joi.string().trim().max(1000).allow('').optional(),
  status: Joi.string().valid('pending', 'in-progress', 'completed').optional(),
  priority: Joi.string().valid('low', 'medium', 'high').optional(),
  dueDate: Joi.date().iso().allow(null).optional(),
  tags: Joi.array().items(Joi.string().trim()).optional()
}).min(1).messages({
  'object.min': 'At least one field must be provided to update'
});

module.exports = {
  validate,
  createTaskSchema,
  updateTaskSchema
};

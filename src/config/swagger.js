const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Production-Ready Task Manager REST API',
      version: '1.0.0',
      description: 'Comprehensive OpenAPI 3.0 Documentation for Task Manager REST API with MongoDB Atlas, Docker, Jenkins CI/CD, and Prometheus Observability.',
      contact: {
        name: 'Senior DevOps Engineer',
        email: 'devops@yourdomain.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local Development Server'
      },
      {
        url: 'http://18.212.45.67:3000',
        description: 'AWS EC2 Production Server'
      }
    ],
    components: {
      schemas: {
        Task: {
          type: 'object',
          required: ['title'],
          properties: {
            id: {
              type: 'string',
              example: '651a2b3c4d5e6f7a8b9c0d1e',
              description: 'Auto-generated MongoDB ObjectId'
            },
            title: {
              type: 'string',
              maxLength: 100,
              example: 'Deploy Jenkins CI/CD Pipeline',
              description: 'Title of the task'
            },
            description: {
              type: 'string',
              maxLength: 1000,
              example: 'Setup automated Jenkins build and deployment stages to AWS EC2',
              description: 'Detailed description'
            },
            status: {
              type: 'string',
              enum: ['pending', 'in-progress', 'completed'],
              default: 'pending',
              example: 'in-progress'
            },
            priority: {
              type: 'string',
              enum: ['low', 'medium', 'high'],
              default: 'medium',
              example: 'high'
            },
            dueDate: {
              type: 'string',
              format: 'date-time',
              example: '2026-08-10T00:00:00.000Z'
            },
            tags: {
              type: 'array',
              items: { type: 'string' },
              example: ['devops', 'jenkins', 'aws']
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2026-08-03T14:35:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2026-08-03T14:35:00.000Z'
            }
          }
        },
        TaskInput: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', maxLength: 100, example: 'Deploy Jenkins CI/CD Pipeline' },
            description: { type: 'string', maxLength: 1000, example: 'Setup automated Jenkins pipeline' },
            status: { type: 'string', enum: ['pending', 'in-progress', 'completed'], example: 'pending' },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
            dueDate: { type: 'string', format: 'date-time', example: '2026-08-10T00:00:00.000Z' },
            tags: { type: 'array', items: { type: 'string' }, example: ['devops', 'jenkins'] }
          }
        },
        TaskUpdateInput: {
          type: 'object',
          properties: {
            title: { type: 'string', maxLength: 100, example: 'Updated Task Title' },
            description: { type: 'string', maxLength: 1000, example: 'Updated task details' },
            status: { type: 'string', enum: ['pending', 'in-progress', 'completed'], example: 'completed' },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'medium' },
            dueDate: { type: 'string', format: 'date-time' },
            tags: { type: 'array', items: { type: 'string' } }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'fail' },
            message: { type: 'string', example: 'Invalid input payload or task not found' }
          }
        }
      }
    },
    paths: {
      '/health': {
        get: {
          summary: 'System Health Check Probe',
          description: 'Returns system uptime, CPU usage, memory heap breakdown, and MongoDB connection health.',
          tags: ['Observability'],
          responses: {
            '200': {
              description: 'System is healthy and UP',
              content: {
                'application/json': {
                  example: {
                    status: 'UP',
                    version: '1.0.0',
                    environment: 'production',
                    timestamp: '2026-08-03T15:00:00.000Z',
                    uptime: 124.5,
                    cpuUsage: { user: 124500, system: 34200 },
                    memoryUsage: { rss: 54231040, heapTotal: 24510464, heapUsed: 17892304 },
                    database: { status: 'connected', connected: true }
                  }
                }
              }
            },
            '503': {
              description: 'System is degraded (e.g. database disconnected)',
              content: {
                'application/json': {
                  example: {
                    status: 'DEGRADED',
                    database: { status: 'disconnected', connected: false }
                  }
                }
              }
            }
          }
        }
      },
      '/metrics': {
        get: {
          summary: 'Prometheus Scrape Endpoint',
          description: 'Exposes application performance and system metrics in standard Prometheus text format.',
          tags: ['Observability'],
          responses: {
            '200': {
              description: 'Prometheus metrics payload',
              content: {
                'text/plain': {
                  example: 'http_requests_total{method="GET",route="/api/v1/tasks",code="200"} 42'
                }
              }
            }
          }
        }
      },
      '/api/v1/tasks': {
        post: {
          summary: 'Create a new task',
          tags: ['Tasks'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TaskInput' }
              }
            }
          },
          responses: {
            '201': {
              description: 'Task created successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      data: {
                        type: 'object',
                        properties: {
                          task: { $ref: '#/components/schemas/Task' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Bad Request - Validation Error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        get: {
          summary: 'Get all tasks (Paginated & Filtered)',
          tags: ['Tasks'],
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Page number' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 }, description: 'Number of items per page' },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['pending', 'in-progress', 'completed'] }, description: 'Filter by status' },
            { name: 'priority', in: 'query', schema: { type: 'string', enum: ['low', 'medium', 'high'] }, description: 'Filter by priority' },
            { name: 'sortBy', in: 'query', schema: { type: 'string', default: 'createdAt' }, description: 'Field to sort by' },
            { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' }, description: 'Sort direction' }
          ],
          responses: {
            '200': {
              description: 'Paginated list of tasks',
              content: {
                'application/json': {
                  example: {
                    status: 'success',
                    results: 1,
                    pagination: { total: 1, page: 1, limit: 10, totalPages: 1 },
                    data: { tasks: [{ id: '651a2b3c4d5e6f7a8b9c0d1e', title: 'Deploy Jenkins', status: 'in-progress' }] }
                  }
                }
              }
            }
          }
        }
      },
      '/api/v1/tasks/search': {
        get: {
          summary: 'Search tasks by keyword',
          tags: ['Tasks'],
          parameters: [
            { name: 'q', in: 'query', required: true, schema: { type: 'string' }, description: 'Search term for title, description, or tags' },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } }
          ],
          responses: {
            '200': {
              description: 'Tasks matching search query',
              content: {
                'application/json': {
                  example: { status: 'success', query: 'Jenkins', results: 1, data: { tasks: [] } }
                }
              }
            }
          }
        }
      },
      '/api/v1/tasks/{id}': {
        get: {
          summary: 'Get task by ID',
          tags: ['Tasks'],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'MongoDB ObjectId' }
          ],
          responses: {
            '200': {
              description: 'Task details',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      data: {
                        type: 'object',
                        properties: {
                          task: { $ref: '#/components/schemas/Task' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '404': {
              description: 'Task not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        patch: {
          summary: 'Update task by ID',
          tags: ['Tasks'],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TaskUpdateInput' }
              }
            }
          },
          responses: {
            '200': {
              description: 'Updated task object',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      data: {
                        type: 'object',
                        properties: {
                          task: { $ref: '#/components/schemas/Task' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': { description: 'Validation error' },
            '404': { description: 'Task not found' }
          }
        },
        delete: {
          summary: 'Delete task by ID',
          tags: ['Tasks'],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
          ],
          responses: {
            '204': { description: 'Task deleted successfully' },
            '404': { description: 'Task not found' }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

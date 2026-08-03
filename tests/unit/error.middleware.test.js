const globalErrorHandler = require('../../src/middlewares/error.middleware');
const AppError = require('../../src/utils/appError');

describe('Global Error Middleware Unit Tests', () => {
  let req, res, next;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
  });

  it('should handle operational AppError in production', () => {
    process.env.NODE_ENV = 'production';
    const error = new AppError('Resource Not Found', 404);

    globalErrorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      status: 'fail',
      message: 'Resource Not Found'
    });
  });

  it('should handle Mongoose ValidationError', () => {
    process.env.NODE_ENV = 'production';
    const error = {
      name: 'ValidationError',
      errors: {
        title: { message: 'Title is required' }
      }
    };

    globalErrorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: 'fail',
      message: 'Invalid input data. Title is required'
    });
  });

  it('should handle Mongoose CastError', () => {
    process.env.NODE_ENV = 'production';
    const error = {
      name: 'CastError',
      path: '_id',
      value: 'invalid_id'
    };

    globalErrorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: 'fail',
      message: 'Invalid _id: invalid_id'
    });
  });

  it('should handle Mongoose Duplicate Key Error', () => {
    process.env.NODE_ENV = 'production';
    const error = {
      code: 11000,
      errmsg: 'E11000 duplicate key error collection: test.tasks index: title_1 dup key: { title: "Duplicate Task" }'
    };

    globalErrorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: 'fail',
      message: 'Duplicate field value: "Duplicate Task". Please use another value!'
    });
  });

  it('should handle generic non-operational error in production', () => {
    process.env.NODE_ENV = 'production';
    const error = new Error('Database crash');

    globalErrorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'Something went wrong on the server!'
    });
  });

  it('should output stack trace in development mode', () => {
    process.env.NODE_ENV = 'development';
    const error = new Error('Dev Error');

    globalErrorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'error',
        message: 'Dev Error'
      })
    );
  });
});

const userService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');
const csv = require('csv-parser');
const { Readable } = require('stream');

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'],
  userAgent: req.headers['user-agent'] || 'Unknown',
});

const createCustomerController = async (req, res, next) => {
  try {
    const { username, password, fullName, email, phone } = req.body;

    if (!username || !password) {
      throw new AppError('Username and password are required', 400);
    }

    const user = await userService.createUser(
      { username, password, fullName, email, phone },
      req.user.gymId
    );

    res.status(201).json(
      ApiResponse.success(user, 'Customer created successfully')
    );
  } catch (error) {
    next(error);
  }
};

const bulkImportController = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('CSV file is required', 400);
    }

    const results = [];
    const bufferStream = Readable.from(req.file.buffer);

    await new Promise((resolve, reject) => {
      bufferStream
        .pipe(csv({
          mapHeaders: ({ header }) => header.trim().toLowerCase(),
        }))
        .on('data', (data) => {
          results.push({
            username: data.username?.trim(),
            password: data.password?.trim(),
            fullName: data.fullname?.trim() || data.full_name?.trim() || data.name?.trim(),
            email: data.email?.trim(),
            phone: data.phone?.trim(),
          });
        })
        .on('end', resolve)
        .on('error', reject);
    });

    if (results.length === 0) {
      throw new AppError('No valid records found in CSV', 400);
    }

    if (results.length > 500) {
      throw new AppError('Maximum 500 records allowed per import', 400);
    }

    const { ipAddress, userAgent } = getClientInfo(req);
    const importResult = await userService.bulkImportUsers(
      results,
      req.user.gymId,
      req.user.userId,
      ipAddress,
      userAgent
    );

    res.status(200).json(
      ApiResponse.success(importResult, `Import completed. ${importResult.success.length} successful, ${importResult.failed.length} failed.`)
    );
  } catch (error) {
    next(error);
  }
};

const getAllCustomersController = async (req, res, next) => {
  try {
    const { page, limit, search, isActive } = req.query;

    const filters = {};
    if (search) filters.search = search;
    if (isActive !== undefined) filters.isActive = isActive === 'true';

    const pagination = {
      page: page || 1,
      limit: limit || 10,
      role: 'customer',
    };

    const result = await userService.getAllUsers(req.user.gymId, filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Customers fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getCustomerByIdController = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(user, 'Customer fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const updateCustomerController = async (req, res, next) => {
  try {
    const { fullName, email, phone, password, isActive } = req.body;

    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (password) updateData.password = password;
    if (isActive !== undefined) updateData.isActive = isActive;

    const user = await userService.updateUser(req.params.id, req.user.gymId, updateData);

    res.status(200).json(
      ApiResponse.success(user, 'Customer updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const deleteCustomerController = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(null, 'Customer deleted successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getInactiveUsersController = async (req, res, next) => {
  try {
    const { days, page, limit } = req.query;
    const pagination = { page, limit };

    const result = await userService.getInactiveUsers(
      req.user.gymId,
      parseInt(days) || 30,
      pagination
    );

    res.status(200).json(
      ApiResponse.success(result, 'Inactive users fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCustomerController,
  bulkImportController,
  getAllCustomersController,
  getCustomerByIdController,
  updateCustomerController,
  deleteCustomerController,
  getInactiveUsersController,
};

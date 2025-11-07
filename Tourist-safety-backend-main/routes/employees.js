const express = require('express');
const { Employee } = require('../models');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validateEmployeeCreation, validateId } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   GET /api/employees
 * @desc    Get all employees
 * @access  Private
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const employees = await Employee.findAll({
      order: [['name', 'ASC']]
    });

    res.json({
      status: 'success',
      data: { employees }
    });

  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get employees',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/employees/:id
 * @desc    Get employee by ID
 * @access  Private
 */
router.get('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const employee = await Employee.findByPk(req.params.id);

    if (!employee) {
      return res.status(404).json({
        status: 'error',
        message: 'Employee not found'
      });
    }

    res.json({
      status: 'success',
      data: { employee }
    });

  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get employee',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/employees
 * @desc    Create new employee (Admin only)
 * @access  Private (Admin only)
 */
router.post('/', authenticateToken, authorizeRoles('ADMIN'), validateEmployeeCreation, async (req, res) => {
  try {
    const { name, email, phone, experienceYears, specializations } = req.body;

    const employee = await Employee.create({
      name,
      email,
      phone,
      experience_years: experienceYears,
      specializations: specializations || []
    });

    res.status(201).json({
      status: 'success',
      message: 'Employee created successfully',
      data: { employee }
    });

  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create employee',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

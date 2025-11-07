const express = require('express');
const { Service } = require('../models');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/services
 * @desc    Get all active services
 * @access  Public
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { is_active: true },
      order: [['name', 'ASC']]
    });

    res.json({
      status: 'success',
      data: { services }
    });

  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get services',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/services/:id
 * @desc    Get service by ID
 * @access  Public
 */
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: 'Service not found'
      });
    }

    res.json({
      status: 'success',
      data: { service }
    });

  } catch (error) {
    console.error('Get service error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get service',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/services/type/:type
 * @desc    Get services by type
 * @access  Public
 */
router.get('/type/:type', optionalAuth, async (req, res) => {
  try {
    const { type } = req.params;
    const validTypes = ['wildlife', 'heritage', 'adventure', 'spiritual', 'custom'];

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid service type'
      });
    }

    const services = await Service.findAll({
      where: { 
        service_type: type,
        is_active: true 
      },
      order: [['name', 'ASC']]
    });

    res.json({
      status: 'success',
      data: { services }
    });

  } catch (error) {
    console.error('Get services by type error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get services by type',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

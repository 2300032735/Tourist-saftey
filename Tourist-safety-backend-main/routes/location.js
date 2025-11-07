const express = require('express');
const { LocationTracking, User } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { validateLocationUpdate } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   POST /api/location/update
 * @desc    Update user location
 * @access  Private
 */
router.post('/update', authenticateToken, validateLocationUpdate, async (req, res) => {
  try {
    const { latitude, longitude, accuracy, altitude, speed, heading } = req.body;

    const locationUpdate = await LocationTracking.create({
      user_id: req.user.id,
      latitude,
      longitude,
      accuracy,
      altitude,
      speed,
      heading
    });

    res.status(201).json({
      status: 'success',
      message: 'Location updated successfully',
      data: { locationUpdate }
    });

  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update location',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/location/history
 * @desc    Get user location history
 * @access  Private
 */
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const locationHistory = await LocationTracking.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      status: 'success',
      data: { locationHistory }
    });

  } catch (error) {
    console.error('Get location history error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get location history',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/location/current
 * @desc    Get current user location
 * @access  Private
 */
router.get('/current', authenticateToken, async (req, res) => {
  try {
    const currentLocation = await LocationTracking.findOne({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']]
    });

    if (!currentLocation) {
      return res.status(404).json({
        status: 'error',
        message: 'No location data found'
      });
    }

    res.json({
      status: 'success',
      data: { currentLocation }
    });

  } catch (error) {
    console.error('Get current location error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get current location',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

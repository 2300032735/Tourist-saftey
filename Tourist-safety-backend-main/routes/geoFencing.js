const express = require('express');
const router = express.Router();
const geoFencingService = require('../services/geoFencingService');
const { authenticateToken } = require('../middleware/auth'); // ✅ use correct function
const { body, validationResult } = require('express-validator');

// Check user location against safety zones
router.post(
  '/check-location',
  authenticateToken, // ✅ fixed
  [
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
    body('address').optional().isLength({ max: 500 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const locationData = {
        latitude: parseFloat(req.body.latitude),
        longitude: parseFloat(req.body.longitude),
        address: req.body.address,
        accuracy: req.body.accuracy,
        altitude: req.body.altitude,
        speed: req.body.speed,
        heading: req.body.heading,
        battery_level: req.body.battery_level,
        is_charging: req.body.is_charging,
        network_type: req.body.network_type,
        signal_strength: req.body.signal_strength,
        is_moving: req.body.is_moving,
        activity_type: req.body.activity_type,
        confidence: req.body.confidence,
        metadata: req.body.metadata
      };

      const result = await geoFencingService.checkUserLocation(req.user.id, locationData);

      res.json({
        status: 'success',
        data: result
      });
    } catch (error) {
      console.error('Error checking location:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to check location'
      });
    }
  }
);

// Get safety zones
router.get('/zones', async (req, res) => {
  try {
    const filters = {
      zone_type: req.query.zone_type,
      risk_level: req.query.risk_level,
      bounds: req.query.bounds ? JSON.parse(req.query.bounds) : null
    };

    const zones = await geoFencingService.getSafetyZones(filters);

    res.json({
      status: 'success',
      data: { zones }
    });
  } catch (error) {
    console.error('Error getting safety zones:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get safety zones'
    });
  }
});

// Create safety zone (admin only)
router.post(
  '/zones',
  authenticateToken, // ✅ fixed
  [
    body('name').isLength({ min: 1, max: 255 }).withMessage('Zone name is required'),
    body('zone_type').isIn(['SAFE', 'WARNING', 'DANGER', 'RESTRICTED']),
    body('center_lat').isFloat({ min: -90, max: 90 }).withMessage('Valid center latitude required'),
    body('center_lng').isFloat({ min: -180, max: 180 }).withMessage('Valid center longitude required'),
    body('radius').optional().isFloat({ min: 0 }).withMessage('Radius must be positive')
  ],
  async (req, res) => {
    try {
      if (req.user.role !== 'ADMIN') {
        return res.status(403).json({
          status: 'error',
          message: 'Admin access required'
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const zoneData = {
        name: req.body.name,
        description: req.body.description,
        zone_type: req.body.zone_type,
        coordinates: req.body.coordinates,
        center_lat: parseFloat(req.body.center_lat),
        center_lng: parseFloat(req.body.center_lng),
        radius: req.body.radius ? parseFloat(req.body.radius) : 1000,
        alert_message: req.body.alert_message,
        risk_level: req.body.risk_level || 'LOW',
        time_restrictions: req.body.time_restrictions,
        weather_dependent: req.body.weather_dependent || false,
        emergency_contacts: req.body.emergency_contacts,
        metadata: req.body.metadata
      };

      const zone = await geoFencingService.createSafetyZone(zoneData);

      res.status(201).json({
        status: 'success',
        message: 'Safety zone created successfully',
        data: { zone }
      });
    } catch (error) {
      console.error('Error creating safety zone:', error);
      res.status(500).json({
        status: 'error',
        message: error.message || 'Failed to create safety zone'
      });
    }
  }
);

// Get user location history
router.get('/location-history', authenticateToken, async (req, res) => {
  try {
    const options = {
      limit: parseInt(req.query.limit) || 100,
      startDate: req.query.startDate ? new Date(req.query.startDate) : null,
      endDate: req.query.endDate ? new Date(req.query.endDate) : null
    };

    const locations = await geoFencingService.getUserLocationHistory(req.user.id, options);

    res.json({
      status: 'success',
      data: { locations }
    });
  } catch (error) {
    console.error('Error getting location history:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get location history'
    });
  }
});

// Get heat map data (admin only)
router.get('/heatmap', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        status: 'error',
        message: 'Admin access required'
      });
    }

    const options = {
      startDate: req.query.startDate ? new Date(req.query.startDate) : null,
      endDate: req.query.endDate ? new Date(req.query.endDate) : null,
      gridSize: parseFloat(req.query.gridSize) || 0.01
    };

    const heatMapData = await geoFencingService.getHeatMapData(options);

    res.json({
      status: 'success',
      data: { heatMapData }
    });
  } catch (error) {
    console.error('Error getting heat map data:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get heat map data'
    });
  }
});

// Get zone statistics (admin only)
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        status: 'error',
        message: 'Admin access required'
      });
    }

    const stats = await geoFencingService.getZoneStatistics();

    res.json({
      status: 'success',
      data: { statistics: stats }
    });
  } catch (error) {
    console.error('Error getting zone statistics:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get zone statistics'
    });
  }
});

// Update safety zone (admin only)
router.patch(
  '/zones/:zoneId',
  authenticateToken, // ✅ fixed
  [
    body('name').optional().isLength({ min: 1, max: 255 }),
    body('zone_type').optional().isIn(['SAFE', 'WARNING', 'DANGER', 'RESTRICTED']),
    body('risk_level').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  ],
  async (req, res) => {
    try {
      if (req.user.role !== 'ADMIN') {
        return res.status(403).json({
          status: 'error',
          message: 'Admin access required'
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { zoneId } = req.params;
      const { SafetyZone } = require('../models');

      const zone = await SafetyZone.findByPk(zoneId);
      if (!zone) {
        return res.status(404).json({
          status: 'error',
          message: 'Safety zone not found'
        });
      }

      await zone.update(req.body);

      res.json({
        status: 'success',
        message: 'Safety zone updated successfully',
        data: { zone }
      });
    } catch (error) {
      console.error('Error updating safety zone:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to update safety zone'
      });
    }
  }
);

// Delete safety zone (admin only)
router.delete('/zones/:zoneId', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        status: 'error',
        message: 'Admin access required'
      });
    }

    const { zoneId } = req.params;
    const { SafetyZone } = require('../models');

    const zone = await SafetyZone.findByPk(zoneId);
    if (!zone) {
      return res.status(404).json({
        status: 'error',
        message: 'Safety zone not found'
      });
    }

    await zone.update({ is_active: false });

    res.json({
      status: 'success',
      message: 'Safety zone deactivated successfully'
    });
  } catch (error) {
    console.error('Error deleting safety zone:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete safety zone'
    });
  }
});

module.exports = router;

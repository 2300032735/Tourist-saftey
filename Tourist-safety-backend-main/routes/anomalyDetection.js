const express = require('express');
const router = express.Router();
const aiAnomalyService = require('../services/aiAnomalyService');
const { authenticateToken } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Analyze user behavior for anomalies
router.post(
  '/analyze',
  authenticateToken,
  [
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required')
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

      const anomalies = await aiAnomalyService.analyzeUserBehavior(req.user.id, locationData);

      res.json({
        status: 'success',
        data: { anomalies }
      });
    } catch (error) {
      console.error('Error analyzing user behavior:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to analyze user behavior'
      });
    }
  }
);

// Get user's anomalies
router.get('/my-anomalies', authenticateToken, async (req, res) => {
  try {
    const { AnomalyDetection } = require('../models');

    const anomalies = await AnomalyDetection.findAll({
      where: { user_id: req.user.id },
      order: [['detected_at', 'DESC']],
      limit: parseInt(req.query.limit) || 50
    });

    res.json({
      status: 'success',
      data: { anomalies }
    });
  } catch (error) {
    console.error('Error getting user anomalies:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get user anomalies'
    });
  }
});

// Get all anomalies (admin/employee only)
router.get('/all', authenticateToken, async (req, res) => {
  try {
    if (!['ADMIN', 'EMPLOYEE'].includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Admin or employee access required'
      });
    }

    const { AnomalyDetection, User } = require('../models');
    const whereClause = {};

    if (req.query.severity) {
      whereClause.severity = req.query.severity;
    }
    if (req.query.anomaly_type) {
      whereClause.anomaly_type = req.query.anomaly_type;
    }
    if (req.query.is_resolved !== undefined) {
      whereClause.is_resolved = req.query.is_resolved === 'true';
    }

    const anomalies = await AnomalyDetection.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ],
      order: [['detected_at', 'DESC']],
      limit: parseInt(req.query.limit) || 100
    });

    res.json({
      status: 'success',
      data: { anomalies }
    });
  } catch (error) {
    console.error('Error getting all anomalies:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get anomalies'
    });
  }
});

// Update anomaly status
router.patch(
  '/:anomalyId/status',
  authenticateToken,
  [
    body('is_resolved').isBoolean(),
    body('is_false_positive').optional().isBoolean(),
    body('resolution_notes').optional().isLength({ max: 1000 })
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

      const { anomalyId } = req.params;
      const { AnomalyDetection } = require('../models');

      const anomaly = await AnomalyDetection.findByPk(anomalyId);
      if (!anomaly) {
        return res.status(404).json({
          status: 'error',
          message: 'Anomaly not found'
        });
      }

      const updateData = {
        is_resolved: req.body.is_resolved,
        is_false_positive: req.body.is_false_positive || false
      };

      if (req.body.is_resolved) {
        updateData.resolved_at = new Date();
      }
      if (req.body.resolution_notes) {
        updateData.resolution_notes = req.body.resolution_notes;
      }

      await anomaly.update(updateData);

      res.json({
        status: 'success',
        message: 'Anomaly status updated successfully',
        data: { anomaly }
      });
    } catch (error) {
      console.error('Error updating anomaly status:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to update anomaly status'
      });
    }
  }
);

// Get anomaly statistics (admin only)
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        status: 'error',
        message: 'Admin access required'
      });
    }

    const timeRange = req.query.timeRange || '24h';
    const stats = await aiAnomalyService.getAnomalyStatistics(timeRange);

    res.json({
      status: 'success',
      data: { statistics: stats }
    });
  } catch (error) {
    console.error('Error getting anomaly statistics:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get anomaly statistics'
    });
  }
});

// Get anomaly details
router.get('/:anomalyId', authenticateToken, async (req, res) => {
  try {
    const { anomalyId } = req.params;
    const { AnomalyDetection, User } = require('../models');

    const anomaly = await AnomalyDetection.findByPk(anomalyId, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ]
    });

    if (!anomaly) {
      return res.status(404).json({
        status: 'error',
        message: 'Anomaly not found'
      });
    }

    if (anomaly.user_id !== req.user.id && !['ADMIN', 'EMPLOYEE'].includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    res.json({
      status: 'success',
      data: { anomaly }
    });
  } catch (error) {
    console.error('Error getting anomaly details:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get anomaly details'
    });
  }
});

// Mark anomaly as false positive
router.patch(
  '/:anomalyId/false-positive',
  authenticateToken,
  [body('notes').optional().isLength({ max: 1000 })],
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

      const { anomalyId } = req.params;
      const { AnomalyDetection } = require('../models');

      const anomaly = await AnomalyDetection.findByPk(anomalyId);
      if (!anomaly) {
        return res.status(404).json({
          status: 'error',
          message: 'Anomaly not found'
        });
      }

      await anomaly.update({
        is_false_positive: true,
        is_resolved: true,
        resolved_at: new Date(),
        resolution_notes: req.body.notes || 'Marked as false positive'
      });

      res.json({
        status: 'success',
        message: 'Anomaly marked as false positive',
        data: { anomaly }
      });
    } catch (error) {
      console.error('Error marking anomaly as false positive:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to mark anomaly as false positive'
      });
    }
  }
);

module.exports = router;

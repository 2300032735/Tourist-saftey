const express = require('express');
const router = express.Router();
const panicAlertService = require('../services/panicAlertService');
const { authenticateToken: auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Create panic alert
router.post('/create', 
  auth,
  [
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
    body('alert_type').optional().isIn(['PANIC_BUTTON', 'AUTO_DETECTED', 'MANUAL_TRIGGER', 'SOS']),
    body('description').optional().isLength({ max: 1000 })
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

      const alertData = {
        user_id: req.user.id,
        ...req.body
      };

      const alert = await panicAlertService.createPanicAlert(alertData);

      res.status(201).json({
        status: 'success',
        message: 'Panic alert created successfully',
        data: { alert }
      });
    } catch (error) {
      console.error('Error creating panic alert:', error);
      res.status(500).json({
        status: 'error',
        message: error.message || 'Failed to create panic alert'
      });
    }
  }
);

// Get active alerts (for employees and admins)
router.get('/active', auth, async (req, res) => {
  try {
    const filters = {
      severity: req.query.severity,
      assigned_employee_id: req.query.assigned_employee_id
    };

    const alerts = await panicAlertService.getActiveAlerts(filters);

    res.json({
      status: 'success',
      data: { alerts }
    });
  } catch (error) {
    console.error('Error getting active alerts:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get active alerts'
    });
  }
});

// Get user's panic alerts
router.get('/my-alerts', auth, async (req, res) => {
  try {
    const { PanicAlert } = require('../models');
    
    const alerts = await PanicAlert.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: require('../models').Employee,
          as: 'assignedEmployee',
          attributes: ['id', 'name', 'phone', 'email']
        }
      ],
      order: [['triggered_at', 'DESC']]
    });

    res.json({
      status: 'success',
      data: { alerts }
    });
  } catch (error) {
    console.error('Error getting user alerts:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get user alerts'
    });
  }
});

// Update alert status (for employees)
router.patch('/:alertId/status', 
  auth,
  [
    body('status').isIn(['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED']),
    body('notes').optional().isLength({ max: 1000 })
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

      const { alertId } = req.params;
      const { status, notes } = req.body;

      const alert = await panicAlertService.updateAlertStatus(alertId, status, notes);

      res.json({
        status: 'success',
        message: 'Alert status updated successfully',
        data: { alert }
      });
    } catch (error) {
      console.error('Error updating alert status:', error);
      res.status(500).json({
        status: 'error',
        message: error.message || 'Failed to update alert status'
      });
    }
  }
);

// Get alert statistics
router.get('/statistics', auth, async (req, res) => {
  try {
    const timeRange = req.query.timeRange || '24h';
    const stats = await panicAlertService.getAlertStatistics(timeRange);

    res.json({
      status: 'success',
      data: { statistics: stats }
    });
  } catch (error) {
    console.error('Error getting alert statistics:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get alert statistics'
    });
  }
});

// Generate E-FIR
router.post('/:alertId/generate-efir', auth, async (req, res) => {
  try {
    const { alertId } = req.params;
    const eFIR = await panicAlertService.generateEFIR(alertId);

    res.json({
      status: 'success',
      message: 'E-FIR generated successfully',
      data: { eFIR }
    });
  } catch (error) {
    console.error('Error generating E-FIR:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to generate E-FIR'
    });
  }
});

// Get alert details
router.get('/:alertId', auth, async (req, res) => {
  try {
    const { alertId } = req.params;
    const { PanicAlert } = require('../models');

    const alert = await PanicAlert.findByPk(alertId, {
      include: [
        {
          model: require('../models').User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: require('../models').Employee,
          as: 'assignedEmployee',
          attributes: ['id', 'name', 'phone', 'email']
        }
      ]
    });

    if (!alert) {
      return res.status(404).json({
        status: 'error',
        message: 'Alert not found'
      });
    }

    res.json({
      status: 'success',
      data: { alert }
    });
  } catch (error) {
    console.error('Error getting alert details:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get alert details'
    });
  }
});

module.exports = router;

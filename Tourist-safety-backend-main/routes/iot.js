const express = require('express');
const router = express.Router();
const iotService = require('../services/iotService');
const { authenticateToken } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Register IoT device
router.post('/register-device', 
  authenticateToken,
  [
    body('device_id').isLength({ min: 1 }).withMessage('Device ID is required'),
    body('device_type').optional().isIn(['smart_band', 'smart_tag', 'wearable_device', 'emergency_beacon']),
    body('device_name').optional().isLength({ max: 100 }),
    body('mac_address').optional().isMACAddress()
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

    const deviceData = {
      ...req.body,
      user_id: req.user.id
    };

    const device = await iotService.registerDevice(deviceData);

    res.status(201).json({
      status: 'success',
      message: 'IoT device registered successfully',
      data: { device }
    });
  } catch (error) {
    console.error('Error registering IoT device:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to register IoT device'
    });
  }
});

// Process device data
router.post('/process-data', 
  [
    body('device_id').isLength({ min: 1 }).withMessage('Device ID is required'),
    body('user_id').isInt().withMessage('User ID is required'),
    body('timestamp').isISO8601().withMessage('Valid timestamp required')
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

    const result = await iotService.processDeviceData(req.body);

    res.json({
      status: 'success',
      message: 'Device data processed successfully',
      data: result
    });
  } catch (error) {
    console.error('Error processing device data:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to process device data'
    });
  }
});

// Get device statistics (admin only)
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        status: 'error',
        message: 'Admin access required'
      });
    }

    const stats = await iotService.getDeviceStatistics();

    res.json({
      status: 'success',
      data: { statistics: stats }
    });
  } catch (error) {
    console.error('Error getting device statistics:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get device statistics'
    });
  }
});

// Get user health data
router.get('/health-data', authenticateToken, async (req, res) => {
  try {
    const timeRange = req.query.timeRange || '24h';
    const healthData = await iotService.getUserHealthData(req.user.id, timeRange);

    res.json({
      status: 'success',
      data: { healthData }
    });
  } catch (error) {
    console.error('Error getting user health data:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get user health data'
    });
  }
});

// Update device status
router.patch('/device/:deviceId/status', 
  authenticateToken,
  [
    body('battery_level').optional().isInt({ min: 0, max: 100 }),
    body('signal_strength').optional().isInt({ min: -120, max: 0 }),
    body('status').optional().isIn(['connected', 'disconnected', 'low_battery', 'maintenance', 'error'])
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

    const { deviceId } = req.params;
    const statusData = req.body;

    await iotService.updateDeviceStatus(deviceId, statusData);

    res.json({
      status: 'success',
      message: 'Device status updated successfully'
    });
  } catch (error) {
    console.error('Error updating device status:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update device status'
    });
  }
});

// Get device health metrics
router.get('/health-metrics', authenticateToken, async (req, res) => {
  try {
    const timeRange = req.query.timeRange || '24h';
    const metrics = await iotService.getUserHealthData(req.user.id, timeRange);

    const healthScore = calculateHealthScore(metrics);
    
    res.json({
      status: 'success',
      data: { 
        metrics,
        healthScore,
        recommendations: generateHealthRecommendations(metrics)
      }
    });
  } catch (error) {
    console.error('Error getting health metrics:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get health metrics'
    });
  }
});

// Helper function to calculate health score
function calculateHealthScore(metrics) {
  let score = 100;
  
  if (metrics.heart_rate.current < 60 || metrics.heart_rate.current > 100) {
    score -= 20;
  } else if (metrics.heart_rate.current < 70 || metrics.heart_rate.current > 90) {
    score -= 10;
  }
  
  const [systolic, diastolic] = metrics.blood_pressure.current.split('/').map(Number);
  if (systolic > 140 || diastolic > 90) {
    score -= 25;
  } else if (systolic > 120 || diastolic > 80) {
    score -= 10;
  }
  
  if (metrics.temperature.current < 36 || metrics.temperature.current > 37.5) {
    score -= 15;
  }
  
  if (metrics.oxygen_saturation.current < 95) {
    score -= 20;
  }
  
  if (metrics.stress_level.current > 70) {
    score -= 15;
  } else if (metrics.stress_level.current > 50) {
    score -= 5;
  }
  
  if (metrics.sleep_quality.last_night < 60) {
    score -= 10;
  }
  
  return Math.max(0, Math.min(100, score));
}

// Helper function to generate health recommendations
function generateHealthRecommendations(metrics) {
  const recommendations = [];
  
  if (metrics.heart_rate.current > 100) {
    recommendations.push({
      type: 'warning',
      message: 'Your heart rate is elevated. Consider taking a break and resting.',
      priority: 'high'
    });
  }
  
  if (metrics.blood_pressure.current.split('/')[0] > 140) {
    recommendations.push({
      type: 'warning',
      message: 'Your blood pressure is high. Please consult a healthcare provider.',
      priority: 'high'
    });
  }
  
  if (metrics.stress_level.current > 70) {
    recommendations.push({
      type: 'info',
      message: 'High stress detected. Try deep breathing exercises or meditation.',
      priority: 'medium'
    });
  }
  
  if (metrics.sleep_quality.last_night < 60) {
    recommendations.push({
      type: 'info',
      message: 'Poor sleep quality detected. Ensure 7-9 hours of quality sleep.',
      priority: 'medium'
    });
  }
  
  if (metrics.steps_count.today < metrics.steps_count.goal * 0.8) {
    recommendations.push({
      type: 'info',
      message: `You're behind on your daily step goal. Try to walk more.`,
      priority: 'low'
    });
  }
  
  if (recommendations.length === 0) {
    recommendations.push({
      type: 'success',
      message: 'All health metrics are within normal ranges. Keep up the good work!',
      priority: 'low'
    });
  }
  
  return recommendations;
}

module.exports = router;

const express = require('express');
const { User, SafetyZone, Employee, Booking, Incident } = require('../models');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validateSafetyZoneCreation, validateId } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   GET /api/admin/dashboard-stats
 * @desc    Get dashboard statistics
 * @access  Private (Admin only)
 */
router.get('/dashboard-stats', authenticateToken, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalEmployees = await Employee.count();
    const totalBookings = await Booking.count();
    const totalIncidents = await Incident.count();
    const activeIncidents = await Incident.count({ where: { status: 'IN_PROGRESS' } });
    const totalSafetyZones = await SafetyZone.count({ where: { is_active: true } });

    res.json({
      status: 'success',
      data: {
        totalUsers,
        totalEmployees,
        totalBookings,
        totalIncidents,
        activeIncidents,
        totalSafetyZones
      }
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get dashboard statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/admin/safety-zones
 * @desc    Get all safety zones
 * @access  Private (Admin only)
 */
router.get('/safety-zones', authenticateToken, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const safetyZones = await SafetyZone.findAll({
      where: { is_active: true },
      order: [['created_at', 'DESC']]
    });

    res.json({
      status: 'success',
      data: { safetyZones }
    });

  } catch (error) {
    console.error('Get safety zones error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get safety zones',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/admin/safety-zones
 * @desc    Create new safety zone
 * @access  Private (Admin only)
 */
router.post('/safety-zones', authenticateToken, authorizeRoles('ADMIN'), validateSafetyZoneCreation, async (req, res) => {
  try {
    const { name, centerLatitude, centerLongitude, radiusMeters, zoneType } = req.body;

    const safetyZone = await SafetyZone.create({
      name,
      center_latitude: centerLatitude,
      center_longitude: centerLongitude,
      radius_meters: radiusMeters,
      zone_type: zoneType
    });

    res.status(201).json({
      status: 'success',
      message: 'Safety zone created successfully',
      data: { safetyZone }
    });

  } catch (error) {
    console.error('Create safety zone error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create safety zone',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PUT /api/admin/safety-zones/:id
 * @desc    Update safety zone
 * @access  Private (Admin only)
 */
router.put('/safety-zones/:id', authenticateToken, authorizeRoles('ADMIN'), validateId, validateSafetyZoneCreation, async (req, res) => {
  try {
    const { name, centerLatitude, centerLongitude, radiusMeters, zoneType } = req.body;

    const safetyZone = await SafetyZone.findByPk(req.params.id);
    if (!safetyZone) {
      return res.status(404).json({
        status: 'error',
        message: 'Safety zone not found'
      });
    }

    safetyZone.name = name;
    safetyZone.center_latitude = centerLatitude;
    safetyZone.center_longitude = centerLongitude;
    safetyZone.radius_meters = radiusMeters;
    safetyZone.zone_type = zoneType;

    await safetyZone.save();

    res.json({
      status: 'success',
      message: 'Safety zone updated successfully',
      data: { safetyZone }
    });

  } catch (error) {
    console.error('Update safety zone error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update safety zone',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   DELETE /api/admin/safety-zones/:id
 * @desc    Delete safety zone
 * @access  Private (Admin only)
 */
router.delete('/safety-zones/:id', authenticateToken, authorizeRoles('ADMIN'), validateId, async (req, res) => {
  try {
    const safetyZone = await SafetyZone.findByPk(req.params.id);
    if (!safetyZone) {
      return res.status(404).json({
        status: 'error',
        message: 'Safety zone not found'
      });
    }

    safetyZone.is_active = false;
    await safetyZone.save();

    res.json({
      status: 'success',
      message: 'Safety zone deleted successfully'
    });

  } catch (error) {
    console.error('Delete safety zone error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete safety zone',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/admin/employee-workload
 * @desc    Get employee workload statistics
 * @access  Private (Admin only)
 */
router.get('/employee-workload', authenticateToken, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const employees = await Employee.findAll({
      order: [['active_cases', 'DESC']]
    });

    const workloadData = employees.map(employee => ({
      id: employee.id,
      name: employee.name,
      email: employee.email,
      activeCases: employee.active_cases,
      totalCases: employee.total_cases,
      rating: employee.rating,
      isAvailable: employee.is_available
    }));

    res.json({
      status: 'success',
      data: { workloadData }
    });

  } catch (error) {
    console.error('Get employee workload error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get employee workload',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

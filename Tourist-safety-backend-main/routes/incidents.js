const express = require('express');
const { Incident, User, Employee } = require('../models');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validateIncidentCreation, validateIncidentStatusUpdate, validateId } = require('../middleware/validation');
const { sendIncidentAlertEmail } = require('../services/emailService');

const router = express.Router();

/**
 * @route   POST /api/incidents
 * @desc    Create new incident
 * @access  Private
 */
router.post('/', authenticateToken, validateIncidentCreation, async (req, res) => {
  try {
    const { type, description, location, severity, touristId } = req.body;

    // Verify tourist exists
    const tourist = await User.findByPk(touristId);
    if (!tourist) {
      return res.status(404).json({
        status: 'error',
        message: 'Tourist not found'
      });
    }

    // Create incident
    const incident = await Incident.create({
      type,
      description,
      location,
      severity,
      tourist_id: touristId,
      reported_at: new Date()
    });

    // Auto-assign employee (simplified logic)
    const availableEmployee = await Employee.findOne({
      where: { is_available: true },
      order: [['active_cases', 'ASC']]
    });

    if (availableEmployee) {
      incident.assigned_employee_id = availableEmployee.id;
      incident.status = 'IN_PROGRESS';
      await incident.save();

      // Send alert email
      await sendIncidentAlertEmail(incident, availableEmployee);
    }

    // Get incident with relations
    const incidentWithRelations = await Incident.findByPk(incident.id, {
      include: [
        { model: User, as: 'tourist' },
        { model: Employee, as: 'assignedEmployee' }
      ]
    });

    res.status(201).json({
      status: 'success',
      message: 'Incident reported successfully',
      data: { incident: incidentWithRelations }
    });

  } catch (error) {
    console.error('Create incident error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create incident',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/incidents
 * @desc    Get incidents
 * @access  Private
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    let whereClause = {};

    // Filter by role
    if (req.user.role === 'EMPLOYEE') {
      const employee = await Employee.findOne({ where: { email: req.user.email } });
      if (employee) {
        whereClause.assigned_employee_id = employee.id;
      }
    } else if (req.user.role === 'TOURIST') {
      whereClause.tourist_id = req.user.id;
    }

    const incidents = await Incident.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'tourist' },
        { model: Employee, as: 'assignedEmployee' }
      ],
      order: [['reported_at', 'DESC']]
    });

    res.json({
      status: 'success',
      data: { incidents }
    });

  } catch (error) {
    console.error('Get incidents error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get incidents',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PUT /api/incidents/:id/status
 * @desc    Update incident status
 * @access  Private
 */
router.put('/:id/status', authenticateToken, validateId, validateIncidentStatusUpdate, async (req, res) => {
  try {
    const { status } = req.body;
    const incident = await Incident.findByPk(req.params.id);

    if (!incident) {
      return res.status(404).json({
        status: 'error',
        message: 'Incident not found'
      });
    }

    // Check permissions
    if (req.user.role === 'TOURIST' && incident.tourist_id !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    incident.status = status;
    if (status === 'RESOLVED') {
      incident.resolved_at = new Date();
    }
    await incident.save();

    res.json({
      status: 'success',
      message: 'Incident status updated successfully',
      data: { incident }
    });

  } catch (error) {
    console.error('Update incident status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update incident status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

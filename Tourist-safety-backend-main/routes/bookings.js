const express = require('express');
const { Booking, User, Service, Employee, DigitalId } = require('../models');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validateBookingCreation, validateBookingStatusUpdate, validateId } = require('../middleware/validation');
const { sendBookingConfirmationEmail } = require('../services/emailService');
const { generateDigitalIdHash } = require('../services/blockchainService');

const router = express.Router();

/**
 * @route   POST /api/bookings
 * @desc    Create a new booking
 * @access  Private
 */
router.post('/', authenticateToken, validateBookingCreation, async (req, res) => {
  try {
    const {
      serviceId,
      startDate,
      endDate,
      destination,
      groupSize,
      accommodation,
      budget,
      emergencyContact,
      specialRequirements
    } = req.body;

    // Get user
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Get service
    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: 'Service not found'
      });
    }

    // Create booking
    const booking = await Booking.create({
      user_id: user.id,
      service_id: serviceId,
      start_date: startDate,
      end_date: endDate,
      destination,
      group_size: groupSize,
      accommodation,
      budget,
      emergency_contact: emergencyContact,
      special_requirements: specialRequirements,
      status: 'PENDING'
    });

    // Auto-assign employee (simplified logic)
    const availableEmployee = await Employee.findOne({
      where: { is_available: true },
      order: [['active_cases', 'ASC']]
    });

    if (availableEmployee) {
      booking.assigned_employee_id = availableEmployee.id;
      booking.status = 'CONFIRMED';
      await booking.save();

      // Update employee active cases
      await availableEmployee.increment('active_cases');
    }

    // Get or create digital ID
    let digitalId = await DigitalId.findOne({ where: { user_id: user.id } });
    if (!digitalId) {
      const digitalIdHash = generateDigitalIdHash(user);
      digitalId = await DigitalId.create({
        digital_id_hash: digitalIdHash,
        user_id: user.id,
        is_verified: true
      });
    }

    // Send confirmation email
    const bookingWithRelations = await Booking.findByPk(booking.id, {
      include: [
        { model: User, as: 'user' },
        { model: Service, as: 'service' },
        { model: Employee, as: 'assignedEmployee' }
      ]
    });

    await sendBookingConfirmationEmail(bookingWithRelations, digitalId.digital_id_hash);

    res.status(201).json({
      status: 'success',
      message: 'Booking created successfully',
      data: {
        booking: {
          id: booking.id,
          startDate: booking.start_date,
          endDate: booking.end_date,
          destination: booking.destination,
          groupSize: booking.group_size,
          accommodation: booking.accommodation,
          budget: booking.budget,
          emergencyContact: booking.emergency_contact,
          specialRequirements: booking.special_requirements,
          status: booking.status,
          createdAt: booking.created_at,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone
          },
          service: {
            id: service.id,
            name: service.name,
            serviceType: service.service_type
          },
          assignedEmployee: bookingWithRelations.assignedEmployee ? {
            id: bookingWithRelations.assignedEmployee.id,
            name: bookingWithRelations.assignedEmployee.name,
            phone: bookingWithRelations.assignedEmployee.phone,
            email: bookingWithRelations.assignedEmployee.email,
            experienceYears: bookingWithRelations.assignedEmployee.experience_years,
            specializations: bookingWithRelations.assignedEmployee.specializations,
            rating: bookingWithRelations.assignedEmployee.rating
          } : null
        },
        digitalId: digitalId.digital_id_hash
      }
    });

  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/bookings/my-bookings
 * @desc    Get bookings for current user
 * @access  Private
 */
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { user_id: req.user.id },
      include: [
        { model: Service, as: 'service' },
        { model: Employee, as: 'assignedEmployee' }
      ],
      order: [['created_at', 'DESC']]
    });

    const formattedBookings = bookings.map(booking => ({
      id: booking.id,
      startDate: booking.start_date,
      endDate: booking.end_date,
      destination: booking.destination,
      groupSize: booking.group_size,
      accommodation: booking.accommodation,
      budget: booking.budget,
      emergencyContact: booking.emergency_contact,
      specialRequirements: booking.special_requirements,
      status: booking.status,
      createdAt: booking.created_at,
      service: {
        id: booking.service.id,
        name: booking.service.name,
        serviceType: booking.service.service_type
      },
      assignedEmployee: booking.assignedEmployee ? {
        id: booking.assignedEmployee.id,
        name: booking.assignedEmployee.name,
        phone: booking.assignedEmployee.phone,
        email: booking.assignedEmployee.email,
        experienceYears: booking.assignedEmployee.experience_years,
        specializations: booking.assignedEmployee.specializations,
        rating: booking.assignedEmployee.rating
      } : null
    }));

    res.json({
      status: 'success',
      data: { bookings: formattedBookings }
    });

  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/bookings/:id
 * @desc    Get booking by ID
 * @access  Private
 */
router.get('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      where: { 
        id: req.params.id,
        user_id: req.user.id 
      },
      include: [
        { model: Service, as: 'service' },
        { model: Employee, as: 'assignedEmployee' }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    res.json({
      status: 'success',
      data: { booking }
    });

  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PUT /api/bookings/:id/status
 * @desc    Update booking status
 * @access  Private
 */
router.put('/:id/status', authenticateToken, validateId, validateBookingStatusUpdate, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findOne({
      where: { 
        id: req.params.id,
        user_id: req.user.id 
      }
    });

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    booking.status = status;
    await booking.save();

    res.json({
      status: 'success',
      message: 'Booking status updated successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PUT /api/bookings/:id/cancel
 * @desc    Cancel booking
 * @access  Private
 */
router.put('/:id/cancel', authenticateToken, validateId, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      where: { 
        id: req.params.id,
        user_id: req.user.id 
      },
      include: [{ model: Employee, as: 'assignedEmployee' }]
    });

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    // Unassign employee if assigned
    if (booking.assignedEmployee) {
      await booking.assignedEmployee.decrement('active_cases');
    }

    booking.status = 'CANCELLED';
    await booking.save();

    res.json({
      status: 'success',
      message: 'Booking cancelled successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to cancel booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/bookings/employee/assigned
 * @desc    Get bookings assigned to employee
 * @access  Private (Employee only)
 */
router.get('/employee/assigned', authenticateToken, authorizeRoles('EMPLOYEE'), async (req, res) => {
  try {
    // Find employee by user email
    const employee = await Employee.findOne({
      where: { email: req.user.email }
    });

    if (!employee) {
      return res.status(404).json({
        status: 'error',
        message: 'Employee profile not found'
      });
    }

    const bookings = await Booking.findAll({
      where: { assigned_employee_id: employee.id },
      include: [
        { model: User, as: 'user' },
        { model: Service, as: 'service' }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      status: 'success',
      data: { bookings }
    });

  } catch (error) {
    console.error('Get assigned bookings error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get assigned bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/bookings/admin/all
 * @desc    Get all bookings (Admin only)
 * @access  Private (Admin only)
 */
router.get('/admin/all', authenticateToken, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: User, as: 'user' },
        { model: Service, as: 'service' },
        { model: Employee, as: 'assignedEmployee' }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      status: 'success',
      data: { bookings }
    });

  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get all bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

const { body, param, query, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User validation rules
const validateUserRegistration = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .isIn(['TOURIST', 'EMPLOYEE', 'ADMIN'])
    .withMessage('Role must be TOURIST, EMPLOYEE, or ADMIN'),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone must be between 10 and 20 characters'),
  body('emergencyContact')
    .optional()
    .isLength({ min: 10, max: 20 })
    .withMessage('Emergency contact must be between 10 and 20 characters'),
  handleValidationErrors
];

const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

const validateProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone must be between 10 and 20 characters'),
  body('emergencyContact')
    .optional()
    .isLength({ min: 10, max: 20 })
    .withMessage('Emergency contact must be between 10 and 20 characters'),
  handleValidationErrors
];

// Booking validation rules
const validateBookingCreation = [
  body('serviceId')
    .isInt({ min: 1 })
    .withMessage('Valid service ID is required'),
  body('startDate')
    .isISO8601()
    .toDate()
    .withMessage('Valid start date is required'),
  body('endDate')
    .isISO8601()
    .toDate()
    .withMessage('Valid end date is required'),
  body('destination')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Destination must be between 1 and 200 characters'),
  body('groupSize')
    .isInt({ min: 1, max: 20 })
    .withMessage('Group size must be between 1 and 20'),
  body('accommodation')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Accommodation must not exceed 100 characters'),
  body('budget')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Budget must not exceed 100 characters'),
  body('emergencyContact')
    .optional()
    .isLength({ min: 10, max: 20 })
    .withMessage('Emergency contact must be between 10 and 20 characters'),
  body('specialRequirements')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Special requirements must not exceed 1000 characters'),
  handleValidationErrors
];

const validateBookingStatusUpdate = [
  body('status')
    .isIn(['PENDING', 'CONFIRMED', 'ACTIVE', 'COMPLETED', 'CANCELLED'])
    .withMessage('Invalid booking status'),
  handleValidationErrors
];

// Incident validation rules
const validateIncidentCreation = [
  body('type')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Incident type must be between 1 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters'),
  body('location')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Location must be between 1 and 200 characters'),
  body('severity')
    .isIn(['LOW', 'MEDIUM', 'HIGH'])
    .withMessage('Severity must be LOW, MEDIUM, or HIGH'),
  body('touristId')
    .isInt({ min: 1 })
    .withMessage('Valid tourist ID is required'),
  handleValidationErrors
];

const validateIncidentStatusUpdate = [
  body('status')
    .isIn(['REPORTED', 'IN_PROGRESS', 'RESOLVED'])
    .withMessage('Invalid incident status'),
  handleValidationErrors
];

// Employee validation rules
const validateEmployeeCreation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('phone')
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone must be between 10 and 20 characters'),
  body('experienceYears')
    .optional()
    .isInt({ min: 0, max: 50 })
    .withMessage('Experience years must be between 0 and 50'),
  body('specializations')
    .optional()
    .isArray()
    .withMessage('Specializations must be an array'),
  handleValidationErrors
];

// Safety zone validation rules
const validateSafetyZoneCreation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Name must be between 1 and 200 characters'),
  body('centerLatitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('centerLongitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('radiusMeters')
    .isInt({ min: 100, max: 50000 })
    .withMessage('Radius must be between 100 and 50000 meters'),
  body('zoneType')
    .isIn(['SAFE', 'WARNING', 'DANGER'])
    .withMessage('Zone type must be SAFE, WARNING, or DANGER'),
  handleValidationErrors
];

// Location tracking validation rules
const validateLocationUpdate = [
  body('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('accuracy')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Accuracy must be a positive number'),
  body('altitude')
    .optional()
    .isFloat()
    .withMessage('Altitude must be a number'),
  body('speed')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Speed must be a positive number'),
  body('heading')
    .optional()
    .isFloat({ min: 0, max: 360 })
    .withMessage('Heading must be between 0 and 360'),
  handleValidationErrors
];

// Parameter validation
const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Valid ID is required'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateProfileUpdate,
  validateBookingCreation,
  validateBookingStatusUpdate,
  validateIncidentCreation,
  validateIncidentStatusUpdate,
  validateEmployeeCreation,
  validateSafetyZoneCreation,
  validateLocationUpdate,
  validateId
};

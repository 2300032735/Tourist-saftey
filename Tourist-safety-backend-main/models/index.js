const User = require('./User');
const Employee = require('./Employee');
const Service = require('./Service');
const Booking = require('./Booking');
const Incident = require('./Incident');
const DigitalId = require('./DigitalId');
const SafetyZone = require('./SafetyZone');
const LocationTracking = require('./LocationTracking');
const AnomalyDetection = require('./AnomalyDetection');
const PanicAlert = require('./PanicAlert');

// Define associations

// User associations
User.hasOne(DigitalId, { foreignKey: 'user_id', as: 'digitalId' });
User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings' });
User.hasMany(Incident, { foreignKey: 'tourist_id', as: 'incidents' });
User.hasMany(LocationTracking, { foreignKey: 'user_id', as: 'locationTracking' });
User.hasMany(AnomalyDetection, { foreignKey: 'user_id', as: 'anomalies' });
User.hasMany(PanicAlert, { foreignKey: 'user_id', as: 'panicAlerts' });

// Employee associations
Employee.hasMany(Booking, { foreignKey: 'assigned_employee_id', as: 'assignedBookings' });
Employee.hasMany(Incident, { foreignKey: 'assigned_employee_id', as: 'assignedIncidents' });
Employee.hasMany(PanicAlert, { foreignKey: 'assigned_employee_id', as: 'assignedPanicAlerts' });

// Service associations
Service.hasMany(Booking, { foreignKey: 'service_id', as: 'bookings' });

// Booking associations
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Booking.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });
Booking.belongsTo(Employee, { foreignKey: 'assigned_employee_id', as: 'assignedEmployee' });

// Incident associations
Incident.belongsTo(User, { foreignKey: 'tourist_id', as: 'tourist' });
Incident.belongsTo(Employee, { foreignKey: 'assigned_employee_id', as: 'assignedEmployee' });

// DigitalId associations
DigitalId.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// LocationTracking associations
LocationTracking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
LocationTracking.belongsTo(SafetyZone, { foreignKey: 'safety_zone_id', as: 'safetyZone' });

// AnomalyDetection associations
AnomalyDetection.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// PanicAlert associations
PanicAlert.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
PanicAlert.belongsTo(Employee, { foreignKey: 'assigned_employee_id', as: 'assignedEmployee' });

// SafetyZone associations
SafetyZone.hasMany(LocationTracking, { foreignKey: 'safety_zone_id', as: 'locationTracking' });

module.exports = {
  User,
  Employee,
  Service,
  Booking,
  Incident,
  DigitalId,
  SafetyZone,
  LocationTracking,
  AnomalyDetection,
  PanicAlert
};

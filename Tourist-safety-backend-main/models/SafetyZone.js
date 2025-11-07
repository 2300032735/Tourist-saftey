const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SafetyZone = sequelize.define('SafetyZone', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  zone_type: {
    type: DataTypes.ENUM('SAFE', 'WARNING', 'DANGER', 'RESTRICTED'),
    allowNull: false,
    defaultValue: 'SAFE'
  },
  coordinates: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'Array of coordinates defining the zone boundary'
  },
  center_lat: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false,
    comment: 'Center latitude of the zone'
  },
  center_lng: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false,
    comment: 'Center longitude of the zone'
  },
  radius: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: 'Radius in meters for circular zones'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  alert_message: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Custom alert message for this zone'
  },
  risk_level: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
    allowNull: false,
    defaultValue: 'LOW'
  },
  time_restrictions: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Time-based restrictions for the zone'
  },
  weather_dependent: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Whether zone safety depends on weather conditions'
  },
  emergency_contacts: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Emergency contacts specific to this zone'
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Additional metadata for the zone'
  }
}, {
  tableName: 'safety_zones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['zone_type']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['risk_level']
    },
    {
      fields: ['center_lat', 'center_lng']
    }
  ]
});

module.exports = SafetyZone;
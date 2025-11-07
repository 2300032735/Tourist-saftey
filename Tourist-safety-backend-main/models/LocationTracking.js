const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const LocationTracking = sequelize.define('LocationTracking', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  accuracy: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: 'GPS accuracy in meters'
  },
  altitude: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: 'Altitude in meters'
  },
  speed: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: 'Speed in km/h'
  },
  heading: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Direction in degrees'
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Reverse geocoded address'
  },
  safety_zone_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'safety_zones',
      key: 'id'
    }
  },
  zone_status: {
    type: DataTypes.ENUM('INSIDE_SAFE', 'INSIDE_WARNING', 'INSIDE_DANGER', 'INSIDE_RESTRICTED', 'OUTSIDE'),
    allowNull: true
  },
  battery_level: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    },
    comment: 'Device battery level percentage'
  },
  is_charging: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  network_type: {
    type: DataTypes.ENUM('WIFI', '4G', '5G', '3G', '2G', 'UNKNOWN'),
    allowNull: true
  },
  signal_strength: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: -120,
      max: 0
    },
    comment: 'Signal strength in dBm'
  },
  is_moving: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  activity_type: {
    type: DataTypes.ENUM('STATIONARY', 'WALKING', 'RUNNING', 'DRIVING', 'CYCLING', 'UNKNOWN'),
    allowNull: true
  },
  confidence: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 1
    },
    comment: 'Confidence level of the tracking data'
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Additional tracking metadata'
  }
}, {
  tableName: 'location_tracking',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['created_at']
    },
    {
      fields: ['safety_zone_id']
    },
    {
      fields: ['zone_status']
    },
    {
      fields: ['latitude', 'longitude']
    }
  ]
});

module.exports = LocationTracking;
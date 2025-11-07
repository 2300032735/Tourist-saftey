const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AnomalyDetection = sequelize.define('AnomalyDetection', {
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
  anomaly_type: {
    type: DataTypes.ENUM(
      'LOCATION_DROPOFF',
      'PROLONGED_INACTIVITY',
      'ROUTE_DEVIATION',
      'UNUSUAL_MOVEMENT',
      'SILENT_BEHAVIOR',
      'DISTRESS_SIGNAL',
      'BATTERY_LOW',
      'SIGNAL_LOSS',
      'ZONE_VIOLATION',
      'SPEED_ANOMALY'
    ),
    allowNull: false
  },
  severity: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
    allowNull: false,
    defaultValue: 'LOW'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  detected_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  location_data: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Location data when anomaly was detected'
  },
  behavior_data: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Behavioral data that triggered the anomaly'
  },
  confidence_score: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
    validate: {
      min: 0,
      max: 1
    },
    comment: 'AI confidence score for the anomaly detection'
  },
  is_false_positive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  is_resolved: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  resolved_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  resolution_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ai_model_version: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Version of AI model used for detection'
  },
  alert_sent: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  alert_recipients: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'List of recipients who were alerted'
  },
  escalation_level: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 5
    },
    comment: 'Escalation level (0-5)'
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Additional anomaly detection metadata'
  }
}, {
  tableName: 'anomaly_detections',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['anomaly_type']
    },
    {
      fields: ['severity']
    },
    {
      fields: ['detected_at']
    },
    {
      fields: ['is_resolved']
    },
    {
      fields: ['confidence_score']
    }
  ]
});

module.exports = AnomalyDetection;

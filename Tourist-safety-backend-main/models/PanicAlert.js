const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PanicAlert = sequelize.define('PanicAlert', {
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
  alert_type: {
    type: DataTypes.ENUM('PANIC_BUTTON', 'AUTO_DETECTED', 'MANUAL_TRIGGER', 'SOS'),
    allowNull: false,
    defaultValue: 'PANIC_BUTTON'
  },
  severity: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
    allowNull: false,
    defaultValue: 'HIGH'
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'User-provided description of the emergency'
  },
  triggered_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  status: {
    type: DataTypes.ENUM('ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED'),
    allowNull: false,
    defaultValue: 'ACTIVE'
  },
  assigned_employee_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'employees',
      key: 'id'
    }
  },
  police_notified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  police_reference: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Police case reference number'
  },
  emergency_contacts_notified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  response_time: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Response time in seconds'
  },
  resolution_time: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Resolution time in seconds'
  },
  resolved_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  resolution_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  media_files: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of media files (photos, videos, audio)'
  },
  witness_contacts: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Witness contact information'
  },
  medical_required: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  medical_provider: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  follow_up_required: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  follow_up_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Additional alert metadata'
  }
}, {
  tableName: 'panic_alerts',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['severity']
    },
    {
      fields: ['triggered_at']
    },
    {
      fields: ['assigned_employee_id']
    },
    {
      fields: ['police_notified']
    }
  ]
});

module.exports = PanicAlert;

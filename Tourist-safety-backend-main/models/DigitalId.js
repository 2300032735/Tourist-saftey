const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DigitalId = sequelize.define('DigitalId', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  digital_id_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [1, 255]
    }
  },
  blockchain_tx_hash: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      len: [0, 255]
    }
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  kyc_data: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Stores encrypted KYC information (Aadhaar, passport, etc.)'
  },
  trip_itinerary: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Stores encrypted trip itinerary and travel plans'
  },
  emergency_contacts: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Stores encrypted emergency contact information'
  },
  validity_start: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  validity_end: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Digital ID validity end date'
  },
  safety_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 100,
    validate: {
      min: 0,
      max: 100
    },
    comment: 'Tourist safety score based on behavior and location patterns'
  },
  risk_level: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
    allowNull: false,
    defaultValue: 'LOW'
  },
  last_activity: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Last recorded activity timestamp'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  encryption_key: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Encryption key for sensitive data'
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Additional metadata and blockchain transaction details'
  }
}, {
  tableName: 'digital_ids',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['digital_id_hash']
    },
    {
      fields: ['blockchain_tx_hash']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['safety_score']
    }
  ]
});

module.exports = DigitalId;

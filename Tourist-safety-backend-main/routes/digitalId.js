const express = require('express');
const { DigitalId, User } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const blockchainService = require('../services/blockchainService');
const { body, validationResult } = require('express-validator');

const router = express.Router();

/**
 * @route   GET /api/digital-id/my-id
 * @desc    Get current user's digital ID
 * @access  Private
 */
router.get('/my-id', authenticateToken, async (req, res) => {
  try {
    const digitalId = await DigitalId.findOne({
      where: { user_id: req.user.id },
      include: [{ model: User, as: 'user' }]
    });

    if (!digitalId) {
      return res.status(404).json({
        status: 'error',
        message: 'Digital ID not found'
      });
    }

    res.json({
      status: 'success',
      data: { digitalId }
    });

  } catch (error) {
    console.error('Get digital ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get digital ID',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/digital-id/generate
 * @desc    Generate digital ID for current user
 * @access  Private
 */
router.post('/generate', 
  authenticateToken,
  [
    body('kyc_data').optional().isObject(),
    body('trip_itinerary').optional().isObject(),
    body('emergency_contacts').optional().isArray(),
    body('validity_end').optional().isISO8601()
  ],
  async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Check if user already has a digital ID
    const existingDigitalId = await DigitalId.findOne({
      where: { user_id: req.user.id }
    });

    if (existingDigitalId && existingDigitalId.is_active) {
      return res.status(400).json({
        status: 'error',
        message: 'Active digital ID already exists for this user'
      });
    }

    // Get user data
    const user = await User.findByPk(req.user.id);
    
    // Prepare KYC and trip data
    const kycData = req.body.kyc_data || {};
    const tripItinerary = req.body.trip_itinerary || {};
    const emergencyContacts = req.body.emergency_contacts || [];

    // Generate encryption key
    const encryptionKey = blockchainService.generateEncryptionKey();

    // Encrypt sensitive data
    const encryptedKycData = kycData ? blockchainService.encryptData(kycData) : null;
    const encryptedTripItinerary = tripItinerary ? blockchainService.encryptData(tripItinerary) : null;
    const encryptedEmergencyContacts = emergencyContacts.length > 0 ? blockchainService.encryptData(emergencyContacts) : null;

    // Generate digital ID hash with enhanced data
    const digitalIdHash = blockchainService.generateDigitalIdHash(user, kycData, tripItinerary);

    // Create blockchain transaction
    const blockchainTx = await blockchainService.createBlockchainTransaction(
      digitalIdHash, 
      user, 
      { kyc_verified: !!kycData.aadhaar || !!kycData.passport }
    );

    // Calculate initial safety score
    const safetyScore = blockchainService.calculateSafetyScore({
      locationRisk: 'LOW',
      timeOfDay: new Date().getHours() < 18 ? 'DAY' : 'NIGHT',
      weatherRisk: 'LOW',
      crowdDensity: 'MEDIUM',
      previousIncidents: 0
    });

    const riskLevel = blockchainService.getRiskLevel(safetyScore);

    // Create digital ID with enhanced features
    const digitalId = await DigitalId.create({
      digital_id_hash: digitalIdHash,
      blockchain_tx_hash: blockchainTx.hash,
      user_id: user.id,
      is_verified: true,
      kyc_data: encryptedKycData,
      trip_itinerary: encryptedTripItinerary,
      emergency_contacts: encryptedEmergencyContacts,
      validity_start: new Date(),
      validity_end: req.body.validity_end ? new Date(req.body.validity_end) : null,
      safety_score: safetyScore,
      risk_level: riskLevel,
      last_activity: new Date(),
      is_active: true,
      encryption_key: encryptionKey,
      metadata: {
        blockchain_tx: blockchainTx,
        generated_at: new Date().toISOString(),
        version: '2.0'
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Digital ID generated successfully',
      data: { 
        digitalId: {
          id: digitalId.id,
          digital_id_hash: digitalId.digital_id_hash,
          is_verified: digitalId.is_verified,
          safety_score: digitalId.safety_score,
          risk_level: digitalId.risk_level,
          validity_start: digitalId.validity_start,
          validity_end: digitalId.validity_end,
          blockchain_tx_hash: digitalId.blockchain_tx_hash
        }
      }
    });

  } catch (error) {
    console.error('Generate digital ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate digital ID',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/digital-id/verify
 * @desc    Verify digital ID
 * @access  Public
 */
router.post('/verify', async (req, res) => {
  try {
    const { digitalIdHash } = req.body;

    if (!digitalIdHash) {
      return res.status(400).json({
        status: 'error',
        message: 'Digital ID hash is required'
      });
    }

    // Verify on blockchain
    const verificationResult = await blockchainService.verifyDigitalId(digitalIdHash);

    // Check in database
    const digitalId = await DigitalId.findOne({
      where: { digital_id_hash: digitalIdHash },
      include: [{ model: User, as: 'user' }]
    });

    res.json({
      status: 'success',
      data: {
        isValid: verificationResult.isValid && !!digitalId,
        isVerified: digitalId?.is_verified || false,
        user: digitalId?.user ? {
          id: digitalId.user.id,
          name: digitalId.user.name,
          email: digitalId.user.email,
          role: digitalId.user.role
        } : null,
        verificationResult
      }
    });

  } catch (error) {
    console.error('Verify digital ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to verify digital ID',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/digital-id/history/:digitalIdHash
 * @desc    Get digital ID transaction history
 * @access  Public
 */
router.get('/history/:digitalIdHash', async (req, res) => {
  try {
    const { digitalIdHash } = req.params;

    if (!digitalIdHash) {
      return res.status(400).json({
        status: 'error',
        message: 'Digital ID hash is required'
      });
    }

    // Get history from blockchain service
    const history = await blockchainService.getDigitalIdHistory(digitalIdHash);

    res.json({
      status: 'success',
      data: { history }
    });

  } catch (error) {
    console.error('Get digital ID history error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get digital ID history',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/digital-id/qr-code
 * @desc    Generate QR code data for digital ID
 * @access  Private
 */
router.post('/qr-code', authenticateToken, async (req, res) => {
  try {
    const digitalId = await DigitalId.findOne({
      where: { user_id: req.user.id, is_active: true }
    });

    if (!digitalId) {
      return res.status(404).json({
        status: 'error',
        message: 'Active digital ID not found'
      });
    }

    const user = await User.findByPk(req.user.id);
    const qrData = blockchainService.generateQRCodeData(digitalId.digital_id_hash, user);

    res.json({
      status: 'success',
      data: { qrData }
    });

  } catch (error) {
    console.error('Generate QR code error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate QR code',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/digital-id/verify-qr
 * @desc    Verify QR code data
 * @access  Public
 */
router.post('/verify-qr', async (req, res) => {
  try {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({
        status: 'error',
        message: 'QR code data is required'
      });
    }

    const verificationResult = blockchainService.verifyQRCode(qrData);

    res.json({
      status: 'success',
      data: verificationResult
    });

  } catch (error) {
    console.error('Verify QR code error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to verify QR code',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PATCH /api/digital-id/update-safety-score
 * @desc    Update safety score for digital ID
 * @access  Private
 */
router.patch('/update-safety-score', 
  authenticateToken,
  [
    body('safety_score').isInt({ min: 0, max: 100 }),
    body('risk_factors').optional().isObject()
  ],
  async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const digitalId = await DigitalId.findOne({
      where: { user_id: req.user.id, is_active: true }
    });

    if (!digitalId) {
      return res.status(404).json({
        status: 'error',
        message: 'Active digital ID not found'
      });
    }

    const { safety_score, risk_factors } = req.body;
    const riskLevel = blockchainService.getRiskLevel(safety_score);

    await digitalId.update({
      safety_score,
      risk_level: riskLevel,
      last_activity: new Date(),
      metadata: {
        ...digitalId.metadata,
        last_safety_update: new Date().toISOString(),
        risk_factors: risk_factors || {}
      }
    });

    res.json({
      status: 'success',
      message: 'Safety score updated successfully',
      data: { 
        safety_score: digitalId.safety_score,
        risk_level: digitalId.risk_level
      }
    });

  } catch (error) {
    console.error('Update safety score error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update safety score',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/digital-id/decrypt-data
 * @desc    Decrypt sensitive data for current user
 * @access  Private
 */
router.get('/decrypt-data', authenticateToken, async (req, res) => {
  try {
    const digitalId = await DigitalId.findOne({
      where: { user_id: req.user.id, is_active: true }
    });

    if (!digitalId) {
      return res.status(404).json({
        status: 'error',
        message: 'Active digital ID not found'
      });
    }

    const decryptedData = {};

    if (digitalId.kyc_data) {
      decryptedData.kyc_data = blockchainService.decryptData(digitalId.kyc_data);
    }

    if (digitalId.trip_itinerary) {
      decryptedData.trip_itinerary = blockchainService.decryptData(digitalId.trip_itinerary);
    }

    if (digitalId.emergency_contacts) {
      decryptedData.emergency_contacts = blockchainService.decryptData(digitalId.emergency_contacts);
    }

    res.json({
      status: 'success',
      data: decryptedData
    });

  } catch (error) {
    console.error('Decrypt data error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to decrypt data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

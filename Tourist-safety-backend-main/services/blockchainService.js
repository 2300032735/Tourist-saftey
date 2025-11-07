const crypto = require('crypto-js');

class BlockchainService {
  constructor() {
    this.network = process.env.BLOCKCHAIN_NETWORK || 'demo';
    this.contractAddress = process.env.BLOCKCHAIN_CONTRACT_ADDRESS || '0x1234567890abcdef';
    this.encryptionKey = process.env.ENCRYPTION_KEY || 'safetrip-guardian-2025';
  }

  /**
   * Generate a unique digital ID hash for a user
   * @param {Object} user - User object
   * @param {Object} kycData - KYC data (Aadhaar, passport, etc.)
   * @param {Object} tripItinerary - Trip itinerary data
   * @returns {string} - Digital ID hash
   */
  generateDigitalIdHash(user, kycData = {}, tripItinerary = {}) {
    const timestamp = Date.now();
    const userData = `${user.id}-${user.email}-${user.role}-${timestamp}`;
    const kycHash = kycData.aadhaar ? crypto.SHA256(kycData.aadhaar).toString().substring(0, 8) : '';
    const tripHash = tripItinerary.destinations ? crypto.SHA256(JSON.stringify(tripItinerary.destinations)).toString().substring(0, 8) : '';
    const randomSalt = crypto.lib.WordArray.random(16).toString();
    
    // Create a comprehensive hash using SHA-256
    const combinedData = `${userData}-${kycHash}-${tripHash}-${randomSalt}`;
    const hash = crypto.SHA256(combinedData).toString();
    
    // Format as STG-XXXXXXXX format
    return `STG-${hash.substring(0, 16).toUpperCase()}`;
  }

  /**
   * Encrypt sensitive data
   * @param {Object} data - Data to encrypt
   * @returns {string} - Encrypted data
   */
  encryptData(data) {
    const jsonString = JSON.stringify(data);
    return crypto.AES.encrypt(jsonString, this.encryptionKey).toString();
  }

  /**
   * Decrypt sensitive data
   * @param {string} encryptedData - Encrypted data
   * @returns {Object} - Decrypted data
   */
  decryptData(encryptedData) {
    try {
      const bytes = crypto.AES.decrypt(encryptedData, this.encryptionKey);
      const decryptedString = bytes.toString(crypto.enc.Utf8);
      return JSON.parse(decryptedString);
    } catch (error) {
      console.error('Decryption error:', error);
      return null;
    }
  }

  /**
   * Generate encryption key for user data
   * @returns {string} - Unique encryption key
   */
  generateEncryptionKey() {
    return crypto.lib.WordArray.random(32).toString();
  }

  /**
   * Simulate blockchain transaction for digital ID
   * @param {string} digitalIdHash - Digital ID hash
   * @param {Object} user - User object
   * @param {Object} metadata - Additional metadata
   * @returns {Object} - Transaction details
   */
  async createBlockchainTransaction(digitalIdHash, user, metadata = {}) {
    // In a real implementation, this would interact with actual blockchain
    // For demo purposes, we'll simulate the transaction
    
    const transaction = {
      hash: crypto.SHA256(`${digitalIdHash}-${Date.now()}-${Math.random()}`).toString(),
      blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
      gasUsed: Math.floor(Math.random() * 50000) + 21000,
      status: 'success',
      timestamp: new Date().toISOString(),
      network: this.network,
      contractAddress: this.contractAddress,
      metadata: {
        userId: user.id,
        userRole: user.role,
        ...metadata
      }
    };

    return transaction;
  }

  /**
   * Verify digital ID on blockchain
   * @param {string} digitalIdHash - Digital ID hash to verify
   * @returns {Object} - Verification result
   */
  async verifyDigitalId(digitalIdHash) {
    // In a real implementation, this would query the blockchain
    // For demo purposes, we'll simulate verification
    
    const isValid = digitalIdHash.startsWith('STG-') && digitalIdHash.length === 20;
    const isActive = isValid && !digitalIdHash.includes('EXPIRED');
    
    return {
      isValid,
      isActive,
      verifiedAt: new Date().toISOString(),
      network: this.network,
      contractAddress: this.contractAddress,
      tamperProof: this.isTamperProof(digitalIdHash)
    };
  }

  /**
   * Get digital ID history (simulated)
   * @param {string} digitalIdHash - Digital ID hash
   * @returns {Array} - Transaction history
   */
  async getDigitalIdHistory(digitalIdHash) {
    // Simulate transaction history
    const baseTime = Date.now();
    return [
      {
        action: 'CREATED',
        timestamp: new Date(baseTime - 86400000).toISOString(),
        description: 'Digital ID created and registered on blockchain',
        blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
        txHash: crypto.SHA256(`${digitalIdHash}-created`).toString()
      },
      {
        action: 'VERIFIED',
        timestamp: new Date(baseTime - 43200000).toISOString(),
        description: 'Digital ID verified and activated',
        blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
        txHash: crypto.SHA256(`${digitalIdHash}-verified`).toString()
      },
      {
        action: 'KYC_UPDATED',
        timestamp: new Date(baseTime - 21600000).toISOString(),
        description: 'KYC information updated and verified',
        blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
        txHash: crypto.SHA256(`${digitalIdHash}-kyc`).toString()
      }
    ];
  }

  /**
   * Check if digital ID is tamper-proof
   * @param {string} digitalIdHash - Digital ID hash
   * @returns {boolean} - Tamper-proof status
   */
  isTamperProof(digitalIdHash) {
    // In a real implementation, this would check blockchain integrity
    return digitalIdHash.startsWith('STG-') && digitalIdHash.length === 20;
  }

  /**
   * Calculate safety score based on various factors
   * @param {Object} factors - Safety factors
   * @returns {number} - Safety score (0-100)
   */
  calculateSafetyScore(factors = {}) {
    let score = 100;
    
    // Deduct points based on risk factors
    if (factors.locationRisk === 'HIGH') score -= 20;
    if (factors.locationRisk === 'MEDIUM') score -= 10;
    
    if (factors.timeOfDay === 'NIGHT') score -= 15;
    if (factors.timeOfDay === 'EARLY_MORNING') score -= 5;
    
    if (factors.weatherRisk === 'HIGH') score -= 15;
    if (factors.weatherRisk === 'MEDIUM') score -= 8;
    
    if (factors.crowdDensity === 'HIGH') score -= 10;
    if (factors.crowdDensity === 'LOW') score -= 5;
    
    if (factors.previousIncidents > 0) score -= (factors.previousIncidents * 5);
    
    // Ensure score is between 0 and 100
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Determine risk level based on safety score
   * @param {number} safetyScore - Safety score (0-100)
   * @returns {string} - Risk level
   */
  getRiskLevel(safetyScore) {
    if (safetyScore >= 80) return 'LOW';
    if (safetyScore >= 60) return 'MEDIUM';
    if (safetyScore >= 40) return 'HIGH';
    return 'CRITICAL';
  }

  /**
   * Generate QR code data for digital ID
   * @param {string} digitalIdHash - Digital ID hash
   * @param {Object} user - User object
   * @returns {string} - QR code data
   */
  generateQRCodeData(digitalIdHash, user) {
    const qrData = {
      id: digitalIdHash,
      name: user.name,
      role: user.role,
      timestamp: Date.now(),
      verified: true
    };
    
    return crypto.AES.encrypt(JSON.stringify(qrData), this.encryptionKey).toString();
  }

  /**
   * Verify QR code data
   * @param {string} qrData - QR code data
   * @returns {Object} - Verification result
   */
  verifyQRCode(qrData) {
    try {
      const decrypted = this.decryptData(qrData);
      const now = Date.now();
      const isExpired = (now - decrypted.timestamp) > 300000; // 5 minutes
      
      return {
        isValid: !isExpired && decrypted.verified,
        data: decrypted,
        isExpired
      };
    } catch (error) {
      return {
        isValid: false,
        error: 'Invalid QR code'
      };
    }
  }
}

module.exports = new BlockchainService();

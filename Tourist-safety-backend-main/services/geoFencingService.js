const { SafetyZone, LocationTracking, User } = require('../models');
const { Op } = require('sequelize');

class GeoFencingService {
  constructor() {
    this.earthRadius = 6371; // Earth's radius in kilometers
  }

  /**
   * Check if user is within any safety zones
   * @param {number} userId - User ID
   * @param {Object} location - Current location {latitude, longitude}
   * @returns {Object} - Zone status and alerts
   */
  async checkUserLocation(userId, location) {
    try {
      const { latitude, longitude } = location;
      
      if (!latitude || !longitude) {
        return {
          inZone: false,
          zoneStatus: 'UNKNOWN',
          alerts: [],
          safetyScore: 0
        };
      }

      // Find all active safety zones
      const safetyZones = await SafetyZone.findAll({
        where: { is_active: true }
      });

      let currentZone = null;
      let zoneStatus = 'OUTSIDE';
      let alerts = [];
      let safetyScore = 100;

      // Check each zone
      for (const zone of safetyZones) {
        const distance = this.calculateDistance(
          latitude, longitude,
          zone.center_lat, zone.center_lng
        );

        const zoneRadius = zone.radius || 1000; // Default 1km radius

        if (distance <= zoneRadius) {
          currentZone = zone;
          zoneStatus = this.getZoneStatus(zone.zone_type);
          
          // Generate alert based on zone type
          const alert = this.generateZoneAlert(zone, distance);
          if (alert) {
            alerts.push(alert);
          }

          // Update safety score based on zone risk
          safetyScore = this.calculateSafetyScore(zone, distance);
          break; // User can only be in one zone at a time
        }
      }

      // Save location tracking data
      await this.saveLocationTracking(userId, location, currentZone, zoneStatus);

      // Update user's safety score if they have a digital ID
      await this.updateUserSafetyScore(userId, safetyScore);

      return {
        inZone: !!currentZone,
        currentZone,
        zoneStatus,
        alerts,
        safetyScore,
        location: {
          latitude,
          longitude,
          address: location.address || 'Unknown location'
        }
      };
    } catch (error) {
      console.error('Error checking user location:', error);
      return {
        inZone: false,
        zoneStatus: 'ERROR',
        alerts: [{
          type: 'error',
          message: 'Unable to check location status',
          severity: 'low'
        }],
        safetyScore: 0
      };
    }
  }

  /**
   * Create a new safety zone
   * @param {Object} zoneData - Zone data
   * @returns {Object} - Created zone
   */
  async createSafetyZone(zoneData) {
    try {
      const zone = await SafetyZone.create({
        name: zoneData.name,
        description: zoneData.description,
        zone_type: zoneData.zone_type || 'SAFE',
        coordinates: zoneData.coordinates,
        center_lat: zoneData.center_lat,
        center_lng: zoneData.center_lng,
        radius: zoneData.radius,
        alert_message: zoneData.alert_message,
        risk_level: zoneData.risk_level || 'LOW',
        time_restrictions: zoneData.time_restrictions,
        weather_dependent: zoneData.weather_dependent || false,
        emergency_contacts: zoneData.emergency_contacts,
        metadata: zoneData.metadata
      });

      return zone;
    } catch (error) {
      console.error('Error creating safety zone:', error);
      throw error;
    }
  }

  /**
   * Get all safety zones
   * @param {Object} filters - Filter options
   * @returns {Array} - Array of safety zones
   */
  async getSafetyZones(filters = {}) {
    try {
      const whereClause = { is_active: true };

      if (filters.zone_type) {
        whereClause.zone_type = filters.zone_type;
      }

      if (filters.risk_level) {
        whereClause.risk_level = filters.risk_level;
      }

      if (filters.bounds) {
        // Filter zones within map bounds
        whereClause.center_lat = {
          [Op.between]: [filters.bounds.south, filters.bounds.north]
        };
        whereClause.center_lng = {
          [Op.between]: [filters.bounds.west, filters.bounds.east]
        };
      }

      const zones = await SafetyZone.findAll({
        where: whereClause,
        order: [['created_at', 'DESC']]
      });

      return zones;
    } catch (error) {
      console.error('Error getting safety zones:', error);
      throw error;
    }
  }

  /**
   * Get user's location history
   * @param {number} userId - User ID
   * @param {Object} options - Query options
   * @returns {Array} - Location history
   */
  async getUserLocationHistory(userId, options = {}) {
    try {
      const { limit = 100, startDate, endDate } = options;

      const whereClause = { user_id: userId };

      if (startDate && endDate) {
        whereClause.created_at = {
          [Op.between]: [startDate, endDate]
        };
      }

      const locations = await LocationTracking.findAll({
        where: whereClause,
        include: [
          {
            model: SafetyZone,
            as: 'safetyZone',
            required: false
          }
        ],
        order: [['created_at', 'DESC']],
        limit
      });

      return locations;
    } catch (error) {
      console.error('Error getting location history:', error);
      throw error;
    }
  }

  /**
   * Get heat map data for dashboard
   * @param {Object} options - Query options
   * @returns {Array} - Heat map data
   */
  async getHeatMapData(options = {}) {
    try {
      const { startDate, endDate, gridSize = 0.01 } = options;

      const whereClause = {};
      if (startDate && endDate) {
        whereClause.created_at = {
          [Op.between]: [startDate, endDate]
        };
      }

      // Get location data grouped by grid
      const heatMapData = await LocationTracking.findAll({
        where: whereClause,
        attributes: [
          [LocationTracking.sequelize.fn('ROUND', 
            LocationTracking.sequelize.col('latitude') / gridSize) * gridSize, 'lat'],
          [LocationTracking.sequelize.fn('ROUND', 
            LocationTracking.sequelize.col('longitude') / gridSize) * gridSize, 'lng'],
          [LocationTracking.sequelize.fn('COUNT', 
            LocationTracking.sequelize.col('id')), 'count'],
          [LocationTracking.sequelize.fn('AVG', 
            LocationTracking.sequelize.col('safety_score')), 'avg_safety_score']
        ],
        group: [
          LocationTracking.sequelize.fn('ROUND', 
            LocationTracking.sequelize.col('latitude') / gridSize) * gridSize,
          LocationTracking.sequelize.fn('ROUND', 
            LocationTracking.sequelize.col('longitude') / gridSize) * gridSize
        ],
        raw: true
      });

      return heatMapData;
    } catch (error) {
      console.error('Error getting heat map data:', error);
      throw error;
    }
  }

  /**
   * Calculate distance between two coordinates
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return this.earthRadius * c * 1000; // Return distance in meters
  }

  /**
   * Convert degrees to radians
   */
  toRadians(degrees) {
    return degrees * (Math.PI/180);
  }

  /**
   * Get zone status from zone type
   */
  getZoneStatus(zoneType) {
    const statusMap = {
      'SAFE': 'INSIDE_SAFE',
      'WARNING': 'INSIDE_WARNING',
      'DANGER': 'INSIDE_DANGER',
      'RESTRICTED': 'INSIDE_RESTRICTED'
    };
    return statusMap[zoneType] || 'OUTSIDE';
  }

  /**
   * Generate alert for zone entry
   */
  generateZoneAlert(zone, distance) {
    if (zone.zone_type === 'SAFE') return null;

    const alertTypes = {
      'WARNING': { type: 'warning', severity: 'medium' },
      'DANGER': { type: 'danger', severity: 'high' },
      'RESTRICTED': { type: 'restricted', severity: 'critical' }
    };

    const alertConfig = alertTypes[zone.zone_type];
    if (!alertConfig) return null;

    return {
      type: alertConfig.type,
      severity: alertConfig.severity,
      message: zone.alert_message || `You have entered a ${zone.zone_type.toLowerCase()} zone: ${zone.name}`,
      zone: {
        id: zone.id,
        name: zone.name,
        type: zone.zone_type,
        distance: Math.round(distance)
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Calculate safety score based on zone and distance
   */
  calculateSafetyScore(zone, distance) {
    let score = 100;

    // Base score reduction by zone type
    const zonePenalties = {
      'SAFE': 0,
      'WARNING': 20,
      'DANGER': 40,
      'RESTRICTED': 60
    };

    score -= zonePenalties[zone.zone_type] || 0;

    // Additional penalty for being close to zone center
    const distancePenalty = Math.max(0, (1 - distance / (zone.radius || 1000)) * 20);
    score -= distancePenalty;

    // Risk level adjustment
    const riskPenalties = {
      'LOW': 0,
      'MEDIUM': 10,
      'HIGH': 20,
      'CRITICAL': 30
    };

    score -= riskPenalties[zone.risk_level] || 0;

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /**
   * Save location tracking data
   */
  async saveLocationTracking(userId, location, currentZone, zoneStatus) {
    try {
      await LocationTracking.create({
        user_id: userId,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        altitude: location.altitude,
        speed: location.speed,
        heading: location.heading,
        address: location.address,
        safety_zone_id: currentZone?.id,
        zone_status: zoneStatus,
        battery_level: location.battery_level,
        is_charging: location.is_charging,
        network_type: location.network_type,
        signal_strength: location.signal_strength,
        is_moving: location.is_moving,
        activity_type: location.activity_type,
        confidence: location.confidence,
        metadata: location.metadata
      });
    } catch (error) {
      console.error('Error saving location tracking:', error);
    }
  }

  /**
   * Update user's safety score
   */
  async updateUserSafetyScore(userId, safetyScore) {
    try {
      const user = await User.findByPk(userId, {
        include: [{ model: require('../models').DigitalId, as: 'digitalId' }]
      });

      if (user && user.digitalId) {
        await user.digitalId.update({
          safety_score: safetyScore,
          risk_level: this.getRiskLevel(safetyScore),
          last_activity: new Date()
        });
      }
    } catch (error) {
      console.error('Error updating safety score:', error);
    }
  }

  /**
   * Get risk level from safety score
   */
  getRiskLevel(safetyScore) {
    if (safetyScore >= 80) return 'LOW';
    if (safetyScore >= 60) return 'MEDIUM';
    if (safetyScore >= 40) return 'HIGH';
    return 'CRITICAL';
  }

  /**
   * Get zone statistics for dashboard
   */
  async getZoneStatistics() {
    try {
      const stats = await SafetyZone.findAll({
        attributes: [
          'zone_type',
          'risk_level',
          [SafetyZone.sequelize.fn('COUNT', SafetyZone.sequelize.col('id')), 'count']
        ],
        where: { is_active: true },
        group: ['zone_type', 'risk_level'],
        raw: true
      });

      return stats;
    } catch (error) {
      console.error('Error getting zone statistics:', error);
      throw error;
    }
  }
}

module.exports = new GeoFencingService();

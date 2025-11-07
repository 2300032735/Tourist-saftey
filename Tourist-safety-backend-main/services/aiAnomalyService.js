const { AnomalyDetection, LocationTracking, User, SafetyZone } = require('../models');
const { Op } = require('sequelize');

class AIAnomalyService {
  constructor() {
    this.anomalyThresholds = {
      locationDropoff: 30 * 60 * 1000, // 30 minutes
      prolongedInactivity: 2 * 60 * 60 * 1000, // 2 hours
      routeDeviation: 0.5, // 0.5 km deviation
      unusualMovement: 100, // 100 km/h speed
      batteryLow: 15, // 15% battery
      signalLoss: 5 * 60 * 1000 // 5 minutes
    };
  }

  /**
   * Analyze user behavior and detect anomalies
   * @param {number} userId - User ID
   * @param {Object} currentLocation - Current location data
   * @returns {Array} - Array of detected anomalies
   */
  async analyzeUserBehavior(userId, currentLocation) {
    const anomalies = [];
    
    try {
      // Get user's recent location history
      const recentLocations = await LocationTracking.findAll({
        where: { user_id: userId },
        order: [['created_at', 'DESC']],
        limit: 50
      });

      if (recentLocations.length === 0) return anomalies;

      // Check for location dropoff
      const locationDropoffAnomaly = await this.detectLocationDropoff(userId, recentLocations);
      if (locationDropoffAnomaly) anomalies.push(locationDropoffAnomaly);

      // Check for prolonged inactivity
      const inactivityAnomaly = await this.detectProlongedInactivity(userId, recentLocations);
      if (inactivityAnomaly) anomalies.push(inactivityAnomaly);

      // Check for route deviation
      const routeDeviationAnomaly = await this.detectRouteDeviation(userId, recentLocations, currentLocation);
      if (routeDeviationAnomaly) anomalies.push(routeDeviationAnomaly);

      // Check for unusual movement patterns
      const movementAnomaly = await this.detectUnusualMovement(userId, recentLocations);
      if (movementAnomaly) anomalies.push(movementAnomaly);

      // Check for battery issues
      const batteryAnomaly = await this.detectBatteryIssues(userId, currentLocation);
      if (batteryAnomaly) anomalies.push(batteryAnomaly);

      // Check for signal loss
      const signalAnomaly = await this.detectSignalLoss(userId, recentLocations);
      if (signalAnomaly) anomalies.push(signalAnomaly);

      // Check for zone violations
      const zoneAnomaly = await this.detectZoneViolations(userId, currentLocation);
      if (zoneAnomaly) anomalies.push(zoneAnomaly);

      // Save detected anomalies
      for (const anomaly of anomalies) {
        await this.saveAnomaly(anomaly);
      }

      return anomalies;
    } catch (error) {
      console.error('Error analyzing user behavior:', error);
      return anomalies;
    }
  }

  /**
   * Detect location dropoff (no location updates for extended period)
   */
  async detectLocationDropoff(userId, recentLocations) {
    if (recentLocations.length < 2) return null;

    const lastLocation = recentLocations[0];
    const timeSinceLastUpdate = Date.now() - new Date(lastLocation.created_at).getTime();

    if (timeSinceLastUpdate > this.anomalyThresholds.locationDropoff) {
      return {
        user_id: userId,
        anomaly_type: 'LOCATION_DROPOFF',
        severity: timeSinceLastUpdate > 2 * 60 * 60 * 1000 ? 'HIGH' : 'MEDIUM',
        description: `No location updates for ${Math.round(timeSinceLastUpdate / (60 * 1000))} minutes`,
        detected_at: new Date(),
        location_data: {
          last_latitude: lastLocation.latitude,
          last_longitude: lastLocation.longitude,
          last_address: lastLocation.address,
          time_since_update: timeSinceLastUpdate
        },
        confidence_score: 0.9
      };
    }

    return null;
  }

  /**
   * Detect prolonged inactivity
   */
  async detectProlongedInactivity(userId, recentLocations) {
    if (recentLocations.length < 10) return null;

    const stationaryCount = recentLocations.slice(0, 10).filter(loc => 
      loc.is_moving === false || loc.activity_type === 'STATIONARY'
    ).length;

    if (stationaryCount >= 8) {
      const timeSinceFirstStationary = Date.now() - new Date(recentLocations[9].created_at).getTime();
      
      if (timeSinceFirstStationary > this.anomalyThresholds.prolongedInactivity) {
        return {
          user_id: userId,
          anomaly_type: 'PROLONGED_INACTIVITY',
          severity: 'MEDIUM',
          description: `User has been stationary for ${Math.round(timeSinceFirstStationary / (60 * 60 * 1000))} hours`,
          detected_at: new Date(),
          behavior_data: {
            stationary_count: stationaryCount,
            duration: timeSinceFirstStationary,
            location: recentLocations[0].address
          },
          confidence_score: 0.8
        };
      }
    }

    return null;
  }

  /**
   * Detect route deviation from planned itinerary
   */
  async detectRouteDeviation(userId, recentLocations, currentLocation) {
    // This would typically compare against planned route
    // For now, we'll use a simple distance-based check
    if (recentLocations.length < 3) return null;

    const lastLocation = recentLocations[0];
    const previousLocation = recentLocations[1];
    
    const distance = this.calculateDistance(
      lastLocation.latitude, lastLocation.longitude,
      previousLocation.latitude, previousLocation.longitude
    );

    // If user moved more than expected in a short time
    const timeDiff = new Date(lastLocation.created_at) - new Date(previousLocation.created_at);
    const speed = (distance / timeDiff) * 3600000; // km/h

    if (speed > this.anomalyThresholds.unusualMovement) {
      return {
        user_id: userId,
        anomaly_type: 'ROUTE_DEVIATION',
        severity: 'MEDIUM',
        description: `Unusual movement detected: ${speed.toFixed(1)} km/h`,
        detected_at: new Date(),
        behavior_data: {
          speed: speed,
          distance: distance,
          time_diff: timeDiff
        },
        confidence_score: 0.7
      };
    }

    return null;
  }

  /**
   * Detect unusual movement patterns
   */
  async detectUnusualMovement(userId, recentLocations) {
    if (recentLocations.length < 5) return null;

    const speeds = [];
    for (let i = 0; i < recentLocations.length - 1; i++) {
      const current = recentLocations[i];
      const previous = recentLocations[i + 1];
      
      const distance = this.calculateDistance(
        current.latitude, current.longitude,
        previous.latitude, previous.longitude
      );
      
      const timeDiff = new Date(current.created_at) - new Date(previous.created_at);
      const speed = (distance / timeDiff) * 3600000; // km/h
      
      if (speed < 200) { // Filter out GPS errors
        speeds.push(speed);
      }
    }

    if (speeds.length === 0) return null;

    const avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    const maxSpeed = Math.max(...speeds);

    if (maxSpeed > this.anomalyThresholds.unusualMovement) {
      return {
        user_id: userId,
        anomaly_type: 'UNUSUAL_MOVEMENT',
        severity: maxSpeed > 150 ? 'HIGH' : 'MEDIUM',
        description: `Unusual movement pattern detected: max speed ${maxSpeed.toFixed(1)} km/h`,
        detected_at: new Date(),
        behavior_data: {
          max_speed: maxSpeed,
          avg_speed: avgSpeed,
          speed_variance: this.calculateVariance(speeds)
        },
        confidence_score: 0.8
      };
    }

    return null;
  }

  /**
   * Detect battery issues
   */
  async detectBatteryIssues(userId, currentLocation) {
    if (!currentLocation.battery_level) return null;

    if (currentLocation.battery_level < this.anomalyThresholds.batteryLow) {
      return {
        user_id: userId,
        anomaly_type: 'BATTERY_LOW',
        severity: currentLocation.battery_level < 5 ? 'HIGH' : 'MEDIUM',
        description: `Low battery warning: ${currentLocation.battery_level}%`,
        detected_at: new Date(),
        behavior_data: {
          battery_level: currentLocation.battery_level,
          is_charging: currentLocation.is_charging
        },
        confidence_score: 1.0
      };
    }

    return null;
  }

  /**
   * Detect signal loss
   */
  async detectSignalLoss(userId, recentLocations) {
    if (recentLocations.length < 3) return null;

    const recentWithSignal = recentLocations.slice(0, 3).filter(loc => 
      loc.signal_strength && loc.signal_strength > -100
    );

    if (recentWithSignal.length === 0) {
      const timeSinceLastSignal = Date.now() - new Date(recentLocations[0].created_at).getTime();
      
      if (timeSinceLastSignal > this.anomalyThresholds.signalLoss) {
        return {
          user_id: userId,
          anomaly_type: 'SIGNAL_LOSS',
          severity: 'MEDIUM',
          description: `No signal for ${Math.round(timeSinceLastSignal / (60 * 1000))} minutes`,
          detected_at: new Date(),
          behavior_data: {
            time_since_signal: timeSinceLastSignal,
            last_signal_strength: recentLocations[0].signal_strength
          },
          confidence_score: 0.9
        };
      }
    }

    return null;
  }

  /**
   * Detect safety zone violations
   */
  async detectZoneViolations(userId, currentLocation) {
    if (!currentLocation.latitude || !currentLocation.longitude) return null;

    // Find safety zones near current location
    const safetyZones = await SafetyZone.findAll({
      where: {
        is_active: true,
        center_lat: {
          [Op.between]: [
            currentLocation.latitude - 0.01,
            currentLocation.latitude + 0.01
          ]
        },
        center_lng: {
          [Op.between]: [
            currentLocation.longitude - 0.01,
            currentLocation.longitude + 0.01
          ]
        }
      }
    });

    for (const zone of safetyZones) {
      const distance = this.calculateDistance(
        currentLocation.latitude, currentLocation.longitude,
        zone.center_lat, zone.center_lng
      );

      if (distance <= (zone.radius || 1000)) { // Within zone
        if (zone.zone_type === 'DANGER' || zone.zone_type === 'RESTRICTED') {
          return {
            user_id: userId,
            anomaly_type: 'ZONE_VIOLATION',
            severity: zone.zone_type === 'DANGER' ? 'CRITICAL' : 'HIGH',
            description: `User entered ${zone.zone_type} zone: ${zone.name}`,
            detected_at: new Date(),
            location_data: {
              zone_id: zone.id,
              zone_name: zone.name,
              zone_type: zone.zone_type,
              distance_from_center: distance
            },
            confidence_score: 1.0
          };
        }
      }
    }

    return null;
  }

  /**
   * Save anomaly to database
   */
  async saveAnomaly(anomalyData) {
    try {
      const anomaly = await AnomalyDetection.create(anomalyData);
      
      // Send alerts if severity is high or critical
      if (anomalyData.severity === 'HIGH' || anomalyData.severity === 'CRITICAL') {
        await this.sendAnomalyAlert(anomaly);
      }

      return anomaly;
    } catch (error) {
      console.error('Error saving anomaly:', error);
      throw error;
    }
  }

  /**
   * Send alert for high-priority anomalies
   */
  async sendAnomalyAlert(anomaly) {
    // This would integrate with notification service
    console.log(`ALERT: ${anomaly.anomaly_type} detected for user ${anomaly.user_id} - ${anomaly.description}`);
    
    // Update anomaly as alert sent
    await anomaly.update({ alert_sent: true });
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * Convert degrees to radians
   */
  toRadians(degrees) {
    return degrees * (Math.PI/180);
  }

  /**
   * Calculate variance of an array
   */
  calculateVariance(arr) {
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / arr.length;
    return variance;
  }

  /**
   * Get anomaly statistics for dashboard
   */
  async getAnomalyStatistics(timeRange = '24h') {
    const timeRanges = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    };

    const timeAgo = new Date(Date.now() - timeRanges[timeRange] || timeRanges['24h']);

    const stats = await AnomalyDetection.findAll({
      where: {
        detected_at: {
          [Op.gte]: timeAgo
        }
      },
      attributes: [
        'anomaly_type',
        'severity',
        [AnomalyDetection.sequelize.fn('COUNT', AnomalyDetection.sequelize.col('id')), 'count']
      ],
      group: ['anomaly_type', 'severity'],
      raw: true
    });

    return stats;
  }
}

module.exports = new AIAnomalyService();

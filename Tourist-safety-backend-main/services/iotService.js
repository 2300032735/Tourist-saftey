const { LocationTracking, User, PanicAlert, AnomalyDetection } = require('../models');
const { Op } = require('sequelize');

class IoTService {
  constructor() {
    this.deviceTypes = {
      SMART_BAND: 'smart_band',
      SMART_TAG: 'smart_tag',
      WEARABLE_DEVICE: 'wearable_device',
      EMERGENCY_BEACON: 'emergency_beacon'
    };
    
    this.deviceStatus = {
      CONNECTED: 'connected',
      DISCONNECTED: 'disconnected',
      LOW_BATTERY: 'low_battery',
      MAINTENANCE: 'maintenance',
      ERROR: 'error'
    };
  }

  /**
   * Register a new IoT device
   * @param {Object} deviceData - Device information
   * @returns {Object} - Registered device
   */
  async registerDevice(deviceData) {
    try {
      const device = {
        device_id: deviceData.device_id,
        device_type: deviceData.device_type || this.deviceTypes.SMART_BAND,
        user_id: deviceData.user_id,
        device_name: deviceData.device_name,
        mac_address: deviceData.mac_address,
        firmware_version: deviceData.firmware_version,
        hardware_version: deviceData.hardware_version,
        capabilities: deviceData.capabilities || ['location', 'panic', 'health'],
        status: this.deviceStatus.CONNECTED,
        last_seen: new Date(),
        battery_level: deviceData.battery_level || 100,
        signal_strength: deviceData.signal_strength || -50,
        metadata: deviceData.metadata || {}
      };

      // In a real implementation, this would be stored in a devices table
      console.log('IoT Device registered:', device);
      
      return device;
    } catch (error) {
      console.error('Error registering IoT device:', error);
      throw error;
    }
  }

  /**
   * Process data from IoT device
   * @param {Object} deviceData - Data from IoT device
   * @returns {Object} - Processing result
   */
  async processDeviceData(deviceData) {
    try {
      const {
        device_id,
        user_id,
        location_data,
        health_data,
        panic_triggered,
        battery_level,
        signal_strength,
        timestamp
      } = deviceData;

      const results = [];

      // Process location data
      if (location_data) {
        const locationResult = await this.processLocationData(user_id, location_data, device_id);
        results.push(locationResult);
      }

      // Process health data
      if (health_data) {
        const healthResult = await this.processHealthData(user_id, health_data, device_id);
        results.push(healthResult);
      }

      // Process panic alert
      if (panic_triggered) {
        const panicResult = await this.processPanicAlert(user_id, device_id, location_data);
        results.push(panicResult);
      }

      // Update device status
      await this.updateDeviceStatus(device_id, {
        battery_level,
        signal_strength,
        last_seen: new Date(timestamp)
      });

      return {
        success: true,
        processed: results.length,
        results
      };
    } catch (error) {
      console.error('Error processing device data:', error);
      throw error;
    }
  }

  /**
   * Process location data from IoT device
   */
  async processLocationData(userId, locationData, deviceId) {
    try {
      const location = {
        user_id: userId,
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        accuracy: locationData.accuracy,
        altitude: locationData.altitude,
        speed: locationData.speed,
        heading: locationData.heading,
        address: locationData.address,
        device_id: deviceId,
        device_type: 'iot',
        confidence: locationData.confidence || 0.9,
        metadata: {
          ...locationData.metadata,
          iot_device: true,
          processed_at: new Date().toISOString()
        }
      };

      // Save location tracking data
      const savedLocation = await LocationTracking.create(location);

      // Check for geo-fencing violations
      const geoFencingService = require('./geoFencingService');
      const geoResult = await geoFencingService.checkUserLocation(userId, locationData);

      // Analyze for anomalies
      const aiAnomalyService = require('./aiAnomalyService');
      const anomalies = await aiAnomalyService.analyzeUserBehavior(userId, locationData);

      return {
        type: 'location',
        success: true,
        location_id: savedLocation.id,
        geo_fencing: geoResult,
        anomalies: anomalies
      };
    } catch (error) {
      console.error('Error processing location data:', error);
      return {
        type: 'location',
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Process health data from IoT device
   */
  async processHealthData(userId, healthData, deviceId) {
    try {
      const {
        heart_rate,
        blood_pressure,
        temperature,
        oxygen_saturation,
        stress_level,
        sleep_quality,
        steps_count,
        calories_burned
      } = healthData;

      // Check for health anomalies
      const healthAnomalies = this.detectHealthAnomalies(healthData);

      // If critical health anomaly detected, trigger alert
      if (healthAnomalies.some(anomaly => anomaly.severity === 'CRITICAL')) {
        await this.triggerHealthAlert(userId, healthAnomalies, deviceId);
      }

      // Save health data (in a real implementation, this would be stored in a health_data table)
      const healthRecord = {
        user_id: userId,
        device_id: deviceId,
        heart_rate,
        blood_pressure,
        temperature,
        oxygen_saturation,
        stress_level,
        sleep_quality,
        steps_count,
        calories_burned,
        anomalies: healthAnomalies,
        recorded_at: new Date(),
        metadata: {
          iot_device: true,
          device_type: 'health_monitor'
        }
      };

      console.log('Health data processed:', healthRecord);

      return {
        type: 'health',
        success: true,
        anomalies: healthAnomalies,
        alert_triggered: healthAnomalies.some(anomaly => anomaly.severity === 'CRITICAL')
      };
    } catch (error) {
      console.error('Error processing health data:', error);
      return {
        type: 'health',
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Process panic alert from IoT device
   */
  async processPanicAlert(userId, deviceId, locationData) {
    try {
      const panicAlertService = require('./panicAlertService');
      
      const alertData = {
        user_id: userId,
        alert_type: 'PANIC_BUTTON',
        latitude: locationData?.latitude,
        longitude: locationData?.longitude,
        address: locationData?.address || 'Unknown location',
        description: 'Panic button triggered from IoT device',
        device_id: deviceId,
        metadata: {
          iot_device: true,
          device_type: 'panic_button',
          triggered_at: new Date().toISOString()
        }
      };

      const alert = await panicAlertService.createPanicAlert(alertData);

      return {
        type: 'panic',
        success: true,
        alert_id: alert.id,
        severity: alert.severity
      };
    } catch (error) {
      console.error('Error processing panic alert:', error);
      return {
        type: 'panic',
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Detect health anomalies from IoT device data
   */
  detectHealthAnomalies(healthData) {
    const anomalies = [];

    // Heart rate anomalies
    if (healthData.heart_rate) {
      if (healthData.heart_rate < 40 || healthData.heart_rate > 200) {
        anomalies.push({
          type: 'HEART_RATE_ANOMALY',
          severity: 'CRITICAL',
          description: `Abnormal heart rate: ${healthData.heart_rate} BPM`,
          value: healthData.heart_rate,
          normal_range: '60-100 BPM'
        });
      } else if (healthData.heart_rate < 50 || healthData.heart_rate > 150) {
        anomalies.push({
          type: 'HEART_RATE_ANOMALY',
          severity: 'HIGH',
          description: `Elevated heart rate: ${healthData.heart_rate} BPM`,
          value: healthData.heart_rate,
          normal_range: '60-100 BPM'
        });
      }
    }

    // Blood pressure anomalies
    if (healthData.blood_pressure) {
      const [systolic, diastolic] = healthData.blood_pressure.split('/').map(Number);
      if (systolic > 180 || diastolic > 110) {
        anomalies.push({
          type: 'BLOOD_PRESSURE_ANOMALY',
          severity: 'CRITICAL',
          description: `Critical blood pressure: ${healthData.blood_pressure}`,
          value: healthData.blood_pressure,
          normal_range: '120/80 mmHg'
        });
      } else if (systolic > 140 || diastolic > 90) {
        anomalies.push({
          type: 'BLOOD_PRESSURE_ANOMALY',
          severity: 'HIGH',
          description: `High blood pressure: ${healthData.blood_pressure}`,
          value: healthData.blood_pressure,
          normal_range: '120/80 mmHg'
        });
      }
    }

    // Temperature anomalies
    if (healthData.temperature) {
      if (healthData.temperature < 35 || healthData.temperature > 40) {
        anomalies.push({
          type: 'TEMPERATURE_ANOMALY',
          severity: 'CRITICAL',
          description: `Abnormal body temperature: ${healthData.temperature}°C`,
          value: healthData.temperature,
          normal_range: '36.1-37.2°C'
        });
      } else if (healthData.temperature < 36 || healthData.temperature > 38) {
        anomalies.push({
          type: 'TEMPERATURE_ANOMALY',
          severity: 'MEDIUM',
          description: `Elevated temperature: ${healthData.temperature}°C`,
          value: healthData.temperature,
          normal_range: '36.1-37.2°C'
        });
      }
    }

    // Oxygen saturation anomalies
    if (healthData.oxygen_saturation) {
      if (healthData.oxygen_saturation < 90) {
        anomalies.push({
          type: 'OXYGEN_SATURATION_ANOMALY',
          severity: 'CRITICAL',
          description: `Low oxygen saturation: ${healthData.oxygen_saturation}%`,
          value: healthData.oxygen_saturation,
          normal_range: '95-100%'
        });
      } else if (healthData.oxygen_saturation < 95) {
        anomalies.push({
          type: 'OXYGEN_SATURATION_ANOMALY',
          severity: 'HIGH',
          description: `Reduced oxygen saturation: ${healthData.oxygen_saturation}%`,
          value: healthData.oxygen_saturation,
          normal_range: '95-100%'
        });
      }
    }

    // Stress level anomalies
    if (healthData.stress_level) {
      if (healthData.stress_level > 80) {
        anomalies.push({
          type: 'STRESS_LEVEL_ANOMALY',
          severity: 'HIGH',
          description: `High stress level: ${healthData.stress_level}%`,
          value: healthData.stress_level,
          normal_range: '0-40%'
        });
      }
    }

    return anomalies;
  }

  /**
   * Trigger health alert for critical anomalies
   */
  async triggerHealthAlert(userId, anomalies, deviceId) {
    try {
      const panicAlertService = require('./panicAlertService');
      
      const criticalAnomalies = anomalies.filter(anomaly => anomaly.severity === 'CRITICAL');
      
      const alertData = {
        user_id: userId,
        alert_type: 'AUTO_DETECTED',
        severity: 'CRITICAL',
        description: `Critical health anomaly detected: ${criticalAnomalies.map(a => a.type).join(', ')}`,
        device_id: deviceId,
        metadata: {
          iot_device: true,
          device_type: 'health_monitor',
          health_anomalies: criticalAnomalies,
          triggered_at: new Date().toISOString()
        }
      };

      const alert = await panicAlertService.createPanicAlert(alertData);
      
      // Also create anomaly detection record
      await AnomalyDetection.create({
        user_id: userId,
        anomaly_type: 'HEALTH_ANOMALY',
        severity: 'CRITICAL',
        description: `Critical health anomaly detected from IoT device`,
        detected_at: new Date(),
        behavior_data: {
          anomalies: criticalAnomalies,
          device_id: deviceId
        },
        confidence_score: 0.95,
        ai_model_version: 'health_monitor_v1.0',
        metadata: {
          iot_device: true,
          device_type: 'health_monitor'
        }
      });

      return alert;
    } catch (error) {
      console.error('Error triggering health alert:', error);
      throw error;
    }
  }

  /**
   * Update device status
   */
  async updateDeviceStatus(deviceId, statusData) {
    try {
      // In a real implementation, this would update a devices table
      console.log(`Device ${deviceId} status updated:`, statusData);
      
      // Check for low battery alerts
      if (statusData.battery_level < 20) {
        await this.triggerLowBatteryAlert(deviceId, statusData.battery_level);
      }

      // Check for signal loss
      if (statusData.signal_strength < -100) {
        await this.triggerSignalLossAlert(deviceId);
      }

      return true;
    } catch (error) {
      console.error('Error updating device status:', error);
      throw error;
    }
  }

  /**
   * Trigger low battery alert
   */
  async triggerLowBatteryAlert(deviceId, batteryLevel) {
    try {
      // Find user associated with device
      // In a real implementation, this would query the devices table
      const userId = 1; // Placeholder

      await AnomalyDetection.create({
        user_id: userId,
        anomaly_type: 'BATTERY_LOW',
        severity: batteryLevel < 10 ? 'HIGH' : 'MEDIUM',
        description: `IoT device battery low: ${batteryLevel}%`,
        detected_at: new Date(),
        behavior_data: {
          device_id: deviceId,
          battery_level: batteryLevel
        },
        confidence_score: 1.0,
        metadata: {
          iot_device: true,
          device_id: deviceId
        }
      });

      console.log(`Low battery alert triggered for device ${deviceId}: ${batteryLevel}%`);
    } catch (error) {
      console.error('Error triggering low battery alert:', error);
    }
  }

  /**
   * Trigger signal loss alert
   */
  async triggerSignalLossAlert(deviceId) {
    try {
      // Find user associated with device
      const userId = 1; // Placeholder

      await AnomalyDetection.create({
        user_id: userId,
        anomaly_type: 'SIGNAL_LOSS',
        severity: 'HIGH',
        description: `IoT device signal lost`,
        detected_at: new Date(),
        behavior_data: {
          device_id: deviceId,
          signal_strength: -100
        },
        confidence_score: 0.9,
        metadata: {
          iot_device: true,
          device_id: deviceId
        }
      });

      console.log(`Signal loss alert triggered for device ${deviceId}`);
    } catch (error) {
      console.error('Error triggering signal loss alert:', error);
    }
  }

  /**
   * Get device statistics
   */
  async getDeviceStatistics() {
    try {
      // In a real implementation, this would query the devices table
      const stats = {
        total_devices: 150,
        connected_devices: 142,
        low_battery_devices: 8,
        disconnected_devices: 8,
        device_types: {
          smart_band: 100,
          smart_tag: 30,
          wearable_device: 15,
          emergency_beacon: 5
        },
        health_alerts_today: 3,
        panic_alerts_today: 1,
        average_battery_level: 78
      };

      return stats;
    } catch (error) {
      console.error('Error getting device statistics:', error);
      throw error;
    }
  }

  /**
   * Get device health data for a user
   */
  async getUserHealthData(userId, timeRange = '24h') {
    try {
      // In a real implementation, this would query the health_data table
      const timeRanges = {
        '1h': 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
      };

      const timeAgo = new Date(Date.now() - timeRanges[timeRange] || timeRanges['24h']);

      // Mock health data
      const healthData = {
        heart_rate: {
          current: 72,
          average: 75,
          min: 65,
          max: 85,
          trend: 'stable'
        },
        blood_pressure: {
          current: '120/80',
          average: '118/78',
          trend: 'normal'
        },
        temperature: {
          current: 36.5,
          average: 36.4,
          trend: 'normal'
        },
        oxygen_saturation: {
          current: 98,
          average: 97,
          trend: 'good'
        },
        stress_level: {
          current: 25,
          average: 30,
          trend: 'low'
        },
        steps_count: {
          today: 8500,
          weekly_average: 9200,
          goal: 10000
        },
        sleep_quality: {
          last_night: 85,
          weekly_average: 82,
          trend: 'good'
        },
        calories_burned: {
          today: 2100,
          weekly_average: 2200,
          goal: 2500
        }
      };

      return healthData;
    } catch (error) {
      console.error('Error getting user health data:', error);
      throw error;
    }
  }
}

module.exports = new IoTService();

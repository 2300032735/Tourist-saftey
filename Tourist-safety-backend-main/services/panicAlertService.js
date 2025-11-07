const { PanicAlert, User, Employee, LocationTracking } = require('../models');
const { Op } = require('sequelize');
const emailService = require('./emailService');

class PanicAlertService {
  constructor() {
    this.alertPriorities = {
      'PANIC_BUTTON': 1,
      'SOS': 1,
      'AUTO_DETECTED': 2,
      'MANUAL_TRIGGER': 3
    };
  }

  /**
   * Create a new panic alert
   * @param {Object} alertData - Alert data
   * @returns {Object} - Created alert
   */
  async createPanicAlert(alertData) {
    try {
      const {
        user_id,
        alert_type = 'PANIC_BUTTON',
        latitude,
        longitude,
        address,
        description,
        media_files = [],
        witness_contacts = []
      } = alertData;

      // Validate required fields
      if (!user_id || !latitude || !longitude) {
        throw new Error('User ID, latitude, and longitude are required');
      }

      // Get user information
      const user = await User.findByPk(user_id, {
        include: [{ model: require('../models').DigitalId, as: 'digitalId' }]
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Determine severity based on alert type and location
      const severity = await this.determineSeverity(alert_type, latitude, longitude);

      // Create the alert
      const alert = await PanicAlert.create({
        user_id,
        alert_type,
        severity,
        latitude,
        longitude,
        address: address || 'Unknown location',
        description,
        triggered_at: new Date(),
        status: 'ACTIVE',
        media_files,
        witness_contacts,
        metadata: {
          user_agent: alertData.user_agent,
          app_version: alertData.app_version,
          device_info: alertData.device_info
        }
      });

      // Assign to available employee
      await this.assignAlert(alert);

      // Send notifications
      await this.sendNotifications(alert, user);

      // Log the alert
      console.log(`Panic alert created: ${alert.id} for user ${user_id}`);

      return alert;
    } catch (error) {
      console.error('Error creating panic alert:', error);
      throw error;
    }
  }

  /**
   * Assign alert to available employee
   */
  async assignAlert(alert) {
    try {
      // Find available employee with least active alerts
      const availableEmployee = await Employee.findOne({
        where: {
          is_active: true,
          is_available: true
        },
        include: [
          {
            model: PanicAlert,
            as: 'assignedPanicAlerts',
            where: {
              status: {
                [Op.in]: ['ACTIVE', 'IN_PROGRESS']
              }
            },
            required: false
          }
        ],
        order: [
          [PanicAlert, 'assignedPanicAlerts', 'id', 'ASC']
        ]
      });

      if (availableEmployee) {
        await alert.update({
          assigned_employee_id: availableEmployee.id,
          status: 'ACKNOWLEDGED'
        });

        // Notify assigned employee
        await this.notifyEmployee(alert, availableEmployee);
      }
    } catch (error) {
      console.error('Error assigning alert:', error);
    }
  }

  /**
   * Send notifications for panic alert
   */
  async sendNotifications(alert, user) {
    try {
      const notifications = [];

      // Notify emergency contacts
      if (user.emergency_contact) {
        notifications.push({
          type: 'SMS',
          recipient: user.emergency_contact,
          message: `EMERGENCY ALERT: ${user.name} has triggered a panic alert at ${alert.address}. Alert ID: ${alert.id}`
        });
      }

      // Notify police if severity is high or critical
      if (alert.severity === 'HIGH' || alert.severity === 'CRITICAL') {
        await this.notifyPolice(alert);
        notifications.push({
          type: 'POLICE',
          message: `Police notified for alert ${alert.id}`
        });
      }

      // Notify tourism department
      await this.notifyTourismDepartment(alert, user);

      // Send email notifications
      if (user.email) {
        await this.sendEmailNotification(alert, user);
      }

      // Update alert with notification status
      await alert.update({
        emergency_contacts_notified: true,
        police_notified: alert.severity === 'HIGH' || alert.severity === 'CRITICAL'
      });

      return notifications;
    } catch (error) {
      console.error('Error sending notifications:', error);
    }
  }

  /**
   * Notify police department
   */
  async notifyPolice(alert) {
    try {
      // In a real implementation, this would integrate with police API
      console.log(`POLICE NOTIFICATION: Alert ${alert.id} - ${alert.description} at ${alert.address}`);
      
      // Generate police reference number
      const policeReference = `STG-${Date.now()}-${alert.id}`;
      
      await alert.update({
        police_notified: true,
        police_reference: policeReference
      });

      return policeReference;
    } catch (error) {
      console.error('Error notifying police:', error);
    }
  }

  /**
   * Notify tourism department
   */
  async notifyTourismDepartment(alert, user) {
    try {
      // In a real implementation, this would integrate with tourism department API
      console.log(`TOURISM DEPT NOTIFICATION: Alert ${alert.id} for tourist ${user.name}`);
      
      // This could trigger dashboard updates, reports, etc.
    } catch (error) {
      console.error('Error notifying tourism department:', error);
    }
  }

  /**
   * Send email notification
   */
  async sendEmailNotification(alert, user) {
    try {
      const emailData = {
        to: user.email,
        subject: `Emergency Alert - SafeTrip Guardian`,
        template: 'panic_alert',
        data: {
          userName: user.name,
          alertId: alert.id,
          alertType: alert.alert_type,
          location: alert.address,
          description: alert.description,
          timestamp: alert.triggered_at,
          severity: alert.severity
        }
      };

      await emailService.sendEmail(emailData);
    } catch (error) {
      console.error('Error sending email notification:', error);
    }
  }

  /**
   * Notify assigned employee
   */
  async notifyEmployee(alert, employee) {
    try {
      // In a real implementation, this would send push notification or SMS
      console.log(`EMPLOYEE NOTIFICATION: Alert ${alert.id} assigned to ${employee.name}`);
      
      // This could trigger mobile app notifications, SMS, etc.
    } catch (error) {
      console.error('Error notifying employee:', error);
    }
  }

  /**
   * Determine alert severity
   */
  async determineSeverity(alertType, latitude, longitude) {
    try {
      // Check if location is in high-risk zone
      const highRiskZones = await require('../models').SafetyZone.findAll({
        where: {
          is_active: true,
          risk_level: {
            [Op.in]: ['HIGH', 'CRITICAL']
          }
        }
      });

      for (const zone of highRiskZones) {
        const distance = this.calculateDistance(
          latitude, longitude,
          zone.center_lat, zone.center_lng
        );

        if (distance <= (zone.radius || 1000)) {
          return 'CRITICAL';
        }
      }

      // Check time of day
      const hour = new Date().getHours();
      if (hour < 6 || hour > 22) {
        return 'HIGH';
      }

      // Default severity based on alert type
      const severityMap = {
        'PANIC_BUTTON': 'HIGH',
        'SOS': 'CRITICAL',
        'AUTO_DETECTED': 'MEDIUM',
        'MANUAL_TRIGGER': 'HIGH'
      };

      return severityMap[alertType] || 'MEDIUM';
    } catch (error) {
      console.error('Error determining severity:', error);
      return 'MEDIUM';
    }
  }

  /**
   * Update alert status
   */
  async updateAlertStatus(alertId, status, notes = '') {
    try {
      const alert = await PanicAlert.findByPk(alertId);
      if (!alert) {
        throw new Error('Alert not found');
      }

      const updateData = { status };
      
      if (status === 'RESOLVED') {
        updateData.resolved_at = new Date();
        updateData.resolution_time = Math.round(
          (new Date() - new Date(alert.triggered_at)) / 1000
        );
      }

      if (notes) {
        updateData.resolution_notes = notes;
      }

      await alert.update(updateData);

      return alert;
    } catch (error) {
      console.error('Error updating alert status:', error);
      throw error;
    }
  }

  /**
   * Get active alerts
   */
  async getActiveAlerts(filters = {}) {
    try {
      const whereClause = {
        status: {
          [Op.in]: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS']
        }
      };

      if (filters.severity) {
        whereClause.severity = filters.severity;
      }

      if (filters.assigned_employee_id) {
        whereClause.assigned_employee_id = filters.assigned_employee_id;
      }

      const alerts = await PanicAlert.findAll({
        where: whereClause,
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email', 'phone']
          },
          {
            model: Employee,
            as: 'assignedEmployee',
            attributes: ['id', 'name', 'phone', 'email']
          }
        ],
        order: [['triggered_at', 'DESC']]
      });

      return alerts;
    } catch (error) {
      console.error('Error getting active alerts:', error);
      throw error;
    }
  }

  /**
   * Get alert statistics
   */
  async getAlertStatistics(timeRange = '24h') {
    try {
      const timeRanges = {
        '1h': 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
      };

      const timeAgo = new Date(Date.now() - timeRanges[timeRange] || timeRanges['24h']);

      const stats = await PanicAlert.findAll({
        where: {
          triggered_at: {
            [Op.gte]: timeAgo
          }
        },
        attributes: [
          'alert_type',
          'severity',
          'status',
          [PanicAlert.sequelize.fn('COUNT', PanicAlert.sequelize.col('id')), 'count'],
          [PanicAlert.sequelize.fn('AVG', PanicAlert.sequelize.col('response_time')), 'avg_response_time']
        ],
        group: ['alert_type', 'severity', 'status'],
        raw: true
      });

      return stats;
    } catch (error) {
      console.error('Error getting alert statistics:', error);
      throw error;
    }
  }

  /**
   * Calculate distance between two coordinates
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c * 1000; // Return distance in meters
  }

  /**
   * Convert degrees to radians
   */
  toRadians(degrees) {
    return degrees * (Math.PI/180);
  }

  /**
   * Generate E-FIR for missing person cases
   */
  async generateEFIR(alertId) {
    try {
      const alert = await PanicAlert.findByPk(alertId, {
        include: [
          {
            model: User,
            as: 'user',
            include: [{ model: require('../models').DigitalId, as: 'digitalId' }]
          }
        ]
      });

      if (!alert) {
        throw new Error('Alert not found');
      }

      const eFIR = {
        fir_number: `STG-FIR-${Date.now()}`,
        alert_id: alertId,
        tourist_details: {
          name: alert.user.name,
          email: alert.user.email,
          phone: alert.user.phone,
          digital_id: alert.user.digitalId?.digital_id_hash
        },
        incident_details: {
          type: 'Missing Person',
          description: alert.description,
          location: alert.address,
          coordinates: {
            latitude: alert.latitude,
            longitude: alert.longitude
          },
          reported_at: alert.triggered_at
        },
        status: 'ACTIVE',
        generated_at: new Date()
      };

      // In a real implementation, this would be sent to police system
      console.log('E-FIR Generated:', eFIR);

      return eFIR;
    } catch (error) {
      console.error('Error generating E-FIR:', error);
      throw error;
    }
  }
}

module.exports = new PanicAlertService();

// emailService.js
const nodemailer = require("nodemailer");
require("dotenv").config();

class MailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || "smtp.gmail.com",
      port: process.env.MAIL_PORT || 587,
      secure: false, // true for 465, false for 587
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  async sendMail(to, subject, text, html) {
    try {
      const info = await this.transporter.sendMail({
        from: `"SafeTrip Guardian" <${process.env.MAIL_USER}>`,
        to,
        subject,
        text,
        html,
      });
      console.log("✅ Email sent:", info.messageId);
      return info;
    } catch (err) {
      console.error("❌ Error sending mail:", err.message);
      throw err;
    }
  }
}

const mailService = new MailService();

// Welcome email function
async function sendWelcomeEmail(user) {
  try {
    const subject = `Welcome to SafeTrip Guardian, ${user.name}!`;
    const text = `
      Welcome to SafeTrip Guardian!
      
      Dear ${user.name},
      
      Thank you for registering with SafeTrip Guardian. We're excited to help you have a safe and enjoyable travel experience in Jharkhand.
      
      Your account details:
      - Name: ${user.name}
      - Email: ${user.email}
      - Role: ${user.role}
      - Phone: ${user.phone || 'Not provided'}
      
      ${user.role === 'TOURIST' ? 'Your digital ID has been generated and is ready for use.' : ''}
      
      Stay safe and enjoy your journey!
      
      Best regards,
      SafeTrip Guardian Team
    `;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c5aa0;">Welcome to SafeTrip Guardian!</h2>
        <p>Dear ${user.name},</p>
        <p>Thank you for registering with SafeTrip Guardian. We're excited to help you have a safe and enjoyable travel experience in Jharkhand.</p>
        
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #2c5aa0; margin-top: 0;">Your Account Details:</h3>
          <ul style="list-style: none; padding: 0;">
            <li><strong>Name:</strong> ${user.name}</li>
            <li><strong>Email:</strong> ${user.email}</li>
            <li><strong>Role:</strong> ${user.role}</li>
            <li><strong>Phone:</strong> ${user.phone || 'Not provided'}</li>
          </ul>
        </div>
        
        ${user.role === 'TOURIST' ? '<p style="color: #28a745;"><strong>✓ Your digital ID has been generated and is ready for use.</strong></p>' : ''}
        
        <p>Stay safe and enjoy your journey!</p>
        <p>Best regards,<br>SafeTrip Guardian Team</p>
      </div>
    `;

    await mailService.sendMail(user.email, subject, text, html);
    console.log(`✅ Welcome email sent to ${user.email}`);
  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    // Don't throw error to prevent registration failure
  }
}

// Booking confirmation email function
async function sendBookingConfirmationEmail(booking, digitalIdHash) {
  try {
    const subject = `Booking Confirmation - ${booking.service.name}`;
    const text = `
      Booking Confirmation
      
      Dear ${booking.user.name},
      
      Your booking has been confirmed!
      
      Booking Details:
      - Service: ${booking.service.name}
      - Destination: ${booking.destination}
      - Start Date: ${new Date(booking.start_date).toLocaleDateString()}
      - End Date: ${new Date(booking.end_date).toLocaleDateString()}
      - Group Size: ${booking.group_size}
      - Status: ${booking.status}
      ${booking.assignedEmployee ? `- Assigned Guide: ${booking.assignedEmployee.name}` : ''}
      
      ${digitalIdHash ? `Your Digital ID: ${digitalIdHash}` : ''}
      
      Thank you for choosing SafeTrip Guardian!
    `;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c5aa0;">Booking Confirmation</h2>
        <p>Dear ${booking.user.name},</p>
        <p>Your booking has been confirmed!</p>
        
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #2c5aa0; margin-top: 0;">Booking Details:</h3>
          <ul style="list-style: none; padding: 0;">
            <li><strong>Service:</strong> ${booking.service.name}</li>
            <li><strong>Destination:</strong> ${booking.destination}</li>
            <li><strong>Start Date:</strong> ${new Date(booking.start_date).toLocaleDateString()}</li>
            <li><strong>End Date:</strong> ${new Date(booking.end_date).toLocaleDateString()}</li>
            <li><strong>Group Size:</strong> ${booking.group_size}</li>
            <li><strong>Status:</strong> ${booking.status}</li>
            ${booking.assignedEmployee ? `<li><strong>Assigned Guide:</strong> ${booking.assignedEmployee.name}</li>` : ''}
          </ul>
        </div>
        
        ${digitalIdHash ? `<p style="color: #28a745;"><strong>Your Digital ID:</strong> ${digitalIdHash}</p>` : ''}
        
        <p>Thank you for choosing SafeTrip Guardian!</p>
      </div>
    `;

    await mailService.sendMail(booking.user.email, subject, text, html);
    console.log(`✅ Booking confirmation email sent to ${booking.user.email}`);
  } catch (error) {
    console.error('❌ Error sending booking confirmation email:', error.message);
    // Don't throw error to prevent booking failure
  }
}

// Incident alert email function
async function sendIncidentAlertEmail(incident, employee) {
  try {
    const subject = `Incident Alert - ${incident.type}`;
    const text = `
      Incident Alert
      
      A new incident has been reported and assigned to you.
      
      Incident Details:
      - Type: ${incident.type}
      - Description: ${incident.description}
      - Location: ${incident.location}
      - Severity: ${incident.severity}
      - Tourist: ${incident.tourist.name}
      - Tourist Contact: ${incident.tourist.phone || incident.tourist.email}
      - Reported At: ${new Date(incident.reported_at).toLocaleString()}
      
      Please take immediate action as required.
      
      SafeTrip Guardian System
    `;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc3545;">🚨 Incident Alert</h2>
        <p>A new incident has been reported and assigned to you.</p>
        
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ffc107;">
          <h3 style="color: #856404; margin-top: 0;">Incident Details:</h3>
          <ul style="list-style: none; padding: 0;">
            <li><strong>Type:</strong> ${incident.type}</li>
            <li><strong>Description:</strong> ${incident.description}</li>
            <li><strong>Location:</strong> ${incident.location}</li>
            <li><strong>Severity:</strong> ${incident.severity}</li>
            <li><strong>Tourist:</strong> ${incident.tourist.name}</li>
            <li><strong>Tourist Contact:</strong> ${incident.tourist.phone || incident.tourist.email}</li>
            <li><strong>Reported At:</strong> ${new Date(incident.reported_at).toLocaleString()}</li>
          </ul>
        </div>
        
        <p style="color: #dc3545;"><strong>Please take immediate action as required.</strong></p>
        <p>SafeTrip Guardian System</p>
      </div>
    `;

    await mailService.sendMail(employee.email, subject, text, html);
    console.log(`✅ Incident alert email sent to ${employee.email}`);
  } catch (error) {
    console.error('❌ Error sending incident alert email:', error.message);
    // Don't throw error to prevent incident creation failure
  }
}

module.exports = {
  sendWelcomeEmail,
  sendBookingConfirmationEmail,
  sendIncidentAlertEmail,
  mailService
};

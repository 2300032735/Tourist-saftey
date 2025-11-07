const { User, Employee, Service, SafetyZone } = require('../models');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Create admin user (or find existing)
    const [adminUser, adminCreated] = await User.findOrCreate({
      where: { email: 'admin@example.com' },
      defaults: {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password',
        role: 'ADMIN',
        phone: '+91 98765 43210',
        emergency_contact: '+91 98765 43211'
      }
    });

    // Create sample employees (or find existing)
    const employeeData = [
      {
        name: 'Rajesh Kumar',
        email: 'rajesh@safetripguardian.com',
        phone: '+91 98765 43210',
        experience_years: 5,
        specializations: ['Wildlife', 'Nature Photography', 'Local Culture'],
        rating: 4.8,
        active_cases: 2,
        total_cases: 45,
        is_available: true
      },
      {
        name: 'Priya Sharma',
        email: 'priya@safetripguardian.com',
        phone: '+91 98765 43211',
        experience_years: 3,
        specializations: ['Heritage', 'Cultural Tours', 'History'],
        rating: 4.6,
        active_cases: 1,
        total_cases: 32,
        is_available: true
      },
      {
        name: 'Amit Singh',
        email: 'amit@safetripguardian.com',
        phone: '+91 98765 43212',
        experience_years: 7,
        specializations: ['Adventure', 'Trekking', 'Mountain Climbing'],
        rating: 4.9,
        active_cases: 1,
        total_cases: 58,
        is_available: true
      }
    ];

    const employees = [];
    for (const empData of employeeData) {
      const [employee, created] = await Employee.findOrCreate({
        where: { email: empData.email },
        defaults: empData
      });
      employees.push(employee);
    }

    // Create sample services (or find existing)
    const serviceData = [
      {
        name: 'Jharkhand Wildlife Tour',
        service_type: 'wildlife',
        description: 'Explore the rich wildlife and natural beauty of Jharkhand\'s national parks and sanctuaries',
        duration_days: 4,
        base_price: 15000.00,
        is_active: true
      },
      {
        name: 'City Heritage Walk',
        service_type: 'heritage',
        description: 'Discover the historical monuments, temples, and cultural heritage sites of Jharkhand',
        duration_days: 2,
        base_price: 5000.00,
        is_active: true
      },
      {
        name: 'Adventure Trekking',
        service_type: 'adventure',
        description: 'Experience thrilling outdoor activities and mountain treks in Jharkhand\'s scenic landscapes',
        duration_days: 3,
        base_price: 12000.00,
        is_active: true
      },
      {
        name: 'Spiritual & Religious Tour',
        service_type: 'spiritual',
        description: 'Visit sacred places, temples, and spiritual destinations in Jharkhand',
        duration_days: 2,
        base_price: 4000.00,
        is_active: true
      },
      {
        name: 'Custom Package',
        service_type: 'custom',
        description: 'Personalized itinerary based on your preferences and requirements',
        duration_days: 1,
        base_price: 3000.00,
        is_active: true
      }
    ];

    const services = [];
    for (const serviceItem of serviceData) {
      const [service, created] = await Service.findOrCreate({
        where: { name: serviceItem.name },
        defaults: serviceItem
      });
      services.push(service);
    }

    // Create sample safety zones (or find existing)
    const safetyZoneData = [
      {
        name: 'Safe Zone - Betla National Park',
        description: 'A safe wildlife viewing area in Betla National Park with good visibility and controlled access',
        center_lat: 23.6102,
        center_lng: 85.2799,
        radius: 2000,
        zone_type: 'SAFE',
        risk_level: 'LOW',
        is_active: true,
        coordinates: [
          { lat: 23.6102, lng: 85.2799 },
          { lat: 23.6202, lng: 85.2899 },
          { lat: 23.6002, lng: 85.2699 }
        ],
        alert_message: 'You are in a safe wildlife viewing area. Please maintain distance from animals.',
        emergency_contacts: [
          { name: 'Park Ranger', phone: '+91-9876543210' },
          { name: 'Emergency Services', phone: '100' }
        ]
      },
      {
        name: 'Warning Zone - Ranchi City',
        description: 'Urban area with moderate safety concerns, requires extra caution',
        center_lat: 23.3500,
        center_lng: 85.3300,
        radius: 1500,
        zone_type: 'WARNING',
        risk_level: 'MEDIUM',
        is_active: true,
        coordinates: [
          { lat: 23.3500, lng: 85.3300 },
          { lat: 23.3600, lng: 85.3400 },
          { lat: 23.3400, lng: 85.3200 }
        ],
        alert_message: 'You are in a warning zone. Please stay alert and follow safety guidelines.',
        emergency_contacts: [
          { name: 'City Police', phone: '100' },
          { name: 'Tourist Helpline', phone: '+91-1800-123-4567' }
        ]
      },
      {
        name: 'Danger Zone - Hazaribagh Forest',
        description: 'High-risk forest area with potential wildlife encounters and difficult terrain',
        center_lat: 23.8000,
        center_lng: 86.2000,
        radius: 500,
        zone_type: 'DANGER',
        risk_level: 'HIGH',
        is_active: true,
        coordinates: [
          { lat: 23.8000, lng: 86.2000 },
          { lat: 23.8100, lng: 86.2100 },
          { lat: 23.7900, lng: 86.1900 }
        ],
        alert_message: 'DANGER ZONE: High risk area. Entry restricted. Contact authorities immediately if you enter this zone.',
        emergency_contacts: [
          { name: 'Forest Department', phone: '+91-9876543211' },
          { name: 'Emergency Rescue', phone: '108' }
        ]
      }
    ];

    const safetyZones = [];
    for (const zoneData of safetyZoneData) {
      const [zone, created] = await SafetyZone.findOrCreate({
        where: { name: zoneData.name },
        defaults: zoneData
      });
      safetyZones.push(zone);
    }

    console.log('✅ Database seeded successfully!');
    console.log(`👤 Created ${1} admin user`);
    console.log(`👨‍💼 Created ${employees.length} employees`);
    console.log(`🎯 Created ${services.length} services`);
    console.log(`🛡️ Created ${safetyZones.length} safety zones`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};

module.exports = { seedDatabase };

import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-900">SafeTrip Guardian</h1>
              <span className="ml-2 text-sm text-gray-600">Pvt. Ltd.</span>
            </div>
            <div className="space-x-4">
              <button
                onClick={() => navigate("/login")}
                className="px-4 py-2 text-blue-900 font-medium hover:text-blue-700"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/signup")}
                className="px-6 py-2 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 text-white py-20">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Travel Smart. Stay Safe. Experience More.
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
            Experience the future of tourism with blockchain-secured digital IDs, 
            real-time geo-fencing alerts, and 24/7 professional support.
          </p>
          <div className="space-x-4">
            <button
              onClick={() => navigate("/signup")}
              className="px-8 py-4 bg-yellow-400 text-blue-900 font-bold text-lg rounded-lg hover:bg-yellow-500 transform hover:scale-105 transition duration-200"
            >
              Start Your Safe Journey
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 border-2 border-white text-white font-bold text-lg rounded-lg hover:bg-white hover:text-blue-900 transition duration-200"
            >
              Login
            </button>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section className="py-20 px-6 md:px-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">About SafeTrip Guardian</h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto">
              We are revolutionizing tourism safety through cutting-edge technology. Our mission is to make 
              every journey secure, transparent, and memorable by combining blockchain security, 
              real-time geo-fencing, and professional human support.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h3>
              <p className="text-gray-600 mb-6">
                To ensure every tourist feels safe and secure while exploring new destinations, 
                backed by the latest in blockchain technology and AI-powered safety monitoring.
              </p>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Vision</h3>
              <p className="text-gray-600">
                A world where tourism is synonymous with safety, trust, and seamless experiences, 
                powered by innovative technology and dedicated human support.
              </p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl">
              <h3 className="text-xl font-bold text-blue-900 mb-4">Why Safety-First Tourism Matters</h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  Reduces travel anxiety and increases confidence
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  Enables faster emergency response
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  Builds trust between tourists and service providers
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  Promotes sustainable and responsible tourism
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 md:px-20 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Key Features</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience the future of tourism with our cutting-edge safety and security features
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white shadow-xl p-8 rounded-2xl hover:shadow-2xl transition-shadow duration-300">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-2xl">🔐</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Blockchain Digital ID</h3>
              <p className="text-gray-600 mb-4">
                Each tourist receives a unique, tamper-proof digital identity stored on blockchain ledger.
              </p>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>• Immutable identity verification</li>
                <li>• Secure data encryption</li>
                <li>• Instant verification</li>
              </ul>
            </div>
            
            <div className="bg-white shadow-xl p-8 rounded-2xl hover:shadow-2xl transition-shadow duration-300">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-2xl">📍</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Geo-Fencing Alerts</h3>
              <p className="text-gray-600 mb-4">
                Real-time location monitoring with intelligent boundary alerts for enhanced safety.
              </p>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>• GPS-based monitoring</li>
                <li>• Custom safety zones</li>
                <li>• Instant alert system</li>
              </ul>
            </div>
            
            <div className="bg-white shadow-xl p-8 rounded-2xl hover:shadow-2xl transition-shadow duration-300">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-2xl">🚨</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">24/7 Incident Response</h3>
              <p className="text-gray-600 mb-4">
                Automated emergency detection and rapid response system with professional support.
              </p>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>• AI-powered detection</li>
                <li>• Multi-channel alerts</li>
                <li>• Emergency protocols</li>
              </ul>
            </div>
            
            <div className="bg-white shadow-xl p-8 rounded-2xl hover:shadow-2xl transition-shadow duration-300">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-2xl">👥</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Professional Tour Guides</h3>
              <p className="text-gray-600 mb-4">
                Dedicated, trained professionals assigned based on workload and expertise.
              </p>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>• Smart assignment algorithm</li>
                <li>• Certified professionals</li>
                <li>• Real-time communication</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 md:px-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple steps to ensure your safe and secure travel experience
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center group">
              <div className="w-20 h-20 bg-blue-900 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Register & Book</h3>
              <p className="text-gray-600 mb-4">
                Create your account and book travel services with start date, end date, and destinations.
              </p>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800 font-medium">✓ Account Creation</p>
                <p className="text-sm text-blue-800 font-medium">✓ Service Selection</p>
                <p className="text-sm text-blue-800 font-medium">✓ Travel Details</p>
              </div>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Get Digital ID</h3>
              <p className="text-gray-600 mb-4">
                Receive your unique blockchain-based digital identity for secure verification.
              </p>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-green-800 font-medium">✓ Blockchain Generation</p>
                <p className="text-sm text-green-800 font-medium">✓ Secure Hash</p>
                <p className="text-sm text-green-800 font-medium">✓ Instant Verification</p>
              </div>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 bg-purple-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Employee Assigned</h3>
              <p className="text-gray-600 mb-4">
                Our smart algorithm assigns the best available professional guide for your journey.
              </p>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-purple-800 font-medium">✓ Smart Matching</p>
                <p className="text-sm text-purple-800 font-medium">✓ Workload Balance</p>
                <p className="text-sm text-purple-800 font-medium">✓ Contact Details</p>
              </div>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 bg-red-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                4
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Travel Safely</h3>
              <p className="text-gray-600 mb-4">
                Enjoy your journey with real-time monitoring, geo-fencing alerts, and 24/7 support.
              </p>
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm text-red-800 font-medium">✓ Live Monitoring</p>
                <p className="text-sm text-red-800 font-medium">✓ Safety Alerts</p>
                <p className="text-sm text-red-800 font-medium">✓ Emergency Support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 md:px-20 bg-gradient-to-r from-blue-900 to-blue-800 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Start Your Safe Journey?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of tourists who trust SafeTrip Guardian for their safety and security needs.
          </p>
          <div className="space-x-4">
            <button
              onClick={() => navigate("/signup")}
              className="px-8 py-4 bg-yellow-400 text-blue-900 font-bold text-lg rounded-lg hover:bg-yellow-500 transform hover:scale-105 transition duration-200"
            >
              Get Started Now
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 border-2 border-white text-white font-bold text-lg rounded-lg hover:bg-white hover:text-blue-900 transition duration-200"
            >
              Login
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-20">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold mb-4">SafeTrip Guardian</h3>
              <p className="text-gray-400 mb-4">
                Making tourism safe, transparent, and reliable through cutting-edge technology.
              </p>
              <div className="flex space-x-4">
                <span className="text-gray-400">📧</span>
                <span className="text-gray-400">📱</span>
                <span className="text-gray-400">🐦</span>
                <span className="text-gray-400">💼</span>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Blockchain Digital ID</li>
                <li>Geo-Fencing Alerts</li>
                <li>Incident Response</li>
                <li>Tour Guide Assignment</li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li>24/7 Emergency Support</li>
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Safety Guidelines</li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
                <li>Data Protection</li>
                <li>Cookie Policy</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center">
            <p className="text-gray-400">
              © 2025 SafeTrip Guardian Pvt. Ltd. All rights reserved. | 
              <span className="ml-2">Powered by Blockchain & AI Technology</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
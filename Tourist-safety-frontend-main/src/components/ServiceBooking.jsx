import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { bookingsAPI, servicesAPI } from "../services/api";

export default function ServiceBooking() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    serviceType: "",
    startDate: "",
    endDate: "",
    destination: "",
    groupSize: 1,
    specialRequirements: "",
    emergencyContact: "",
    accommodation: "",
    budget: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);

  // Load services on component mount
  useEffect(() => {
    const loadServices = async () => {
      try {
        const response = await servicesAPI.getAll();
        if (response.data.status === 'success') {
          setServices(response.data.data.services);
        }
      } catch (error) {
        console.error('Error loading services:', error);
      }
    };
    loadServices();
  }, []);

  const serviceTypes = [
    {
      id: "wildlife",
      name: "Wildlife & Nature Tour",
      description: "Explore national parks, wildlife sanctuaries, and natural reserves",
      icon: "🦌",
      duration: "3-7 days"
    },
    {
      id: "heritage",
      name: "Cultural Heritage Walk",
      description: "Discover historical monuments, temples, and cultural sites",
      icon: "🏛️",
      duration: "1-3 days"
    },
    {
      id: "adventure",
      name: "Adventure & Trekking",
      description: "Experience thrilling outdoor activities and mountain treks",
      icon: "⛰️",
      duration: "2-5 days"
    },
    {
      id: "spiritual",
      name: "Spiritual & Religious Tour",
      description: "Visit sacred places, temples, and spiritual destinations",
      icon: "🕉️",
      duration: "1-4 days"
    },
    {
      id: "custom",
      name: "Custom Package",
      description: "Personalized itinerary based on your preferences",
      icon: "🎯",
      duration: "Flexible"
    }
  ];

  const destinations = [
    "Betla National Park, Jharkhand",
    "Ranchi, Jharkhand",
    "Jamshedpur, Jharkhand",
    "Dhanbad, Jharkhand",
    "Bokaro, Jharkhand",
    "Hazaribagh, Jharkhand",
    "Deoghar, Jharkhand",
    "Other (Specify in requirements)"
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleServiceSelect = (serviceId) => {
    const service = services.find(s => s.service_type === serviceId);
    setSelectedService(service);
    setFormData({
      ...formData,
      serviceType: serviceId
    });
    setStep(2);
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!selectedService) {
        throw new Error("Please select a service");
      }

      const bookingData = {
        serviceId: selectedService.id,
        startDate: formData.startDate,
        endDate: formData.endDate,
        destination: formData.destination,
        groupSize: formData.groupSize,
        accommodation: formData.accommodation,
        budget: formData.budget,
        emergencyContact: formData.emergencyContact,
        specialRequirements: formData.specialRequirements
      };

      const response = await bookingsAPI.create(bookingData);
      
      if (response.data.status === 'success') {
        const { booking, digitalId, assignedEmployee } = response.data.data;
        
        // Store booking data for confirmation page
        const confirmationData = {
          ...booking,
          digitalId,
          assignedEmployee,
          status: "Confirmed",
          bookingDate: new Date().toISOString().split('T')[0]
        };

        localStorage.setItem("latestBooking", JSON.stringify(confirmationData));
        
        // Navigate to confirmation page
        navigate("/booking-confirmation", { state: { booking: confirmationData } });
      }
      
    } catch (error) {
      console.error("Booking failed:", error);
      alert("Booking failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const validateStep = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        return formData.serviceType !== "";
      case 2:
        return formData.startDate && formData.endDate && formData.destination;
      case 3:
        return formData.groupSize > 0;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-900">SafeTrip Guardian</h1>
              <span className="ml-2 text-sm text-gray-600">Service Booking</span>
            </div>
            <button
              onClick={() => navigate("/touristdashboard")}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition duration-200"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNumber 
                    ? "bg-blue-900 text-white" 
                    : "bg-gray-200 text-gray-600"
                }`}>
                  {stepNumber}
                </div>
                {stepNumber < 3 && (
                  <div className={`w-16 h-1 mx-2 ${
                    step > stepNumber ? "bg-blue-900" : "bg-gray-200"
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-600">
            <span>Select Service</span>
            <span>Travel Details</span>
            <span>Personal Info</span>
          </div>
        </div>

        {/* Step 1: Service Selection */}
        {step === 1 && (
          <div className="bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose Your Service</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {serviceTypes.map((service) => (
                <div
                  key={service.id}
                  onClick={() => handleServiceSelect(service.id)}
                  className={`p-6 border-2 rounded-lg cursor-pointer transition duration-200 ${
                    formData.serviceType === service.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <span className="text-3xl">{service.icon}</span>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {service.name}
                      </h3>
                      <p className="text-gray-600 mb-2">{service.description}</p>
                      <p className="text-sm text-blue-600 font-medium">
                        Duration: {service.duration}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Travel Details */}
        {step === 2 && (
          <div className="bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Travel Details</h2>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Destination *
                </label>
                <select
                  name="destination"
                  value={formData.destination}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select destination</option>
                  {destinations.map((dest) => (
                    <option key={dest} value={dest}>{dest}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Group Size *
                  </label>
                  <input
                    type="number"
                    name="groupSize"
                    value={formData.groupSize}
                    onChange={handleInputChange}
                    min="1"
                    max="20"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Accommodation Preference
                  </label>
                  <select
                    name="accommodation"
                    value={formData.accommodation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select preference</option>
                    <option value="budget">Budget (₹1000-3000/night)</option>
                    <option value="mid-range">Mid-range (₹3000-8000/night)</option>
                    <option value="luxury">Luxury (₹8000+/night)</option>
                    <option value="homestay">Homestay</option>
                  </select>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: Personal Information */}
        {step === 3 && (
          <div className="bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Personal Information</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Emergency Contact Number *
                </label>
                <input
                  type="tel"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleInputChange}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Budget Range
                </label>
                <select
                  name="budget"
                  value={formData.budget}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select budget range</option>
                  <option value="under-10k">Under ₹10,000</option>
                  <option value="10k-25k">₹10,000 - ₹25,000</option>
                  <option value="25k-50k">₹25,000 - ₹50,000</option>
                  <option value="50k-100k">₹50,000 - ₹1,00,000</option>
                  <option value="over-100k">Over ₹1,00,000</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Requirements
                </label>
                <textarea
                  name="specialRequirements"
                  value={formData.specialRequirements}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Any dietary restrictions, accessibility needs, or special requests..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">What happens next?</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Your booking will be confirmed instantly</li>
                  <li>• You'll receive a unique blockchain digital ID</li>
                  <li>• A professional guide will be assigned to you</li>
                  <li>• You'll get email confirmation with all details</li>
                </ul>
              </div>
            </form>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handleBack}
            disabled={step === 1}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
          >
            Back
          </button>
          
          {step < 3 ? (
            <button
              onClick={handleNext}
              disabled={!validateStep(step)}
              className="px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isLoading || !validateStep(step)}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
            >
              {isLoading ? "Processing..." : "Confirm Booking"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

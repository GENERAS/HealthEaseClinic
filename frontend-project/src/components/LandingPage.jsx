import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Stethoscope, 
  Calendar, 
  CreditCard, 
  Users, 
  Activity,
  ArrowRight,
  CheckCircle,
  Clock,
  Shield,
  Heart,
  Smartphone
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-primary-blue" />,
      title: "Smart Appointment Scheduling",
      description: "Book and manage appointments instantly with automatic double-booking prevention"
    },
    {
      icon: <CreditCard className="w-6 h-6 sm:w-8 sm:h-8 text-primary-blue" />,
      title: "Digital Payment Tracking",
      description: "Track all payments securely with full CRUD operations and history"
    },
    {
      icon: <Users className="w-6 h-6 sm:w-8 sm:h-8 text-primary-blue" />,
      title: "Patient Management",
      description: "Centralized digital records for all patients with easy access"
    },
    {
      icon: <Stethoscope className="w-6 h-6 sm:w-8 sm:h-8 text-primary-blue" />,
      title: "Doctor Profiles",
      description: "Manage doctor specialties and availability in one place"
    },
    {
      icon: <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-primary-blue" />,
      title: "Real-time Reports",
      description: "Generate monthly reports with revenue tracking and analytics"
    },
    {
      icon: <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-primary-blue" />,
      title: "Secure Access",
      description: "Role-based authentication with JWT tokens for data protection"
    }
  ];

  const problems = [
    "Missed appointments due to manual paper system",
    "Double bookings causing patient dissatisfaction",
    "Poor payment tracking and revenue loss",
    "Time-consuming manual report generation",
    "Lost or damaged patient records"
  ];

  const solutions = [
    "Automated appointment scheduling with conflict detection",
    "Digital payment tracking with full audit trail",
    "Instant report generation with analytics",
    "Secure cloud-based patient records",
    "Real-time clinic performance dashboard"
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="container mx-auto px-4 py-12 sm:py-16">
          <div className="text-center">
            <div className="inline-flex p-3 bg-primary-blue rounded-full mb-6">
              <Heart className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              HealthEase Clinic
            </h1>
            <p className="text-base sm:text-lg text-gray-600 mb-3 max-w-2xl mx-auto">
              Rubavu District, Western Province, Rwanda
            </p>
            <p className="text-sm sm:text-base text-gray-500 mb-6 max-w-3xl mx-auto">
              Revolutionizing healthcare management with modern technology. 
              Say goodbye to manual paperwork and hello to efficient digital clinic management.
            </p>
            <button
              onClick={() => navigate('/auth')}
              className="btn-primary px-6 py-2.5 text-base flex items-center gap-2 mx-auto"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 max-w-4xl mx-auto">
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6 text-center">
              <div className="text-2xl sm:text-3xl font-bold text-primary-blue">100%</div>
              <div className="text-gray-600 mt-1 text-sm">Paperless Operation</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6 text-center">
              <div className="text-2xl sm:text-3xl font-bold text-primary-blue">0%</div>
              <div className="text-gray-600 mt-1 text-sm">Double Bookings</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6 text-center">
              <div className="text-2xl sm:text-3xl font-bold text-primary-blue">24/7</div>
              <div className="text-gray-600 mt-1 text-sm">System Availability</div>
            </div>
          </div>
        </div>
      </div>

      {/* Problems & Solutions Section */}
      <div className="bg-gray-50 py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">The Challenge We Solve</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <h3 className="text-lg sm:text-xl font-bold text-red-600 mb-4">Before HealthEase</h3>
              <div className="space-y-3">
                {problems.map((problem, index) => (
                  <div key={index} className="text-gray-700">{problem}</div>
                ))}
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <h3 className="text-lg sm:text-xl font-bold text-green-600 mb-4">After HealthEase</h3>
              <div className="space-y-3">
                {solutions.map((solution, index) => (
                  <div key={index} className="text-gray-700">{solution}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3">Powerful Features</h2>
          <p className="text-center text-gray-500 text-sm sm:text-base mb-8 max-w-2xl mx-auto">
            Everything you need to run your clinic efficiently in one modern platform
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {features.map((feature, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-gray-50 border-t border-gray-200 py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary-blue rounded-full flex items-center justify-center text-white text-lg font-bold mx-auto mb-3">1</div>
              <h3 className="text-base sm:text-lg font-bold mb-1">Register</h3>
              <p className="text-gray-600 text-sm">Create your clinic account in seconds</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary-blue rounded-full flex items-center justify-center text-white text-lg font-bold mx-auto mb-3">2</div>
              <h3 className="text-base sm:text-lg font-bold mb-1">Manage</h3>
              <p className="text-gray-600 text-sm">Add patients, doctors, and schedule appointments</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary-blue rounded-full flex items-center justify-center text-white text-lg font-bold mx-auto mb-3">3</div>
              <h3 className="text-base sm:text-lg font-bold mb-1">Track</h3>
              <p className="text-gray-600 text-sm">Monitor payments and generate reports</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="bg-primary-blue rounded-lg p-6 sm:p-8 max-w-3xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-3">Ready to Transform Your Clinic?</h2>
            <p className="text-white opacity-90 mb-5">Join the digital revolution in healthcare management</p>
            <button
              onClick={() => navigate('/auth')}
              className="bg-white text-primary-blue px-6 py-2.5 rounded-md text-base font-semibold hover:bg-gray-100 flex items-center gap-2 mx-auto"
            >
              Get Started Now
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p>© 2025 HealthEase Clinic | Rubavu District, Western Province, Rwanda</p>
          <p className="text-gray-400 text-sm mt-2">Transforming healthcare management with technology</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
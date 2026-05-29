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
      icon: <Calendar className="w-8 h-8 text-cyan-600" />,
      title: "Smart Appointment Scheduling",
      description: "Book and manage appointments instantly with automatic double-booking prevention"
    },
    {
      icon: <CreditCard className="w-8 h-8 text-cyan-600" />,
      title: "Digital Payment Tracking",
      description: "Track all payments securely with full CRUD operations and history"
    },
    {
      icon: <Users className="w-8 h-8 text-cyan-600" />,
      title: "Patient Management",
      description: "Centralized digital records for all patients with easy access"
    },
    {
      icon: <Stethoscope className="w-8 h-8 text-cyan-600" />,
      title: "Doctor Profiles",
      description: "Manage doctor specialties and availability in one place"
    },
    {
      icon: <Activity className="w-8 h-8 text-cyan-600" />,
      title: "Real-time Reports",
      description: "Generate monthly reports with revenue tracking and analytics"
    },
    {
      icon: <Shield className="w-8 h-8 text-cyan-600" />,
      title: "Secure Access",
      description: "Role-based authentication with JWT tokens for data protection"
    }
  ];

  const problems = [
    "❌ Missed appointments due to manual paper system",
    "❌ Double bookings causing patient dissatisfaction",
    "❌ Poor payment tracking and revenue loss",
    "❌ Time-consuming manual report generation",
    "❌ Lost or damaged patient records"
  ];

  const solutions = [
    "✅ Automated appointment scheduling with conflict detection",
    "✅ Digital payment tracking with full audit trail",
    "✅ Instant report generation with analytics",
    "✅ Secure cloud-based patient records",
    "✅ Real-time clinic performance dashboard"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/10 to-blue-600/10"></div>
        <div className="container mx-auto px-4 py-16 relative">
          <div className="text-center">
            <div className="inline-flex p-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full mb-6 shadow-lg">
              <Heart className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
              HealthEase Clinic
            </h1>
            <p className="text-xl text-gray-600 mb-4 max-w-2xl mx-auto">
              Rubavu District, Western Province, Rwanda
            </p>
            <p className="text-lg text-gray-500 mb-8 max-w-3xl mx-auto">
              Revolutionizing healthcare management with modern technology. 
              Say goodbye to manual paperwork and hello to efficient digital clinic management.
            </p>
            <button
              onClick={() => navigate('/auth')}
              className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-8 py-3 rounded-full text-lg font-semibold hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2 mx-auto"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-6 text-center transform hover:scale-105 transition-all duration-300">
              <div className="text-3xl font-bold text-cyan-600">100%</div>
              <div className="text-gray-600 mt-2">Paperless Operation</div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 text-center transform hover:scale-105 transition-all duration-300">
              <div className="text-3xl font-bold text-cyan-600">0%</div>
              <div className="text-gray-600 mt-2">Double Bookings</div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 text-center transform hover:scale-105 transition-all duration-300">
              <div className="text-3xl font-bold text-cyan-600">24/7</div>
              <div className="text-gray-600 mt-2">System Availability</div>
            </div>
          </div>
        </div>
      </div>

      {/* Problems & Solutions Section */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">The Challenge We Solve</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-red-600 mb-6">Before HealthEase</h3>
              <div className="space-y-3">
                {problems.map((problem, index) => (
                  <div key={index} className="text-gray-700">{problem}</div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-green-600 mb-6">After HealthEase</h3>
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
      <div className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Powerful Features</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Everything you need to run your clinic efficiently in one modern platform
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-gradient-to-r from-cyan-50 to-blue-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">1</div>
              <h3 className="text-xl font-bold mb-2">Register</h3>
              <p className="text-gray-600">Create your clinic account in seconds</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">2</div>
              <h3 className="text-xl font-bold mb-2">Manage</h3>
              <p className="text-gray-600">Add patients, doctors, and schedule appointments</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">3</div>
              <h3 className="text-xl font-bold mb-2">Track</h3>
              <p className="text-gray-600">Monitor payments and generate reports</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl shadow-xl p-8 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Clinic?</h2>
            <p className="text-white opacity-90 mb-6">Join the digital revolution in healthcare management</p>
            <button
              onClick={() => navigate('/auth')}
              className="bg-white text-cyan-600 px-8 py-3 rounded-full text-lg font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg flex items-center gap-2 mx-auto"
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
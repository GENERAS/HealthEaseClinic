import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Stethoscope, Calendar, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { LineChart, Line, Area, AreaChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { month: 'Jan', revenue: 45000, appointments: 12 },
    { month: 'Feb', revenue: 52000, appointments: 15 },
    { month: 'Mar', revenue: 48000, appointments: 14 },
    { month: 'Apr', revenue: 61000, appointments: 18 },
    { month: 'May', revenue: 55000, appointments: 16 },
    { month: 'Jun', revenue: 67000, appointments: 20 },
  ];

  const statCards = [
    { title: 'Total Patients', value: stats.patients, icon: Users, color: 'from-blue-500 to-cyan-500', gradient: 'bg-gradient-to-r' },
    { title: 'Total Doctors', value: stats.doctors, icon: Stethoscope, color: 'from-green-500 to-teal-500', gradient: 'bg-gradient-to-r' },
    { title: 'Appointments', value: stats.appointments, icon: Calendar, color: 'from-purple-500 to-pink-500', gradient: 'bg-gradient-to-r' },
    { title: 'Revenue (RWF)', value: `${stats.revenue.toLocaleString()}`, icon: DollarSign, color: 'from-orange-500 to-red-500', gradient: 'bg-gradient-to-r' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your clinic overview</p>
        </div>
        <div className="bg-white rounded-lg px-4 py-2 shadow-md">
          <div className="flex items-center gap-2">
            <Activity className="text-cyan-600" />
            <span className="text-sm text-gray-600">Live Updates</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.gradient} ${stat.color} p-3 rounded-full`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">Revenue Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#0891B2" fill="#0891B233" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">Appointment Trends</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="appointments" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold">HealthEase Clinic</h3>
            <p className="mt-2 opacity-90">Rubavu District, Western Province, Rwanda</p>
            <p className="text-sm mt-1">Providing quality healthcare since 2025</p>
          </div>
          <Activity className="w-16 h-16 opacity-20" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
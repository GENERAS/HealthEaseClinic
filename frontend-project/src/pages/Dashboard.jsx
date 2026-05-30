import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Stethoscope, Calendar, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { LineChart, Line, Area, AreaChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import QueueDisplay from '../components/QueueDisplay';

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
    { title: 'Total Patients', value: stats.patients, icon: Users, bg: 'bg-blue-500' },
    { title: 'Total Doctors', value: stats.doctors, icon: Stethoscope, bg: 'bg-primary-green' },
    { title: 'Appointments', value: stats.appointments, icon: Calendar, bg: 'bg-purple-600' },
    { title: 'Revenue (RWF)', value: `${stats.revenue.toLocaleString()}`, icon: DollarSign, bg: 'bg-accent-orange' },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back! Here's your clinic overview</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-md px-3 py-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary-blue" />
            <span className="text-xs text-gray-500">Live Updates</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {loading ? (
          <>
            {[1,2,3,4].map(i => <div key={i} className="skeleton h-24 rounded-lg"></div>)}
          </>
        ) : (
          statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-gray-500 text-xs">{stat.title}</p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-800 mt-1 truncate">{stat.value}</p>
                  </div>
                  <div className={`${stat.bg} p-2.5 rounded-md flex-shrink-0`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <QueueDisplay />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-bold mb-4">Revenue Trend</h2>
          <div className="h-48 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#0A5C8E" fill="#0A5C8E20" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-bold mb-4">Appointment Trends</h2>
          <div className="h-48 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="appointments" stroke="#1B7B4A" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-primary-blue rounded-lg shadow-sm p-4 sm:p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg sm:text-xl font-bold">HealthEase Clinic</h3>
            <p className="mt-1 opacity-90 text-sm">Rubavu District, Western Province, Rwanda</p>
            <p className="text-xs mt-1 opacity-75">Providing quality healthcare since 2025</p>
          </div>
          <Activity className="w-12 h-12 opacity-20" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar as CalendarIcon, Clock, User, Stethoscope, Activity, AlertCircle, UserCheck, CheckCircle, Pill } from 'lucide-react';
import PrescriptionModal from '../components/PrescriptionModal';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ patientId: '', doctorId: '', date: '', status: 'Scheduled', diagnosis: '' });
  const [loading, setLoading] = useState(false);
  const [checkingIn, setCheckingIn] = useState(null);
  const [error, setError] = useState('');
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  useEffect(() => {
    fetchAppointments();
    fetchPatients();
    fetchDoctors();
  }, []);

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/appointments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/patients', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/doctors', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/appointments', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAppointments();
      setShowModal(false);
      setFormData({ patientId: '', doctorId: '', date: '', status: 'Scheduled', diagnosis: '' });
    } catch (error) {
      setError(error.response?.data?.error || 'Error creating appointment');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (appointmentId) => {
    setCheckingIn(appointmentId);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`http://localhost:5000/api/appointments/${appointmentId}/checkin`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`✅ ${response.data.patientName} checked in! Queue #${response.data.queueNumber} (Est. ${response.data.estimatedWaitTime} min)`);
      fetchAppointments();
    } catch (error) {
      alert(error.response?.data?.error || 'Error checking in patient');
    } finally {
      setCheckingIn(null);
    }
  };

  const openPrescriptionModal = (appointment) => {
    setSelectedAppointment(appointment);
    setShowPrescriptionModal(true);
  };

  const onPrescriptionSuccess = () => {
    fetchAppointments();
    alert('Prescription saved successfully! The pharmacist has been notified.');
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Scheduled': return 'bg-yellow-100 text-yellow-700';
      case 'Checked-In': return 'bg-blue-100 text-blue-700';
      case 'With-Doctor': return 'bg-purple-100 text-purple-700';
      case 'Completed': return 'bg-green-100 text-green-700';
      case 'Cancelled': return 'bg-red-100 text-red-700';
      case 'No-Show': return 'bg-gray-200 text-gray-500';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Appointments
          </h1>
          <p className="text-gray-500 text-sm mt-1">Schedule and manage patient appointments</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2 touch-target"
        >
          <CalendarIcon className="w-4 h-4" />
          New Appointment
        </button>
      </div>

      <div className="space-y-3">
        {appointments.map((appointment) => (
          <div key={appointment.appointmentId} className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
              <div className="flex-1 w-full min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <User className="w-4 h-4 text-primary-blue flex-shrink-0" />
                  <span className="font-semibold text-sm">{appointment.patientName}</span>
                  <span className="text-gray-300">|</span>
                  <Stethoscope className="w-4 h-4 text-primary-green flex-shrink-0" />
                  <span className="text-gray-600 text-sm">{appointment.doctorSpecialty} ({appointment.doctorId})</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{new Date(appointment.date).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </div>
                  {appointment.diagnosis && (
                    <div className="flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-gray-600">{appointment.diagnosis}</span>
                    </div>
                  )}
                </div>
                {appointment.queueNumber && (
                  <div className="mt-1 text-xs text-primary-blue font-medium">
                    Queue #{appointment.queueNumber} {appointment.estimatedWaitTime ? `(Est. ${appointment.estimatedWaitTime} min)` : ''}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {appointment.status === 'Scheduled' && (
                  <button
                    onClick={() => handleCheckIn(appointment.appointmentId)}
                    disabled={checkingIn === appointment.appointmentId}
                    className="btn-primary touch-target text-xs flex items-center gap-1"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    {checkingIn === appointment.appointmentId ? 'Checking In...' : 'Check-In'}
                  </button>
                )}
                {appointment.status === 'With-Doctor' && (
                  <span className="text-purple-600 text-xs flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> With Doctor
                  </span>
                )}
                {appointment.status === 'Checked-In' && (
                  <span className="text-primary-blue text-xs flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> In Queue
                  </span>
                )}
                {appointment.status === 'Completed' && !appointment.hasPrescription && (
                  <button
                    onClick={() => openPrescriptionModal(appointment)}
                    className="btn-primary touch-target text-xs flex items-center gap-1 px-2 py-1"
                  >
                    <Pill className="w-3 h-3" />
                    Prescribe
                  </button>
                )}
                {appointment.hasPrescription && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-md text-xs font-medium">
                    Prescribed
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showPrescriptionModal && selectedAppointment && (
        <PrescriptionModal
          appointment={selectedAppointment}
          onClose={() => {
            setShowPrescriptionModal(false);
            setSelectedAppointment(null);
          }}
          onSuccess={onPrescriptionSuccess}
        />
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 my-8">
            <h2 className="text-lg font-bold mb-4">Schedule Appointment</h2>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-md mb-4 flex items-center gap-2 text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                className="input"
                required
              >
                <option value="">Select Patient</option>
                {patients.map(patient => (
                  <option key={patient.patientId} value={patient.patientId}>{patient.names} ({patient.patientId})</option>
                ))}
              </select>
              
              <select
                value={formData.doctorId}
                onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                className="input"
                required
              >
                <option value="">Select Doctor</option>
                {doctors.map(doctor => (
                  <option key={doctor.doctorId} value={doctor.doctorId}>{doctor.specialty} ({doctor.doctorId})</option>
                ))}
              </select>
              
              <input
                type="datetime-local"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="input"
                required
              />
              
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              
              <textarea
                placeholder="Diagnosis (optional)"
                value={formData.diagnosis}
                onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                className="input"
                rows="3"
              />
              
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn-primary flex-1 touch-target">
                  {loading ? 'Scheduling...' : 'Schedule Appointment'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary touch-target">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
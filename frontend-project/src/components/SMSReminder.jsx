import React, { useState } from 'react';
import axios from 'axios';
import { Send, Phone, Bell, CheckCircle, AlertCircle } from 'lucide-react';

const SMSReminder = ({ appointment, onClose }) => {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const sendReminder = async () => {
    setSending(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:5000/api/sms/appointment-reminder/${appointment.appointmentId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setSent(true);
        setTimeout(() => onClose(), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send reminder');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50">
      <div className="bg-white rounded-t-lg sm:rounded-lg p-5 sm:p-6 w-full sm:max-w-md sm:mx-4">
        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4 sm:hidden"></div>
        <div className="text-center mb-4">
          <Bell className="w-8 h-8 text-primary-blue mx-auto mb-3" />
          <h2 className="text-2xl font-bold">Send SMS Reminder</h2>
          <p className="text-gray-600 mt-2">Send appointment reminder to patient</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="font-medium">Patient: {appointment.patientName}</p>
          <p className="text-sm text-gray-600">Doctor: {appointment.doctorSpecialty}</p>
          <p className="text-sm text-gray-600">Date: {new Date(appointment.date).toLocaleString()}</p>
        </div>

        {sent ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-green-700">Reminder sent successfully!</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <p className="text-red-700">{error}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              An SMS reminder will be sent to the patient's registered phone number.
            </p>
            <div className="flex gap-3">
              <button
                onClick={sendReminder}
                disabled={sending}
                className="flex-1 btn-primary touch-target flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                {sending ? 'Sending...' : 'Send Reminder'}
              </button>
              <button
                onClick={onClose}
                className="flex-1 touch-target px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SMSReminder;
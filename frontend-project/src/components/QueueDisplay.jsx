// // import React, { useState, useEffect } from 'react';
// // import axios from 'axios';
// // import { Users, Clock, Bell, CheckCircle } from 'lucide-react';

// // const QueueDisplay = () => {
// //   const [queue, setQueue] = useState(null);
// //   const [loading, setLoading] = useState(true);
  
// //   useEffect(() => {
// //     fetchQueue();
// //     const interval = setInterval(fetchQueue, 10000); // Refresh every 10 seconds
// //     return () => clearInterval(interval);
// //   }, []);
  
// //   const fetchQueue = async () => {
// //     try {
// //       const token = localStorage.getItem('token');
// //       const response = await axios.get('http://localhost:5000/api/queue/current', {
// //         headers: { Authorization: `Bearer ${token}` }
// //       });
// //       setQueue(response.data);
// //     } catch (error) {
// //       console.error('Error fetching queue:', error);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };
  
// //   const callNextPatient = async () => {
// //     try {
// //       const token = localStorage.getItem('token');
// //       await axios.post('http://localhost:5000/api/queue/next', {}, {
// //         headers: { Authorization: `Bearer ${token}` }
// //       });
// //       fetchQueue();
// //     } catch (error) {
// //       console.error('Error calling next patient:', error);
// //     }
// //   };
  
// //   if (loading) {
// //     return <div className="text-center py-8">Loading queue...</div>;
// //   }
  
// //   return (
// //     <div className="bg-white rounded-2xl shadow-lg p-6">
// //       <div className="flex justify-between items-center mb-6">
// //         <h2 className="text-2xl font-bold flex items-center gap-2">
// //           <Users className="w-6 h-6 text-cyan-600" />
// //           Patient Queue
// //         </h2>
// //         <button
// //           onClick={callNextPatient}
// //           className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
// //         >
// //           <Bell className="w-5 h-5" />
// //           Call Next Patient
// //         </button>
// //       </div>
      
// //       {/* Now Serving */}
// //       <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl p-6 text-white mb-6">
// //         <div className="text-center">
// //           <p className="text-sm opacity-90 mb-1">NOW SERVING</p>
// //           {queue?.nowServing ? (
// //             <>
// //               <p className="text-4xl font-bold mb-2">Queue #{queue.nowServing.position}</p>
// //               <p className="text-lg">{queue.nowServing.patientName}</p>
// //               <p className="text-sm opacity-90">{queue.nowServing.doctorSpecialty}</p>
// //             </>
// //           ) : (
// //             <p className="text-xl">No patient currently being served</p>
// //           )}
// //         </div>
// //       </div>
      
// //       {/* Next Patient */}
// //       {queue?.nextInLine && (
// //         <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
// //           <div className="flex items-center justify-between">
// //             <div>
// //               <p className="text-sm text-yellow-700 font-semibold">NEXT IN LINE</p>
// //               <p className="text-2xl font-bold">Queue #{queue.nextInLine.position}</p>
// //               <p className="text-gray-700">{queue.nextInLine.patientName}</p>
// //             </div>
// //             <Clock className="w-8 h-8 text-yellow-600" />
// //           </div>
// //         </div>
// //       )}
      
// //       {/* Waiting List */}
// //       <div>
// //         <h3 className="font-semibold mb-3">Waiting List ({queue?.totalWaiting || 0})</h3>
// //         <div className="space-y-2 max-h-96 overflow-y-auto">
// //           {queue?.waiting?.map(patient => (
// //             <div key={patient.queueId} className="flex items-center justify-between border-b py-2">
// //               <div>
// //                 <span className="font-mono text-lg">#{patient.position}</span>
// //                 <span className="ml-3">{patient.patientName}</span>
// //               </div>
// //               <span className="text-sm text-gray-500">
// //                 Est. {patient.estimatedWaitTime} min
// //               </span>
// //             </div>
// //           ))}
// //           {queue?.waiting?.length === 0 && (
// //             <p className="text-gray-500 text-center py-4">No patients waiting</p>
// //           )}
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default QueueDisplay;

// //after adding doctor and patient queue forgot to handle report

// // frontend-project/src/components/QueueDisplay.jsx

// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { Users, Clock, Bell, CheckCircle, UserCheck, Loader } from 'lucide-react';

// const QueueDisplay = () => {
//   const [queue, setQueue] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchQueue();
//     const interval = setInterval(fetchQueue, 15000);
//     return () => clearInterval(interval);
//   }, []);

//   const fetchQueue = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       const response = await axios.get('http://localhost:5000/api/queue/current', {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       setQueue(response.data);
//     } catch (error) {
//       console.error('Error fetching queue:', error);
//       // Don't show error to user, just set empty queue
//       setQueue({ nowServing: null, nextInLine: null, waiting: [], totalWaiting: 0 });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const callNextPatient = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       await axios.post('http://localhost:5000/api/queue/next', {}, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       fetchQueue();
//     } catch (error) {
//       console.error('Error calling next patient:', error);
//       alert('Queue system not fully configured yet. This feature will be available in Phase 2.');
//     }
//   };

//   if (loading) {
//     return (
//       <div className="bg-white rounded-2xl shadow-lg p-6">
//         <div className="flex items-center justify-center py-8">
//           <Loader className="w-8 h-8 animate-spin text-cyan-600" />
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-2xl shadow-lg p-6">
//       <div className="flex justify-between items-center mb-6">
//         <h2 className="text-2xl font-bold flex items-center gap-2">
//           <Users className="w-6 h-6 text-cyan-600" />
//           Patient Queue
//         </h2>
//         <button
//           onClick={callNextPatient}
//           className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition-all"
//         >
//           <Bell className="w-5 h-5" />
//           Call Next Patient
//         </button>
//       </div>

//       {/* Now Serving */}
//       <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl p-6 text-white mb-6">
//         <div className="text-center">
//           <p className="text-sm opacity-90 mb-1">NOW SERVING</p>
//           {queue?.nowServing ? (
//             <>
//               <p className="text-4xl font-bold mb-2">Queue #{queue.nowServing.position}</p>
//               <p className="text-lg">{queue.nowServing.patientName}</p>
//               <p className="text-sm opacity-90">{queue.nowServing.doctorSpecialty}</p>
//             </>
//           ) : (
//             <>
//               <UserCheck className="w-12 h-12 mx-auto mb-2 opacity-50" />
//               <p className="text-xl">No patient currently being served</p>
//               <p className="text-sm opacity-80 mt-2">Click "Call Next Patient" to start</p>
//             </>
//           )}
//         </div>
//       </div>

//       {/* Next Patient */}
//       {queue?.nextInLine && (
//         <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-yellow-700 font-semibold">NEXT IN LINE</p>
//               <p className="text-2xl font-bold">Queue #{queue.nextInLine.position}</p>
//               <p className="text-gray-700">{queue.nextInLine.patientName}</p>
//             </div>
//             <Clock className="w-8 h-8 text-yellow-600" />
//           </div>
//         </div>
//       )}

//       {/* Waiting List */}
//       <div>
//         <h3 className="font-semibold mb-3">Waiting List ({queue?.totalWaiting || 0})</h3>
//         <div className="space-y-2 max-h-96 overflow-y-auto">
//           {queue?.waiting?.map(patient => (
//             <div key={patient.queueId} className="flex items-center justify-between border-b py-3">
//               <div className="flex items-center gap-3">
//                 <span className="font-mono text-lg font-bold text-cyan-600">#{patient.position}</span>
//                 <div>
//                   <p className="font-medium">{patient.patientName}</p>
//                   <p className="text-xs text-gray-500">{patient.doctorSpecialty}</p>
//                 </div>
//               </div>
//               <span className="text-sm text-gray-500">
//                 Est. {patient.estimatedWaitTime} min
//               </span>
//             </div>
//           ))}
//           {(!queue?.waiting || queue.waiting.length === 0) && (
//             <div className="text-center py-8">
//               <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
//               <p className="text-gray-500">No patients waiting</p>
//               <p className="text-sm text-gray-400">All caught up!</p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default QueueDisplay;

// frontend-project/src/components/QueueDisplay.jsx (COMPLETE REPLACEMENT)

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Clock, Bell, CheckCircle, UserCheck, Loader, RefreshCw, UserPlus } from 'lucide-react';

const QueueDisplay = () => {
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [callingPatient, setCallingPatient] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQueue = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/queue/current', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQueue(response.data);
    } catch (error) {
      console.error('Error fetching queue:', error);
      // Set empty queue data
      setQueue({ nowServing: null, nextInLine: null, waiting: [], totalWaiting: 0 });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const callNextPatient = async () => {
    setCallingPatient(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/queue/next', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.message) {
        // Show alert with patient info
        const patient = response.data.patient;
        alert(`✅ Called: ${patient.patientName || 'Patient'} - Queue #${patient.position}`);
        fetchQueue(); // Refresh queue after calling
      }
    } catch (error) {
      console.error('Error calling next patient:', error);
      if (error.response?.status === 404) {
        alert('📭 No patients waiting in queue. Please check-in patients first.');
      } else {
        alert('⚠️ Unable to call next patient. Make sure you have checked-in patients.');
      }
    } finally {
      setCallingPatient(false);
    }
  };

  const refreshQueue = () => {
    setRefreshing(true);
    fetchQueue();
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 15000); // Refresh every 15 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6">
        <div className="skeleton h-8 w-48 rounded mb-4"></div>
        <div className="skeleton h-40 rounded-lg mb-4"></div>
        <div className="skeleton h-20 rounded-lg mb-4"></div>
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="skeleton h-12 rounded"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Users className="w-5 h-5 text-primary-blue" />
          Patient Queue
        </h2>
        <div className="flex gap-2">
          <button
            onClick={refreshQueue}
            disabled={refreshing}
            className="touch-target p-2 text-gray-500 hover:text-primary-blue rounded-md transition-colors"
            title="Refresh Queue"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={callNextPatient}
            disabled={callingPatient}
            className="btn-success touch-target flex items-center gap-2"
          >
            <Bell className="w-5 h-5" />
            {callingPatient ? 'Calling...' : 'Call Next Patient'}
          </button>
        </div>
      </div>

      {/* Now Serving */}
      <div className="bg-primary-blue rounded-lg p-6 text-white mb-6">
        <div className="text-center">
          <p className="text-sm opacity-90 mb-1">NOW SERVING</p>
          {queue?.nowServing ? (
            <>
              <p className="text-4xl font-bold mb-2">Queue #{queue.nowServing.position}</p>
              <p className="text-lg">{queue.nowServing.patientName}</p>
              <p className="text-sm opacity-90">{queue.nowServing.doctorSpecialty}</p>
            </>
          ) : (
            <>
              <UserCheck className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-xl">No patient currently being served</p>
              <p className="text-sm opacity-80 mt-2">Click "Call Next Patient" to start</p>
            </>
          )}
        </div>
      </div>

      {/* Next Patient */}
      {queue?.nextInLine && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-700 font-semibold">NEXT IN LINE</p>
              <p className="text-2xl font-bold">Queue #{queue.nextInLine.position}</p>
              <p className="text-gray-700">{queue.nextInLine.patientName}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
      )}

      {/* Instructions when no patients */}
      {(!queue?.waiting || queue.waiting.length === 0) && !queue?.nextInLine && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 text-center">
          <UserPlus className="w-12 h-12 text-blue-400 mx-auto mb-3" />
          <h3 className="font-semibold text-blue-800 mb-2">Queue is Empty</h3>
          <p className="text-sm text-blue-600">
            To add patients to queue:
          </p>
          <ol className="text-sm text-blue-600 mt-2 text-left inline-block">
            <li>1. Go to <strong>Appointments</strong> page</li>
            <li>2. Find a scheduled appointment</li>
            <li>3. Click <strong>Check-In</strong> button</li>
            <li>4. Patient will appear in queue</li>
          </ol>
        </div>
      )}

      {/* Waiting List */}
      {queue?.waiting && queue.waiting.length > 0 && (
        <div>
          <h3 className="font-semibold mb-3">Waiting List ({queue.totalWaiting})</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {queue.waiting.map(patient => (
              <div key={patient.queueId} className="flex items-center justify-between border-b py-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg font-bold text-primary-blue">#{patient.position}</span>
                  <div>
                    <p className="font-medium">{patient.patientName}</p>
                    <p className="text-xs text-gray-500">{patient.doctorSpecialty}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">
                  Est. {patient.estimatedWaitTime} min
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QueueDisplay;
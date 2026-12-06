'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TenantRentPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [rentSchedules, setRentSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== 'TENANT') {
      router.push('/');
      return;
    }
    setUser(parsedUser);
    fetchRentHistory();
  }, [router]);

  const fetchRentHistory = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/rent/my-history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.status === 'success') {
        setRentSchedules(data.data);
      }
    } catch (err) {
      setError('Failed to fetch rent history');
    } finally {
      setLoading(false);
    }
  };

  const handlePayRent = async (scheduleId: string, amount: number) => {
    setLoading(true);
    setMessage('');
    setError('');
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/rent/${scheduleId}/pay`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ amount, method: 'CARD' }),
      });
      const data = await res.json();

      if (data.status === 'success') {
        setMessage('Rent paid successfully!');
        fetchRentHistory(); // Refresh list
      } else {
        setError(data.message || 'Payment failed');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="p-8 text-center text-black">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6 bg-white p-4 rounded shadow-sm">
          <h1 className="text-2xl font-bold text-black">My Rent</h1>
          <button onClick={() => router.push('/tenant')} className="text-blue-600 hover:underline">Back to Dashboard</button>
        </div>

        {message && <p className="text-green-600 bg-green-100 p-3 rounded mb-4">{message}</p>}
        {error && <p className="text-red-600 bg-red-100 p-3 rounded mb-4">{error}</p>}

        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : rentSchedules.length === 0 ? (
          <p className="text-gray-600 bg-white p-4 rounded shadow">No rent schedules found. Please contact your owner.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {rentSchedules.map((schedule) => (
              <div key={schedule.id} className="bg-white p-4 rounded shadow text-black">
                <div className="flex justify-between items-center border-b pb-2 mb-2">
                  <h3 className="font-bold text-lg">
                    {schedule.lease.unit.property.name} - Unit {schedule.lease.unit.unitNumber}
                  </h3>
                  <span className={`px-2 py-1 rounded text-sm font-semibold ${schedule.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {schedule.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Due Date</p>
                    <p className="font-medium">{new Date(schedule.dueDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="font-bold text-blue-600">₹{schedule.amount}</p>
                  </div>
                </div>

                {schedule.status === 'PENDING' && (
                  <button 
                    onClick={() => handlePayRent(schedule.id, schedule.amount)}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                  >
                    Pay Now
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
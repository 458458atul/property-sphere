'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TenantMaintenancePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  
  // Form State
  const [formData, setFormData] = useState({
    unitId: '', title: '', description: '', priority: 'MEDIUM'
  });
  
  // Dropdown ke liye available units
  const [myUnits, setMyUnits] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);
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
    fetchMyRequests();
    fetchMyUnits();
  }, [router]);

  const fetchMyRequests = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/maintenance`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.status === 'success') {
        // Sirf apni requests filter karein
        setRequests(data.data.filter((req: any) => req.tenantId === user?.id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyUnits = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties`);
      const data = await res.json();
      if (data.status === 'success') {
        // Saari properties se units nikaalein jahan tenant ka lease ho (simplified: for now saari available/occupied units)
        const allUnits = data.data.flatMap((p: any) => p.units);
        setMyUnits(allUnits);
        if (allUnits.length > 0) {
          setFormData(prev => ({ ...prev, unitId: allUnits[0].id }));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/maintenance`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (data.status === 'success') {
        setMessage('Maintenance request submitted successfully!');
        setFormData({ ...formData, title: '', description: '', priority: 'MEDIUM' });
        fetchMyRequests();
      } else {
        setError(data.message || 'Failed to submit request');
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
          <h1 className="text-2xl font-bold text-black">Maintenance Requests</h1>
          <button onClick={() => router.push('/tenant')} className="text-blue-600 hover:underline">Back to Dashboard</button>
        </div>

        {message && <p className="text-green-600 bg-green-100 p-3 rounded mb-4">{message}</p>}
        {error && <p className="text-red-600 bg-red-100 p-3 rounded mb-4">{error}</p>}

        <div className="bg-white p-6 rounded shadow text-black mb-8">
          <h2 className="text-lg font-semibold mb-4 border-b pb-2">Raise New Request</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Unit</label>
                <select className="w-full border p-2 rounded" 
                  value={formData.unitId} onChange={(e) => setFormData({...formData, unitId: e.target.value})}>
                  {myUnits.map((u: any) => (
                    <option key={u.id} value={u.id}>Unit {u.unitNumber} (Prop ID: {u.propertyId})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1">Priority</label>
                <select className="w-full border p-2 rounded" 
                  value={formData.priority} onChange={(e) => setFormData({...formData, priority: e.target.value})}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm mb-1">Title</label>
              <input type="text" required className="w-full border p-2 rounded" 
                value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm mb-1">Description</label>
              <textarea required className="w-full border p-2 rounded" rows={3}
                value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        <h2 className="text-xl font-semibold mb-4 text-black">My Requests</h2>
        {requests.length === 0 ? (
          <p className="bg-white p-4 rounded shadow text-gray-600">No requests found.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {requests.map((req: any) => (
              <div key={req.id} className="bg-white p-4 rounded shadow text-black">
                <div className="flex justify-between items-center border-b pb-2 mb-2">
                  <h3 className="font-bold text-lg">{req.title}</h3>
                  <span className={`px-2 py-1 rounded text-sm font-semibold ${req.status === 'RESOLVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {req.status}
                  </span>
                </div>
                <p className="text-gray-700 mb-2">{req.description}</p>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Unit: {req.unit?.unitNumber}</span>
                  <span>Priority: <strong className={req.priority === 'HIGH' ? 'text-red-600' : ''}>{req.priority}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
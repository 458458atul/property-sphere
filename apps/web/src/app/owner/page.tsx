'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function OwnerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  
  // Property Form State
  const [formData, setFormData] = useState({
    name: '', address: '', city: '', state: '', zipCode: '', propertyType: 'APARTMENT', description: '',
  });
  
  // Unit Form State
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [unitData, setUnitData] = useState({ unitNumber: '', bedrooms: 1, bathrooms: 1, rentAmount: 0 });

  // Applications State
  const [applications, setApplications] = useState<any[]>([]);
  
  // Maintenance State
  const [maintenanceReqs, setMaintenanceReqs] = useState<any[]>([]);

  // Analytics State
  const [analytics, setAnalytics] = useState<any>(null);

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
    if (parsedUser.role !== 'OWNER') {
      router.push('/');
      return;
    }
    setUser(parsedUser);
    fetchApplications();
    fetchMaintenance();
    fetchAnalytics();
  }, [router]);

  const fetchApplications = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/applications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.status === 'success') {
        setApplications(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMaintenance = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/maintenance`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMaintenanceReqs(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8001/analytics/occupancy`);
      const data = await res.json();
      if (data.status === 'success') {
        setAnalytics(data.data);
      }
    } catch (err) {
      console.error('Analytics error', err);
    }
  };

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (data.status === 'success') {
        setMessage('Property created successfully! You can now add units to it.');
        setSelectedPropertyId(data.data.id);
        setFormData({ name: '', address: '', city: '', state: '', zipCode: '', propertyType: 'APARTMENT', description: '' });
      } else {
        setError(data.message || 'Failed to create property');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPropertyId) return;
    setLoading(true);
    setMessage('');
    setError('');
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties/${selectedPropertyId}/units`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(unitData),
      });
      const data = await res.json();

      if (data.status === 'success') {
        setMessage('Unit added successfully!');
        setUnitData({ unitNumber: '', bedrooms: 1, bathrooms: 1, rentAmount: 0 });
      } else {
        setError(data.message || 'Failed to add unit');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveApplication = async (appId: string) => {
    if (!confirm('Are you sure you want to approve this application? This will create a lease.')) return;
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/applications/${appId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ 
          startDate: new Date().toISOString(), 
          endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString() 
        }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessage('Application approved and Lease created successfully!');
        fetchApplications();
      } else {
        setError(data.message || 'Failed to approve application');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveMaintenance = async (reqId: string) => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/maintenance/${reqId}/resolve`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessage('Maintenance request marked as RESOLVED!');
        fetchMaintenance();
      } else {
        setError(data.message || 'Failed to resolve request');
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
      <div className="max-w-4xl mx-auto bg-white p-8 rounded shadow-md text-black">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Owner Dashboard</h1>
          <button onClick={() => router.push('/')} className="text-blue-600 hover:underline">Back to Home</button>
        </div>

        {message && <p className="text-green-600 bg-green-100 p-3 rounded mb-4">{message}</p>}
        {error && <p className="text-red-600 bg-red-100 p-3 rounded mb-4">{error}</p>}

        {/* Analytics Section */}
        {analytics && (
          <div className="mb-8 grid grid-cols-3 gap-4">
            <div className="bg-blue-50 border border-blue-200 p-4 rounded text-center">
              <p className="text-sm text-gray-600 font-medium">Total Units</p>
              <p className="text-3xl font-bold text-blue-800">{analytics.total_units}</p>
            </div>
            <div className="bg-green-50 border border-green-200 p-4 rounded text-center">
              <p className="text-sm text-gray-600 font-medium">Occupied Units</p>
              <p className="text-3xl font-bold text-green-800">{analytics.occupied_units}</p>
            </div>
            <div className="bg-purple-50 border border-purple-200 p-4 rounded text-center">
              <p className="text-sm text-gray-600 font-medium">Occupancy Rate</p>
              <p className="text-3xl font-bold text-purple-800">{analytics.occupancy_rate_percentage}%</p>
            </div>
          </div>
        )}

        {/* Pending Applications */}
        <div className="mb-8 border-b pb-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-700">Pending Applications</h2>
          {applications.length === 0 ? (
            <p className="text-gray-500">No pending applications.</p>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div key={app.id} className="border p-3 rounded bg-gray-50 flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{app.tenant.firstName} {app.tenant.lastName} ({app.tenant.email})</p>
                    <p className="text-sm text-gray-600">Applied for: <strong>{app.unit.property.name}</strong> - Unit {app.unit.unitNumber}</p>
                  </div>
                  <button onClick={() => handleApproveApplication(app.id)} disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50">
                    Approve
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Maintenance Requests */}
        <div className="mb-8 border-b pb-6">
          <h2 className="text-xl font-semibold mb-4 text-orange-700">Maintenance Requests</h2>
          {maintenanceReqs.length === 0 ? (
            <p className="text-gray-500">No maintenance requests.</p>
          ) : (
            <div className="space-y-3">
              {maintenanceReqs.map((req) => (
                <div key={req.id} className="border p-3 rounded bg-gray-50 flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{req.title} <span className={`text-xs ml-2 px-2 py-1 rounded ${req.priority === 'HIGH' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{req.priority}</span></p>
                    <p className="text-sm text-gray-600">{req.description}</p>
                    <p className="text-xs text-gray-500 mt-1">By: {req.tenant.firstName} | Unit: {req.unit.unitNumber} | Status: <strong>{req.status}</strong></p>
                  </div>
                  {req.status === 'PENDING' && (
                    <button onClick={() => handleResolveMaintenance(req.id)} disabled={loading} className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 disabled:opacity-50">
                      Resolve
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Property Form */}
        <h2 className="text-lg font-semibold mb-4 border-b pb-2">1. Add New Property</h2>
        <form onSubmit={handleCreateProperty} className="space-y-4 mb-8">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Property Name</label>
              <input type="text" required className="w-full border p-2 rounded" 
                value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm mb-1">Property Type</label>
              <select className="w-full border p-2 rounded" 
                value={formData.propertyType} onChange={(e) => setFormData({...formData, propertyType: e.target.value})}>
                <option value="APARTMENT">Apartment</option>
                <option value="HOUSE">House</option>
                <option value="COMMERCIAL">Commercial</option>
                <option value="LAND">Land</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm mb-1">Address</label>
            <input type="text" required className="w-full border p-2 rounded" 
              value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm mb-1">City</label><input type="text" required className="w-full border p-2 rounded" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} /></div>
            <div><label className="block text-sm mb-1">State</label><input type="text" required className="w-full border p-2 rounded" value={formData.state} onChange={(e) => setFormData({...formData, state: e.target.value})} /></div>
            <div><label className="block text-sm mb-1">Zip Code</label><input type="text" required className="w-full border p-2 rounded" value={formData.zipCode} onChange={(e) => setFormData({...formData, zipCode: e.target.value})} /></div>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Creating...' : 'Create Property'}
          </button>
        </form>

        {/* Unit Form */}
        {selectedPropertyId && (
          <>
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">2. Add Unit to this Property</h2>
            <form onSubmit={handleCreateUnit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Unit Number (e.g. 101)</label>
                  <input type="text" required className="w-full border p-2 rounded" 
                    value={unitData.unitNumber} onChange={(e) => setUnitData({...unitData, unitNumber: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm mb-1">Rent Amount (₹)</label>
                  <input type="number" required className="w-full border p-2 rounded" 
                    value={unitData.rentAmount} onChange={(e) => setUnitData({...unitData, rentAmount: Number(e.target.value)})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Bedrooms</label>
                  <input type="number" required className="w-full border p-2 rounded" 
                    value={unitData.bedrooms} onChange={(e) => setUnitData({...unitData, bedrooms: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-sm mb-1">Bathrooms</label>
                  <input type="number" step="0.5" required className="w-full border p-2 rounded" 
                    value={unitData.bathrooms} onChange={(e) => setUnitData({...unitData, bathrooms: Number(e.target.value)})} />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50">
                {loading ? 'Adding...' : 'Add Unit'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
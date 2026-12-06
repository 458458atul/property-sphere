'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TenantDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [properties, setProperties] = useState<any[]>([]);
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
    fetchProperties();
  }, [router]);

  const fetchProperties = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties`);
      const data = await res.json();
      if (data.status === 'success') {
        setProperties(data.data);
      }
    } catch (err) {
      setError('Failed to fetch properties');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (unitId: string) => {
    setLoading(true);
    setMessage('');
    setError('');
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/applications/${unitId}/apply`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();

      if (data.status === 'success') {
        setMessage('Application submitted successfully! The owner will review it.');
      } else {
        setError(data.message || 'Failed to submit application');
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
          <h1 className="text-2xl font-bold text-black">Tenant Dashboard</h1>
          <div className="space-x-2 flex items-center">
            <button onClick={() => router.push('/tenant/rent')} className="px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
              My Rent
            </button>
            <button onClick={() => router.push('/tenant/maintenance')} className="px-3 py-2 bg-orange-600 text-white text-sm rounded hover:bg-orange-700">
              Maintenance
            </button>
            <button onClick={() => router.push('/')} className="text-blue-600 hover:underline ml-4 text-sm">Back to Home</button>
          </div>
        </div>

        {message && <p className="text-green-600 bg-green-100 p-3 rounded mb-4">{message}</p>}
        {error && <p className="text-red-600 bg-red-100 p-3 rounded mb-4">{error}</p>}

        <h2 className="text-xl font-semibold mb-4 text-black">Available Units</h2>
        
        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {properties.map((property) => (
              <div key={property.id} className="bg-white p-4 rounded shadow text-black">
                <h3 className="font-bold text-lg">{property.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{property.city}, {property.state}</p>
                
                <div className="mt-2">
                  <h4 className="font-semibold border-b pb-1 mb-2 text-sm">Units:</h4>
                  {property.units.length === 0 ? (
                    <p className="text-sm text-gray-500">No units available</p>
                  ) : (
                    <ul className="space-y-2">
                      {property.units.map((unit: any) => (
                        <li key={unit.id} className="flex justify-between items-center bg-gray-50 p-2 rounded border">
                          <div>
                            <span className="font-medium">Unit {unit.unitNumber}</span>
                            <span className="text-sm text-gray-600 ml-2">({unit.bedrooms} Bed)</span>
                            <span className={`ml-2 text-xs px-2 py-1 rounded ${unit.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {unit.status}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-blue-600 mb-1">₹{unit.rentAmount}/mo</div>
                            <button 
                              onClick={() => handleApply(unit.id)}
                              disabled={unit.status !== 'AVAILABLE'}
                              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Apply Now
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PropertyCard from '@/components/PropertyCard';

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  propertyType: string;
  description?: string;
  units: any[];
}

export default function Home() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // User State
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check karein ki user login hai ya nahi
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const fetchProperties = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties`);
        const data = await res.json();
        if (data.status === 'success') {
          setProperties(data.data);
        } else {
          setError('Failed to load properties');
        }
      } catch (err) {
        setError('Network error. Is the backend running?');
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/');
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Navbar */}
        <div className="flex justify-between items-center mb-6 bg-white p-4 rounded shadow-sm">
          <h1 className="text-3xl font-bold text-black cursor-pointer" onClick={() => router.push('/')}>
            PropertySphere
          </h1>
          
          <div className="space-x-4 flex items-center">
            {user ? (
              <>
                <span className="text-sm font-medium text-gray-700">
                  Welcome, <strong>{user.firstName} {user.lastName}</strong> 
                  <span className="ml-2 bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">
                    {user.role}
                  </span>
                </span>

                {/* Agar OWNER hai toh Dashboard ka link dikhayein */}
                {user.role === 'OWNER' && (
                  <a href="/owner" className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">My Dashboard</a>
                )}

                {/* Agar TENANT hai toh Dashboard ka link dikhayein */}
                {user.role === 'TENANT' && (
                  <a href="/tenant" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">My Dashboard</a>
                )}

                <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
                  Logout
                </button>
              </>
            ) : (
              <>
                <a href="/login" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Login</a>
                <a href="/register" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Register</a>
              </>
            )}
          </div>
        </div>

        {/* Properties List */}
        {loading && <p className="text-center text-gray-600">Loading properties...</p>}
        {error && <p className="text-center text-red-600">{error}</p>}
        
        {!loading && !error && properties.length === 0 && (
          <p className="text-center text-gray-600">No properties found.</p>
        )}

        <div className="grid grid-cols-1 gap-4">
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </div>
    </main>
  );
}
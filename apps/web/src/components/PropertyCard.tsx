'use client';

import React from 'react';

interface Unit {
  id: string;
  unitNumber: string;
  bedrooms: number;
  bathrooms: number;
  rentAmount: number;
  status: string;
}

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  propertyType: string;
  description?: string;
  units: Unit[];
}

export default function PropertyCard({ property }: { property: Property }) {
  return (
    <div className="border rounded-lg shadow-md p-4 mb-4 bg-white text-black">
      <h2 className="text-xl font-bold">{property.name}</h2>
      <p className="text-gray-600">
        {property.address}, {property.city}, {property.state} {property.zipCode}
      </p>
      <p className="text-sm text-gray-500 mt-1">Type: {property.propertyType}</p>
      
      <div className="mt-4">
        <h3 className="font-semibold border-b pb-1 mb-2">Units</h3>
        {property.units.length === 0 ? (
          <p className="text-sm text-gray-500">No units available</p>
        ) : (
          <ul className="space-y-2">
            {property.units.map((unit) => (
              <li key={unit.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                <div>
                  <span className="font-medium">Unit {unit.unitNumber}</span>
                  <span className="text-sm text-gray-600 ml-2">
                    ({unit.bedrooms} Bed, {unit.bathrooms} Bath)
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-blue-600">₹{unit.rentAmount}/mo</div>
                  <span className={`text-xs px-2 py-1 rounded ${unit.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {unit.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
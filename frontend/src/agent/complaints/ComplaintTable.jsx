import React from 'react';
import { ChevronDown, Filter, MoreVertical } from 'lucide-react';
import clsx from 'clsx';
import { complaintsData } from '../../data.js';

const ComplaintTable = () => {
  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800';
      case 'Resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Complaints</h2>
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 text-gray-600">
            <Filter size={18} />
            <span>Filter</span>
          </button>
          <button className="flex items-center space-x-2 text-gray-600">
            <span>Sort by</span>
            <ChevronDown size={18} />
          </button>
        </div>
      </div>
      <table className="w-full">
        <thead className="bg-[#F3F6F9]">
          <tr>
            <th className="p-3 text-left text-sm font-semibold text-gray-600">ID</th>
            <th className="p-3 text-left text-sm font-semibold text-gray-600">Client</th>
            <th className="p-3 text-left text-sm font-semibold text-gray-600">Subject</th>
            <th className="p-3 text-left text-sm font-semibold text-gray-600">Status</th>
            <th className="p-3 text-left text-sm font-semibold text-gray-600">Date</th>
            <th className="p-3 text-left text-sm font-semibold text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {complaintsData.map((complaint) => (
            <tr key={complaint.id} className="border-b hover:bg-gray-50">
              <td className="p-3 text-sm text-gray-800">{complaint.id}</td>
              <td className="p-3 text-sm text-gray-800 flex items-center">
                <img
                  src={complaint.client.avatar}
                  alt={complaint.client.name}
                  className="w-8 h-8 rounded-full mr-3"
                />
                {complaint.client.name}
              </td>
              <td className="p-3 text-sm text-gray-800">{complaint.subject}</td>
              <td className="p-3 text-sm">
                <span
                  className={clsx(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    getStatusClass(complaint.status)
                  )}
                >
                  {complaint.status}
                </span>
              </td>
              <td className="p-3 text-sm text-gray-800">{complaint.date}</td>
              <td className="p-3">
                <button>
                  <MoreVertical size={18} className="text-gray-600" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between mt-4">
        <p className="text-sm text-gray-600">Showing 1 to 4 of 20 results</p>
        <div className="flex items-center space-x-2">
          <button className="px-3 py-1 border rounded-md text-sm">Previous</button>
          <button className="px-3 py-1 border rounded-md text-sm bg-[#004B87] text-white">
            1
          </button>
          <button className="px-3 py-1 border rounded-md text-sm">2</button>
          <button className="px-3 py-1 border rounded-md text-sm">Next</button>
        </div>
      </div>
    </div>
  );
};

export default ComplaintTable; 
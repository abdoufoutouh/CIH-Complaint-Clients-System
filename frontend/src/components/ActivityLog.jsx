import React from 'react';
import { activityLogData } from '../data';

const ActivityLog = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Activity Log</h3>
      <ul>
        {activityLogData.map((activity) => (
          <li key={activity.id} className="flex items-start space-x-4 py-3 border-b last:border-b-0">
            <div className="w-2 h-2 bg-[#004B87] rounded-full mt-2"></div>
            <div>
              <p className="text-sm text-gray-800">
                <span className="font-semibold">{activity.user}</span> {activity.action}
              </p>
              <p className="text-xs text-gray-500">{activity.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ActivityLog; 
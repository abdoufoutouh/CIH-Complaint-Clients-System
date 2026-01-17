import React from 'react';
import { FiCheckCircle, FiClock, FiAlertTriangle, FiXCircle, FiAlertCircle } from 'react-icons/fi';

const StatusBadge = ({ status }) => {
  if (!status) return null;
  
  const statusConfig = {
    'RESOLUE': { 
      bg: 'bg-green-100', 
      text: 'text-green-800', 
      icon: <FiCheckCircle className="mr-1" />,
      border: 'border-green-200',
      label: 'Résolue'
    },
    'EN_COURS': { 
      bg: 'bg-blue-100', 
      text: 'text-blue-800', 
      icon: <FiClock className="mr-1" />,
      border: 'border-blue-200',
      label: 'En cours'
    },
    'NOUVELLE': { 
      bg: 'bg-yellow-100', 
      text: 'text-yellow-800', 
      icon: <FiAlertTriangle className="mr-1" />,
      border: 'border-yellow-200',
      label: 'Nouvelle'
    },
    'FERMEE': { 
      bg: 'bg-gray-100', 
      text: 'text-gray-800', 
      icon: <FiXCircle className="mr-1" />,
      border: 'border-gray-200',
      label: 'Fermée'
    },
  };
  
  const config = statusConfig[status] || { 
    bg: 'bg-gray-100', 
    text: 'text-gray-800', 
    icon: <FiAlertCircle className="mr-1" />,
    border: 'border-gray-200',
    label: status
  };
  
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text} ${config.border} border`}>
      {config.icon}
      {config.label}
    </span>
  );
};

export default StatusBadge;

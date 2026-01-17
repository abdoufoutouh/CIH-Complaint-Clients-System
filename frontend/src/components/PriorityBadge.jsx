import React from 'react';

const PriorityBadge = ({ priority }) => {
  if (!priority) return null;
  
  const priorityConfig = {
    'HAUTE': { 
      bg: 'bg-red-100', 
      text: 'text-red-800',
      border: 'border-red-200',
      label: 'Haute priorité'
    },
    'MOYENNE': { 
      bg: 'bg-yellow-100', 
      text: 'text-yellow-800',
      border: 'border-yellow-200',
      label: 'Moyenne priorité'
    },
    'BASSE': { 
      bg: 'bg-green-100', 
      text: 'text-green-800',
      border: 'border-green-200',
      label: 'Basse priorité'
    },
  };
  
  const config = priorityConfig[priority] || { 
    bg: 'bg-gray-100', 
    text: 'text-gray-800',
    border: 'border-gray-200',
    label: priority
  };
  
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text} ${config.border} border`}>
      {config.label}
    </span>
  );
};

export default PriorityBadge;

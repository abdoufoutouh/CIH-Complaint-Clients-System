import React from 'react';

const KpiCard = ({
  icon: Icon,
  title,
  value,
  gradientFrom,
  gradientTo,
  gradientVia,
  accentColor,
  className = '',
  valueSuffix = '',
}) => {
  return (
    <div
      className={`
        group relative overflow-hidden rounded-3xl
        p-6 min-h-[180px] w-full
        bg-gradient-to-br shadow-lg border
        transition-all duration-300
        hover:scale-[1.02] hover:shadow-xl
        flex flex-col justify-between
        ${className}
      `}
      style={{
        backgroundImage: `linear-gradient(135deg, ${gradientFrom}, ${gradientVia || gradientFrom}, ${gradientTo || gradientFrom})`,
        borderColor: `${accentColor}33`,
      }}
    >
      {/* Decorative elements */}
      <div 
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-30 blur-2xl pointer-events-none"
        style={{ background: accentColor }}
      />
      
      {/* Glassmorphism overlay */}
      <div className="absolute inset-0 bg-white/10 backdrop-blur-[1px] rounded-3xl pointer-events-none" />
      
      {/* Content */}
      <div className="relative z-10">
        {/* Icon */}
        <div 
          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-md transition-all duration-300 group-hover:scale-110"
          style={{
            background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}11)`,
            boxShadow: `0 4px 12px 0 ${accentColor}33`,
          }}
        >
          <Icon className={`w-6 h-6`} style={{ color: accentColor }} />
        </div>
        
        {/* Value */}
        <div className="text-2xl font-bold text-white mb-1 group-hover:translate-x-1 transition-transform duration-300">
          {value}
          {valueSuffix && <span className="text-white/80 ml-1 text-lg">{valueSuffix}</span>}
        </div>
        
        {/* Title */}
        <div className="text-white/90 text-sm font-medium">
          {title}
        </div>
      </div>
      
      {/* Hover effect */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
      />
    </div>
  );
};

export default KpiCard;

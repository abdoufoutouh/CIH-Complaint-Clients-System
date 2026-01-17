import React from 'react';
import { motion } from 'framer-motion';

const PremiumKpiCard = ({
  title,
  value,
  icon: Icon,
  theme = 'primary',
  subtitle = '',
  className = '',
  isLoading = false,
  trend = 0, // -1 (down), 0 (neutral), 1 (up)
  trendValue = '',
  onClick = () => {}
}) => {
  // Theme configuration
  const themes = {
    primary: {
      bg: 'from-blue-900/90 via-blue-800/90 to-indigo-900/90',
      border: 'border-blue-600/30',
      iconBg: 'bg-blue-600/20',
      iconColor: 'text-blue-300',
      glow: 'before:from-blue-500/30 before:to-indigo-500/30',
      accent: 'from-blue-400 to-blue-300',
      trend: {
        up: 'text-emerald-400',
        down: 'text-rose-400',
        neutral: 'text-blue-200'
      }
    },
    success: {
      bg: 'from-emerald-900/90 via-emerald-800/90 to-teal-900/90',
      border: 'border-emerald-600/30',
      iconBg: 'bg-emerald-600/20',
      iconColor: 'text-emerald-300',
      glow: 'before:from-emerald-500/30 before:to-teal-500/30',
      accent: 'from-emerald-400 to-teal-300',
      trend: {
        up: 'text-emerald-300',
        down: 'text-rose-400',
        neutral: 'text-emerald-200'
      }
    },
    danger: {
      bg: 'from-rose-900/90 via-rose-800/90 to-pink-900/90',
      border: 'border-rose-600/30',
      iconBg: 'bg-rose-600/20',
      iconColor: 'text-rose-300',
      glow: 'before:from-rose-500/30 before:to-pink-500/30',
      accent: 'from-rose-400 to-pink-300',
      trend: {
        up: 'text-emerald-400',
        down: 'text-rose-300',
        neutral: 'text-rose-200'
      }
    }
  };

  const currentTheme = themes[theme] || themes.primary;
  const trendIcon = trend > 0 ? '▲' : trend < 0 ? '▼' : '●';
  const trendClass = trend > 0 ? 'up' : trend < 0 ? 'down' : 'neutral';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      onClick={onClick}
      className={`
        relative p-6 rounded-2xl overflow-hidden 
        backdrop-blur-sm border ${currentTheme.border} 
        bg-gradient-to-br ${currentTheme.bg}
        shadow-xl shadow-blue-900/20
        transition-all duration-300 ease-out
        group cursor-pointer
        ${className}
      `}
    >
      {/* Glow effect */}
      <div className={`
        absolute -inset-1 rounded-2xl 
        bg-gradient-to-r ${currentTheme.glow}
        opacity-0 group-hover:opacity-100 
        blur-xl transition-all duration-500
      `} />

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className={`
          absolute -right-10 -top-10 w-40 h-40 rounded-full 
          ${currentTheme.iconBg} opacity-20 
          transition-all duration-700 group-hover:opacity-30
        `} />
        <div className={`
          absolute -left-10 -bottom-10 w-32 h-32 rounded-full 
          ${currentTheme.iconBg} opacity-10 
          transition-all duration-1000 group-hover:opacity-20
        `} />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col">
        {/* Header with icon */}
        <div className="flex items-start justify-between mb-6">
          <motion.div 
            className={`
              w-12 h-12 rounded-xl flex items-center justify-center 
              ${currentTheme.iconBg} ${currentTheme.iconColor}
              backdrop-blur-sm border ${currentTheme.border}
              group-hover:shadow-lg group-hover:scale-110
              transition-all duration-300
            `}
            whileHover={{ rotate: 10 }}
          >
            {Icon && <Icon className="w-6 h-6" />}
          </motion.div>
          
          {trendValue && (
            <div className={`
              text-xs font-medium px-2 py-1 rounded-full 
              ${currentTheme.trend[trendClass]} bg-white/5
              backdrop-blur-sm border ${currentTheme.border}
              flex items-center gap-1
            `}>
              {trendIcon} {trendValue}
            </div>
          )}
        </div>

        {/* Value */}
        <div className="mt-2 mb-1">
          {isLoading ? (
            <div className="h-10 w-3/4 bg-white/10 rounded-lg animate-pulse"></div>
          ) : (
            <motion.div 
              className={`
                text-3xl font-bold bg-clip-text text-transparent 
                bg-gradient-to-r ${currentTheme.accent}
                leading-tight
              `}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {value}
            </motion.div>
          )}
        </div>

        {/* Title */}
        <div className="mt-auto">
          <h3 className={`
            text-sm font-medium text-white/80 
            group-hover:text-white transition-colors
            mb-1
          `}>
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-white/50">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Bottom accent */}
      <div className={`
        absolute bottom-0 left-0 right-0 h-1 
        bg-gradient-to-r ${currentTheme.accent}
        opacity-0 group-hover:opacity-100
        transition-opacity duration-300
      `} />
    </motion.div>
  );
};

export default PremiumKpiCard;

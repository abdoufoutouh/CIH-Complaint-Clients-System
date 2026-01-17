import React from 'react';
import clsx from 'clsx';

/**
 * CIH-branded KPI card for client-facing statistics.
 * Variants are tuned to the CIH palette while remaining accessible.
 */
const BRAND = { blue: '#004990', orange: '#F36F21' };

const VARIANTS = {
  // Deep CIH blue card (no white look)
  blue: {
    primary: BRAND.blue,
    secondary: BRAND.orange,
    from: '#0B2E63',
    via: '#0A3F8A',
    to: '#004990',
    valueText: 'text-white',
    labelText: 'text-white/80',
    iconBg: 'bg-white/15',
  },
  // Deep CIH orange card (no white look)
  orange: {
    primary: BRAND.orange,
    secondary: BRAND.blue,
    from: '#7A2A08',
    via: '#C35415',
    to: '#F36F21',
    valueText: 'text-white',
    labelText: 'text-white/80',
    iconBg: 'bg-white/15',
  },
  // Duo brand blend (blue → orange) dark
  duo: {
    primary: BRAND.blue,
    secondary: BRAND.orange,
    from: '#0B2E63',
    via: '#004990',
    to: '#F36F21',
    valueText: 'text-white',
    labelText: 'text-white/80',
    iconBg: 'bg-white/15',
  },
};

export default function CihKpiCard({ title, value, icon: Icon, variant = 'blue', className = '' }) {
  const palette = VARIANTS[variant] || VARIANTS.blue;

  return (
    <div
      className={clsx(
        'relative rounded-2xl p-6 shadow-lg border overflow-hidden',
        'bg-gradient-to-br',
        'transition-all duration-300 hover:shadow-xl hover:scale-[1.01]',
        'min-h-[120px]',
        className,
      )}
      style={{
        backgroundImage: `linear-gradient(135deg, ${palette.from}, ${palette.via}, ${palette.to})`,
        borderColor: `${palette.primary}33`,
      }}
    >
      {/* Decorative brand dots and stripe */}
      <div
        className="absolute -top-8 -right-8 w-28 h-28 rounded-full opacity-20 pointer-events-none"
        style={{ background: palette.primary, filter: 'blur(20px)' }}
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-10 -left-10 w-24 h-24 rounded-full opacity-10 pointer-events-none"
        style={{ background: palette.secondary, filter: 'blur(18px)' }}
        aria-hidden="true"
      />

      {/* Diagonal brand ribbon (blue → orange) */}
      <div
        className="absolute -top-8 -right-16 w-52 h-24 rotate-12 opacity-20 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, ${palette.primary}, ${palette.secondary})`,
          borderRadius: '12px',
          filter: 'blur(6px)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-between">
        <div>
          <p className={clsx('text-sm font-medium', palette.labelText)}>{title}</p>
          <p className={clsx('text-3xl font-bold tracking-tight', palette.valueText)}>{value}</p>
        </div>
        <div className={clsx('p-3 rounded-xl relative', palette.iconBg)}>
          {/* subtle pulse ring */}
          <span
            className="absolute inset-0 rounded-xl animate-ping pointer-events-none"
            style={{ backgroundColor: `${palette.primary}14` }}
            aria-hidden="true"
          />
          {Icon && <Icon className="w-6 h-6 relative text-white" />}
        </div>
      </div>

      {/* subtle bottom border accent */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[3px]"
        style={{
          background: `linear-gradient(90deg, ${palette.primary}00, ${palette.primary}66, ${palette.secondary}66, ${palette.secondary}00)`,
        }}
      />
    </div>
  );
}



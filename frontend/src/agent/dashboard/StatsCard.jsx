import React from "react";

export default function StatsCard({
  label,
  value,
  icon,
  gradientFrom,
  gradientVia,
  gradientTo,
  accentColor,
  overlaySvg,
  valueSuffix = "",
}) {
  return (
    <div
      className={`
        group relative overflow-hidden rounded-3xl
        p-10 min-h-[220px] min-w-[340px] flex-1
        bg-gradient-to-br shadow-2xl border
        transition-all duration-500
        hover:scale-105 hover:shadow-[0_8px_40px_0_rgba(0,0,0,0.18)]
        flex items-center
      `}
      style={{
        backgroundImage: `linear-gradient(135deg, ${gradientFrom}, ${gradientVia}, ${gradientTo})`,
        borderColor: accentColor + "33",
      }}
    >
      {/* Floating Decorative Shapes */}
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-40 blur-2xl pointer-events-none"
        style={{ background: accentColor, filter: "blur(32px)" }} />
      <div className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full opacity-30 blur-2xl pointer-events-none"
        style={{ background: gradientVia, filter: "blur(24px)" }} />
      {/* Glassmorphism Overlay */}
      <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px] rounded-3xl pointer-events-none" />
      {/* SVG Overlay */}
      {overlaySvg && (
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-700 pointer-events-none"
          dangerouslySetInnerHTML={{ __html: overlaySvg }}
        />
      )}
      {/* Card Content */}
      <div className="relative z-10 flex items-center gap-7 w-full">
        {/* Icon Block */}
        <div
          className="p-5 rounded-2xl shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
          style={{
            background: `linear-gradient(135deg, ${accentColor}22, #fff3)`,
            boxShadow: `0 2px 16px 0 ${accentColor}33`,
          }}
        >
          {icon}
        </div>
        {/* Text Content */}
        <div className="flex-1">
          <p className="text-lg font-semibold mb-2" style={{ color: accentColor }}>
            {label}
          </p>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-extrabold text-white drop-shadow-lg">{value}{valueSuffix}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
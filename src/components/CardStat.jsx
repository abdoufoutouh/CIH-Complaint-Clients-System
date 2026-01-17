import React from "react";
import clsx from "clsx";
import { HiOutlineDocumentText, HiOutlineCheckCircle, HiOutlineTrendingUp } from "react-icons/hi2";

const cardGradients = {
  active: "from-[#004e9e] via-[#0066cc] to-[#007bff]",
  resolved: "from-[#005fb8] via-[#007bff] to-[#00a3e0]",
  taux: "from-[#006ee0] via-[#00a3e0] to-[#4a9eff]",
};

const iconBg = {
  active: "bg-gradient-to-br from-[#004e9e] to-[#0066cc]",
  resolved: "bg-gradient-to-br from-[#005fb8] to-[#007bff]",
  taux: "bg-gradient-to-br from-[#006ee0] to-[#00a3e0]",
};

const icons = {
  active: <HiOutlineDocumentText className="w-7 h-7 text-white" />,
  resolved: <HiOutlineCheckCircle className="w-7 h-7 text-white" />,
  taux: <HiOutlineTrendingUp className="w-7 h-7 text-white" />,
};

export default function CardStat({
  type = "active",
  title,
  value,
  subtitle,
  className = "",
}) {
  return (
    <div
      className={clsx(
        "relative flex flex-col justify-between w-full max-w-xs min-w-[280px] h-48 p-6 rounded-2xl shadow-xl bg-gradient-to-r",
        cardGradients[type],
        "transition-all duration-300 ease-out hover:scale-[1.02] hover:shadow-2xl group",
        "backdrop-blur-md border border-white/10",
        "before:absolute before:inset-0 before:rounded-2xl before:pointer-events-none before:bg-gradient-to-t before:from-black/5 before:to-white/5 before:opacity-0 hover:before:opacity-100 before:transition-opacity",
        className
      )}
      tabIndex={0}
      aria-label={title}
      role="region"
    >
      {/* Ambient floating dots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <span className="absolute top-3 left-4 w-2 h-2 bg-white/30 rounded-full blur-[2px] animate-pulse" />
        <span className="absolute bottom-4 right-6 w-3 h-3 bg-white/20 rounded-full blur-[3px] animate-pulse delay-200" />
        <span className="absolute top-1/2 right-4 w-2 h-2 bg-white/10 rounded-full blur-[2px] animate-pulse delay-500" />
      </div>
      {/* Icon */}
      <div
        className={clsx(
          "flex items-center justify-center w-12 h-12 rounded-full shadow-lg mb-3",
          iconBg[type],
          "ring-2 ring-white/20"
        )}
        aria-hidden="true"
      >
        {icons[type]}
      </div>
      {/* Content */}
      <div className="flex-1 flex flex-col justify-center">
        <span className="text-base font-semibold text-[#003366] drop-shadow-sm">{title}</span>
        <span className="text-4xl md:text-5xl font-extrabold text-white tracking-tight my-1 drop-shadow-lg animate-fade-up">
          {value}
        </span>
        <span className="text-sm text-white/80 font-medium">{subtitle}</span>
      </div>
    </div>
  );
}
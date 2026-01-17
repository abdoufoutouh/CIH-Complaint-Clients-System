import React from 'react';
import KpiCard from './KpiCard.jsx';
import { kpiData } from '../../data.js';

const KPIGroup = () => (
  <div className="flex flex-wrap gap-6 justify-between w-full">
    {kpiData.map((kpi) => (
      <KpiCard
        key={kpi.id}
        title={kpi.title}
        value={kpi.value}
        change={kpi.change}
        changeType={kpi.changeType}
        icon={kpi.icon}
        isPremiumMode={kpi.isPremiumMode}
      />
    ))}
  </div>
);

export default KPIGroup;
import React, { useState, useEffect, useMemo } from "react";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopNavbar from "../components/AdminTopNavbar";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Download,
  Calendar,
  Filter
} from "lucide-react";
import api from "../../services/api.js";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from "recharts";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip as ChartTooltip,
  Legend as ChartLegend,
  TimeScale
} from 'chart.js';
import { Bar as ChartBar, Line as ChartLine, Pie as ChartPie, Doughnut as ChartDoughnut, Scatter as ChartScatter, Radar as ChartRadar } from 'react-chartjs-2';

// Global Chart.js theme (colors, fonts, rounded bars, tooltips)
ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, RadialLinearScale, Filler, ChartTooltip, ChartLegend, TimeScale);
ChartJS.defaults.font.family = 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji"';
ChartJS.defaults.color = '#334155';
ChartJS.defaults.borderColor = 'rgba(2, 6, 23, 0.06)';
ChartJS.defaults.plugins.legend.labels.color = '#475569';
ChartJS.defaults.plugins.tooltip.backgroundColor = 'rgba(17,24,39,0.9)';
ChartJS.defaults.plugins.tooltip.titleColor = '#F9FAFB';
ChartJS.defaults.plugins.tooltip.bodyColor = '#E5E7EB';

const palette = {
  blue: '#0e5bb5',
  blueSoft: 'rgba(14, 91, 181, 0.18)',
  cyan: '#00A3E0',
  cyanSoft: 'rgba(0, 163, 224, 0.20)',
  teal: '#0b9b8b',
  tealSoft: 'rgba(11, 155, 139, 0.18)',
  green: '#16a34a',
  greenSoft: 'rgba(22, 163, 74, 0.20)',
  amber: '#f59e0b',
  amberSoft: 'rgba(245, 158, 11, 0.22)',
  red: '#dc2626',
  redSoft: 'rgba(220, 38, 38, 0.20)',
  indigo: '#0b3b75',
  grayGrid: 'rgba(100,116,139,0.12)'
};

const Statistics = () => {
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("month");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedGroupId, setSelectedGroupId] = useState("all");
  const [categories, setCategories] = useState([]);
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    fetchStatisticsData(true);
  }, [selectedPeriod]);

  // Set page title
  useEffect(() => {
    document.title = "Admin | Statistiques - CIH";
  }, []);

  const fetchStatisticsData = async (silent = false) => {
    try {
      if (silent) setIsRefreshing(true); else setLoading(true);
      const [statsRes, agentsRes, recsRes, catsRes, groupsRes] = await Promise.all([
        api.get("/api/admin/dashboard/stats"),
        api.get("/api/admin/agents"),
        api.get("/api/admin/reclamations"),
        api.get("/api/categories"),
        api.get("/api/groupes")
      ]);

      setStats(statsRes.data);
      setAgents(agentsRes.data);
      const normalized = (recsRes.data || []).map(r => ({ ...r, titre: r.titre || r.tire || r.title || '' }));
      setRecs(normalized);
      setCategories(catsRes.data);
      setGroups(groupsRes.data);
    } catch (error) {
      console.error("Error fetching statistics data:", error);
    } finally {
      if (silent) setIsRefreshing(false); else setLoading(false);
    }
  };

  useEffect(() => {
    // initial load with full-page loader once
    fetchStatisticsData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Derived: filtered reclamations according to current filters
  const filteredRecs = useMemo(() => {
    let data = Array.isArray(recs) ? [...recs] : [];
    // Period filter (week/month/quarter/year) based on reclamation.date
    const now = new Date();
    const startOfPeriod = new Date(now);
    if (selectedPeriod === 'week') {
      const day = startOfPeriod.getDay();
      const diff = (day === 0 ? 6 : day - 1); // Monday as start
      startOfPeriod.setDate(startOfPeriod.getDate() - diff);
      startOfPeriod.setHours(0,0,0,0);
    } else if (selectedPeriod === 'month') {
      startOfPeriod.setDate(1); startOfPeriod.setHours(0,0,0,0);
    } else if (selectedPeriod === 'quarter') {
      const q = Math.floor(startOfPeriod.getMonth()/3); const m = q*3; startOfPeriod.setMonth(m,1); startOfPeriod.setHours(0,0,0,0);
    } else if (selectedPeriod === 'year') {
      startOfPeriod.setMonth(0,1); startOfPeriod.setHours(0,0,0,0);
    }
    data = data.filter(r => {
      const d = r.date ? new Date(r.date) : null;
      return d ? d >= startOfPeriod : true;
    });

    if (selectedStatus !== 'all') data = data.filter(r => (r.etat || '').toUpperCase() === selectedStatus);
    if (selectedPriority !== 'all') data = data.filter(r => (r.priorite || '').toUpperCase() === selectedPriority);
    if (selectedCategory !== 'all') data = data.filter(r => (r.categorie || '') === selectedCategory);
    if (selectedGroupId !== 'all') data = data.filter(r => String(r.agent?.groupe?.id || '') === String(selectedGroupId));
    return data;
  }, [recs, selectedPeriod, selectedStatus, selectedPriority, selectedCategory, selectedGroupId]);

  const statusData = useMemo(() => {
    const map = {};
    for (const r of filteredRecs) {
      const key = (r.etat || 'UNKNOWN').toUpperCase();
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredRecs]);

  const categoryData = useMemo(() => {
    const map = {};
    for (const r of filteredRecs) {
      const key = r.categorie || 'UNKNOWN';
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredRecs]);

  const priorityData = useMemo(() => {
    const map = {};
    for (const r of filteredRecs) {
      const key = (r.priorite || 'UNKNOWN').toUpperCase();
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredRecs]);

  const monthlyTrend = useMemo(() => {
    const map = {};
    for (const r of filteredRecs) {
      const d = r.date ? new Date(r.date) : null;
      if (!d) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map).sort((a,b)=>a[0].localeCompare(b[0])).map(([name, value]) => ({ name, value }));
  }, [filteredRecs]);

  const monthlyStatusTrend = useMemo(() => {
    const months = new Map();
    const statuses = ['EN_ATTENTE','EN_COURS','RESOLUE','REFUSER'];
    for (const r of filteredRecs) {
      const d = r.date ? new Date(r.date) : null;
      if (!d) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      if (!months.has(key)) months.set(key, { name: key, EN_ATTENTE: 0, EN_COURS: 0, RESOLUE: 0, REFUSER: 0 });
      const row = months.get(key);
      const st = (r.etat || '').toUpperCase();
      if (statuses.includes(st)) row[st] += 1; else row.EN_ATTENTE += 1;
    }
    return Array.from(months.values()).sort((a,b)=>a.name.localeCompare(b.name));
  }, [filteredRecs]);

  const monthlyResolvedRate = useMemo(() => {
    const map = new Map();
    for (const r of filteredRecs) {
      const d = r.date ? new Date(r.date) : null;
      if (!d) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      if (!map.has(key)) map.set(key, { name: key, total: 0, resolved: 0 });
      const row = map.get(key);
      row.total += 1;
      if ((r.etat || '').toUpperCase() === 'RESOLUE') row.resolved += 1;
    }
    return Array.from(map.values()).sort((a,b)=>a.name.localeCompare(b.name)).map(row => ({
      name: row.name,
      total: row.total,
      rate: row.total > 0 ? Math.round((row.resolved/row.total)*1000)/10 : 0
    }));
  }, [filteredRecs]);

  // Aggregate by agent (moved above scatter)
  const agentAgg = useMemo(() => {
    const map = new Map();
    for (const r of filteredRecs) {
      const id = r.agent?.id ?? 'Unassigned';
      const key = String(id);
      if (!map.has(key)) {
        map.set(key, {
          id: id === 'Unassigned' ? null : id,
          name: r.agent ? `${r.agent.prenom || ''} ${r.agent.nom || ''}`.trim() : 'Unassigned',
          email: r.agent?.email || '',
          groupName: r.agent?.groupe?.nom || '—',
          total: 0,
          resolved: 0,
        });
      }
      const agg = map.get(key);
      agg.total += 1;
      if ((r.etat || '').toUpperCase() === 'RESOLUE') agg.resolved += 1;
    }
    return Array.from(map.values()).map(a => ({
      ...a,
      resolutionRate: a.total > 0 ? Math.round((a.resolved / a.total) * 1000) / 10 : 0,
    })).sort((a,b)=>b.total-a.total);
  }, [filteredRecs]);

  const agentScatter = useMemo(() => agentAgg.map(a => ({ x: a.total, y: a.resolutionRate, name: a.name })), [agentAgg]);

  const radarCategory = useMemo(() => {
    const total = filteredRecs.length || 1;
    return categoryData.map(d => ({ name: d.name, value: Math.round((d.value/total)*100) }));
  }, [categoryData, filteredRecs.length]);

  const complaintsByAgent = useMemo(() => {
    const map = {};
    for (const r of filteredRecs) {
      const key = r.agent ? `${r.agent.id}:${r.agent.prenom || ''} ${r.agent.nom || ''}` : 'Unassigned';
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map)
      .map(([k, v]) => ({ name: k.split(':').slice(1).join(':'), value: v }))
      .sort((a,b)=>b.value-a.value)
      .slice(0,10);
  }, [filteredRecs]);

  const complaintsByGroup = useMemo(() => {
    const map = {};
    for (const r of filteredRecs) {
      const name = r.agent?.groupe?.nom || 'Sans groupe';
      map[name] = (map[name] || 0) + 1;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a,b)=>b.value-a.value);
  }, [filteredRecs]);

  const kpis = useMemo(() => {
    const total = filteredRecs.length;
    const resolved = filteredRecs.filter(r => (r.etat || '').toUpperCase() === 'RESOLUE').length;
    const refused = filteredRecs.filter(r => (r.etat || '').toUpperCase() === 'REFUSER').length;
    const pending = filteredRecs.filter(r => (r.etat || '').toUpperCase() === 'EN_ATTENTE').length;
    const inProgress = filteredRecs.filter(r => (r.etat || '').toUpperCase() === 'EN_COURS').length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    return { total, resolved, refused, pending, inProgress, resolutionRate };
  }, [filteredRecs]);

  const exportStatistics = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Métrique,Valeur\n";
    csvContent += `Total Agents,${stats?.totalAgents || 0}\n`;
    csvContent += `Total Clients,${stats?.totalClients || 0}\n`;
    csvContent += `Total Réclamations,${stats?.totalReclamations || 0}\n`;
    csvContent += `Agents Actifs,${stats?.activeAgents || 0}\n`;
    if (stats?.reclamationsByStatus) {
      csvContent += "\nRépartition par Statut\n";
      Object.entries(stats.reclamationsByStatus).forEach(([status, count]) => {
        csvContent += `${status},${count}\n`;
      });
    }
    if (stats?.reclamationsByCategory) {
      csvContent += "\nRépartition par Catégorie\n";
      Object.entries(stats.reclamationsByCategory).forEach(([category, count]) => {
        csvContent += `${category},${count}\n`;
      });
    }
    if (stats?.reclamationsByPriority) {
      csvContent += "\nRépartition par Priorité\n";
      Object.entries(stats.reclamationsByPriority).forEach(([priority, count]) => {
        csvContent += `${priority},${count}\n`;
      });
    }
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `statistiques_${selectedPeriod}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#004990]"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopNavbar />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 p-6">
          {/* Header */}
          <div className="mb-8 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Statistiques Système</h1>
                <p className="text-gray-600">Analysez les performances et tendances de votre système de réclamations</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  >
                    <option value="week">Cette semaine</option>
                    <option value="month">Ce mois</option>
                    <option value="quarter">Ce trimestre</option>
                    <option value="year">Cette année</option>
                  </select>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  >
                    <option value="all">Tous statuts</option>
                    <option value="EN_ATTENTE">En attente</option>
                    <option value="EN_COURS">En cours</option>
                    <option value="RESOLUE">Résolues</option>
                    <option value="REFUSER">Refusées</option>
                  </select>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedPriority}
                    onChange={(e) => setSelectedPriority(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  >
                    <option value="all">Toutes priorités</option>
                    <option value="HAUTE">Haute</option>
                    <option value="MOYENNE">Moyenne</option>
                    <option value="BASSE">Basse</option>
                  </select>
                </div>
                <div className="hidden lg:flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus;border-transparent"
                  >
                    <option value="all">Toutes catégories</option>
                    {categories.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="hidden xl:flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={selectedGroupId}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  >
                    <option value="all">Tous groupes</option>
                    {groups.map(g => (
                      <option key={g.id} value={String(g.id)}>{g.nom}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Centered Export Button */}
          <div className="max-w-7xl mx-auto mb-8 flex justify-center">
            <button
              onClick={exportStatistics}
              className="flex items-center gap-2 bg-gradient-to-r from-[#0b3b75] to-[#0e5bb5] text-white px-5 py-2.5 rounded-lg shadow-sm hover:from-[#0e5bb5] hover:to-[#0b3b75] transition-all duration-200"
            >
              <Download className="w-4 h-4" />
              Exporter les statistiques
            </button>
          </div>

          {/* Key Metrics (filtered) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 max-w-7xl mx-auto">
            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Réclamations filtrées</p>
                  <p className="text-2xl font-bold text-gray-900">{kpis.total}</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <FileText className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <div className="mt-4 text-sm text-gray-600">Période: {selectedPeriod}</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Résolues</p>
                  <p className="text-2xl font-bold text-green-600">{kpis.resolved}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 text-sm text-gray-600">Taux: {kpis.resolutionRate}%</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">En cours</p>
                  <p className="text-2xl font-bold text-blue-600">{kpis.inProgress}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Refusées</p>
                  <p className="text-2xl font-bold text-red-600">{kpis.refused}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-full">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 max-w-7xl mx-auto">
            {/* Status Pie Chart */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par Statut (Pie)</h3>
              <div className="h-72">
                <ChartDoughnut
                  data={{
                    labels: statusData.map(d => d.name),
                    datasets: [{
                      data: statusData.map(d => d.value),
                      backgroundColor: [palette.blue, palette.green, palette.amber, palette.red]
                    }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
                />
              </div>
            </div>

            {/* Category Bar Chart */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par Catégorie (Bar)</h3>
              <div className="h-72">
                <ChartBar
                  data={{
                    labels: categoryData.map(d => d.name),
                    datasets: [{
                      label: 'Réclamations',
                      data: categoryData.map(d => d.value),
                      backgroundColor: palette.cyan,
                      borderRadius: 6
                    }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: palette.grayGrid } }, y: { grid: { color: palette.grayGrid } } } }}
                />
              </div>
            </div>
          </div>

          {/* Priority vs Count Bar Chart and Relative Frequency */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 max-w-7xl mx-auto">
            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par Priorité (Bar)</h3>
              <div className="h-72">
                <ChartBar
                  data={{
                    labels: priorityData.map(d => d.name),
                    datasets: [{ label: 'Réclamations', data: priorityData.map(d => d.value), backgroundColor: [palette.red, palette.amber, palette.green], borderRadius: 6 }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: palette.grayGrid } }, y: { grid: { color: palette.grayGrid } } } }}
                />
              </div>
                      </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Histogramme (Fréq. relative par Statut)</h3>
              <div className="h-72">
                <ChartBar
                  data={{
                    labels: statusData.map(d => d.name),
                    datasets: [{ label: '%', data: statusData.map(d => (filteredRecs.length ? Math.round((d.value/filteredRecs.length)*100) : 0)), backgroundColor: palette.teal, borderRadius: 6 }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: (v) => `${v}%` } } } }}
                />
                      </div>
                      </div>
                    </div>

          {/* Doughnut Priority + Mixed Combo */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 max-w-7xl mx-auto">
            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Priorité (Doughnut)</h3>
              <div className="h-72">
                <ChartDoughnut
                  data={{
                    labels: priorityData.map(d => d.name),
                    datasets: [{ data: priorityData.map(d => d.value), backgroundColor: [palette.red, palette.amber, palette.green] }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Combo: Total mensuel + Taux résolu</h3>
              <div className="h-72">
                <ChartBar
                  data={{
                    labels: monthlyResolvedRate.map(d => d.name),
                    datasets: [
                      { type: 'bar', label: 'Total', data: monthlyResolvedRate.map(d => d.total), backgroundColor: palette.cyan, borderRadius: 6, yAxisID: 'y' },
                      { type: 'line', label: 'Taux résolu (%)', data: monthlyResolvedRate.map(d => d.rate), borderColor: palette.teal, backgroundColor: palette.tealSoft, tension: 0.35, fill: false, yAxisID: 'y1' }
                    ]
                  }}
                  options={{
                    maintainAspectRatio: false,
                    responsive: true,
                    interaction: { mode: 'index', intersect: false },
                    stacked: false,
                    plugins: { legend: { position: 'bottom' } },
                    scales: {
                      x: { grid: { color: palette.grayGrid } },
                      y: { type: 'linear', position: 'left', title: { display: true, text: 'Total' }, grid: { color: palette.grayGrid } },
                      y1: { type: 'linear', position: 'right', min: 0, max: 100, grid: { drawOnChartArea: false }, title: { display: true, text: 'Taux (%)' } }
                    }
                  }}
                />
              </div>
                      </div>
                      </div>

          {/* Stacked Area + Scatter */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 max-w-7xl mx-auto">
            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Statuts par mois (Aire empilée)</h3>
              <div className="h-72">
                <ChartLine
                  data={{
                    labels: monthlyStatusTrend.map(d => d.name),
                    datasets: [
                      { label: 'En attente', data: monthlyStatusTrend.map(d => d.EN_ATTENTE), backgroundColor: palette.amberSoft, borderColor: palette.amber, fill: true, tension: 0.35 },
                      { label: 'En cours', data: monthlyStatusTrend.map(d => d.EN_COURS), backgroundColor: palette.blueSoft, borderColor: palette.blue, fill: true, tension: 0.35 },
                      { label: 'Résolues', data: monthlyStatusTrend.map(d => d.RESOLUE), backgroundColor: palette.greenSoft, borderColor: palette.green, fill: true, tension: 0.35 },
                      { label: 'Refusées', data: monthlyStatusTrend.map(d => d.REFUSER), backgroundColor: palette.redSoft, borderColor: palette.red, fill: true, tension: 0.35 }
                    ]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
                />
                      </div>
                    </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Dispersion: charge vs taux résolu</h3>
              <div className="h-72">
                <ChartScatter
                  data={{
                    datasets: [{ label: 'Agents', data: agentScatter, backgroundColor: palette.indigo }]
                  }}
                  options={{ maintainAspectRatio: false, parsing: { xAxisKey: 'x', yAxisKey: 'y' }, scales: { x: { title: { display: true, text: 'Réclamations' } }, y: { title: { display: true, text: 'Taux résolu (%)' }, min: 0, max: 100 } } }}
                />
              </div>
            </div>
          </div>

          {/* Radar (Categories) + Horizontal Bar (Complaints by Group) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 max-w-7xl mx-auto">
            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Catégories (Radar, %)</h3>
              <div className="h-72">
                <ChartRadar
                  data={{
                    labels: radarCategory.map(d => d.name),
                    datasets: [{
                      label: '%',
                      data: radarCategory.map(d => d.value),
                      backgroundColor: 'rgba(99,102,241,0.25)',
                      borderColor: '#6366f1',
                      pointBackgroundColor: '#6366f1',
                      fill: true
                    }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Réclamations par Groupe (Horizontal)</h3>
              <div className="h-72">
                <ChartBar
                  data={{
                    labels: complaintsByGroup.map(d => d.name),
                    datasets: [{ label: 'Réclamations', data: complaintsByGroup.map(d => d.value), backgroundColor: palette.blue, borderRadius: 6 }]
                  }}
                  options={{ maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { grid: { color: palette.grayGrid } }, y: { grid: { color: palette.grayGrid } } } }}
                />
              </div>
            </div>
          </div>

          {/* Top 10 Agents + Monthly Trend */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 10 Agents par nombre de réclamations</h3>
              <div className="h-72">
                <ChartBar
                  data={{
                    labels: complaintsByAgent.map(d => d.name),
                    datasets: [{ label: 'Réclamations', data: complaintsByAgent.map(d => d.value), backgroundColor: palette.indigo, borderRadius: 6 }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: palette.grayGrid } }, y: { grid: { color: palette.grayGrid } } } }}
                />
              </div>
                    </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Tendance mensuelle des réclamations</h3>
              <div className="h-72">
                <ChartLine
                  data={{
                    labels: monthlyTrend.map(d => d.name),
                    datasets: [{ label: 'Réclamations', data: monthlyTrend.map(d => d.value), borderColor: palette.cyan, backgroundColor: palette.cyanSoft, tension: 0.35, fill: true }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }}
                />
                  </div>
            </div>
          </div>

          {/* Agent table (kept as-is below) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-6 max-w-7xl mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance des Agents</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Groupe</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Réclamations</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Résolues</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Taux de Résolution</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {agentAgg
                    .filter(a => selectedGroupId === "all" || a.groupName === (groups.find(g=>String(g.id)===String(selectedGroupId))?.nom || '—'))
                    .map((a) => (
                    <tr key={a.id || a.name} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{a.name}</div>
                        <div className="text-sm text-gray-500">{a.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{a.groupName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{a.total}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{a.resolved}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{a.resolutionRate}%</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Statistics; 
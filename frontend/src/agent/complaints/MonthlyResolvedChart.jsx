import React, { useEffect, useState } from "react";
import apiClient from "../../services/apiClient";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer, Area, AreaChart, ReferenceLine
} from "recharts";
import { FiTrendingUp } from "react-icons/fi";

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-xl p-3 border border-blue-100">
                <p className="font-medium text-gray-800">{label}</p>
                <p className="text-blue-600 font-semibold">
                    {payload[0].value} réclamations
                </p>
            </div>
        );
    }
    return null;
};

const MonthlyResolvedChart = ({ agentId }) => {
    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!agentId) {
            setError("Identifiant agent introuvable");
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        apiClient
            .get(`/api/agents/${agentId}/stats/monthly-resolved`)
            .then((res) => {
                const formatted = (res.data || []).map((item) => ({
                    month: item.month,
                    count: parseInt(item.count, 10),
                }));
                setData(formatted);
                setError(null);
            })
            .catch((err) => {
                console.error("Erreur chargement stats", err);
                setError("Impossible de charger les données");
                // Mock data for demo purposes
                setData([
                    { month: 'Jan', count: 12 },
                    { month: 'Fév', count: 18 },
                    { month: 'Mar', count: 15 },
                    { month: 'Avr', count: 22 },
                    { month: 'Mai', count: 25 },
                    { month: 'Juin', count: 30 },
                    { month: 'Juil', count: 35 },
                ]);
            })
            .finally(() => setIsLoading(false));
    }, [agentId]);

    // Calculate percentage change from first to last month
    const getPercentageChange = () => {
        if (data.length < 2) return 0;
        const first = data[0].count;
        const last = data[data.length - 1].count;
        return Math.round(((last - first) / first) * 100);
    };

    const percentageChange = getPercentageChange();
    const isPositive = percentageChange >= 0;

    return (
        <div className="relative bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg p-6 w-full 
            border border-white/50 overflow-hidden transition-all duration-300 hover:shadow-xl"
            style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(240, 249, 255, 0.9) 100%)',
                boxShadow: '0 4px 20px rgba(0, 73, 144, 0.08)'
            }}>
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100/30 rounded-full -mr-10 -mt-10"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-100/30 rounded-full -ml-6 -mb-6"></div>
            
            {/* Header */}
            <div className="flex justify-between items-center mb-6 z-10 relative">
                <div>
                    <h2 className="text-xl font-semibold text-gray-800">
                        Évolution mensuelle
                    </h2>
                    <p className="text-sm text-gray-500">Réclamations résolues</p>
                </div>
                
                {data.length > 0 && (
                    <div className={`flex items-center px-3 py-1.5 rounded-full text-sm font-medium 
                        ${isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        <FiTrendingUp className={`mr-1 ${isPositive ? 'rotate-0' : 'rotate-180'}`} />
                        {Math.abs(percentageChange)}% {isPositive ? '↑' : '↓'}
                    </div>
                )}
            </div>

            {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                </div>
            ) : error ? (
                <div className="h-64 flex flex-col items-center justify-center text-center p-4">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-3">
                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                        </svg>
                    </div>
                    <p className="text-gray-700 font-medium">Erreur de chargement</p>
                    <p className="text-gray-500 text-sm mt-1">Données de démonstration affichées</p>
                </div>
            ) : (
                <div className="relative h-64 z-10">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={data}
                            margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                        >
                            <defs>
                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#0066CC" stopOpacity={0.2}/>
                                    <stop offset="95%" stopColor="#0066CC" stopOpacity={0.05}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid 
                                strokeDasharray="3 3" 
                                vertical={false}
                                stroke="#E5E7EB"
                            />
                            <XAxis 
                                dataKey="month" 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#6B7280', fontSize: 12 }}
                                padding={{ left: 10, right: 10 }}
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false}
                                tick={{ fill: '#6B7280', fontSize: 12 }}
                                width={30}
                                allowDecimals={false}
                            />
                            <Tooltip 
                                content={<CustomTooltip />}
                                cursor={{ stroke: '#0066CC', strokeWidth: 1, strokeDasharray: '3 3' }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="count" 
                                stroke="#0066CC"
                                strokeWidth={3}
                                fillOpacity={1} 
                                fill="url(#colorCount)"
                                activeDot={{
                                    r: 6,
                                    fill: '#0066CC',
                                    stroke: '#fff',
                                    strokeWidth: 2,
                                    className: 'shadow-lg'
                                }}
                            />
                            <ReferenceLine 
                                y={data.length > 0 ? data[data.length - 1].count : 0} 
                                stroke="#FF6A00"
                                strokeWidth={1}
                                strokeDasharray="3 3"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
            
            {/* Footer */}
            <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                <span>Dernière mise à jour: {new Date().toLocaleDateString('fr-FR')}</span>
                <span className="flex items-center">
                    <span className="w-2 h-2 rounded-full bg-blue-600 mr-1"></span>
                    Réclamations résolues
                </span>
            </div>
        </div>
    );
};

export default MonthlyResolvedChart;

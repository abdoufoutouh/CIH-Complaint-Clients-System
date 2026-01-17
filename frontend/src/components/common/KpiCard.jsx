import React from 'react';
import {
    TrendingUp,
    TrendingDown,
    FileText,
    Clock,
    CheckCircle,
    BarChart2,
} from 'lucide-react';
import clsx from 'clsx';

const KpiCard = ({ title, value, change, changeType, icon, isPremiumMode = true }) => {
    const isIncrease = changeType === 'increase';

    const iconComponents = {
        active: <FileText className="w-6 h-6" />,
        complaints: <FileText className="w-6 h-6" />,
        pending: <Clock className="w-6 h-6" />,
        resolved: <CheckCircle className="w-6 h-6" />,
        avgTime: <BarChart2 className="w-6 h-6" />,
    };

    const cardStyles = {
        active: {
            gradient: 'from-blue-50/90 to-blue-100/50',
            border: 'border-blue-100/80',
            iconBg: 'bg-gradient-to-br from-blue-100 to-blue-50',
            iconColor: 'text-[#004990]',
            dotColor: 'bg-[#004990]/20',
            shadow: 'shadow-lg shadow-blue-100/50 hover:shadow-xl hover:shadow-blue-100/70',
            premiumGlow: 'before:absolute before:inset-0 before:bg-gradient-to-br before:from-blue-50/90 before:to-blue-100/50 before:opacity-0 hover:before:opacity-100 before:transition-all before:duration-500',
            decoration: 'after:absolute after:top-0 after:right-0 after:w-24 after:h-24 after:bg-[url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxjaXJjbGUgY3g9IjIwIiBjeT0iMjAiIHI9IjMiIGZpbGw9IiMwMDQ5OTAiIGZpbGwtb3BhY2l0eT0iMC4xIi8+CjxjaXJjbGUgY3g9IjgwIiBjeT0iMzAiIHI9IjQiIGZpbGw9IiMwMDQ5OTAiIGZpbGwtb3BhY2l0eT0iMC4xIi8+CjxjaXJjbGUgY3g9IjYwIiBjeT0iNzAiIHI9IjIiIGZpbGw9IiMwMDQ5OTAiIGZpbGwtb3BhY2l0eT0iMC4xIi8+Cjwvc3ZnPg==")] after:bg-no-repeat after:opacity-70 after:transition-opacity after:duration-300 hover:after:opacity-100',
        },
        complaints: {
            gradient: 'from-blue-50/90 to-blue-100/50',
            border: 'border-blue-100/80',
            iconBg: 'bg-blue-100/50',
            iconColor: 'text-blue-600',
            dotColor: 'bg-blue-200/60',
            shadow: 'shadow-lg shadow-blue-100/50',
            premiumGlow: '',
        },
        pending: {
            gradient: 'from-blue-50/90 to-blue-100/50',
            border: 'border-blue-100/80',
            iconBg: 'bg-blue-100/50',
            iconColor: 'text-blue-600',
            dotColor: 'bg-blue-200/60',
            shadow: 'shadow-lg shadow-blue-100/50',
            premiumGlow: '',
        },
        resolved: {
            gradient: 'from-green-50/90 to-green-100/50',
            border: 'border-green-100/80',
            iconBg: 'bg-green-100/50',
            iconColor: 'text-green-600',
            dotColor: 'bg-green-200/60',
            shadow: 'shadow-lg shadow-green-100/50',
            premiumGlow: '',
        },
        avgTime: {
            gradient: 'from-orange-50/90 to-orange-100/50',
            border: 'border-orange-100/80',
            iconBg: 'bg-orange-100/50',
            iconColor: 'text-orange-600',
            dotColor: 'bg-orange-200/60',
            shadow: 'shadow-lg shadow-orange-100/50',
            premiumGlow: '',
        },
    };

    const styles = cardStyles[icon] || cardStyles.complaints;

    return (
        <div
            className={clsx(
                'relative p-6 rounded-2xl backdrop-blur-sm border',
                styles.gradient,
                styles.border,
                styles.shadow,
                'hover:shadow-xl transition-all duration-300 overflow-hidden',
                'min-w-[280px] flex-1',
                isPremiumMode && styles.premiumGlow,
                'group hover:scale-[1.02] transition-transform duration-300'
            )}
        >
            {/* Premium Mode Decorations */}
            {isPremiumMode && (
                <>
                    {/* Animated gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50/80 to-blue-100/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Main decorative elements */}
                    <div className={`absolute -top-6 -right-6 w-32 h-32 rounded-full ${styles.dotColor} opacity-30 group-hover:opacity-50 transition-all duration-700 group-hover:scale-110`} />
                    <div className={`absolute -bottom-8 -right-8 w-24 h-24 rounded-full ${styles.dotColor} opacity-20 group-hover:opacity-40 transition-all duration-500 group-hover:scale-110`} />
                    <div className={`absolute -bottom-4 left-4 w-16 h-16 rounded-full ${styles.dotColor} opacity-15 group-hover:opacity-30 transition-all duration-700 group-hover:scale-110`} />
                    
                    {/* Subtle grid pattern overlay - using inline style to avoid JSX parsing issues */}
                    <div 
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                        style={{
                            backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54 20h6v6h-6v-6zm-12-6h6v6h-6v-6zM6 44h6v6H6v-6zm0 12h6v6H6v-6zm0-24h6v6H6v-6zm0-12h6v6H6v-6zm12 0h6v6h-6v-6zm24 0h6v6h-6v-6z\' fill=\'%23004e9e\' fill-opacity=\'0.05\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
                            backgroundRepeat: 'repeat'
                        }}
                    />
                    
                    {/* Subtle glow effect on hover */}
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-blue-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </>
            )}

            <div className="relative z-10 flex items-start justify-between">
                {/* Contenu texte */}
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
                    <div className="flex items-end gap-4">
                        <p className="text-3xl font-bold text-gray-800">{value}</p>
                        <div
                            className={clsx(
                                'flex items-center text-sm font-medium px-3 py-1 rounded-full mb-1',
                                isIncrease ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                            )}
                        >
                            {isIncrease ? (
                                <TrendingUp className="w-4 h-4 mr-1" />
                            ) : (
                                <TrendingDown className="w-4 h-4 mr-1" />
                            )}
                            <span>{change}</span>
                        </div>
                    </div>
                </div>

                {/* Icône décorative */}
                <div
                    className={clsx(
                        'p-3 rounded-xl transition-transform duration-300 hover:scale-110',
                        styles.iconBg
                    )}
                >
                    {React.cloneElement(iconComponents[icon], {
                        className: `w-6 h-6 ${styles.iconColor}`,
                    })}
                </div>
            </div>
        </div>
    );
};

export default KpiCard;

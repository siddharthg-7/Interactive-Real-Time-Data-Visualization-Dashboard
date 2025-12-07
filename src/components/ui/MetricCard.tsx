'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
    title: string;
    value: string | number;
    change?: number;
    icon: LucideIcon;
    trend?: 'up' | 'down';
}

export default function MetricCard({
    title,
    value,
    change,
    icon: Icon,
    trend = 'up',
}: MetricCardProps) {
    const isPositive = trend === 'up' ? change && change > 0 : change && change < 0;

    return (
        <div className="card-hover">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm text-dark-400 mb-1">{title}</p>
                    <h3 className="text-2xl font-bold mb-2">{value}</h3>
                    {change !== undefined && (
                        <div className="flex items-center space-x-1">
                            <span
                                className={cn(
                                    'text-sm font-medium',
                                    isPositive ? 'text-success-500' : 'text-error-500'
                                )}
                            >
                                {change > 0 ? '+' : ''}
                                {change.toFixed(1)}%
                            </span>
                            <span className="text-xs text-dark-400">vs last period</span>
                        </div>
                    )}
                </div>
                <div className="w-12 h-12 bg-primary-500/10 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary-500" />
                </div>
            </div>
        </div>
    );
}

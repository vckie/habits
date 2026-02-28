import { useMemo } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import type { DailySummary } from '../types';

interface ProgressChartProps {
    data: DailySummary[];
}

export default function ProgressChart({ data }: ProgressChartProps) {
    // Only show up to today in the current month
    const validData = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        return data.filter(d => d.date <= todayStr);
    }, [data]);

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload as DailySummary;
            return (
                <div style={{
                    background: 'rgba(20, 20, 35, 0.95)',
                    border: '1px solid rgba(100, 116, 139, 0.3)',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
                    backdropFilter: 'blur(10px)'
                }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '4px' }}>
                        {new Date(data.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                    <p style={{ color: '#10b981', fontSize: '1.1rem', fontWeight: '600' }}>
                        {data.progressPercentage.toFixed(0)}% Completed
                    </p>
                    <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>
                        {data.weightedScore} / {data.maxPossibleScore} weight value ({data.completedCount} / {data.totalActive} habits)
                    </p>
                </div>
            );
        }
        return null;
    };

    if (validData.length === 0) {
        return (
            <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                No analytics data available yet.
            </div>
        );
    }

    return (
        <div style={{ width: '100%', height: '280px', marginTop: '16px' }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={validData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.1)" vertical={false} />
                    <XAxis
                        dataKey="date"
                        tick={{ fill: '#64748b', fontSize: 11 }}
                        tickLine={false}
                        axisLine={{ stroke: 'rgba(100, 116, 139, 0.2)' }}
                        tickFormatter={(val) => {
                            const d = new Date(val);
                            return d.getDate().toString();
                        }}
                    />
                    <YAxis
                        domain={[0, 100]}
                        tick={{ fill: '#64748b', fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val) => `${val}%`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                        type="monotone"
                        dataKey="progressPercentage"
                        stroke="#10b981"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorProgress)"
                        activeDot={{ r: 6, fill: '#10b981', stroke: '#0a0a0f', strokeWidth: 2 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

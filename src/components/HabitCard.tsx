import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import type { Habit, HabitLog } from '../types';
import { habitService } from '../services/habitService';
import { Check, Flame, Trash2, Pencil } from 'lucide-react';

interface HabitCardProps {
    habit: Habit;
    logs: HabitLog[];
    onToggle: (habitId: string, date: string) => void;
    onEdit?: (habit: Habit) => void;
    onDelete?: (habitId: string) => void;
    onOpenLogModal?: (habitId: string, date: string, habitName: string, target: number, targetType: 'daily' | 'total' | undefined, unit: string, initialValue: number, color: string, options?: string[], initialOptions?: string[]) => void;
    days: Date[];
}

const HabitCard: React.FC<HabitCardProps> = ({ habit, logs, onToggle, onEdit, onDelete, onOpenLogModal, days }) => {
    const [streak, setStreak] = useState(0);

    useEffect(() => {
        setStreak(habitService.getStreak(habit.id));
    }, [logs, habit.id]);

    const handleDayClick = (dateStr: string, currentLog?: HabitLog) => {
        const wantsModal = habit.target !== undefined || (habit.options && habit.options.length > 0);
        if (wantsModal && onOpenLogModal) {
            onOpenLogModal(
                habit.id,
                dateStr,
                habit.name,
                habit.target || 1,
                habit.targetType,
                habit.unit || '',
                currentLog?.value !== undefined ? currentLog.value : (currentLog?.completed ? 1 : 0),
                habit.color,
                habit.options,
                currentLog?.options
            );
        } else {
            onToggle(habit.id, dateStr);
        }
    };

    // Helper to format large numbers (e.g. 10000 -> 10k)
    const formatValue = (val: number) => {
        if (val >= 1000) return (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1) + 'k';
        return val.toString();
    };

    const isTotalGoal = habit.targetType === 'total';
    const totalAccumulated = isTotalGoal ? logs.reduce((sum, log) => sum + (log.value || 0), 0) : 0;

    return (
        <div className="glass-card habit-card" style={{ display: 'flex', alignItems: 'stretch', width: '100%', borderRadius: '12px' }}>

            {/* Left side: Info (Sticky) */}
            <div style={{
                position: 'sticky', left: 0, zIndex: 10,
                display: 'flex', alignItems: 'center', gap: '16px', width: '250px',
                padding: '16px',
                background: 'rgba(10, 10, 15, 0.95)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                borderRight: '1px solid var(--border-color)',
                borderTopLeftRadius: '12px',
                borderBottomLeftRadius: '12px'
            }}>
                <div
                    style={{
                        width: '40px', height: '40px', borderRadius: '10px',
                        background: `rgba(${hexToRgb(habit.color)}, 0.15)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '20px', flexShrink: 0
                    }}
                >
                    {habit.emoji}
                </div>
                <div style={{ overflow: 'hidden', flex: 1 }}>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {habit.name}
                    </h3>
                    {isTotalGoal && habit.target ? (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {formatValue(totalAccumulated)} / {formatValue(habit.target)} {habit.unit}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
                            <span style={{ color: 'var(--text-muted)' }}>W: {habit.weightage || 1}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: streak > 0 ? '#f97316' : 'var(--text-muted)' }}>
                                <Flame size={12} />
                                <span>{streak} day streak</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Actions: Edit & Delete */}
                <div style={{ display: 'flex', gap: '4px', opacity: 0, transition: 'all 0.2s ease', position: 'absolute', right: '16px', top: '16px' }} className="habit-actions">
                    {onEdit && (
                        <button
                            onClick={() => onEdit(habit)}
                            className="action-button edit-button"
                            title="Edit Habit"
                            style={{
                                background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                                padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                borderRadius: '6px', transition: 'all 0.2s ease'
                            }}
                        >
                            <Pencil size={14} />
                        </button>
                    )}
                    {onDelete && (
                        <button
                            onClick={() => onDelete(habit.id)}
                            className="action-button delete-button"
                            title="Delete Habit"
                            style={{
                                background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                                padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                borderRadius: '6px', transition: 'all 0.2s ease'
                            }}
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                </div>
            </div>

            <style>
                {`
                    .habit-card:hover .habit-actions {
                        opacity: 1 !important;
                    }
                    .habit-card .edit-button:hover {
                        color: var(--text-primary) !important;
                        background: rgba(255, 255, 255, 0.1) !important;
                    }
                    .habit-card .delete-button:hover {
                        color: #ef4444 !important;
                        background: rgba(239, 68, 68, 0.1) !important;
                    }
                `}
            </style>

            {/* Right side: Monthly Checkboxes */}
            <div style={{ display: 'flex', gap: '12px', padding: '16px 24px' }}>
                {days.map((day) => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const currentLog = logs.find(l => l.date === dateStr);
                    const isCompleted = currentLog?.completed || false;

                    const isContinuous = habit.target !== undefined || (habit.options && habit.options.length > 0);
                    const effectiveTarget = habit.target || 1;
                    const currentValue = currentLog?.value !== undefined ? currentLog.value : (currentLog?.completed ? 1 : 0);

                    // SVG Progress Math
                    const radius = 12;
                    const circumference = 2 * Math.PI * radius;
                    const displayProgress = isTotalGoal ? (currentValue > 0 ? 1 : 0) : (isContinuous ? Math.min(1, currentValue / effectiveTarget) : 0);
                    const strokeDashoffset = circumference - displayProgress * circumference;

                    return (
                        <div key={dateStr} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '32px', position: 'relative' }}>
                            <button
                                onClick={() => handleDayClick(dateStr, currentLog)}
                                className={`custom-checkbox ${isCompleted ? 'checked' : ''}`}
                                style={{
                                    width: '28px', height: '28px',
                                    borderRadius: isContinuous ? '14px' : '8px', // Round for continuous
                                    border: (isCompleted && !isContinuous) ? `2px solid ${habit.color}` : (isContinuous ? 'none' : '2px solid var(--border-color)'),
                                    background: (isCompleted && !isContinuous) ? habit.color : 'transparent',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                    padding: 0,
                                    position: 'relative'
                                }}
                            >
                                {!isContinuous && isCompleted && <Check size={16} color="#000" className="animate-pop-in" />}

                                {isContinuous && (
                                    <>
                                        <svg width="28" height="28" viewBox="0 0 28 28" style={{ position: 'absolute', top: 0, left: 0 }}>
                                            {/* Track */}
                                            <circle cx="14" cy="14" r={radius} fill="rgba(0,0,0,0.2)" stroke="var(--border-color)" strokeWidth="2" />
                                            {/* Progress */}
                                            <circle
                                                cx="14" cy="14" r={radius}
                                                fill={currentValue >= effectiveTarget ? `rgba(${hexToRgb(habit.color)}, 0.2)` : 'transparent'}
                                                stroke={currentValue > 0 ? habit.color : 'transparent'}
                                                strokeWidth="2"
                                                strokeDasharray={circumference}
                                                strokeDashoffset={strokeDashoffset}
                                                strokeLinecap="round"
                                                transform="rotate(-90 14 14)"
                                                style={{ transition: 'stroke-dashoffset 0.5s ease-in-out, fill 0.3s ease' }}
                                            />
                                        </svg>
                                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: currentValue >= 1000 ? '0.55rem' : '0.65rem', fontWeight: 'bold', color: displayProgress >= 1 ? habit.color : 'white' }}>
                                            {currentLog?.options && currentLog.options.length > 0
                                                ? currentLog.options.length > 1 ? `+${currentLog.options.length}` : currentLog.options[0].charAt(0).toUpperCase()
                                                : (currentValue > 0 ? formatValue(currentValue) : '')}
                                        </div>
                                    </>
                                )}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// Utility to convert hex to rgb for rgba transparency
function hexToRgb(hex: string) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ?
        `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
        : '255, 255, 255';
}

export default HabitCard;

import { useState, useEffect } from 'react';
import type { Habit, HabitLog, DailySummary } from '../types';
import { habitService } from '../services/habitService';
import HabitCard from './HabitCard';
import HabitForm from './HabitForm';
import confetti from 'canvas-confetti';
import LogModal from './LogModal';
import ProgressChart from './ProgressChart';
import { Plus, Calendar as CalendarIcon, Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from 'date-fns';

export default function Dashboard() {
    const [habits, setHabits] = useState<Habit[]>([]);
    const [logs, setLogs] = useState<HabitLog[]>([]);
    const [summary, setSummary] = useState<DailySummary[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

    // Log Modal State
    interface LogModalData {
        habitId: string;
        dateStr: string;
        habitName: string;
        target: number;
        targetType?: 'daily' | 'total';
        unit: string;
        initialValue: number;
        color: string;
        options?: string[];
        initialOptions?: string[];
        totalAccumulated?: number;
    }
    const [logModalData, setLogModalData] = useState<LogModalData | null>(null);

    // To simulate "live" updating clock/date 
    const [currentDate, setCurrentDate] = useState(new Date());

    const loadData = () => {
        setHabits(habitService.getHabits());
        setLogs(habitService.getLogs());
        setSummary(habitService.getMonthlySummary(currentDate));
    };

    useEffect(() => {
        loadData();
        // In a real app we might set an interval to update the date at midnight
    }, [currentDate]);

    const handleToggleLog = (habitId: string, dateStr: string) => {
        habitService.toggleLog(habitId, dateStr);
        loadData(); // Re-fetch all data to trigger re-renders
    };

    const handleSetLogValue = (habitId: string, dateStr: string, value: number, isCompleted: boolean, options?: string[]) => {
        habitService.setLogValue(habitId, dateStr, value, isCompleted, options);
        loadData();
    };

    const handleAddHabit = (name: string, emoji: string, color: string, weightage: number, target?: number, unit?: string) => {
        habitService.addHabit(name, emoji, color, weightage, target, unit);
        loadData();
    };

    const handleEditHabit = (updatedHabit: Habit) => {
        habitService.updateHabit(updatedHabit);
        loadData();
    };

    const handleDeleteHabit = (habitId: string) => {
        if (window.confirm("Are you sure you want to delete this habit? All history will be lost.")) {
            habitService.deleteHabit(habitId);
            loadData();
        }
    };

    // Calculate high level stats for the header
    const todayStr = format(currentDate, 'yyyy-MM-dd');
    const todaySummary = summary.find(s => s.date === todayStr);
    const totalCompletedToday = todaySummary?.completedCount || 0;
    const totalActiveHabits = habits.length;

    const overallProgress = summary.length > 0
        ? summary.reduce((acc, curr) => acc + curr.progressPercentage, 0) / summary.filter(s => s.progressPercentage > 0 || s.totalActive > 0).length
        : 0;

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));

    return (
        <div style={{ width: '100%', maxWidth: '1600px', margin: '0 auto', padding: '40px 24px', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

            <div style={{ width: '100%' }}>
                {/* Header */}
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
                    <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '12px', letterSpacing: '-0.02em' }}>
                            Habit Tracker
                        </h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '8px' }}>
                                <button onClick={prevMonth} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                                    <ChevronLeft size={18} />
                                </button>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', minWidth: '140px', justifyContent: 'center', fontWeight: '500' }}>
                                    <CalendarIcon size={14} color="var(--text-muted)" />
                                    <span>{format(currentDate, 'MMMM yyyy')}</span>
                                </div>
                                <button onClick={nextMonth} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* High-level stats */}
                    <div style={{ display: 'flex', gap: '24px' }}>
                        <div className="glass-panel" style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Done Today</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                                {totalCompletedToday} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>/ {totalActiveHabits}</span>
                            </span>
                        </div>
                        <div className="glass-panel" style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Avg Output</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>
                                {Number.isNaN(overallProgress) ? 0 : Math.round(overallProgress)}%
                            </span>
                        </div>
                    </div>
                </header>

                {/* Main Content Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>

                    {/* Habits Section */}
                    <section>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Activity size={20} color="var(--accent-color)" />
                                My Habits
                            </h2>
                            <button
                                onClick={() => setIsFormOpen(true)}
                                style={{
                                    background: 'var(--text-primary)', color: 'var(--bg-primary)',
                                    border: 'none', padding: '8px 16px', borderRadius: '8px',
                                    fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    transition: 'transform 0.2s',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <Plus size={16} /> New Habit
                            </button>
                        </div>

                        <div style={{ overflowX: 'auto', paddingBottom: '16px', margin: '0 -24px', padding: '0 24px 16px 24px' }}>
                            <div style={{ minWidth: 'max-content' }}>
                                {/* Days Header */}
                                {habits.length > 0 && (
                                    <div style={{ display: 'flex', marginBottom: '8px', position: 'relative', zIndex: 10 }}>
                                        {/* Spacer matching Sticky Habit Info length */}
                                        <div style={{ width: '250px', position: 'sticky', left: 0, zIndex: 10, background: 'var(--bg-primary)' }}></div>
                                        <div style={{ display: 'flex', gap: '12px', padding: '0 24px' }}>
                                            {daysInMonth.map((day) => {
                                                const isToday = isSameDay(day, new Date());
                                                return (
                                                    <div key={day.toISOString()} style={{ width: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                                        <span style={{ fontSize: '0.7rem', color: isToday ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: isToday ? 600 : 400 }}>
                                                            {format(day, 'E')}
                                                        </span>
                                                        <span style={{ fontSize: '0.85rem', color: isToday ? 'var(--accent-color)' : 'var(--text-secondary)', fontWeight: isToday ? 700 : 500 }}>
                                                            {format(day, 'd')}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {habits.length === 0 ? (
                                        <div style={{
                                            padding: '48px', textAlign: 'center', border: '1px dashed var(--border-color)',
                                            borderRadius: '16px', color: 'var(--text-muted)', width: '100%', maxWidth: '800px', margin: '0 auto'
                                        }}>
                                            No habits yet. Click "New Habit" to get started!
                                        </div>
                                    ) : (
                                        habits.map(habit => (
                                            <HabitCard
                                                key={habit.id}
                                                habit={habit}
                                                logs={logs.filter(l => l.habitId === habit.id)}
                                                onToggle={handleToggleLog}
                                                onEdit={(habit) => setEditingHabit(habit)}
                                                onDelete={handleDeleteHabit}
                                                onOpenLogModal={(habitId, dateStr, habitName, target, targetType, unit, initialValue, color, options, initialOptions) => {
                                                    const logHabits = logs.filter(l => l.habitId === habitId);
                                                    const totalAccumulated = targetType === 'total' ? logHabits.reduce((sum, log) => sum + (log.value || 0), 0) : 0;
                                                    setLogModalData({ habitId, dateStr, habitName, target, targetType, unit, initialValue, color, options, initialOptions, totalAccumulated });
                                                }}
                                                days={daysInMonth}
                                            />
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Analytics Section */}
                    {habits.length > 0 && (
                        <section className="glass-panel animate-slide-up" style={{ padding: '24px', marginTop: '16px' }}>
                            <h2 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '8px' }}>
                                Monthly Progress
                            </h2>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                                Your completion rate across all active habits for {format(currentDate, 'MMMM')}.
                            </p>
                            <ProgressChart data={summary} />
                        </section>
                    )}

                </div>

                {/* Add Form Portal */}
                {isFormOpen && (
                    <HabitForm
                        onAdd={handleAddHabit}
                        onClose={() => setIsFormOpen(false)}
                    />
                )}

                {/* Edit Form Portal */}
                {editingHabit && (
                    <HabitForm
                        habitToEdit={editingHabit}
                        onAdd={handleAddHabit} // Fallback, shouldn't be called
                        onEdit={handleEditHabit}
                        onClose={() => setEditingHabit(null)}
                    />
                )}

                {/* Continuous Log Portal */}
                {logModalData && (
                    <LogModal
                        habitName={logModalData.habitName}
                        target={logModalData.target}
                        targetType={logModalData.targetType}
                        unit={logModalData.unit}
                        initialValue={logModalData.initialValue}
                        color={logModalData.color}
                        options={logModalData.options}
                        initialOptions={logModalData.initialOptions}
                        totalAccumulated={logModalData.totalAccumulated}
                        onClose={() => setLogModalData(null)}
                        onSave={(value: number, options?: string[]) => {
                            const effectiveTarget = logModalData.target || 1;
                            const isTotal = logModalData.targetType === 'total';
                            const isCompleted = isTotal ? value > 0 : value >= effectiveTarget;
                            handleSetLogValue(logModalData.habitId, logModalData.dateStr, value, isCompleted, options);

                            if (isTotal) {
                                const previousLogs = logs.filter(l => l.habitId === logModalData.habitId && l.date !== logModalData.dateStr);
                                const previousTotal = previousLogs.reduce((acc, l) => acc + (l.value || 0), 0);
                                const oldTotal = previousTotal + logModalData.initialValue;
                                const newTotal = previousTotal + value;

                                if (newTotal >= effectiveTarget && oldTotal < effectiveTarget) {
                                    confetti({
                                        particleCount: 150,
                                        spread: 70,
                                        origin: { y: 0.6 },
                                        zIndex: 1000
                                    });
                                    setTimeout(() => alert(`🎉 Congratulations! You've achieved your total goal for ${logModalData.habitName}!`), 500);
                                }
                            }
                            setLogModalData(null);
                        }}
                    />
                )}
            </div>
        </div>
    );
}

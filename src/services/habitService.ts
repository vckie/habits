import { v4 as uuidv4 } from 'uuid';
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import type { Habit, HabitLog, DailySummary } from '../types';

const HABITS_KEY = 'habit-tracker-habits';
const LOGS_KEY = 'habit-tracker-logs';

// Helper to get today's date string in YYYY-MM-DD
export const getTodayStr = () => format(new Date(), 'yyyy-MM-dd');

export const habitService = {
    // Habits
    getHabits: (): Habit[] => {
        const data = localStorage.getItem(HABITS_KEY);
        return data ? JSON.parse(data) : [];
    },

    addHabit: (name: string, emoji: string, color: string, weightage: number = 1, target?: number, unit?: string, options?: string[], targetType?: 'daily' | 'total'): Habit => {
        const habits = habitService.getHabits();
        const newHabit: Habit = {
            id: uuidv4(),
            name,
            emoji,
            color,
            weightage,
            target,
            targetType,
            unit,
            options,
            createdAt: new Date().toISOString()
        };
        habits.push(newHabit);
        localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
        return newHabit;
    },

    updateHabit: (updatedHabit: Habit): void => {
        const habits = habitService.getHabits();
        const index = habits.findIndex(h => h.id === updatedHabit.id);
        if (index !== -1) {
            habits[index] = updatedHabit;
            localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
        }
    },

    deleteHabit: (id: string): void => {
        const habits = habitService.getHabits().filter(h => h.id !== id);
        localStorage.setItem(HABITS_KEY, JSON.stringify(habits));

        // Also cleanup logs
        const logs = habitService.getLogs().filter(l => l.habitId !== id);
        localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
    },

    // Logs
    getLogs: (): HabitLog[] => {
        const data = localStorage.getItem(LOGS_KEY);
        return data ? JSON.parse(data) : [];
    },

    getLogsByDate: (date: string): HabitLog[] => {
        return habitService.getLogs().filter(l => l.date === date);
    },

    getHabitLogs: (habitId: string): HabitLog[] => {
        return habitService.getLogs().filter(l => l.habitId === habitId);
    },

    toggleLog: (habitId: string, date: string): boolean => {
        const logs = habitService.getLogs();
        const existingIndex = logs.findIndex(l => l.habitId === habitId && l.date === date);

        let isCompleted = false;
        if (existingIndex !== -1) {
            // Toggle value
            logs[existingIndex].completed = !logs[existingIndex].completed;
            isCompleted = logs[existingIndex].completed;
        } else {
            // Add new log
            isCompleted = true;
            logs.push({ habitId, date, completed: true });
        }

        localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
        return isCompleted;
    },

    setLogValue: (habitId: string, date: string, value: number, isCompleted: boolean, options?: string[]): void => {
        const logs = habitService.getLogs();
        const existingIndex = logs.findIndex(l => l.habitId === habitId && l.date === date);

        if (existingIndex !== -1) {
            logs[existingIndex].value = value;
            logs[existingIndex].completed = isCompleted;
            if (options) logs[existingIndex].options = options;
        } else {
            logs.push({ habitId, date, completed: isCompleted, value, options });
        }

        localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
    },

    // Analytics
    getMonthlySummary: (date: Date): DailySummary[] => {
        const habits = habitService.getHabits();
        if (habits.length === 0) return [];

        const monthStart = startOfMonth(date);
        const monthEnd = endOfMonth(date);
        const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

        const logs = habitService.getLogs();

        return days.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd');
            // Consider all currently existing habits as active for the whole month's graph.
            // This ensures the denominator (maxPossibleScore) is consistent.
            const activeHabits = habits;

            const dayLogs = logs.filter(l => l.date === dateStr && (l.completed || (l.value !== undefined && l.value > 0)));
            const validCompletedLogs = dayLogs.filter(l => activeHabits.some(h => h.id === l.habitId));

            // Calculate Weightage
            const maxPossibleScore = activeHabits.reduce((acc, h) => acc + (h.weightage !== undefined ? Number(h.weightage) : 1), 0);
            const weightedScore = validCompletedLogs.reduce((acc, log) => {
                const habit = activeHabits.find(h => h.id === log.habitId);
                const habitWeight = habit?.weightage !== undefined ? Number(habit.weightage) : 1;

                if (habit?.targetType === 'total') {
                    // For total goals, any day with a log > 0 is considered "completed" for the streak/daily graph purposes
                    if (log.value !== undefined && log.value > 0) {
                        return acc + habitWeight;
                    }
                } else if (habit?.target && log.value !== undefined) {
                    // Proportional weightage for continuous habits (capped at 100% of habit weight)
                    const proportion = Math.min(1, log.value / habit.target);
                    return acc + (habitWeight * proportion);
                } else if (log.completed) {
                    // Binary habit
                    return acc + habitWeight;
                }
                return acc;
            }, 0);

            return {
                date: dateStr,
                completedCount: validCompletedLogs.length,
                totalActive: activeHabits.length,
                weightedScore,
                maxPossibleScore,
                progressPercentage: maxPossibleScore > 0
                    ? (weightedScore / maxPossibleScore) * 100
                    : 0
            };
        });
    },

    getStreak: (habitId: string): number => {
        const habit = habitService.getHabits().find(h => h.id === habitId);

        const logs = habitService.getHabitLogs(habitId)
            .filter(l => {
                if (habit?.target && l.value !== undefined) {
                    return l.value >= habit.target;
                }
                return l.completed;
            })
            .map(l => l.date)
            .sort((a, b) => b.localeCompare(a)); // sort descending string

        if (logs.length === 0) return 0;

        let streak = 0;
        let currentDate = new Date();

        // Check if the habit was done today or yesterday, if neither, streak is 0
        const todayStr = format(currentDate, 'yyyy-MM-dd');
        currentDate.setDate(currentDate.getDate() - 1);
        const yesterdayStr = format(currentDate, 'yyyy-MM-dd');

        if (logs[0] !== todayStr && logs[0] !== yesterdayStr) {
            return 0; // Streak broken
        }

        // Start counting from latest backward
        let checkDate = parseISO(logs[0]);
        for (const logDateStr of logs) {
            if (logDateStr === format(checkDate, 'yyyy-MM-dd')) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break; // streak broken
            }
        }

        return streak;
    }
};

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: string;
  weightage: number;
  target?: number; // Optional continuous target (e.g., 4)
  targetType?: 'daily' | 'total'; // Whether the target is a daily goal or a long-term accumulated total
  unit?: string;   // Optional unit descriptor (e.g., 'liters')
  options?: string[]; // Optional array of variations/tags (e.g., ['Chest', 'Legs'])
  createdAt: string;
}

export interface HabitLog {
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  value?: number; // Current progress amount
  options?: string[]; // The specific variations logged (e.g., ['Chest', 'Legs'])
}

export interface DailySummary {
  date: string; // YYYY-MM-DD
  progressPercentage: number;
  completedCount: number;
  totalActive: number;
  weightedScore: number;
  maxPossibleScore: number;
}

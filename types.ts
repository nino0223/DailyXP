export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly';

export type RecurrenceRule =
  | { type: 'none' }
  | { type: 'daily' }
  | { type: 'weekly'; days: number[] } // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  | { type: 'monthly'; day: number }; // 1-31

export interface Task {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate: string; // ISO string
  recurrence: RecurrenceRule;
  reminder: boolean;
  completionCount: number; // For tracking recurring task streaks
}

export interface User {
  name: string;
  avatar: string | null; // Base64 string
  xp: number;
  level: number;
}

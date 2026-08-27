// Shared types for tasks and related entities

export interface RecurrenceRule {
  id: number;
  title: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  weekdays: number | null; // Bitmask for weekly recurrence
  month_days: number | null; // Bitmask for monthly recurrence
  end_date: string | null; // ISO date string
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  category_id: number | null;
  priority: 'high' | 'medium' | 'low';
  recurrence_rule_id: number | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskInstance {
  id: number;
  task_id: number;
  scheduled_date: string; // YYYY-MM-DD
  completed: boolean;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface Subtask {
  id: number;
  task_id: number;
  title: string;
  completed: boolean;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  color: string | null;
  created_at: string;
}

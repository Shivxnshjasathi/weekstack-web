export interface Subtask {
  id: string;
  text: string;
  isCompleted: boolean;
}

export interface Task {
  id?: number; // Auto-incremented by Dexie
  text: string;
  isCompleted: boolean;
  targetDate: string; // ISO String (e.g. "2023-10-25")
  lastUpdated: number;
  position: number;
  recurringType: number;
  isFocusCompleted: boolean;
  isMorningIntention: boolean;
  reminderTime?: number;
  duration?: number;
  notes?: string;
  subtasks: Subtask[];
  recurringGroupId?: string;
}

export interface Milestone {
  id?: number;
  text: string;
  monthKey: string;
  isCompleted: boolean;
  lastUpdated: number;
}

export interface CalendarEvent {
  id: number;
  title: string;
  description?: string;
  location?: string;
  startTime: number;
  endTime: number;
  isAllDay: boolean;
  calendarName?: string;
  date: string; // ISO String
}

export interface DailyNote {
  id?: number;
  dateKey: string; // ISO String format 'yyyy-MM-dd'
  workContent?: string;
  personalContent?: string;
  lastUpdated: number;
}

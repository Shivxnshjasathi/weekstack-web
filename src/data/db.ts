import Dexie, { type EntityTable } from 'dexie';
import type { Task, Milestone, DailyNote } from '../domain/model/models';

const db = new Dexie('HeptaDatabase') as Dexie & {
  tasks: EntityTable<
    Task,
    'id' // primary key "id" (for the typings only)
  >;
  milestones: EntityTable<
    Milestone,
    'id'
  >;
  dailyNotes: EntityTable<
    DailyNote,
    'id'
  >;
};

// Schema declaration
db.version(2).stores({
  tasks: '++id, targetDate, position, isCompleted', // Primary key and indexed props
  milestones: '++id, monthKey, isCompleted'
});

db.version(3).stores({
  tasks: '++id, targetDate, position, isCompleted',
  milestones: '++id, monthKey, isCompleted',
  dailyNotes: '++id, dateKey'
});

export { db };

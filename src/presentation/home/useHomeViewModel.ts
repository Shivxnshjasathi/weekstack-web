import { useState, useEffect, useCallback } from 'react';
import type { Task } from '../../domain/model/models';
import { db } from '../../data/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, addDays, parseISO } from 'date-fns';
import { SoundManager } from '../../utils/SoundManager';

export interface HomeUiState {
  datesOfWeek: string[]; // ISO strings for dates
  tasksMap: Record<string, Task[]>;
  morningIntentionsMap: Record<string, Task | null>;
  inboxTasks: Task[];
  expandedDate: string | null;
  isLoading: boolean;
  isDarkMode: boolean;
  currentZenTheme: string;
  customThemeColor: string | null;
  selectedFocusDuration: number;
  activeTaskIdForNotes: number | null;
  activeTaskIdForTimer: number | null;
  activeTaskIdForDurationPicker: number | null;
  activeTaskIdForReminderPicker: number | null;
}

export function useHomeViewModel() {
  const [state, setState] = useState<HomeUiState>({
    datesOfWeek: [],
    tasksMap: {},
    morningIntentionsMap: {},
    inboxTasks: [],
    expandedDate: format(new Date(), 'yyyy-MM-dd'),
    isLoading: true,
    isDarkMode: true,
    currentZenTheme: 'OBSIDIAN',
    customThemeColor: null,
    selectedFocusDuration: 25,
    activeTaskIdForNotes: null,
    activeTaskIdForTimer: null,
    activeTaskIdForDurationPicker: null,
    activeTaskIdForReminderPicker: null,
  });

  const INBOX_DATE = '9999-12-31';

  // Initialize dates
  useEffect(() => {
    const today = new Date();
    const start = startOfWeek(today, { weekStartsOn: 1 }); // Monday
    const end = endOfWeek(today, { weekStartsOn: 1 }); // Sunday
    const days = eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'));
    
    setState(s => ({ ...s, datesOfWeek: days }));
  }, []);

  // Fetch tasks reactively using Dexie hooks
  const allTasks = useLiveQuery(() => db.tasks.toArray());

  useEffect(() => {
    if (!allTasks || state.datesOfWeek.length === 0) return;

    const newTasksMap: Record<string, Task[]> = {};
    const newIntentionsMap: Record<string, Task | null> = {};
    const inbox: Task[] = [];

    state.datesOfWeek.forEach(date => {
      newTasksMap[date] = [];
      newIntentionsMap[date] = null;
    });

    allTasks.forEach(task => {
      if (task.targetDate === INBOX_DATE) {
        inbox.push(task);
      } else if (task.isMorningIntention && state.datesOfWeek.includes(task.targetDate)) {
        newIntentionsMap[task.targetDate] = task;
      } else if (state.datesOfWeek.includes(task.targetDate)) {
        newTasksMap[task.targetDate].push(task);
      }
    });

    setState(s => ({
      ...s,
      tasksMap: newTasksMap,
      morningIntentionsMap: newIntentionsMap,
      inboxTasks: inbox,
      isLoading: false,
    }));

  }, [allTasks, state.datesOfWeek]);

  // Actions
  const toggleDayExpansion = useCallback((date: string) => {
    setState(s => ({
      ...s,
      expandedDate: s.expandedDate === date ? null : date
    }));
  }, []);

  const addTask = useCallback(async (text: string, date: string) => {
    const currentTasks = state.tasksMap[date] || [];
    const maxPosition = currentTasks.length > 0 ? Math.max(...currentTasks.map(t => t.position)) : -1;
    
    const newTask: Task = {
      text,
      targetDate: date,
      isCompleted: false,
      position: maxPosition + 1,
      lastUpdated: Date.now(),
      recurringType: 0,
      isFocusCompleted: false,
      isMorningIntention: false,
      subtasks: []
    };
    await db.tasks.add(newTask);
    SoundManager.playAdd();
  }, [state.tasksMap]);

  const toggleTask = useCallback(async (task: Task) => {
    if (task.id) {
      const willBeCompleted = !task.isCompleted;
      
      // If completing a recurring task, clone it to tomorrow
      if (willBeCompleted && task.recurringType && task.recurringType > 0 && task.targetDate !== INBOX_DATE) {
        const tomorrow = format(addDays(parseISO(task.targetDate), 1), 'yyyy-MM-dd');
        
        // Find max position for tomorrow
        const tomorrowTasks = await db.tasks.where('targetDate').equals(tomorrow).toArray();
        const maxPosition = tomorrowTasks.length > 0 ? Math.max(...tomorrowTasks.map(t => t.position)) : -1;
        
        await db.tasks.add({
          text: task.text,
          targetDate: tomorrow,
          isCompleted: false,
          position: maxPosition + 1,
          lastUpdated: Date.now(),
          recurringType: task.recurringType,
          isFocusCompleted: false,
          isMorningIntention: false,
          duration: task.duration,
          notes: task.notes,
          subtasks: task.subtasks?.map(st => ({ ...st, isCompleted: false })) // Reset subtasks
        });
      }
      
      await db.tasks.update(task.id, { isCompleted: willBeCompleted, lastUpdated: Date.now() });
      if (willBeCompleted) {
        SoundManager.playCheck();
      } else {
        SoundManager.playPop();
      }
    }
  }, []);

  const updateTaskText = useCallback(async (task: Task, newText: string) => {
    if (task.id) {
      await db.tasks.update(task.id, { text: newText, lastUpdated: Date.now() });
    }
  }, []);

  const deleteTask = useCallback(async (task: Task) => {
    if (task.id) {
      await db.tasks.delete(task.id);
      SoundManager.playDelete();
    }
  }, []);

  const shiftToInbox = useCallback(async (task: Task) => {
    if (task.id) {
      await db.tasks.update(task.id, { targetDate: INBOX_DATE, isCompleted: false, lastUpdated: Date.now() });
    }
  }, []);

  const shiftTaskToTomorrow = useCallback(async (task: Task) => {
    if (task.id && task.targetDate !== INBOX_DATE) {
      const tomorrow = format(addDays(parseISO(task.targetDate), 1), 'yyyy-MM-dd');
      await db.tasks.update(task.id, { targetDate: tomorrow, lastUpdated: Date.now() });
    }
  }, []);

  // Modal actions
  const openNotes = useCallback((taskId: number) => setState(s => ({ ...s, activeTaskIdForNotes: taskId })), []);
  const closeNotes = useCallback(() => setState(s => ({ ...s, activeTaskIdForNotes: null })), []);
  
  const openTimer = useCallback((taskId: number) => setState(s => ({ ...s, activeTaskIdForTimer: taskId })), []);
  const closeTimer = useCallback(() => setState(s => ({ ...s, activeTaskIdForTimer: null })), []);

  const openDurationPicker = useCallback((taskId: number) => setState(s => ({ ...s, activeTaskIdForDurationPicker: taskId })), []);
  const closeDurationPicker = useCallback(() => setState(s => ({ ...s, activeTaskIdForDurationPicker: null })), []);

  const openReminderPicker = useCallback((taskId: number) => setState(s => ({ ...s, activeTaskIdForReminderPicker: taskId })), []);
  const closeReminderPicker = useCallback(() => setState(s => ({ ...s, activeTaskIdForReminderPicker: null })), []);

  // DB Updates
  const updateTaskDuration = useCallback(async (taskId: number, duration: number) => {
    await db.tasks.update(taskId, { duration, lastUpdated: Date.now() });
    closeDurationPicker();
  }, [closeDurationPicker]);

  const updateTaskReminder = useCallback(async (taskId: number, reminderTime: number | undefined) => {
    await db.tasks.update(taskId, { reminderTime, lastUpdated: Date.now() });
    closeReminderPicker();
  }, [closeReminderPicker]);

  const updateTaskNotes = useCallback(async (taskId: number, notes: string, subtasks: any[]) => {
    await db.tasks.update(taskId, { notes, subtasks, lastUpdated: Date.now() });
  }, []);

  const toggleTaskRecurring = useCallback(async (taskId: number, currentType: number) => {
    const task = await db.tasks.get(taskId);
    if (!task) return;

    if (currentType === 0) {
      // Turning ON recurring
      const groupId = `${taskId}-${Date.now()}`;
      await db.tasks.update(taskId, { recurringType: 1, recurringGroupId: groupId, lastUpdated: Date.now() });

      // Clone to all other days of the week
      const otherDates = state.datesOfWeek.filter(d => d !== task.targetDate);
      for (const d of otherDates) {
        const dayTasks = await db.tasks.where('targetDate').equals(d).toArray();
        const maxPos = dayTasks.length > 0 ? Math.max(...dayTasks.map(t => t.position)) : -1;
        
        const { id, ...rest } = task;
        await db.tasks.add({
          ...rest,
          targetDate: d,
          position: maxPos + 1,
          recurringType: 1,
          recurringGroupId: groupId,
          isCompleted: false,
          lastUpdated: Date.now()
        });
      }
    } else {
      // Turning OFF recurring
      await db.tasks.update(taskId, { recurringType: 0, recurringGroupId: undefined, lastUpdated: Date.now() });
      
      if (task.recurringGroupId) {
        // Delete all other instances in the recurring group
        const allTasks = await db.tasks.toArray();
        const toDelete = allTasks.filter(t => t.recurringGroupId === task.recurringGroupId && t.id !== taskId);
        for (const t of toDelete) {
          if (t.id) await db.tasks.delete(t.id);
        }
      }
    }
  }, [state.datesOfWeek]);

  const completeFocus = useCallback(async (taskId: number) => {
    await db.tasks.update(taskId, { isFocusCompleted: true, lastUpdated: Date.now() });
    closeTimer();
  }, [closeTimer]);

  const toggleTheme = useCallback(() => {
    setState(s => ({ ...s, isDarkMode: !s.isDarkMode }));
  }, []);

  return {
    state,
    toggleDayExpansion,
    addTask,
    toggleTask,
    updateTaskText,
    deleteTask,
    shiftToInbox,
    shiftTaskToTomorrow,
    toggleTheme,
    openNotes,
    closeNotes,
    openTimer,
    closeTimer,
    openDurationPicker,
    closeDurationPicker,
    openReminderPicker,
    closeReminderPicker,
    updateTaskDuration,
    updateTaskReminder,
    updateTaskNotes,
    toggleTaskRecurring,
    completeFocus,
  };
}

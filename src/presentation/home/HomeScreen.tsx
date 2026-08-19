import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHomeViewModel } from './useHomeViewModel';
import { DayHeader } from './components/DayHeader';
import { TaskItem } from './components/TaskItem';
import { AnalyticsBottomSheet } from './components/AnalyticsBottomSheet';
import { NotesModal } from './components/NotesModal';
import { FocusTimerScreen } from './components/FocusTimerScreen';
import { DurationPickerBottomSheet } from './components/DurationPickerBottomSheet';
import { ReminderPickerBottomSheet } from './components/ReminderPickerBottomSheet';
import { Plus, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import clsx from 'clsx';
import './HomeScreen.css';

export const HomeScreen: React.FC = () => {
  const vm = useHomeViewModel();
  const navigate = useNavigate();
  const { state } = vm;
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  React.useEffect(() => {
    document.documentElement.className = `theme-${state.activeTheme}`;
    // Clean up old inline styles that might be stuck in the DOM from previous versions
    for (let i = 1; i <= 7; i++) {
      document.documentElement.style.removeProperty(`--header-grey-${i}`);
    }
    document.documentElement.style.removeProperty('--bg-color');
    document.documentElement.style.removeProperty('--surface-color');
    document.documentElement.style.removeProperty('--text-primary');
    document.documentElement.style.removeProperty('--text-secondary');
    document.documentElement.style.removeProperty('--color-primary-accent');
  }, [state.activeTheme]);

  const getActiveTask = (taskId: number | null) => {
    if (!taskId) return undefined;
    for (const dateTasks of Object.values(state.tasksMap)) {
      const task = dateTasks.find(t => t.id === taskId);
      if (task) return task;
    }
    return state.inboxTasks.find(t => t.id === taskId);
  };

  const activeNotesTask = getActiveTask(state.activeTaskIdForNotes);
  const activeTimerTask = getActiveTask(state.activeTaskIdForTimer);
  const activeDurationTask = getActiveTask(state.activeTaskIdForDurationPicker);
  const activeReminderTask = getActiveTask(state.activeTaskIdForReminderPicker);

  // Generate the 7 header shades
  const headerShades = Array.from({ length: 7 }, (_, i) => `var(--header-grey-${i + 1})`);

  return (
    <div className={`home-screen theme-${state.activeTheme}`}>
      {/* Top Bar */}
      <motion.div 
        className="top-bar"
        initial={{ opacity: 0, y: -20, filter: 'blur(5px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.1 }}
      >
        <h1 className="logo-text">HEPTA</h1>
        <button className="settings-btn" onClick={() => navigate('/identity')}>
          SETTINGS
        </button>
      </motion.div>

      {/* Main List */}
      <motion.div 
        className="list-container"
        style={{ overscrollBehaviorY: 'contain' }}
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
          }
        }}
      >
        {state.isLoading ? (
          <div className="loading-state">Loading...</div>
        ) : (
          state.datesOfWeek.map((date, index) => {
            const isExpanded = state.expandedDate === date;
            const tasks = state.tasksMap[date] || [];
            const isDayComplete = tasks.length > 0 && tasks.every(t => t.isCompleted);

            return (
              <motion.div 
                key={date} 
                className={clsx("day-section", { "celebration-aura": isDayComplete })}
                variants={{
                  hidden: { opacity: 0, y: 30 },
                  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
                }}
              >
                <DayHeader
                  date={date}
                  isExpanded={isExpanded}
                  backgroundColor={headerShades[index]}
                  onHeaderClick={() => vm.toggleDayExpansion(date)}
                />
                
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      variants={{
                        visible: {
                          height: 'auto',
                          opacity: 1,
                          transition: {
                            height: { duration: 0.3 },
                            opacity: { duration: 0.3 },
                            staggerChildren: 0.05,
                          },
                          transitionEnd: { overflow: 'visible' }
                        },
                        hidden: {
                          height: 0,
                          opacity: 0,
                          transition: {
                            height: { duration: 0.3 },
                            opacity: { duration: 0.2 }
                          },
                          transitionEnd: { overflow: 'hidden' }
                        }
                      }}
                      className="tasks-container"
                    >
                      <Reorder.Group axis="y" values={tasks} onReorder={(newOrder) => vm.reorderTasks(date, newOrder)} style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {tasks.map((task) => (
                          <TaskItem
                            key={task.id}
                            task={task}
                            onToggle={() => vm.toggleTask(task)}
                            onUpdate={(text) => vm.updateTaskText(task, text)}
                            onDelete={() => vm.deleteTask(task)}
                            onFocus={() => task.id && vm.openTimer(task.id)}
                            onShiftToTomorrow={() => vm.shiftTaskToTomorrow(task)}
                            onShiftToInbox={() => vm.shiftToInbox(task)}
                            onOpenNotes={() => task.id && vm.openNotes(task.id)}
                            onOpenDuration={() => task.id && vm.openDurationPicker(task.id)}
                            onOpenReminder={() => task.id && vm.openReminderPicker(task.id)}
                            onToggleRecurring={() => task.id && vm.toggleTaskRecurring(task.id, task.recurringType || 0)}
                          />
                        ))}
                      </Reorder.Group>
                      
                      <motion.div 
                        className="add-task-input"
                        variants={{
                          hidden: { opacity: 0, y: -10, scale: 0.98 },
                          visible: { opacity: 1, y: 0, scale: 1 }
                        }}
                      >
                        <Plus size={20} color="var(--text-secondary)" />
                        <input 
                          type="text" 
                          placeholder="Add new task..." 
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                              vm.addTask(e.currentTarget.value.trim(), date);
                              e.currentTarget.value = '';
                            }
                          }}
                        />
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        )}
        
        {/* Infinity Inbox Section */}
        {!state.isLoading && (
          <motion.div 
            className="day-section inbox-section"
            variants={{
              hidden: { opacity: 0, y: 30, filter: 'blur(10px)' },
              show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 300, damping: 24 } }
            }}
          >
            <DayHeader
              date="9999-12-31"
              isExpanded={state.expandedDate === '9999-12-31'}
              backgroundColor="var(--header-grey-8)"
              onHeaderClick={() => vm.toggleDayExpansion('9999-12-31')}
              style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
            />
            
            <AnimatePresence>
              {state.expandedDate === '9999-12-31' && (
                <motion.div
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      variants={{
                        visible: {
                          height: 'auto',
                          opacity: 1,
                          transition: {
                            height: { duration: 0.3 },
                            opacity: { duration: 0.3 },
                            staggerChildren: 0.05,
                          },
                          transitionEnd: { overflow: 'visible' }
                        },
                        hidden: {
                          height: 0,
                          opacity: 0,
                          transition: {
                            height: { duration: 0.3 },
                            opacity: { duration: 0.2 }
                          },
                          transitionEnd: { overflow: 'hidden' }
                        }
                      }}
                      className="tasks-container"
                    >
                      <Reorder.Group axis="y" values={state.inboxTasks} onReorder={(newOrder) => vm.reorderTasks('9999-12-31', newOrder)} style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {state.inboxTasks.map(task => (
                          <TaskItem
                            key={task.id}
                            task={task}
                            onToggle={() => vm.toggleTask(task)}
                            onUpdate={(text) => vm.updateTaskText(task, text)}
                            onDelete={() => vm.deleteTask(task)}
                            onFocus={() => task.id && vm.openTimer(task.id)}
                            onShiftToTomorrow={() => vm.shiftTaskToTomorrow(task)}
                            onShiftToInbox={() => vm.shiftToInbox(task)}
                            onOpenNotes={() => task.id && vm.openNotes(task.id)}
                            onOpenDuration={() => task.id && vm.openDurationPicker(task.id)}
                            onOpenReminder={() => task.id && vm.openReminderPicker(task.id)}
                            onToggleRecurring={() => task.id && vm.toggleTaskRecurring(task.id, task.recurringType || 0)}
                          />
                        ))}
                      </Reorder.Group>
                      
                      <motion.div 
                        className="add-task-input"
                        variants={{
                          hidden: { opacity: 0, y: -10, scale: 0.98 },
                          visible: { opacity: 1, y: 0, scale: 1 }
                        }}
                      >
                        <Plus size={20} color="var(--text-secondary)" />
                        <input 
                          type="text" 
                          placeholder="Add to Infinity Inbox..." 
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                              vm.addTask(e.currentTarget.value.trim(), '9999-12-31');
                              e.currentTarget.value = '';
                            }
                          }}
                        />
                      </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
        
        {/* Padding for bottom nav */}
        <div style={{ height: '200px', flexShrink: 0, width: '100%' }}></div>
      </motion.div>

      <motion.div 
        className="bottom-dock"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.4 }}
      >
        <motion.div 
          className="nexus-node"
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.85, transition: { type: "spring", stiffness: 400, damping: 10 } }}
          onClick={() => navigate('/notes')}
        >
          H
        </motion.div>
        
        <motion.div 
          className="analytics-pill glass" 
          onClick={() => setIsAnalyticsOpen(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.9, transition: { type: "spring", stiffness: 400, damping: 10 } }}
        >
          <BarChart2 size={16} color="var(--color-primary-accent)" />
          <span>ANALYTICS</span>
        </motion.div>
      </motion.div>
      
      <AnalyticsBottomSheet 
        isOpen={isAnalyticsOpen} 
        onClose={() => setIsAnalyticsOpen(false)} 
      />

      <AnimatePresence>
        {activeNotesTask && (
          <NotesModal 
            task={activeNotesTask}
            onClose={vm.closeNotes}
            onSave={(notes, subtasks) => activeNotesTask.id && vm.updateTaskNotes(activeNotesTask.id, notes, subtasks)}
          />
        )}
        
        {activeTimerTask && (
          <FocusTimerScreen
            task={activeTimerTask}
            durationMinutes={activeTimerTask.duration || vm.state.selectedFocusDuration}
            onClose={vm.closeTimer}
            onComplete={() => activeTimerTask.id && vm.completeFocus(activeTimerTask.id)}
          />
        )}
        
        {activeDurationTask && (
          <DurationPickerBottomSheet
            currentDuration={activeDurationTask.duration}
            onClose={vm.closeDurationPicker}
            onSelect={(duration) => activeDurationTask.id && vm.updateTaskDuration(activeDurationTask.id, duration)}
          />
        )}
        
        {activeReminderTask && (
          <ReminderPickerBottomSheet
            currentReminderTime={activeReminderTask.reminderTime}
            onClose={vm.closeReminderPicker}
            onSave={(time) => activeReminderTask.id && vm.updateTaskReminder(activeReminderTask.id, time)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowLeft, ArrowRight, CheckSquare, Square, Plus } from 'lucide-react';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, getDay, addMonths, subMonths, isSameDay } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { SoundManager } from '../../utils/SoundManager';
import './CalendarScreen.css';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const CalendarScreen: React.FC = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date()); 
  const [selectedDate, setSelectedDate] = useState(new Date()); 
  const [newMilestoneText, setNewMilestoneText] = useState('');

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const currentMonthKey = format(currentDate, 'yyyy-MM');
  const selectedDateKey = format(selectedDate, 'yyyy-MM-dd');

  const milestones = useLiveQuery(
    () => db.milestones.where('monthKey').equals(currentMonthKey).toArray(),
    [currentMonthKey]
  ) || [];

  const tasks = useLiveQuery(
    () => db.tasks.where('targetDate').equals(selectedDateKey).toArray(),
    [selectedDateKey]
  ) || [];

  const addMilestone = async () => {
    if (!newMilestoneText.trim()) return;
    await db.milestones.add({
      text: newMilestoneText.trim(),
      monthKey: currentMonthKey,
      isCompleted: false,
      lastUpdated: Date.now()
    });
    setNewMilestoneText('');
    SoundManager.playAdd();
  };
  
  const toggleMilestone = async (id: number | undefined, currentCompleted: boolean) => {
    if (!id) return;
    await db.milestones.update(id, { isCompleted: !currentCompleted });
    if (!currentCompleted) SoundManager.playCheck();
    else SoundManager.playPop();
  };
  
  const toggleTask = async (id: number | undefined, currentCompleted: boolean) => {
    if (!id) return;
    await db.tasks.update(id, { isCompleted: !currentCompleted });
    if (!currentCompleted) SoundManager.playCheck();
    else SoundManager.playPop();
  };

  // Get starting day of the week (0 = Sunday, 1 = Monday, etc.)
  // We want week to start on Monday (M T W T F S S)
  let startDay = getDay(monthStart) - 1;
  if (startDay === -1) startDay = 6; // Sunday becomes 6 (end of week)

  // Empty slots for padding the first row
  const emptyDays = Array.from({ length: startDay }, (_, i) => i);

  return (
    <div className="calendar-screen">
      <div className="cal-top-bar">
        <div className="cal-top-left">
          <X size={24} color="var(--text-primary)" onClick={() => navigate(-1)} style={{cursor: 'pointer'}} />
          <div className="cal-top-title-group">
            <span className="cal-subtitle">STELLAR</span>
            <span className="cal-title">{format(currentDate, 'MMMM yyyy').toUpperCase()}</span>
          </div>
        </div>
        <div className="cal-top-right">
          <ArrowLeft size={24} color="var(--text-secondary)" onClick={handlePrevMonth} style={{cursor: 'pointer'}} />
          <ArrowRight size={24} color="var(--text-secondary)" onClick={handleNextMonth} style={{cursor: 'pointer'}} />
        </div>
      </div>

      <div className="cal-content">
        <div className="cal-days-header">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
            <div key={i} className="cal-day-label">{day}</div>
          ))}
        </div>

        <motion.div 
          className="cal-grid"
          variants={containerVariants}
          initial="hidden"
          animate="show"
          key={currentMonthKey} // Re-animate when month changes
        >
          {emptyDays.map(i => (
            <div key={`empty-${i}`} className="cal-cell empty"></div>
          ))}
          {daysInMonth.map(date => {
            const isSelected = isSameDay(date, selectedDate);
            return (
              <motion.div 
                key={date.toISOString()} 
                variants={itemVariants}
                className={`cal-cell ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedDate(date)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {format(date, 'd')}
              </motion.div>
            );
          })}
        </motion.div>
        
        {/* Tasks for selected day */}
        <motion.div 
          className="cal-section" 
          style={{ marginTop: '24px' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="cal-section-title">TASKS FOR {format(selectedDate, 'MMM d').toUpperCase()}</h2>
          <div className="cal-tasks-list">
            <AnimatePresence>
              {tasks.length === 0 ? (
                <p className="cal-empty-text">No tasks for this day.</p>
              ) : (
                tasks.map(task => (
                  <motion.div 
                    key={task.id} 
                    className={`cal-task-item ${task.isCompleted ? 'completed' : ''}`}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    onClick={() => toggleTask(task.id, task.isCompleted)}
                  >
                    {task.isCompleted ? (
                      <CheckSquare size={18} color="var(--color-primary-accent)" />
                    ) : (
                      <Square size={18} color="var(--text-secondary)" opacity={0.5} />
                    )}
                    <span>{task.text}</span>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div 
          className="cal-section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="cal-section-title">MONTHLY STELLAR GOALS</h2>
          <div className="cal-milestones-list">
            <AnimatePresence>
              {milestones.length === 0 ? (
                <p className="cal-empty-text">
                  No goals set for this month. Focus on big themes here.
                </p>
              ) : (
                milestones.map(m => (
                  <motion.div 
                    key={m.id} 
                    className={`cal-task-item ${m.isCompleted ? 'completed' : ''}`}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    onClick={() => toggleMilestone(m.id, m.isCompleted)}
                  >
                    {m.isCompleted ? (
                      <CheckSquare size={18} color="var(--color-primary-accent)" />
                    ) : (
                      <Square size={18} color="var(--text-secondary)" opacity={0.5} />
                    )}
                    <span>{m.text}</span>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div 
          className="cal-input-container"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <input 
            type="text" 
            className="cal-input" 
            placeholder="ADD STELLAR GOAL..."
            value={newMilestoneText}
            onChange={(e) => setNewMilestoneText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addMilestone();
            }}
          />
          <Plus 
            size={20} 
            color="var(--text-secondary)" 
            style={{ position: 'absolute', right: '16px', top: '14px', cursor: 'pointer' }}
            onClick={addMilestone}
          />
        </motion.div>

        <motion.div 
          className="cal-bottom-indicator"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="glow-dot"></div>
          <span>ACTIVITY GLOW</span>
        </motion.div>
      </div>
    </div>
  );
};

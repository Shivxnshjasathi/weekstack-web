import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText, CheckSquare, Plus } from 'lucide-react';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, getDay, addMonths, subMonths, isSameDay } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import type { Variants } from 'framer-motion';
import './CalendarScreen.css';

export const CalendarScreen: React.FC = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const selectedDateKey = format(selectedDate, 'yyyy-MM-dd');

  const dailyNote = useLiveQuery(
    () => db.dailyNotes.where('dateKey').equals(selectedDateKey).first(),
    [selectedDateKey]
  );

  const tasks = useLiveQuery(
    () => db.tasks.where('targetDate').equals(selectedDateKey).toArray(),
    [selectedDateKey]
  ) || [];

  const start = startOfMonth(currentDate);
  const end = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start, end });
  
  // Use 0 for Sunday to match standard calendars
  const firstDayOfMonth = getDay(start);
  const offset = firstDayOfMonth;
  
  const handlePrevMonth = () => setCurrentDate(prev => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentDate(prev => addMonths(prev, 1));

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.02 }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, scale: 0.8, filter: 'blur(10px)' },
    show: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: { type: "spring", stiffness: 350, damping: 25 } }
  };

  return (
    <div className="calendar-screen">
      <motion.div 
        className="cal-top-bar"
        initial={{ opacity: 0, y: -20, filter: 'blur(5px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.1 }}
      >
        <div className="cal-top-left">
          <ArrowLeft size={24} color="var(--text-primary)" onClick={() => navigate('/')} style={{cursor: 'pointer'}} />
          <span className="cal-title">{format(currentDate, 'MMMM yyyy')}</span>
        </div>
        <div className="cal-top-right">
          <ArrowLeft size={24} color="var(--text-secondary)" onClick={handlePrevMonth} style={{cursor: 'pointer'}} />
          <ArrowRight size={24} color="var(--text-secondary)" onClick={handleNextMonth} style={{cursor: 'pointer'}} />
        </div>
      </motion.div>

      <div className="cal-content">
        <div className="cal-days-header">
          <div className="cal-day-label">S</div>
          <div className="cal-day-label">M</div>
          <div className="cal-day-label">T</div>
          <div className="cal-day-label">W</div>
          <div className="cal-day-label">T</div>
          <div className="cal-day-label">F</div>
          <div className="cal-day-label">S</div>
        </div>
        
        <motion.div 
          className="cal-grid"
          variants={containerVariants}
          initial="hidden"
          animate="show"
          key={currentDate.toISOString()}
        >
          {Array.from({ length: offset }).map((_, i) => (
            <div key={`empty-${i}`} className="cal-cell empty" />
          ))}
          {daysInMonth.map(date => {
            const isToday = isSameDay(date, new Date());
            const isSelected = isSameDay(date, selectedDate);
            return (
              <motion.div 
                key={date.toISOString()} 
                variants={itemVariants}
                className={`cal-cell ${isSelected ? 'selected' : ''} ${isToday && !isSelected ? 'today-text' : ''}`}
                onClick={() => setSelectedDate(date)}
              >
                {format(date, 'd')}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Agenda View */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={selectedDateKey}
            className="cal-agenda-container"
            initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={() => navigate(`/notes/${selectedDateKey}`)}
          >
            <div className="cal-agenda-header">
              <h3>{format(selectedDate, 'EEEE, MMM d')}</h3>
            </div>
            
            <div className="cal-agenda-preview">
              {(dailyNote?.workContent || dailyNote?.personalContent) ? (
                <div className="agenda-item notes">
                  <FileText size={16} color="var(--color-primary-accent)" />
                  <span className="agenda-text">
                    {(dailyNote.workContent || dailyNote.personalContent)?.slice(0, 50) || 'Note added'}
                    {((dailyNote.workContent || dailyNote.personalContent)?.length || 0) > 50 ? '...' : ''}
                  </span>
                </div>
              ) : (
                <div className="agenda-item empty">
                  <Plus size={16} color="var(--text-secondary)" />
                  <span>Write a note</span>
                </div>
              )}

              {tasks.length > 0 ? (
                <div className="agenda-item tasks">
                  <CheckSquare size={16} color="var(--color-primary-accent)" />
                  <span>{tasks.filter(t => t.isCompleted).length} / {tasks.length} tasks completed</span>
                </div>
              ) : (
                <div className="agenda-item empty">
                  <Plus size={16} color="var(--text-secondary)" />
                  <span>Add tasks</span>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
};

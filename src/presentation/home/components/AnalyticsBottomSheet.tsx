import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Clock, Target } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { format, subDays, isSameDay } from 'date-fns';
import { db } from '../../../data/db';
import type { Task } from '../../../domain/model/models';
import './AnalyticsBottomSheet.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const EMPTY_TASKS: Task[] = [];

export const AnalyticsBottomSheet: React.FC<Props> = ({ isOpen, onClose }) => {
  // Query all tasks (we'll filter in memory since dataset is small for a personal app)
  const allTasks = useLiveQuery(() => db.tasks.toArray(), []) || EMPTY_TASKS;

  // Calculate Stats
  const stats = useMemo(() => {
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i));
    const last7DaysKeys = last7Days.map(d => format(d, 'yyyy-MM-dd'));

    const weeklyTasks = allTasks.filter(t => last7DaysKeys.includes(t.targetDate));
    
    const completedTasks = allTasks.filter(t => t.isCompleted);
    const pendingTasks = allTasks.filter(t => !t.isCompleted);
    
    const completionRate = allTasks.length === 0 ? 0 : Math.round((completedTasks.length / allTasks.length) * 100);
    
    const totalFocusMinutes = allTasks.reduce((acc, t) => acc + (t.duration || 0), 0);
    const focusHours = Math.floor(totalFocusMinutes / 60);
    const focusRemainingMinutes = totalFocusMinutes % 60;

    // Daily breakdown for Bar Chart (Still 7-day specific)
    const dailyBreakdown = last7Days.map(date => {
      const dateKey = format(date, 'yyyy-MM-dd');
      const dayTasks = weeklyTasks.filter(t => t.targetDate === dateKey);
      const completedCount = dayTasks.filter(t => t.isCompleted).length;
      return {
        label: format(date, 'EEEEE'), // S, M, T, W, T, F, S
        total: dayTasks.length,
        completed: completedCount,
        heightPct: dayTasks.length === 0 ? 0 : (completedCount / dayTasks.length) * 100,
        isActive: isSameDay(date, today)
      };
    });

    return {
      total: allTasks.length,
      completed: completedTasks.length,
      pending: pendingTasks.length,
      completionRate,
      focusString: `${focusHours}h ${focusRemainingMinutes}m`,
      dailyBreakdown
    };
  }, [allTasks]);

  // Circular Progress SVG params
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.completionRate / 100) * circumference;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            className="bottom-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div 
            className="bottom-sheet-container analytics-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300, mass: 0.8 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 1 }}
            onDragEnd={(_e, info) => {
              if (info.offset.y > 100) onClose();
            }}
          >
            <div className="bottom-sheet-drag-handle" />
            
            <div className="bottom-sheet-header">
              <h2 className="bottom-sheet-title">WEEKLY INSIGHTS</h2>
              <X size={20} color="var(--text-secondary)" onClick={onClose} style={{ cursor: 'pointer' }} />
            </div>
            
            <div className="analytics-content">
              {/* Top Overview Cards */}
              <div className="analytics-overview-grid">
                
                {/* Circular Progress Chart */}
                <div className="analytics-card progress-card">
                  <div className="progress-ring-container">
                    <svg width="100" height="100" viewBox="0 0 100 100">
                      <circle
                        className="progress-ring-bg"
                        stroke="var(--header-grey-3)"
                        strokeWidth="8"
                        fill="transparent"
                        r={radius}
                        cx="50"
                        cy="50"
                      />
                      <motion.circle
                        className="progress-ring-value"
                        stroke="var(--color-primary-accent)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        fill="transparent"
                        r={radius}
                        cx="50"
                        cy="50"
                        style={{ strokeDasharray: circumference }}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </svg>
                    <div className="progress-ring-text">
                      <span className="percent">{stats.completionRate}%</span>
                      <span className="label">DONE</span>
                    </div>
                  </div>
                  
                  <div className="progress-details">
                    <div className="detail-item">
                      <CheckCircle size={14} color="var(--color-primary-accent)" />
                      <span>{stats.completed} Completed</span>
                    </div>
                    <div className="detail-item">
                      <Target size={14} color="var(--text-secondary)" />
                      <span style={{ color: 'var(--text-secondary)'}}>{stats.pending} Left</span>
                    </div>
                  </div>
                </div>

                {/* Stat Cards */}
                <div className="analytics-stat-column">
                  <div className="analytics-card mini-card">
                    <Clock size={16} color="var(--color-primary-accent)" />
                    <div className="mini-card-info">
                      <span className="mini-card-value">{stats.focusString}</span>
                      <span className="mini-card-label">Focus Time</span>
                    </div>
                  </div>
                  <div className="analytics-card mini-card">
                    <CheckCircle size={16} color="var(--color-primary-accent)" />
                    <div className="mini-card-info">
                      <span className="mini-card-value">{stats.total}</span>
                      <span className="mini-card-label">Total Tasks</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* 7-Day Activity Bar Chart */}
              <div className="analytics-card chart-card">
                <h3 className="chart-title">ACTIVITY THIS WEEK</h3>
                <div className="bar-chart-container">
                  {stats.dailyBreakdown.map((day, i) => (
                    <div key={i} className={`bar-column ${day.isActive ? 'active' : ''}`}>
                      <div className="bar-track">
                        <motion.div 
                          className="bar-fill"
                          initial={{ height: 0 }}
                          animate={{ height: `${day.heightPct}%` }}
                          transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                        />
                      </div>
                      <span className="bar-label">{day.label}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

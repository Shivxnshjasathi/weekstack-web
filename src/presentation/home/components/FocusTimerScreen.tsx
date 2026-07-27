import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import type { Task } from '../../../domain/model/models';
import './FocusTimerScreen.css';

interface FocusTimerScreenProps {
  task: Task;
  durationMinutes: number; // usually 25
  onClose: () => void;
  onComplete: () => void;
}

export const FocusTimerScreen: React.FC<FocusTimerScreenProps> = ({ task, durationMinutes, onClose, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      setIsFinished(true);
      // Try to trigger a notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Focus Session Complete!', {
          body: `You completed your focus session for: ${task.text}`,
        });
      }
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, task.text]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(durationMinutes * 60);
    setIsFinished(false);
  };

  const handleFinish = () => {
    onComplete();
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = 1 - (timeLeft / (durationMinutes * 60));

  // Request notification permissions on mount if needed
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return (
    <motion.div 
      className="focus-screen"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div 
        className="zen-ambient-bg"
        animate={{ 
          scale: isActive ? [1, 1.05, 1] : 1,
          opacity: isActive ? [0.3, 0.5, 0.3] : 0.1
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <div className="focus-header">
        <button className="icon-btn" onClick={onClose}><X size={24} /></button>
        <span className="focus-mode-label">FOCUS MODE</span>
        <div style={{ width: 24 }} /> {/* Spacer */}
      </div>

      <div className="focus-content">
        <h2 className="focus-task-title">{task.text}</h2>
        
        <div className="timer-container">
          <svg className="timer-svg" viewBox="0 0 100 100">
            <circle 
              className="timer-bg" 
              cx="50" cy="50" r="45" 
            />
            <motion.circle 
              className="timer-progress" 
              cx="50" cy="50" r="45" 
              strokeDasharray="283"
              strokeDashoffset={283 * (1 - progress)}
              transition={{ duration: 1, ease: 'linear' }}
            />
          </svg>
          <div className="timer-text">
            {isFinished ? (
              <motion.span 
                className="done-text"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring' }}
              >
                DONE
              </motion.span>
            ) : (
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={`${minutes}-${seconds}`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  style={{ display: 'inline-block' }}
                >
                  {`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}
                </motion.span>
              </AnimatePresence>
            )}
          </div>
        </div>

        <div className="timer-controls">
          {!isFinished ? (
            <>
              <motion.button 
                className="control-btn secondary" 
                onClick={resetTimer}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <RotateCcw size={24} />
              </motion.button>
              <motion.button 
                className="control-btn primary" 
                onClick={toggleTimer}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                layout
              >
                {isActive ? <Pause size={32} /> : <Play size={32} style={{ marginLeft: 4 }} />}
              </motion.button>
              <div style={{ width: 64 }} /> {/* Spacer for balance */}
            </>
          ) : (
            <motion.button 
              className="complete-focus-btn"
              onClick={handleFinish}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              <CheckCircle2 size={24} />
              Log as Completed
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

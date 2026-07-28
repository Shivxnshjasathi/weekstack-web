import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar as CalendarIcon, CheckSquare, Square, Check, ArrowLeft } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { SoundManager } from '../../utils/SoundManager';
import './NotesScreen.css';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30, filter: 'blur(10px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export const NotesScreen: React.FC = () => {
  const navigate = useNavigate();
  const { date } = useParams<{ date?: string }>();
  
  // Default to today if no date in URL or invalid date
  let selectedDate = new Date();
  if (date) {
    const parsed = parseISO(date);
    if (isValid(parsed)) {
      selectedDate = parsed;
    }
  }
  
  const selectedDateKey = format(selectedDate, 'yyyy-MM-dd');

  const [activeTab, setActiveTab] = useState<'work' | 'personal'>('work');
  const [workContent, setWorkContent] = useState('');
  const [personalContent, setPersonalContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const dailyNote = useLiveQuery(
    () => db.dailyNotes.where('dateKey').equals(selectedDateKey).first(),
    [selectedDateKey]
  );

  const tasks = useLiveQuery(
    () => db.tasks.where('targetDate').equals(selectedDateKey).toArray(),
    [selectedDateKey]
  ) || [];

  React.useEffect(() => {
    setWorkContent(dailyNote?.workContent || '');
    setPersonalContent(dailyNote?.personalContent || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dailyNote?.id, selectedDateKey]);

  const handleSave = async (work: string, personal: string) => {
    if (work === dailyNote?.workContent && personal === dailyNote?.personalContent) return;
    setIsSaving(true);
    if (dailyNote) {
      await db.dailyNotes.update(dailyNote.id!, {
        workContent: work,
        personalContent: personal,
        lastUpdated: Date.now()
      });
    } else {
      if (work.trim() || personal.trim()) {
        await db.dailyNotes.add({
          dateKey: selectedDateKey,
          workContent: work,
          personalContent: personal,
          lastUpdated: Date.now()
        });
      }
    }
    setTimeout(() => setIsSaving(false), 800);
  };

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      handleSave(workContent, personalContent);
    }, 1000);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workContent, personalContent]);

  const toggleTask = async (id: number | undefined, currentCompleted: boolean) => {
    if (!id) return;
    await db.tasks.update(id, { isCompleted: !currentCompleted });
    if (!currentCompleted) SoundManager.playCheck();
    else SoundManager.playPop();
  };

  return (
    <div className="notes-screen">
      <motion.div 
        className="notes-top-bar"
        initial={{ opacity: 0, y: -20, filter: 'blur(5px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.1 }}
      >
        <ArrowLeft size={24} color="var(--text-primary)" onClick={() => navigate('/')} style={{cursor: 'pointer'}} />
        <CalendarIcon size={24} color="var(--text-primary)" onClick={() => navigate('/calendar')} style={{cursor: 'pointer'}} />
      </motion.div>

      <motion.div 
        className="notes-content"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div style={{ marginBottom: '24px' }} variants={itemVariants}>
          <h1 className="notes-header-date">{format(selectedDate, 'MMM d, yyyy')}</h1>
        </motion.div>

        {/* Segmented Control */}
        <motion.div className="segmented-control" variants={itemVariants}>
          <motion.div 
            className="segmented-indicator"
            layout
            initial={false}
            animate={{ 
              x: activeTab === 'work' ? 0 : '100%',
              width: '50%'
            }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          />
          <button 
            className={`segmented-btn ${activeTab === 'work' ? 'active' : ''}`}
            onClick={() => setActiveTab('work')}
          >
            Work
          </button>
          <button 
            className={`segmented-btn ${activeTab === 'personal' ? 'active' : ''}`}
            onClick={() => setActiveTab('personal')}
          >
            Personal
          </button>
        </motion.div>

        {/* Premium Textarea */}
        <motion.div className="notes-textarea-container" variants={itemVariants}>
          {isSaving && (
            <motion.div 
              className="notes-save-indicator"
              initial={{ opacity: 0, y: 5 }} 
              animate={{ opacity: 1, y: 0 }}
            >
              <Check size={12} /> Saved
            </motion.div>
          )}
          
          <AnimatePresence mode="wait">
            {activeTab === 'work' ? (
              <motion.textarea 
                key="work-textarea"
                className="notes-textarea" 
                placeholder="Start writing..."
                value={workContent}
                onChange={(e) => setWorkContent(e.target.value)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
              />
            ) : (
              <motion.textarea 
                key="personal-textarea"
                className="notes-textarea" 
                placeholder="Start writing..."
                value={personalContent}
                onChange={(e) => setPersonalContent(e.target.value)}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Tasks Section */}
        <motion.div className="notes-tasks-section" variants={itemVariants}>
          <h3 className="notes-section-title">TASKS</h3>
          <AnimatePresence>
            {tasks.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>No tasks for this day.</p>
            ) : (
              tasks.map(task => (
                <motion.div 
                  key={task.id} 
                  className={`notes-task-item ${task.isCompleted ? 'completed' : ''}`}
                  initial={{ opacity: 0, y: -5 }}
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
        </motion.div>
      </motion.div>
    </div>
  );
};

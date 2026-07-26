import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, CheckSquare, Square, Plus } from 'lucide-react';
import type { Task, Subtask } from '../../../domain/model/models';
import './NotesModal.css';

interface NotesModalProps {
  task: Task;
  onClose: () => void;
  onSave: (notes: string, subtasks: Subtask[]) => void;
}

export const NotesModal: React.FC<NotesModalProps> = ({ task, onClose, onSave }) => {
  const [notes, setNotes] = useState(task.notes || '');
  const [subtasks, setSubtasks] = useState<Subtask[]>(task.subtasks || []);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Save changes on unmount
  useEffect(() => {
    return () => {
      onSave(notes, subtasks);
    };
  }, [notes, subtasks, onSave]);

  const toggleSubtask = (id: string) => {
    setSubtasks(subs => 
      subs.map(s => s.id === id ? { ...s, isCompleted: !s.isCompleted } : s)
    );
  };

  const addSubtask = () => {
    if (!newSubtaskText.trim()) return;
    setSubtasks([
      ...subtasks,
      { id: Date.now().toString(), text: newSubtaskText, isCompleted: false }
    ]);
    setNewSubtaskText('');
  };

  return (
    <>
      <motion.div 
        className="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div 
        className="notes-modal"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      >
        <div className="notes-modal-header">
          <div className="notes-modal-title">
            <h3>{task.text}</h3>
            <span className="notes-modal-subtitle">Details & Subtasks</span>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="notes-modal-content">
          <textarea 
            className="notes-textarea" 
            placeholder="Add some notes, context, or links here..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="subtasks-section">
            <h4>Checklist</h4>
            
            <div className="subtasks-list">
              {subtasks.map(sub => (
                <div key={sub.id} className="subtask-item" onClick={() => toggleSubtask(sub.id)}>
                  {sub.isCompleted ? (
                    <CheckSquare size={18} color="var(--color-primary-accent)" />
                  ) : (
                    <Square size={18} color="var(--text-secondary)" opacity={0.5} />
                  )}
                  <span className={sub.isCompleted ? 'completed' : ''}>{sub.text}</span>
                </div>
              ))}
            </div>

            <div className="add-subtask-input">
              <Plus size={18} color="var(--text-secondary)" />
              <input 
                type="text"
                placeholder="Add subtask..."
                value={newSubtaskText}
                onChange={(e) => setNewSubtaskText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
              />
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

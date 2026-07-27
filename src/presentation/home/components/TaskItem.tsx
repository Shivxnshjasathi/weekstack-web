import React, { useState } from 'react';
import type { Task } from '../../../domain/model/models';
import { motion, useDragControls, AnimatePresence, Reorder } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { CheckSquare, Square, MoreVertical, Maximize2, Timer, Clock, Bell, Inbox, ArrowRight, XCircle, Repeat, AlignLeft, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { createPortal } from 'react-dom';
import './TaskItem.css';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onUpdate: (text: string) => void;
  onDelete: () => void;
  onFocus: () => void;
  onShiftToTomorrow: () => void;
  onShiftToInbox: () => void;
  onOpenNotes: () => void;
  onOpenDuration: () => void;
  onOpenReminder: () => void;
  onToggleRecurring: () => void;
}

const Portal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return createPortal(children, document.body);
};

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onUpdate,
  onDelete,
  onFocus,
  onShiftToTomorrow,
  onShiftToInbox,
  onOpenNotes,
  onOpenDuration,
  onOpenReminder,
  onToggleRecurring,
}) => {
  const horizontalDragControls = useDragControls();
  const verticalDragControls = useDragControls();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuCoords, setMenuCoords] = useState<{ top?: number, bottom?: number, right: number } | null>(null);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPosRef = React.useRef<{x: number, y: number} | null>(null);

  const [localText, setLocalText] = useState(task.text);
  const updateTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    setLocalText(task.text);
  }, [task.text]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newText = e.target.value;
    setLocalText(newText);
    
    if (updateTimeoutRef.current) clearTimeout(updateTimeoutRef.current);
    
    updateTimeoutRef.current = setTimeout(() => {
      onUpdate(newText);
    }, 400);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.button !== undefined) return;
    
    const target = e.target as HTMLElement;
    if (target.tagName.toLowerCase() === 'input' || target.closest('.task-checkbox') || target.closest('.task-options')) {
      return;
    }

    const nativeEvent = e.nativeEvent;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    
    timeoutRef.current = setTimeout(() => {
      if (navigator.vibrate) navigator.vibrate(50);
      verticalDragControls.start(nativeEvent);
    }, 400);
  };

  const cancelLongPress = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    lastPosRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!timeoutRef.current || !lastPosRef.current) return;
    
    const dx = Math.abs(e.clientX - lastPosRef.current.x);
    const dy = Math.abs(e.clientY - lastPosRef.current.y);
    
    if (dx > 10 || dy > 10) {
      cancelLongPress();
    }
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMenuOpen) {
      setIsMenuOpen(false);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const menuHeightApprox = 380;
      const spaceBelow = window.innerHeight - rect.bottom;
      
      if (spaceBelow < menuHeightApprox) {
        setMenuCoords({
          bottom: window.innerHeight - rect.top + 8,
          right: window.innerWidth - rect.right
        });
      } else {
        setMenuCoords({
          top: rect.bottom + 8,
          right: window.innerWidth - rect.right
        });
      }
      setIsMenuOpen(true);
    }
  };

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => setIsMenuOpen(false);
    if (isMenuOpen) {
      window.addEventListener('click', handleClickOutside);
    }
    return () => window.removeEventListener('click', handleClickOutside);
  }, [isMenuOpen]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 100;
    if (info.offset.x > swipeThreshold) {
      onShiftToTomorrow();
    } else if (info.offset.x < -swipeThreshold) {
      onDelete();
    }
  };

  return (
    <Reorder.Item 
      value={task} 
      id={task.id?.toString()}
      className="task-item-wrapper"
      dragListener={false}
      dragControls={verticalDragControls}
      whileTap={{ scale: 0.98, transition: { type: "spring", stiffness: 400, damping: 20 } }}
      variants={{
        hidden: { opacity: 0, y: -20, rotateX: -30 },
        visible: { opacity: 1, y: 0, rotateX: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
      }}
    >
      <motion.div
        layout
        drag="x"
        dragControls={horizontalDragControls}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        onPointerDown={handlePointerDown}
        onPointerUp={cancelLongPress}
        onPointerMove={handlePointerMove}
        onPointerCancel={cancelLongPress}
        whileHover={{ scale: 1.01, boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.05)" }}
        whileTap={{ scale: 0.98 }}
        className={clsx('task-item', { completed: task.isCompleted })}
        style={{ touchAction: 'pan-y', userSelect: 'none', position: 'relative', overflow: 'hidden' }}
      >
        <AnimatePresence>
          {task.isCompleted && (
            <motion.div
              initial={{ x: '-100%', opacity: 0 }}
              animate={{ x: '100%', opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent)',
                pointerEvents: 'none',
                zIndex: 1
              }}
            />
          )}
        </AnimatePresence>

        <div className="task-checkbox" onClick={onToggle} style={{ zIndex: 2 }}>
          {task.isCompleted ? (
            <CheckSquare size={20} color="var(--color-primary-accent)" />
          ) : (
            <Square size={20} color="var(--text-secondary)" opacity={0.5} />
          )}
        </div>

        <input
          type="text"
          className="task-input"
          value={localText}
          onChange={handleTextChange}
          placeholder="New Task"
          onClick={(e) => e.stopPropagation()}
        />

        {task.recurringType && task.recurringType > 0 ? (
          <div style={{ marginRight: '8px', display: 'flex', alignItems: 'center' }}>
            <Repeat size={14} color="var(--color-primary-accent)" />
          </div>
        ) : null}

        {(task.notes?.trim() || (task.subtasks && task.subtasks.length > 0)) ? (
          <div style={{ marginRight: '8px', display: 'flex', alignItems: 'center' }} onClick={onOpenNotes}>
            <AlignLeft size={14} color="var(--text-secondary)" />
          </div>
        ) : null}

        <div className="task-options" onClick={handleMenuClick}>
          <MoreVertical size={16} color="var(--text-secondary)" opacity={0.5} />
        </div>
      </motion.div>

      <Portal>
        <AnimatePresence>
          {isMenuOpen && menuCoords && (
            <motion.div
              initial={{ opacity: 0, y: menuCoords.bottom ? 10 : -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: menuCoords.bottom ? 10 : -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="task-dropdown-menu"
              style={{
                position: 'fixed',
                ...(menuCoords.top !== undefined ? { top: menuCoords.top } : {}),
                ...(menuCoords.bottom !== undefined ? { bottom: menuCoords.bottom } : {}),
                right: menuCoords.right,
                transformOrigin: menuCoords.bottom ? 'bottom right' : 'top right'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="menu-item" onClick={() => { onOpenNotes(); setIsMenuOpen(false); }}>
                <Maximize2 size={16} /> Expand Notes
              </div>
              <div className="menu-item" onClick={() => { onFocus(); setIsMenuOpen(false); }}>
                <Timer size={16} /> Focus (25 m)
              </div>
              <div className="menu-item" onClick={() => { onOpenDuration(); setIsMenuOpen(false); }}>
                <Clock size={16} /> Change Duration
              </div>
              <div className="menu-item" onClick={() => { onOpenReminder(); setIsMenuOpen(false); }}>
                <Bell size={16} /> Set Reminder
              </div>
              <div className="menu-item" onClick={() => { onShiftToInbox(); setIsMenuOpen(false); }}>
                <Inbox size={16} /> Move to Inbox
              </div>
              <div className="menu-item" onClick={() => { onShiftToTomorrow(); setIsMenuOpen(false); }}>
                <ArrowRight size={16} /> Shift to Tomorrow
              </div>
              <div className="menu-item" onClick={() => { onToggleRecurring(); setIsMenuOpen(false); }}>
                <XCircle size={16} color="var(--color-primary-accent)" /> <span style={{color: 'var(--color-primary-accent)'}}>{task.recurringType && task.recurringType > 0 ? 'Disable Recurring' : 'Make Recurring'}</span>
              </div>
              <div className="menu-item" onClick={() => { onDelete(); setIsMenuOpen(false); }}>
                <Trash2 size={16} color="#ef4444" /> <span style={{color: '#ef4444'}}>Delete</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Portal>
    </Reorder.Item>
  );
};

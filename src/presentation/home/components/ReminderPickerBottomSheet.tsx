import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Bell } from 'lucide-react';
import { format } from 'date-fns';
import './DurationPickerBottomSheet.css'; // Reusing bottom sheet styles

interface ReminderPickerBottomSheetProps {
  onClose: () => void;
  onSave: (timestamp?: number) => void;
  currentReminderTime?: number;
}

export const ReminderPickerBottomSheet: React.FC<ReminderPickerBottomSheetProps> = ({ onClose, onSave, currentReminderTime }) => {
  // Default to 9:00 AM today if no reminder, otherwise use current
  const defaultTime = currentReminderTime 
    ? new Date(currentReminderTime) 
    : new Date(new Date().setHours(9, 0, 0, 0));
    
  const [timeStr, setTimeStr] = useState(format(defaultTime, 'HH:mm'));

  const handleSave = () => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    
    // If selected time is in the past, schedule for tomorrow
    if (date.getTime() < Date.now()) {
      date.setDate(date.getDate() + 1);
    }
    
    // Request notification permissions
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    
    onSave(date.getTime());
  };

  return (
    <>
      <motion.div 
        className="bottom-sheet-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div 
        className="bottom-sheet"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      >
        <div className="bottom-sheet-header">
          <h3>Set Reminder</h3>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', alignItems: 'center', margin: '24px 0' }}>
          <input 
            type="time" 
            value={timeStr}
            onChange={(e) => setTimeStr(e.target.value)}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'var(--text-primary)',
              fontSize: '32px',
              padding: '12px 24px',
              borderRadius: 'var(--radius-md)',
              fontFamily: 'var(--font-primary)'
            }}
          />
          
          <button 
            onClick={handleSave}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '16px 32px',
              backgroundColor: 'var(--color-primary-accent)',
              color: 'var(--bg-color)',
              border: 'none',
              borderRadius: '30px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              width: '100%',
              justifyContent: 'center'
            }}
          >
            <Bell size={20} />
            Save Reminder
          </button>
          
          {currentReminderTime && (
            <button 
              onClick={() => onSave(undefined)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ff4a4a',
                fontSize: '14px',
                cursor: 'pointer',
                marginTop: '-8px'
              }}
            >
              Clear Reminder
            </button>
          )}
        </div>
      </motion.div>
    </>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import './DurationPickerBottomSheet.css';

interface DurationPickerBottomSheetProps {
  onClose: () => void;
  onSelect: (durationMinutes: number) => void;
  currentDuration?: number;
}

const DURATIONS = [
  { label: '15 Min', value: 15 },
  { label: '25 Min (Pomodoro)', value: 25 },
  { label: '30 Min', value: 30 },
  { label: '45 Min', value: 45 },
  { label: '1 Hour', value: 60 },
  { label: '90 Min', value: 90 },
  { label: '2 Hours', value: 120 },
];

export const DurationPickerBottomSheet: React.FC<DurationPickerBottomSheetProps> = ({ onClose, onSelect, currentDuration }) => {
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
          <h3>Estimated Time</h3>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="duration-grid">
          {DURATIONS.map(d => (
            <div 
              key={d.value}
              className={`duration-chip ${currentDuration === d.value ? 'active' : ''}`}
              onClick={() => onSelect(d.value)}
            >
              {d.label}
            </div>
          ))}
          <div className="duration-chip clear-chip" onClick={() => onSelect(0)}>
            Clear Time
          </div>
        </div>
      </motion.div>
    </>
  );
};

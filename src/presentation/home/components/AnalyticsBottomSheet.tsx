import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import './AnalyticsBottomSheet.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const AnalyticsBottomSheet: React.FC<Props> = ({ isOpen, onClose }) => {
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
            className="bottom-sheet-container"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="bottom-sheet-header">
              <h2 className="bottom-sheet-title">WEEKLY ANALYTICS</h2>
              <X size={20} color="var(--text-secondary)" onClick={onClose} style={{ cursor: 'pointer' }} />
            </div>
            
            <div className="bottom-sheet-content">
              <div className="stat-row">
                <span className="stat-label">Tasks Completed</span>
                <span className="stat-value">24</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Focus Time</span>
                <span className="stat-value">12h 30m</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Productivity Score</span>
                <span className="stat-value" style={{ color: 'var(--color-primary-accent)' }}>92%</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

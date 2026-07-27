import React from 'react';
import { format, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import './DayHeader.css';

interface DayHeaderProps {
  date: string;
  isExpanded: boolean;
  backgroundColor: string;
  onHeaderClick: () => void;
  style?: React.CSSProperties;
}

export const DayHeader: React.FC<DayHeaderProps> = ({
  date,
  isExpanded,
  backgroundColor,
  onHeaderClick,
  style
}) => {
  const parsedDate = parseISO(date);
  
  const isInbox = date === '9999-12-31';
  const dayName = isInbox ? 'INFINITY INBOX' : format(parsedDate, 'EEEE').toUpperCase();
  const fullDateStr = isInbox ? 'Evergreen Tasks' : format(parsedDate, 'MMMM d, yyyy');
  const isToday = !isInbox && format(new Date(), 'yyyy-MM-dd') === date;

  return (
    <motion.div
      layout
      onClick={onHeaderClick}
      className={clsx('day-header', { 'expanded': isExpanded, 'today': isToday })}
      style={{
        ...style,
        backgroundColor: backgroundColor,
      }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <div className="day-header-content">
        <motion.div layout className="day-name">
          {dayName}
        </motion.div>
        
        <AnimatePresence>
          {isExpanded && (
            <motion.div 
              layout
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95 }}
              className="full-date-subtext"
            >
              <motion.div 
                style={{ height: '2px', backgroundColor: 'var(--color-primary-accent)', marginBottom: '8px', marginTop: '6px' }} 
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: '40px', opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
              {fullDateStr}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

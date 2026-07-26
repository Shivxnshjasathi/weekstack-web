import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, getDay, addMonths, subMonths, isSameDay } from 'date-fns';
import './CalendarScreen.css';

export const CalendarScreen: React.FC = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 6, 1)); // July 2026 as per screenshot
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 6, 26)); // July 26 selected

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get starting day of the week (0 = Sunday, 1 = Monday, etc.)
  // We want week to start on Monday (M T W T F S S)
  let startDay = getDay(monthStart) - 1;
  if (startDay === -1) startDay = 6; // Sunday becomes 6 (end of week)

  // Empty slots for padding the first row
  const emptyDays = Array.from({ length: startDay }, (_, i) => i);

  return (
    <div className="calendar-screen">
      <div className="cal-top-bar">
        <div className="cal-top-left">
          <X size={24} color="var(--text-primary)" onClick={() => navigate(-1)} style={{cursor: 'pointer'}} />
          <div className="cal-top-title-group">
            <span className="cal-subtitle">STELLAR</span>
            <span className="cal-title">{format(currentDate, 'MMMM yyyy').toUpperCase()}</span>
          </div>
        </div>
        <div className="cal-top-right">
          <ArrowLeft size={24} color="var(--text-secondary)" onClick={handlePrevMonth} style={{cursor: 'pointer'}} />
          <ArrowRight size={24} color="var(--text-secondary)" onClick={handleNextMonth} style={{cursor: 'pointer'}} />
        </div>
      </div>

      <div className="cal-content">
        <div className="cal-days-header">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
            <div key={i} className="cal-day-label">{day}</div>
          ))}
        </div>

        <div className="cal-grid">
          {emptyDays.map(i => (
            <div key={`empty-${i}`} className="cal-cell empty"></div>
          ))}
          {daysInMonth.map(date => {
            const isSelected = isSameDay(date, selectedDate);
            return (
              <div 
                key={date.toISOString()} 
                className={`cal-cell ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedDate(date)}
              >
                {format(date, 'd')}
              </div>
            );
          })}
        </div>

        <div className="cal-section">
          <h2 className="cal-section-title">MONTHLY MILESTONES</h2>
          <p className="cal-empty-text">
            No milestones set for this month. Focus on big themes here.
          </p>
        </div>

        <div className="cal-input-container">
          <input 
            type="text" 
            className="cal-input" 
            placeholder="ADD STELLAR GOAL..."
          />
        </div>

        <div className="cal-bottom-indicator">
          <div className="glow-dot"></div>
          <span>ACTIVITY GLOW</span>
        </div>
      </div>
    </div>
  );
};

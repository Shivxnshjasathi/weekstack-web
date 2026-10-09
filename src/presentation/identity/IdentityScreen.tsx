import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, MessageSquare, Bug, Smartphone, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import './IdentityScreen.css';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export const IdentityScreen: React.FC = () => {
  const navigate = useNavigate();
  const [activeTheme, setActiveTheme] = useState('obsidian');

  useEffect(() => {
    const savedTheme = localStorage.getItem('hepta_theme') || 'obsidian';
    setActiveTheme(savedTheme);
  }, []);

  const handleThemeChange = (theme: string) => {
    const applyTheme = () => {
      setActiveTheme(theme);
      localStorage.setItem('hepta_theme', theme);
      document.documentElement.className = `theme-${theme}`;
      
      const themeColors: Record<string, string> = {
        'obsidian': '#121212',
        'daylight': '#F8F9FA',
        'midnight': '#0B1121'
      };
      
      let metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (!metaThemeColor) {
        metaThemeColor = document.createElement('meta');
        metaThemeColor.setAttribute('name', 'theme-color');
        document.head.appendChild(metaThemeColor);
      }
      metaThemeColor.setAttribute('content', themeColors[theme] || '#121212');
    };

    if (!document.startViewTransition) {
      applyTheme();
    } else {
      document.startViewTransition(() => {
        applyTheme();
      });
    }
  };

  const themes = [
    { id: 'obsidian', name: 'OBSIDIAN', color: '#121212' },
    { id: 'daylight', name: 'DAYLIGHT', color: '#F8F9FA' },
    { id: 'midnight', name: 'MIDNIGHT', color: '#0B1121' }
  ];

  return (
    <div className="identity-screen">
      <div className="id-top-bar">
        <ArrowLeft size={24} color="var(--text-secondary)" onClick={() => navigate(-1)} style={{cursor: 'pointer'}} />
        <span className="id-top-title">IDENTITY</span>
        <div style={{width: 24}}></div> {/* Spacer */}
      </div>

      <motion.div 
        className="id-content"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div className="id-header" variants={itemVariants}>
          <h1 className="id-title">HEPTA</h1>
          <p className="id-subtitle">by Zincstate</p>
        </motion.div>

        <motion.div className="id-description" variants={itemVariants}>
          <p><strong>HEPTA: The Ultimate Minimalist Week Planner</strong></p>
          <p style={{ marginTop: '12px' }}>
            HEPTA is not just another to-do list; it is a philosophy for the high-performance modern professional. Designed to eliminate cognitive load and decision fatigue, HEPTA provides a strictly minimalist, unified 7-day grid that keeps your entire week in a single, seamless view.
          </p>
          <p style={{ marginTop: '12px' }}>
            No cluttered calendars. No endless horizontal scrolling. Just pure, intentional focus on what matters most.
          </p>
        </motion.div>

        <motion.div className="id-section" variants={itemVariants}>
          <h2 className="id-section-title">THE HEPTA PHILOSOPHY</h2>
          <p className="id-body-small-light" style={{ marginBottom: '24px' }}>
            We believe that productivity thrives in a 'Flow State'. HEPTA is engineered to remove distractions with a sleek, dark-mode-first aesthetic (Obsidian & Indigo) that feels premium and calming. Every interaction, from checking off a task to shifting an intention to tomorrow, is designed to be frictionless.
          </p>

          <motion.div 
            className="id-flex-row id-legal" 
            onClick={() => navigate('/onboarding')} 
            style={{ cursor: 'pointer', backgroundColor: 'rgba(var(--color-primary-accent-rgb), 0.1)', border: '1px solid rgba(var(--color-primary-accent-rgb), 0.2)' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Play size={20} color="var(--color-primary-accent)" />
            <div className="id-flex-col" style={{marginLeft: '12px'}}>
              <span className="id-label-large" style={{ color: 'var(--color-primary-accent)' }}>Explore Features</span>
              <span className="id-body-small">Watch the introduction stories again</span>
            </div>
          </motion.div>
        </motion.div>

        <motion.div className="id-section" variants={itemVariants}>
          <h2 className="id-section-title">AESTHETIC</h2>
          <div className="theme-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {themes.map(t => (
              <div 
                key={t.id} 
                className={`theme-item ${activeTheme === t.id ? 'active' : ''}`}
                onClick={() => handleThemeChange(t.id)}
              >
                <div 
                  className="theme-circle" 
                  style={{ backgroundColor: t.color, border: activeTheme === t.id ? '2px solid var(--color-primary-accent)' : '2px solid rgba(255,255,255,0.1)' }} 
                />
                <span className="theme-name">{t.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div className="id-section" variants={itemVariants}>
          <h2 className="id-section-title">THE ENGINE</h2>
          <p className="id-body-small-light" style={{ marginBottom: '24px' }}>
            HEPTA is proudly built by Zincstate. Under the hood, it is powered by modern Web technologies, ensuring it runs blazing fast and flawlessly on your device.
          </p>
          <div className="engine-grid">
            {["React", "Vite", "PWA", "Dexie DB", "Framer Motion", "CSS Variables", "Lucide Icons"].map((tech, i) => (
              <motion.div 
                key={tech} 
                className="skill-chip"
                initial={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.3 + (i * 0.05) }}
              >
                {tech.toUpperCase()}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div className="id-section" variants={itemVariants}>
          <h2 className="id-section-title">DOWNLOAD ON PLAY STORE</h2>
          <motion.div 
            className="id-flex-row id-legal" 
            onClick={() => window.open('https://play.google.com/store/apps/details?id=com.zincstate.hepta', '_blank', 'noopener,noreferrer')} 
            style={{ cursor: 'pointer' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <svg 
              width={20} 
              height={20} 
              viewBox="0 0 24 24" 
              fill="var(--color-primary-accent)"
              style={{ flexShrink: 0 }}
            >
              <path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z" />
            </svg>
            <div className="id-flex-col" style={{marginLeft: '12px'}}>
              <span className="id-label-large">Get it on Google Play</span>
              <span className="id-body-small">Download the native Android app</span>
            </div>
          </motion.div>
        </motion.div>

        <motion.div className="id-section" variants={itemVariants}>
          <h2 className="id-section-title">INDUS APP STORE</h2>
          <motion.div 
            className="id-flex-row id-legal" 
            onClick={() => window.open('https://www.indusappstore.com/apps/productivity/hepta/com.zincstate.hepta?page=details&id=com.zincstate.hepta', '_blank', 'noopener,noreferrer')} 
            style={{ cursor: 'pointer' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Smartphone size={20} color="var(--color-primary-accent)" />
            <div className="id-flex-col" style={{marginLeft: '12px'}}>
              <span className="id-label-large">Get it on Indus App Store</span>
              <span className="id-body-small">Download for Android via Indus</span>
            </div>
          </motion.div>
        </motion.div>

        <motion.div className="id-section" variants={itemVariants}>
          <h2 className="id-section-title">INSTALL ON iOS</h2>
          <div className="id-body-small-light" style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
            <p style={{ marginBottom: '8px' }}><strong style={{ color: 'var(--text-primary)' }}>1.</strong> Open this website in <strong>Safari</strong> on your iPhone or iPad.</p>
            <p style={{ marginBottom: '8px' }}><strong style={{ color: 'var(--text-primary)' }}>2.</strong> Tap the <strong>Share</strong> button at the bottom of the screen.</p>
            <p><strong style={{ color: 'var(--text-primary)' }}>3.</strong> Scroll down and select <strong>"Add to Home Screen"</strong>. HEPTA will now function exactly like a native iOS app!</p>
          </div>
        </motion.div>

        <motion.div className="id-section" style={{ borderBottom: 'none' }} variants={itemVariants}>
          <p className="id-body-small-light" style={{ fontStyle: 'italic', marginBottom: '32px' }}>
            Take control of your time, eliminate the noise, and master your week with HEPTA.
          </p>
          
          <h2 className="id-section-title">SUPPORT & LEGAL</h2>
          
          <motion.div 
            className="id-flex-row id-legal" 
            onClick={() => window.open('https://docs.google.com/forms/d/e/1FAIpQLSf06Nedq2q0U_YFDZtgf7W8PEJiyurRM88e4vK8efvfqAyUxw/viewform?usp=header', '_blank')} 
            style={{ cursor: 'pointer', marginBottom: '16px' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <MessageSquare size={20} color="var(--color-primary-accent)" />
            <div className="id-flex-col" style={{marginLeft: '12px'}}>
              <span className="id-label-large">Leave a Review</span>
              <span className="id-body-small">Share your experience and feedback</span>
            </div>
          </motion.div>

          <motion.div 
            className="id-flex-row id-legal" 
            onClick={() => window.open('https://docs.google.com/forms/d/e/1FAIpQLSdJ5Wo9FB9RaPZ2_LnK8WCwtFb5ytpIlKYLvajJKiev3jTSGw/viewform?usp=header', '_blank')} 
            style={{ cursor: 'pointer', marginBottom: '16px' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Bug size={20} color="var(--color-primary-accent)" />
            <div className="id-flex-col" style={{marginLeft: '12px'}}>
              <span className="id-label-large">Report a Bug</span>
              <span className="id-body-small">Help us fix issues and improve HEPTA</span>
            </div>
          </motion.div>

          <motion.div 
            className="id-flex-row id-legal" 
            onClick={() => navigate('/privacy')} 
            style={{ cursor: 'pointer' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ShieldAlert size={20} color="var(--color-primary-accent)" />
            <div className="id-flex-col" style={{marginLeft: '12px'}}>
              <span className="id-label-large">Privacy Policy</span>
              <span className="id-body-small">Data collection, calendar usage & policies</span>
            </div>
          </motion.div>
        </motion.div>
        
        <div style={{height: 100}}></div>
      </motion.div>
    </div>
  );
};

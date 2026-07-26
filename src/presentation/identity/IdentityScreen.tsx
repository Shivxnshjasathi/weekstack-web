import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import './IdentityScreen.css';
export const IdentityScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="identity-screen">
      <div className="id-top-bar">
        <ArrowLeft size={24} color="var(--text-secondary)" onClick={() => navigate(-1)} style={{cursor: 'pointer'}} />
        <span className="id-top-title">IDENTITY</span>
        <div style={{width: 24}}></div> {/* Spacer */}
      </div>

      <div className="id-content">
        <div className="id-header">
          <h1 className="id-title">HEPTA</h1>
          <p className="id-subtitle">by Zincstate</p>
        </div>

        <div className="id-description">
          <p><strong>HEPTA: The Ultimate Minimalist Week Planner</strong></p>
          <p style={{ marginTop: '12px' }}>
            HEPTA is not just another to-do list; it is a philosophy for the high-performance modern professional. Designed to eliminate cognitive load and decision fatigue, HEPTA provides a strictly minimalist, unified 7-day grid that keeps your entire week in a single, seamless view.
          </p>
          <p style={{ marginTop: '12px' }}>
            No cluttered calendars. No endless horizontal scrolling. Just pure, intentional focus on what matters most.
          </p>
        </div>



        <div className="id-section">
          <h2 className="id-section-title">THE HEPTA PHILOSOPHY</h2>
          <p className="id-body-small-light">
            We believe that productivity thrives in a 'Flow State'. HEPTA is engineered to remove distractions with a sleek, dark-mode-first aesthetic (Obsidian & Indigo) that feels premium and calming. Every interaction, from checking off a task to shifting an intention to tomorrow, is designed to be frictionless.
          </p>
        </div>

        <div className="id-section">
          <h2 className="id-section-title">THE ENGINE</h2>
          <p className="id-body-small-light" style={{ marginBottom: '24px' }}>
            HEPTA is proudly built by Zincstate. Under the hood, it is powered by modern Web technologies, ensuring it runs blazing fast and flawlessly on your device.
          </p>
          <div className="engine-grid">
            {["React", "Vite", "PWA", "Dexie DB", "Framer Motion", "CSS Variables", "Lucide Icons"].map(tech => (
              <div key={tech} className="skill-chip">{tech.toUpperCase()}</div>
            ))}
          </div>
        </div>

        <div className="id-section" style={{ borderBottom: 'none' }}>
          <p className="id-body-small-light" style={{ fontStyle: 'italic' }}>
            Take control of your time, eliminate the noise, and master your week with HEPTA.
          </p>
          <h2 className="id-section-title">LEGAL & COMPLIANCE</h2>
          <div className="id-flex-row id-legal" onClick={() => navigate('/privacy')} style={{ cursor: 'pointer' }}>
            <ShieldAlert size={20} color="var(--color-primary-accent)" />
            <div className="id-flex-col" style={{marginLeft: '12px'}}>
              <span className="id-label-large">Privacy Policy</span>
              <span className="id-body-small">Data collection, calendar usage & policies</span>
            </div>
          </div>
        </div>
        
        <div style={{height: 100}}></div>
      </div>
    </div>
  );
};

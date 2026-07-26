import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import '../identity/IdentityScreen.css'; // Reusing identity screen styles

export const PrivacyPolicyScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="identity-screen">
      <div className="id-top-bar">
        <ArrowLeft size={24} color="var(--text-secondary)" onClick={() => navigate(-1)} style={{cursor: 'pointer'}} />
        <span className="id-top-title">PRIVACY POLICY</span>
        <div style={{width: 24}}></div>
      </div>

      <div className="id-content">
        <div className="id-header">
          <h1 className="id-title">PRIVACY</h1>
          <p className="id-subtitle">Data collection & policies</p>
        </div>

        <div className="id-description">
          <p>
            HEPTA is designed with privacy at its core. Your data belongs to you.
          </p>
        </div>

        <div className="id-section">
          <h2 className="id-section-title">DATA STORAGE</h2>
          <p className="id-body-small-light">
            All tasks, intentions, and analytics are stored locally on your device using IndexedDB. We do not transmit your tasks to any external servers. Your week remains entirely yours.
          </p>
        </div>

        <div className="id-section">
          <h2 className="id-section-title">CALENDAR INTEGRATION</h2>
          <p className="id-body-small-light">
            If you grant calendar permissions, HEPTA only reads your calendar events locally to display them in your timeline. We do not store, modify, or transmit your calendar data.
          </p>
        </div>
        
        <div className="id-section">
          <h2 className="id-section-title">BIOMETRIC DATA</h2>
          <p className="id-body-small-light">
            The Biometric Vault utilizes your device's native authentication (Face ID / Fingerprint). We do not have access to your biometric data.
          </p>
        </div>

        <div style={{height: 100}}></div>
      </div>
    </div>
  );
};

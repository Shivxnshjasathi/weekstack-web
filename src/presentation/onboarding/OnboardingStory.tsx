import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './OnboardingStory.css';

import v1 from '../../assets/v1.mp4';
import v2 from '../../assets/v2.mp4';
import v3 from '../../assets/v3.mp4';

const VIDEOS = [v1, v2, v3];

export const OnboardingStory: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Mark as seen immediately so they don't get trapped if they reload
  useEffect(() => {
    localStorage.setItem('hasSeenOnboarding', 'true');
  }, []);

  const handleFinish = () => {
    navigate('/');
  };

  const handleNext = () => {
    if (currentIndex < VIDEOS.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setProgress(0);
      setIsVideoLoaded(false);
      setVideoError(false);
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setProgress(0);
      setIsVideoLoaded(false);
      setVideoError(false);
    } else {
      if (videoRef.current) videoRef.current.currentTime = 0;
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration;
      if (total > 0) {
        setProgress((current / total) * 100);
      }
    }
  };

  const handleError = () => {
    console.error("Video failed to load or play.");
    setVideoError(true);
  };

  return (
    <motion.div 
      className="onboarding-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="story-progress-container">
        {VIDEOS.map((_, idx) => {
          let width = '0%';
          if (idx < currentIndex) width = '100%';
          else if (idx === currentIndex) width = `${progress}%`;

          return (
            <div key={idx} className="story-progress-segment">
              <div className="story-progress-bar" style={{ width }} />
            </div>
          );
        })}
      </div>

      <div className="story-header">
        <span className="story-title">Welcome to HEPTA</span>
        <button className="story-skip-btn" onClick={handleFinish}>
          Skip
        </button>
      </div>

      <div className="story-tap-zone-left" onClick={handlePrev} />
      <div className="story-tap-zone-right" onClick={handleNext} />

      {!isVideoLoaded && !videoError && (
        <div className="story-loading">LOADING...</div>
      )}
      
      {videoError && (
        <div className="story-loading" style={{textAlign: 'center', padding: 24}}>
          Oops! Video {currentIndex + 1} could not be loaded.<br/>
          <br/>
          <button className="story-skip-btn" onClick={handleFinish}>Enter App</button>
        </div>
      )}

      <video
        key={`bg-${VIDEOS[currentIndex]}`}
        className="onboarding-video-blur"
        src={VIDEOS[currentIndex]}
        autoPlay
        playsInline
        muted
        loop
        style={{ opacity: isVideoLoaded ? 0.6 : 0, transition: 'opacity 0.3s' }}
      />

      <video
        key={VIDEOS[currentIndex]}
        ref={videoRef}
        className="onboarding-video"
        src={VIDEOS[currentIndex]}
        autoPlay
        playsInline
        muted
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleNext}
        onCanPlay={() => {
          setIsVideoLoaded(true);
          videoRef.current?.play().catch(console.error);
        }}
        onError={handleError}
        style={{ opacity: isVideoLoaded ? 1 : 0, transition: 'opacity 0.3s' }}
      />
    </motion.div>
  );
};

import React, { Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'

const HomeScreen = React.lazy(() => import('./presentation/home/HomeScreen').then(m => ({ default: m.HomeScreen })))
const IdentityScreen = React.lazy(() => import('./presentation/identity/IdentityScreen').then(m => ({ default: m.IdentityScreen })))
const CalendarScreen = React.lazy(() => import('./presentation/calendar/CalendarScreen').then(m => ({ default: m.CalendarScreen })))
const NotesScreen = React.lazy(() => import('./presentation/notes/NotesScreen').then(m => ({ default: m.NotesScreen })))
const PrivacyPolicyScreen = React.lazy(() => import('./presentation/about/PrivacyPolicyScreen').then(m => ({ default: m.PrivacyPolicyScreen })))
const OnboardingStory = React.lazy(() => import('./presentation/onboarding/OnboardingStory').then(m => ({ default: m.OnboardingStory })))

const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98, y: 10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.98, y: -10 }}
    transition={{ type: "spring", stiffness: 300, damping: 25, mass: 0.8 }}
    style={{ width: '100%', height: '100dvh', display: 'flex', flexDirection: 'column' }}
  >
    {children}
  </motion.div>
)

import { Navigate } from 'react-router-dom'


const AnimatedRoutes = () => {
  const location = useLocation()
  const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding') === 'true';

  if (!hasSeenOnboarding && location.pathname !== '/onboarding' && location.pathname !== '/privacy') {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={
        <div style={{ display: 'flex', flex: 1, justifyContent: 'center', alignItems: 'center', height: '100dvh' }}>
          <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }} style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--color-primary-accent)' }} />
        </div>
      }>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageWrapper><HomeScreen /></PageWrapper>} />
          <Route path="/onboarding" element={<OnboardingStory />} />
          <Route path="/identity" element={<PageWrapper><IdentityScreen /></PageWrapper>} />
          <Route path="/calendar" element={<PageWrapper><CalendarScreen /></PageWrapper>} />
          <Route path="/notes" element={<PageWrapper><NotesScreen /></PageWrapper>} />
          <Route path="/notes/:date" element={<PageWrapper><NotesScreen /></PageWrapper>} />
          <Route path="/privacy" element={<PageWrapper><PrivacyPolicyScreen /></PageWrapper>} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  )
}

import { Analytics } from '@vercel/analytics/react'
import { AmbientBackground } from './presentation/common/components/AmbientBackground'

function App() {
  return (
    <Router>
      <AmbientBackground />
      <div className="grain-overlay" />
      <div className="desktop-popup glass">
        📱 For the best experience, please use a smartphone.
      </div>
      <AnimatedRoutes />
      <Analytics />
    </Router>
  )
}

export default App

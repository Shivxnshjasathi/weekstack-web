import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { HomeScreen } from './presentation/home/HomeScreen'
import { IdentityScreen } from './presentation/identity/IdentityScreen'
import { CalendarScreen } from './presentation/calendar/CalendarScreen'
import { NotesScreen } from './presentation/notes/NotesScreen'
import { PrivacyPolicyScreen } from './presentation/about/PrivacyPolicyScreen'

const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -15 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
)

const AnimatedRoutes = () => {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><HomeScreen /></PageWrapper>} />
        <Route path="/identity" element={<PageWrapper><IdentityScreen /></PageWrapper>} />
        <Route path="/calendar" element={<PageWrapper><CalendarScreen /></PageWrapper>} />
        <Route path="/notes" element={<PageWrapper><NotesScreen /></PageWrapper>} />
        <Route path="/notes/:date" element={<PageWrapper><NotesScreen /></PageWrapper>} />
        <Route path="/privacy" element={<PageWrapper><PrivacyPolicyScreen /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  )
}

function App() {
  return (
    <Router>
      <AnimatedRoutes />
    </Router>
  )
}

export default App


import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { HomeScreen } from './presentation/home/HomeScreen'
import { IdentityScreen } from './presentation/identity/IdentityScreen'
import { CalendarScreen } from './presentation/calendar/CalendarScreen'
import { PrivacyPolicyScreen } from './presentation/about/PrivacyPolicyScreen'

function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/identity" element={<IdentityScreen />} />
        <Route path="/calendar" element={<CalendarScreen />} />
        <Route path="/privacy" element={<PrivacyPolicyScreen />} />
      </Routes>
    </Router>
  )
}

export default App

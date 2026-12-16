import { Routes, Route, Navigate } from 'react-router'
import JourneyLayout from './pages/JourneyLayout'
import FinancesPage from './pages/FinancesPage'
import DestinationsPage from './pages/LocationsPage'
import ResultsPage from './pages/ResultsPage'
import DemoPage from './pages/DemoPage'

function App() {

  // index just means the path='/' i.e. when we visit the page
  // replace:
  // our browser has a history stack of urls we visit
  // replace replaces our stack entry with /finances rather than /

  // journey layout is essentialy our mapper with the steps / bar at the top and the navigation buttons at the bottom
  return (
    <Routes>
      <Route element={<JourneyLayout />}>
        <Route index element={<Navigate to="/finances" replace />} /> 
        <Route path="/finances" element={<FinancesPage />} />
        <Route path="/destinations" element={<DestinationsPage />} />
        <Route path="/results" element={<ResultsPage />} />
      </Route>
      <Route path="/demo" element={<DemoPage />} />
    </Routes>
      
  )
}

export default App

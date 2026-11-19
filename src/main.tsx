import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './context/Authcontext'
import { JobProvider } from './context/JobContext'
import { ApplicationProvider } from './context/ApplicationContext'


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <JobProvider>
        <ApplicationProvider>
          <App />
        </ApplicationProvider>
      </JobProvider>
    </AuthProvider>
 
  </StrictMode>,
)

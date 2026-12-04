import { useEffect, useRef, useState } from 'react'

import AppHeader from './components/AppHeader'
import { useGoogleSignIn } from './hooks/useGoogleSignIn'
import CustomerScreen from './screens/CustomerScreen'
import ManagerScreen from './screens/ManagerScreen'
import RoleSelectionScreen from './screens/RoleSelectionScreen'
import SignInScreen from './screens/SignInScreen'
import type { AppScreen } from './types'
import './App.css'

function App() {
  const [screen, setScreen] = useState<AppScreen>('signin')
  const mainContentRef = useRef<HTMLDivElement>(null)
  const auth = useGoogleSignIn(screen, setScreen)

  useEffect(() => {
    mainContentRef.current?.querySelector<HTMLElement>('main h1')?.focus()
  }, [screen])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <AppHeader signedIn={auth.profile !== null} onSignOut={auth.signOut} />
      <div id="main-content" ref={mainContentRef} tabIndex={-1}>
        {screen === 'signin' && (
          <SignInScreen clientId={auth.clientId} loading={auth.loading} error={auth.error} />
        )}
        {screen === 'role' && (
          <RoleSelectionScreen
            profile={auth.profile}
            loading={auth.loading}
            error={auth.error}
            onChooseRole={(role) => { void auth.chooseRole(role) }}
          />
        )}
        {screen === 'customer' && <CustomerScreen profile={auth.profile} />}
        {screen === 'manager' && <ManagerScreen profile={auth.profile} />}
      </div>
    </div>
  )
}

export default App

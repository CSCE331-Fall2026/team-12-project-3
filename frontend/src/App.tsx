import { useEffect, useRef, useState } from 'react'

import AppHeader from './components/AppHeader'
import { useGoogleSignIn } from './hooks/useGoogleSignIn'
import CustomerScreen from './screens/CustomerScreen'
import ManagerScreen from './screens/ManagerScreen'
import RoleSelectionScreen from './screens/RoleSelectionScreen'
import SignInScreen from './screens/SignInScreen'
import type { AppScreen } from './types'
import { isLanguage, LanguageContext, translate, type Language } from './i18n'
import './App.css'

/**
 * Application shell for the Panda Express kiosk.
 *
 * Owns the active screen, the selected language, and the signed-in session. The screen changes as
 * the user signs in and chooses a role, and language changes are remembered across visits. Provides
 * the language context and shared header to every screen.
 *
 * @component
 * @category Screens
 * @returns {JSX.Element} The application shell containing the active screen.
 * @example
 * createRoot(root).render(<App />)
 */
function App() {
  const [screen, setScreen] = useState<AppScreen>('signin')
  const [language, setLanguage] = useState<Language>(() => {
    const saved = window.localStorage.getItem('order-language')
    return isLanguage(saved) ? saved : 'en'
  })
  const mainContentRef = useRef<HTMLDivElement>(null)
  const auth = useGoogleSignIn(screen, setScreen)

  useEffect(() => {
    mainContentRef.current?.querySelector<HTMLElement>('main h1')?.focus()
  }, [screen])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  /**
   * Applies a new display language and remembers it for the next visit.
   *
   * @param {Language} next - Language chosen by the user.
   */
  const changeLanguage = (next: Language) => {
    setLanguage(next)
    window.localStorage.setItem('order-language', next)
  }

  return (
    <LanguageContext.Provider value={language}>
    <div className="app-shell" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
      <a className="skip-link" href="#main-content">{translate(language, 'skipMain')}</a>
      <AppHeader signedIn={auth.profile !== null} onSignOut={auth.signOut}
        showLanguage={screen === 'customer' || screen === 'signin'} language={language} onLanguageChange={changeLanguage} />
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
    </LanguageContext.Provider>
  )
}

export default App

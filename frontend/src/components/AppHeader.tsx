import { supportedLanguages, translate, useLanguage, type Language } from '../i18n'

type AppHeaderProps = {
  signedIn: boolean
  onSignOut: () => void
  showLanguage: boolean
  language: Language
  onLanguageChange: (language: Language) => void
}

export default function AppHeader({ signedIn, onSignOut, showLanguage, language, onLanguageChange }: AppHeaderProps) {
  const currentLanguage = useLanguage()
  return (
    <header className="topbar">
      <button
        className="brand brand-button"
        type="button"
        onClick={onSignOut}
        aria-label={translate(currentLanguage, signedIn ? 'signOutReturn' : 'returnSignIn')}
      >
        <span className="brand-wordmark"><strong>PANDA</strong><b>EXPRESS</b></span>
      </button>
      <span className="topbar-note">{translate(currentLanguage, 'headerFresh')}</span>
      {showLanguage && (
        <label className="language-picker">
          <span className="sr-only">{translate(currentLanguage, 'language')}</span>
          <select aria-label={translate(currentLanguage, 'language')} value={language}
            onChange={(event) => onLanguageChange(event.target.value as Language)}>
            {supportedLanguages.map(({ code, name }) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </label>
      )}
      {signedIn && (
        <button className="signout" type="button" onClick={onSignOut}>
          {translate(currentLanguage, 'signOut')}
        </button>
      )}
    </header>
  )
}

import StepIndicator from '../components/StepIndicator'
import { translate, useLanguage } from '../i18n'

type SignInScreenProps = {
  clientId?: string
  loading: boolean
  error: string
}

/**
 * Welcome screen where a customer or manager signs in with Google.
 *
 * Renders the Google sign-in button when a client ID is configured; otherwise it explains how to
 * configure sign-in. Announces account-check progress and sign-in errors.
 *
 * @component
 * @category Screens
 * @param {Object} props - Component props.
 * @param {string} [props.clientId] - Google OAuth client ID used to render the sign-in button.
 * @param {boolean} props.loading - Whether the account is being checked after sign-in.
 * @param {string} props.error - Error message to announce; empty when there is no error.
 * @returns {JSX.Element} The sign-in screen.
 */
export default function SignInScreen({ clientId, loading, error }: SignInScreenProps) {
  const language = useLanguage()
  return (
    <main className="auth-layout">
      <section className="welcome-panel">
        <div>
          <div className="eyebrow">Panda Express</div>
          <h1 tabIndex={-1}>{translate(language, 'signInTagline')}</h1>
          <p>{translate(language, 'signInIntro')}</p>
        </div>
        <div className="bowl-art" aria-hidden="true">
          <span>〰</span>
          <div />
        </div>
        <small>{translate(language, 'freshlyPrepared')}</small>
      </section>
      <section className="auth-panel">
        <StepIndicator activeSteps={1} />
        <h2>{translate(language, 'signInWelcome')}</h2>
        <p className="muted">{translate(language, 'signInGoogle')}</p>
        {clientId ? (
          <div id="google-button" className="google-mount" role="group" aria-label={translate(language, 'signInGoogle')} />
        ) : (
          <div className="setup-notice" role="status">
            {translate(language, 'googleSetup')} <code>VITE_GOOGLE_CLIENT_ID</code> {language === 'es' ? 'en el entorno del frontend.' : 'in the frontend environment.'}
          </div>
        )}
        {loading && <p className="muted" role="status">{translate(language, 'checkingAccount')}</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
        <p className="auth-foot">{translate(language, 'secureSignIn')}</p>
      </section>
    </main>
  )
}

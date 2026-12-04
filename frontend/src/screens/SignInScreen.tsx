import StepIndicator from '../components/StepIndicator'
import { translate, useLanguage } from '../i18n'

type SignInScreenProps = {
  clientId?: string
  loading: boolean
  error: string
}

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

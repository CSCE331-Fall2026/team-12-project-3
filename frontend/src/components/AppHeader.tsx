type AppHeaderProps = {
  signedIn: boolean
  onSignOut: () => void
}

export default function AppHeader({ signedIn, onSignOut }: AppHeaderProps) {
  return (
    <header className="topbar">
      <button
        className="brand brand-button"
        type="button"
        onClick={onSignOut}
        aria-label={signedIn ? 'Sign out and return to sign-in screen' : 'Return to sign-in screen'}
      >
        <span className="brand-wordmark"><strong>PANDA</strong><b>EXPRESS</b></span>
      </button>
      <span className="topbar-note">FRESHLY MADE</span>
      {signedIn && (
        <button className="signout" type="button" onClick={onSignOut}>
          Sign out
        </button>
      )}
    </header>
  )
}

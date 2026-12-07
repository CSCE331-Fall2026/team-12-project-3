import StepIndicator from '../components/StepIndicator'
import type { GoogleProfile, UserRole } from '../types'

type RoleSelectionScreenProps = {
  profile: GoogleProfile | null
  loading: boolean
  error: string
  onChooseRole: (role: UserRole) => void
}

/**
 * One-time screen where a new user chooses how they will use the application.
 *
 * The choice is saved to the user's account and opens the matching customer or manager experience.
 * Choice buttons are disabled while the role is being saved, and saving errors are announced.
 *
 * @component
 * @category Screens
 * @param {Object} props - Component props.
 * @param {GoogleProfile | null} props.profile - Signed-in user whose role is being chosen.
 * @param {boolean} props.loading - Whether the role is being saved.
 * @param {string} props.error - Error message to announce; empty when there is no error.
 * @param {Function} props.onChooseRole - Called when the user selects a role.
 * @returns {JSX.Element} The role selection screen.
 */
export default function RoleSelectionScreen({
  profile,
  loading,
  error,
  onChooseRole,
}: RoleSelectionScreenProps) {
  return (
    <main className="role-layout">
      <div className="role-content">
        <StepIndicator activeSteps={2} />
        <div className="eyebrow orange">One quick step</div>
        <h1 tabIndex={-1}>How will you use<br />Panda Express?</h1>
        <p className="muted">
          Choose a role for <strong>{profile?.email}</strong>. This is saved to your account.
        </p>
        <div className="role-options">
          <button
            className="role-option"
            type="button"
            onClick={() => onChooseRole('CUSTOMER')}
            disabled={loading}
          >
            <span className="role-symbol" aria-hidden="true">◉</span>
            <strong>Customer</strong>
            <span>Browse menu and place orders</span>
          </button>
          <button
            className="role-option"
            type="button"
            onClick={() => onChooseRole('MANAGER')}
            disabled={loading}
          >
            <span className="role-symbol" aria-hidden="true">▦</span>
            <strong>Manager</strong>
            <span>Track stock and restock needs</span>
          </button>
        </div>
        {loading && <p className="muted" role="status">Saving your role…</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
      </div>
    </main>
  )
}

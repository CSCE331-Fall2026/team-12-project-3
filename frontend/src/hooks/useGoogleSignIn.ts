import { useCallback, useEffect, useState } from 'react'

import { createUser, lookupRole, profileFromCredential } from '../api/auth'
import type { AppScreen, GoogleCredential, GoogleProfile, UserRole } from '../types'

const googleButtonOptions: Record<string, string> = {
  theme: 'outline',
  size: 'large',
  shape: 'rectangular',
  text: 'continue_with',
  width: '320',
}

/**
 * Chooses the screen that follows a successful sign-in for a role.
 *
 * @private
 * @param {UserRole | null} role - Saved role, or `null` when the user has no account yet.
 * @returns {AppScreen} The next screen to show.
 */
function screenForRole(role: UserRole | null): AppScreen {
  if (role === null) return 'role'
  return role === 'MANAGER' ? 'manager' : 'customer'
}

/**
 * Manages Google sign-in and the current user's session.
 *
 * Renders the Google sign-in button on the sign-in screen and handles the credential callback:
 * the user's profile is read from Google, their saved role is looked up, and the app moves to the
 * matching screen. New users are sent to role selection, where `chooseRole` creates their account.
 *
 * @category Authentication hooks
 * @param {AppScreen} screen - Screen currently displayed by the app.
 * @param {Function} setScreen - Sets the screen shown by the app.
 * @returns {Object} Session state and actions.
 * @returns {GoogleProfile | null} return.profile - Signed-in user, or `null` when signed out.
 * @returns {boolean} return.loading - Whether account lookup or role saving is in progress.
 * @returns {string} return.error - User-facing error message; empty when there is no error.
 * @returns {Function} return.setError - Replaces the current error message.
 * @returns {Function} return.handleCredential - Completes sign-in
 *   for a Google credential.
 * @returns {Function} return.chooseRole - Saves the chosen role for the signed-in user.
 * @returns {Function} return.signOut - Clears the session and returns to the sign-in screen.
 * @returns {string | undefined} return.clientId - Configured Google OAuth client ID, if any.
 * @example
 * const auth = useGoogleSignIn(screen, setScreen)
 * if (auth.profile) console.log(`Signed in as ${auth.profile.email}`)
 */
export function useGoogleSignIn(screen: AppScreen, setScreen: (screen: AppScreen) => void) {
  const [profile, setProfile] = useState<GoogleProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  const handleCredential = useCallback(async ({ credential }: GoogleCredential) => {
    setLoading(true)
    setError('')
    try {
      const nextProfile = profileFromCredential(credential)
      setProfile(nextProfile)
      const role = await lookupRole(nextProfile.email)
      setScreen(screenForRole(role))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Sign-in could not be completed.')
    } finally {
      setLoading(false)
    }
  }, [setScreen])

  useEffect(() => {
    if (screen !== 'signin' || !clientId) return

    /**
     * Renders the Google sign-in button once its script and mount element are ready.
     *
     * @private
     * @returns {boolean} `true` when the button was rendered and no script listener is needed.
     */
    const renderGoogleButton = () => {
      const mount = document.getElementById('google-button')
      if (!mount || !window.google || !clientId) return false
      mount.replaceChildren()
      window.google.accounts.id.initialize({ client_id: clientId, callback: handleCredential })
      window.google.accounts.id.renderButton(mount, {
        ...googleButtonOptions,
        width: String(Math.min(320, mount.clientWidth)),
      })
      return true
    }

    if (renderGoogleButton()) return
    const existing = document.querySelector<HTMLScriptElement>('script[data-google-identity]')
    const script = existing ?? document.createElement('script')
    if (!existing) {
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.dataset.googleIdentity = 'true'
      document.head.append(script)
    }
    script.addEventListener('load', renderGoogleButton)
    return () => script.removeEventListener('load', renderGoogleButton)
  }, [clientId, handleCredential, screen, setScreen])

  /**
   * Saves the chosen role for the signed-in user and opens the matching experience.
   *
   * Does nothing when no user is signed in. Reports failures through the hook's `error` value.
   *
   * @param {UserRole} selectedRole - Role chosen by the user.
   * @returns {Promise<void>} Resolves when saving has finished, successfully or not.
   */
  const chooseRole = async (selectedRole: UserRole) => {
    if (!profile) return

    setLoading(true)
    setError('')
    try {
      await createUser(profile, selectedRole)
      setScreen(screenForRole(selectedRole))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Your role could not be saved.')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Clears the signed-in user and returns the application to the sign-in screen.
   */
  const signOut = () => {
    setProfile(null)
    setScreen('signin')
    setError('')
  }

  return {
    profile,
    loading,
    error,
    setError,
    handleCredential,
    chooseRole,
    signOut,
    clientId,
  }
}

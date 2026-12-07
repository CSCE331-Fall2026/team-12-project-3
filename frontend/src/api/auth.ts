import type { GoogleProfile, UserRole } from '../types'
import { apiFetch } from './client'

/**
 * Reads the signed-in user's identity from a Google sign-in credential.
 *
 * @category Authentication API
 * @param {string} credential - Google Identity Services credential returned after sign-in.
 * @returns {GoogleProfile} The user's email address and stable Google account ID.
 * @throws {Error} When the credential is malformed or does not include an email and account ID.
 */
export function profileFromCredential(credential: string): GoogleProfile {
  const payload = credential.split('.')[1]
  if (!payload) {
    throw new Error('Google returned an invalid sign-in response.')
  }

  const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
  const decoded = JSON.parse(window.atob(normalized)) as { email?: string; sub?: string }

  if (!decoded.email || !decoded.sub) {
    throw new Error('Google did not provide an email and account ID.')
  }

  return { email: decoded.email, googleId: decoded.sub }
}

/**
 * Interprets a role lookup response.
 *
 * @private
 * @param {Response} response - Successful response from the role lookup request.
 * @returns {Promise<UserRole>} The account's role.
 * @throws {Error} When the response does not describe a supported role.
 */
async function readRole(response: Response): Promise<UserRole> {
  const value = await response.json() as string | { role?: string; displayName?: string }
  const role = typeof value === 'string' ? value : value.role ?? value.displayName
  const normalizedRole = role?.toUpperCase()

  if (normalizedRole !== 'CUSTOMER' && normalizedRole !== 'MANAGER') {
    throw new Error('The account returned an unknown role.')
  }

  return normalizedRole
}

/**
 * Looks up the role saved for an account email address.
 *
 * @category Authentication API
 * @param {string} email - Email address associated with the account.
 * @returns {Promise<UserRole | null>} The saved role, or `null` when no account exists for the email.
 * @throws {Error} When the lookup request fails, including HTTP status details for diagnostics.
 */
export async function lookupRole(email: string): Promise<UserRole | null> {
  const response = await apiFetch('/auth/role/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  if (response.ok) return readRole(response)
  if (response.status === 404) return null

  const detail = (await response.text()).trim().slice(0, 220)
  const message = detail
    ? `Role lookup failed (HTTP ${response.status}): ${detail}`
    : `Role lookup failed (HTTP ${response.status} ${response.statusText}). ` +
      'Check that the backend and database are running.'
  throw new Error(message)
}

/**
 * Creates an account for a signed-in Google user with the chosen role.
 *
 * Call this once for users who do not yet have an account; role changes for existing users are not supported here.
 *
 * @category Authentication API
 * @param {GoogleProfile} profile - Identity returned by Google sign-in.
 * @param {UserRole} role - Role the user chose: `CUSTOMER` or `MANAGER`.
 * @returns {Promise<void>} Resolves when the account has been saved.
 * @throws {Error} When the account could not be saved; the message is suitable for display to the user.
 */
export async function createUser(profile: GoogleProfile, role: UserRole) {
  const response = await apiFetch('/auth/newuser', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...profile, role }),
  })
  if (!response.ok) {
    const detail = await response.text()
    throw new Error(detail || 'Your role could not be saved.')
  }
}

import { ROLES } from '../../../src/shared/access.js';
import { roleLabel } from '../../../src/shared/labels.js';

/** Roles offered by the single sign-in page: the patient portal plus the three back office roles. */
export const PATIENT_ROLE = 'Patient';
export const LOGIN_ROLES = Object.freeze([PATIENT_ROLE, ...ROLES]);

export const isLoginRole = (value) => LOGIN_ROLES.includes(value);

export const loginRoleLabel = (role) => (role === PATIENT_ROLE ? 'Bemor' : roleLabel(role));

/** Role selected when the page opens: the role of the address, then ?role=, then Patient. */
export function initialRole({ routeRole, query }) {
  if (isLoginRole(routeRole)) return routeRole;
  const requested = query?.get('role');
  return isLoginRole(requested) ? requested : PATIENT_ROLE;
}

/** Only same-site paths may follow a sign-in; anything else (other sites, protocol-relative) falls back. */
export function safeNext(next, fallback) {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : fallback;
}

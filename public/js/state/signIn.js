import { PATIENT_ROLE, isLoginRole, safeNext } from './loginRole.js';

/** One strategy per kind of account; adding a role kind means adding a strategy, not editing the others. */
const STRATEGIES = {
  patient: async ({ email, password, next }, post) => {
    const { patient } = await post('/api/patient/login', { email, password });
    return { patient, staff: null, destination: safeNext(next, '/my-appointments') };
  },
  staff: async ({ role, email, password }, post) => {
    // The server checks the role against the account and answers with the generic login error on a mismatch.
    const { user, redirect } = await post('/api/staff/login', { email, password, role });
    return { patient: null, staff: user, destination: redirect };
  },
};

/**
 * Signs in as the selected role through the matching API.
 * Resolves `{ patient, staff, destination }`; rejects with the API error (message shown on the form).
 */
export function signIn(input, post) {
  if (!isLoginRole(input.role)) return Promise.reject(new Error('Unknown role'));
  return STRATEGIES[input.role === PATIENT_ROLE ? 'patient' : 'staff'](input, post);
}

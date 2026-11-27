import { ROLES } from '../shared/access.js';
import { ConflictError, ForbiddenError, LockedError, NotFoundError, UnauthorizedError, ValidationError } from '../domain/errors.js';

export const PATIENT_COOKIE = 'cb_patient';
export const STAFF_COOKIE = 'cb_staff';
export const STAFF_ROLE_HEADER = 'x-staff-role';

/**
 * Cookie that holds the session of one staff role. A browser keeps one cookie jar for all its tabs, so one shared
 * cookie let the last login replace the others. One cookie per role lets Admin, Receptionist and Doctor stay signed in
 * together. Returns null for a role the app does not know, so a header can never pick an arbitrary cookie name.
 */
export function staffRoleCookie(role) {
  return ROLES.includes(role) ? `${STAFF_COOKIE}_${role.toLowerCase()}` : null;
}

/**
 * Finds the staff session token of a request. A tab names its role in the X-Staff-Role header and gets that role's
 * session. Without the header (API clients, a tab that has not signed in yet) the cookie of the latest login is used.
 */
export function staffTokenOf(req) {
  const cookies = parseCookies(req.headers.cookie);
  const roleCookie = staffRoleCookie(req.get(STAFF_ROLE_HEADER));
  return roleCookie ? cookies[roleCookie] : cookies[STAFF_COOKIE];
}

export function parseCookies(header = '') {
  const cookies = {};
  for (const part of String(header).split(';')) {
    const index = part.indexOf('=');
    if (index > 0) cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return cookies;
}

export function setCookie(res, name, value) {
  res.append('Set-Cookie', `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax`);
}
export function clearCookie(res, name) {
  res.append('Set-Cookie', `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

/** Lets route handlers throw (sync or async); errors go to the error middleware. */
export const wrap = (handler) => (req, res, next) => {
  Promise.resolve()
    .then(() => handler(req, res))
    .catch(next);
};

/** Maps domain errors to HTTP status codes and JSON bodies. */
export function toHttpError(error) {
  if (error instanceof ValidationError) return { status: 400, body: { error: error.message, fields: error.fields } };
  if (error instanceof UnauthorizedError) return { status: 401, body: { error: error.message, expired: error.expired } };
  if (error instanceof ForbiddenError) return { status: 403, body: { error: error.message } };
  if (error instanceof NotFoundError) return { status: 404, body: { error: error.message } };
  if (error instanceof ConflictError) return { status: 409, body: { error: error.message, details: error.details } };
  if (error instanceof LockedError) return { status: 429, body: { error: error.message } };
  if (error?.type === 'entity.parse.failed') return { status: 400, body: { error: 'Soʻrov matni yaroqli JSON emas' } };
  return { status: 500, body: { error: 'Xatolik yuz berdi' } };
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, _req, res, _next) {
  const { status, body } = toHttpError(error);
  if (status === 500) console.error(error);
  res.status(status).json(body);
}

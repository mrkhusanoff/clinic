const ROLE_KEY = 'cb_staff_role';
const store = () => (typeof sessionStorage === 'undefined' ? null : sessionStorage);

/**
 * The staff role this tab signed in as. sessionStorage is per tab, so each tab keeps its own role while the browser
 * holds one session cookie per role. The server uses the role to pick the right cookie.
 */
export const staffRole = {
  get: () => store()?.getItem(ROLE_KEY) ?? null,
  set: (role) => store()?.setItem(ROLE_KEY, role),
  clear: () => store()?.removeItem(ROLE_KEY),
};

/** Thin fetch wrapper for the ClinicBook API. Errors carry status and the parsed JSON body. */
export async function request(method, url, body, fetchFn = fetch) {
  const response = await fetchFn(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(staffRole.get() ? { 'X-Staff-Role': staffRole.get() } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Soʻrov bajarilmadi');
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}
export const get = (url) => request('GET', url);
export const post = (url, body = {}) => request('POST', url, body);
export const put = (url, body = {}) => request('PUT', url, body);

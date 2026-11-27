import { LOGIN_ROLES, PATIENT_ROLE, loginRoleLabel } from '../state/loginRole.js';
import { alertBox, esc } from './common.js';

/** The single sign-in page: pick a role, then enter email and password. */
export function renderLoginPage({ role = PATIENT_ROLE, message = '', email = '' }) {
  const options = LOGIN_ROLES.map((r) => `<option value="${esc(r)}"${r === role ? ' selected' : ''}>${esc(loginRoleLabel(r))}</option>`).join('');
  return `<main><h1>Kirish</h1>${alertBox(message)}
    <form id="login" class="card" novalidate>
      <label>Rol<select id="role" name="role">${options}</select></label>
      <label>Email<input id="email" name="email" type="email" value="${esc(email)}" /></label>
      <label>Parol<input id="password" name="password" type="password" /></label>
      <button type="submit">Kirish</button>${role === PATIENT_ROLE ? ' <a href="/register">Hisob yaratish</a>' : ''}
    </form></main>`;
}

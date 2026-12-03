import { LOGIN_ROLES, PATIENT_ROLE, loginRoleLabel } from '../state/loginRole.js';
import { alertBox, esc } from './common.js';

/** The single sign-in page: pick a role, then enter email and password. */
export function renderLoginPage({ role = PATIENT_ROLE, message = '', email = '' }) {
  const options = LOGIN_ROLES.map((r) => `<option value="${esc(r)}"${r === role ? ' selected' : ''}>${esc(loginRoleLabel(r))}</option>`).join('');
  const isPatient = role === PATIENT_ROLE;
  return `<main class="login-page">
    <section class="login-card card">
      <div class="login-head">
        <div class="login-logo" aria-hidden="true">CB</div>
        <h1>Kirish</h1>
        <p class="note">Hisobingizga kirish uchun rolni tanlang va ma'lumotlaringizni kiriting.</p>
      </div>
      ${alertBox(message)}
      <form id="login" class="login-form" novalidate>
        <label class="field">Rol<select id="role" name="role">${options}</select></label>
        <label class="field">Email<input id="email" name="email" type="email" autocomplete="username" placeholder="ism@misol.uz" value="${esc(email)}" /></label>
        <label class="field">Parol<input id="password" name="password" type="password" autocomplete="current-password" placeholder="Parolingiz" /></label>
        <button type="submit" class="login-submit">Kirish</button>
      </form>
      ${isPatient ? `<p class="login-alt">Hisobingiz yo'qmi? <a href="/register">Hisob yaratish</a></p>` : ''}
    </section>
  </main>`;
}

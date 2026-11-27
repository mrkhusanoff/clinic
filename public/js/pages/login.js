import { post, staffRole } from '../api.js';
import { initialRole } from '../state/loginRole.js';
import { signIn } from '../state/signIn.js';
import { renderPatientHeader } from '../views/common.js';
import { renderLoginPage } from '../views/login.js';
import { mount, setHandlers } from '../ui.js';

/** The single sign-in page for patients and staff. DOM glue only; the rules live in state/ and the server. */
export function createLoginPage({ app, go }) {
  return function login({ routeRole, query }) {
    const notice = sessionStorage.getItem('cb_notice') ?? '';
    sessionStorage.removeItem('cb_notice');
    const draw = ({ role, message = '', email = '' }) => {
      mount(renderPatientHeader({ patient: app.patient, path: '/login' }) + renderLoginPage({ role, message, email }));
      setHandlers({
        change: {
          // Switching role keeps the typed email and clears the password and any old message.
          role: (select) => draw({ role: select.value, email: document.getElementById('email').value }),
        },
        submit: {
          login: async (form) => {
            const { role, email, password } = Object.fromEntries(new FormData(form).entries());
            try {
              const result = await signIn({ role, email, password, next: query.get('next') }, post);
              if (result.staff) staffRole.set(result.staff.role);
              else app.patient = result.patient;
              go(result.destination);
            } catch (error) {
              draw({ role, message: error.message, email });
            }
          },
        },
      });
    };
    draw({ role: initialRole({ routeRole, query }), message: notice });
  };
}

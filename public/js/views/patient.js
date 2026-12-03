import { slotLabel } from '../../../src/shared/slotLabel.js';
import { MSG } from '../../../src/shared/messages.js';
import { statusLabel } from '../../../src/shared/labels.js';
import { formatDateLong } from '../../../src/shared/time.js';
import { isDayClickable } from '../state/slotSelection.js';
import { alertBox, esc, fieldError } from './common.js';

const FIELD = (label, control, errors, name) => `<label>${label}<div>${control}${fieldError(errors, name)}</div></label>`;

export function renderDoctorCard(doctor) {
  return `<article class="card doctor" data-doctor="${esc(doctor.id)}">
    <div class="doctor-head">
      <div class="avatar">${esc(doctor.initials)}</div>
      <div>
        <h2>${esc(doctor.name)}</h2>
        <div class="doctor-specialty">${esc(doctor.specialty)}</div>
      </div>
    </div>
    <div class="doctor-meta">
      <div>${doctor.years} yil tajriba</div>
      <div>Eng yaqin vaqt: ${esc(doctor.nextAvailableText)}</div>
    </div>
    <a class="button doctor-cta" href="/doctors/${esc(doctor.id)}">Vaqtlarni koʻrish</a>
  </article>`;
}

export function renderDoctorsPage({ doctors, specialties, filters }) {
  const options = ['<option value="">Barcha mutaxassisliklar</option>']
    .concat(specialties.map((s) => `<option ${s === filters.specialty ? 'selected' : ''}>${esc(s)}</option>`))
    .join('');
  const sorts = [['next', 'Eng yaqin boʻsh vaqt'], ['experience', 'Tajriba (koʻpdan kamga)']]
    .map(([v, l]) => `<option value="${v}" ${v === filters.sort ? 'selected' : ''}>${l}</option>`)
    .join('');
  const body = doctors.length
    ? `<div class="doctor-grid">${doctors.map(renderDoctorCard).join('')}</div>`
    : `<div class="card empty"><p>${MSG.NO_DOCTORS}</p><button class="secondary" data-action="reset-filters">Filtrlarni tozalash</button></div>`;
  return `<main class="doctors-page">
    <div class="page-head"><h1>Shifokorni toping</h1></div>
    <div class="card filter-bar">
      <label>Qidirish<input id="name" type="text" value="${esc(filters.name)}" placeholder="Ism boʻyicha..." /></label>
      <label>Mutaxassislik<select id="specialty">${options}</select></label>
      <label>Saralash<select id="sort">${sorts}</select></label>
    </div>
    ${body}
  </main>`;
}

export function renderDoctorPage({ doctor, week, date, times, selected, defects, reschedule }) {
  const days = week
    .map((d) => {
      const clickable = isDayClickable(d, defects);
      return `<button class="day ${d.hasSlots ? 'free' : 'grey'} ${d.date === date ? 'selected' : ''}" data-action="pick-day" data-date="${d.date}" ${clickable ? '' : 'disabled'}>${esc(d.weekday)} ${d.day}</button>`;
    })
    .join('');
  const slots = times
    .map((t) => `<button class="slot ${selected.includes(t) ? 'selected' : ''}" data-action="pick-slot" data-time="${t}">${esc(slotLabel(t, defects))}</button>`)
    .join('');
  return `<main class="booking-page">
    <div class="page-head"><h1>${esc(doctor.name)}, ${esc(doctor.specialty)}</h1></div>
    ${reschedule ? `<div class="notice">${esc(reschedule)} raqamli qabul uchun yangi vaqtni tanlang.</div>` : ''}
    <div class="card booking-card">
      <section class="booking-step">
        <div class="step-label"><span class="step-num">1</span>Sanani tanlang</div>
        <div class="week">${days}</div>
      </section>
      <section class="booking-step">
        <div class="step-label"><span class="step-num">2</span>Vaqtni tanlang</div>
        ${date ? `<h2 class="slot-title">${esc(formatDateLong(date))} kuni boʻsh vaqtlar</h2><div class="slots">${slots}</div>` : '<p class="note">Avval sanani tanlang.</p>'}
        <p class="note" id="tz-note">${MSG.TIME_ZONE_NOTE}</p>
      </section>
      <div class="booking-footer">
        <button data-action="continue" ${selected.length ? '' : 'disabled'}>Davom etish</button>
      </div>
    </div>
  </main>`;
}

export function renderRules(ruleStates) {
  return ruleStates.map((r) => `<li class="${r.ok ? 'ok' : ''}">${r.ok ? '[x]' : '[ ]'} ${esc(r.label)}</li>`).join('');
}

export function renderRegisterForm({ values, errors, ruleStates, done }) {
  const v = (n) => esc(values[n] ?? '');
  const cls = (n) => (errors[n] ? 'invalid' : '');
  const input = (n, type = 'text') => `<input id="${n}" name="${n}" type="${type}" value="${type === 'password' ? '' : v(n)}" class="${cls(n)}" />`;
  return `<main><h1>Hisob yarating</h1>
    ${done ? `<p class="success" role="status">Hisob yaratildi. <a href="/login">Kirish</a></p>` : ''}
    <form id="register" class="card" novalidate>
      ${FIELD('Toʻliq ism', input('fullName'), errors, 'fullName')}
      ${FIELD('Email', input('email', 'email'), errors, 'email')}
      ${FIELD('Telefon', input('phone', 'tel'), errors, 'phone')}
      ${FIELD('Tugʻilgan sana', input('dob', 'date'), errors, 'dob')}
      ${FIELD('Parol', input('password', 'password'), errors, 'password')}
      <ul class="rules">${renderRules(ruleStates)}</ul>
      ${FIELD('Parolni tasdiqlang', input('confirmPassword', 'password'), errors, 'confirmPassword')}
      <button type="submit">Hisob yaratish</button> <a href="/login">Roʻyxatdan oʻtganmisiz? Kirish</a>
    </form></main>`;
}

export function renderBookingSummary({ doctor, date, time, reason, error }) {
  return `<main class="booking-summary">
    <div class="page-head"><h1>Qabulingizni tasdiqlang</h1></div>
    ${alertBox(error)}
    <div class="card summary-card">
      <div class="summary-doctor">
        <div class="avatar">${esc(doctor.initials ?? '')}</div>
        <div>
          <strong>${esc(doctor.name)}, ${esc(doctor.specialty)}</strong>
        </div>
      </div>
      <dl class="summary-list">
        <div><dt>Sana</dt><dd>${esc(formatDateLong(date))}</dd></div>
        <div><dt>Vaqt</dt><dd><span class="summary-time">${esc(time)} (klinikaning mahalliy vaqti, UTC+5)</span></dd></div>
      </dl>
      <label class="summary-reason">Qabulga kelish sababi
        <textarea id="reason" rows="3" placeholder="Masalan: bosh ogʻrigʻi, nazorat tekshiruvi">${esc(reason)}</textarea>
      </label>
      <div class="summary-actions">
        <button class="secondary" data-action="back">Orqaga</button>
        <button data-action="confirm-booking">Qabulni tasdiqlash</button>
      </div>
    </div>
  </main>`;
}

export function renderConfirmation(booking) {
  return `<main class="booking-summary">
    <div class="card summary-card confirmed">
      <div class="confirm-icon" aria-hidden="true">✓</div>
      <h1>Qabulingiz band qilindi</h1>
      <p><strong>Qabul raqami: ${esc(booking.reference)}</strong></p>
      <p>${esc(booking.doctorName)}, ${esc(booking.specialty)}</p>
      <p>${esc(booking.confirmationDateText)}, ${esc(booking.time)}</p>
      <div class="summary-actions">
        <a class="button" href="/my-appointments">Mening qabullarimni koʻrish</a>
      </div>
    </div>
  </main>`;
}

export function renderMyAppointments({ tab, data, error }) {
  const items = tab === 'upcoming' ? data.upcoming : data.past;
  const cards = items
    .map((a) => {
      const canChange = tab === 'upcoming' && a.status === 'Booked';
      const actions = canChange
        ? `<div class="appt-actions">
            <button class="secondary" data-action="reschedule" data-ref="${esc(a.reference)}">Boshqa vaqtga koʻchirish</button>
            <button class="danger" data-action="cancel" data-ref="${esc(a.reference)}">Bekor qilish</button>
          </div>`
        : '';
      return `<article class="card appt">
        <div class="appt-main">
          <div class="appt-date">
            <span class="appt-time">${esc(a.time)}</span>
            <span class="note">${esc(a.dateLongText)}</span>
          </div>
          <div class="appt-info">
            <strong>${esc(a.doctorName)}</strong>
            <span class="note">Qabul raqami: ${esc(a.reference)}</span>
          </div>
          <span class="chip ${esc(a.status)}">${esc(statusLabel(a.status))}</span>
        </div>
        ${actions}
      </article>`;
    })
    .join('');
  const empty = `<div class="card empty"><p>Hozircha hech narsa yoʻq.</p></div>`;
  const tabBtn = (id, label) => `<button class="tab ${tab === id ? 'active' : ''}" data-action="tab" data-tab="${id}">${label}</button>`;
  return `<main class="appt-page">
    <div class="page-head"><h1>Mening qabullarim</h1></div>
    ${alertBox(error)}
    <div class="tabs" role="tablist">${tabBtn('upcoming', 'Kelgusi')}${tabBtn('past', 'Oʻtgan va bekor qilingan')}</div>
    <div class="appt-list">${cards || empty}</div>
  </main>`;
}

export function renderCancelDialog(appointment) {
  return `<div class="dialog-backdrop"><div class="dialog" role="dialog" aria-modal="true">
    <h2>Bu qabulni bekor qilasizmi?</h2>
    <p class="note">${esc(appointment.dateLongText)}, ${esc(appointment.time)}, ${esc(appointment.doctorName)}</p>
    <div class="dialog-actions"><button class="secondary" data-action="keep">Qabulni saqlash</button><button class="danger" data-action="confirm-cancel" data-ref="${esc(appointment.reference)}">Ha, bekor qilish</button></div></div></div>`;
}

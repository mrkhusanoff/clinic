import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config.js';
import { createDefects } from '../src/defects.js';
import { startApp } from './helpers.js';

const STAFF = ['admin@clinicbook.test', 'reception@clinicbook.test', 'doctor.rao@clinicbook.test'];
const PATIENTS = [
  'amina.patient@example.com', 'bilal.hassan@example.com', 'carlos.vega@example.com', 'dana.lee@example.com',
  'evan.wright@example.com', 'fatima.noor@example.com', 'grace.hall@example.com', 'hugo.martin@example.com',
];

/** Boots the app exactly as `npm start` would with an empty environment: no env vars, no credentials. */
describe('zero-setup start (no environment variables)', () => {
  let app;
  before(async () => {
    const { trainingPassword } = loadConfig({});
    app = await startApp(createDefects('off'), undefined, trainingPassword);
  });
  after(() => app.close());

  for (const email of STAFF) {
    it(`staff ${email} signs in with 123`, async () => {
      const response = await app.client().post('/api/staff/login', { email, password: '123' });
      assert.equal(response.status, 200);
    });
  }

  for (const email of PATIENTS) {
    it(`patient ${email} signs in with 123`, async () => {
      const response = await app.client().post('/api/patient/login', { email, password: '123' });
      assert.equal(response.status, 200);
    });
  }

  it('rejects a wrong password', async () => {
    const response = await app.client().post('/api/staff/login', { email: STAFF[0], password: '1234' });
    assert.equal(response.status, 401);
  });

  it('keeps 123 working after a data reset', async () => {
    const c = app.client();
    assert.equal((await c.post('/api/dev/reset')).status, 200);
    assert.equal((await c.post('/api/staff/login', { email: STAFF[0], password: '123' })).status, 200);
  });

  it('reports memory storage on /api/dev/storage', async () => {
    const response = await app.client().get('/api/dev/storage');
    assert.equal(response.status, 200);
    assert.deepEqual(response.json, { mode: 'memory', pending: 0, lastError: null, lastSyncAt: null });
  });
});

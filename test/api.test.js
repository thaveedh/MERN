import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';

const rows = new Map();
const key = '000000000000000000000001';
const row = { company: 'Northstar Labs', role: 'Backend Intern', status: 'Applied', notes: '' };
let endpoint;
let server;
let broken = false;
const repository = {
  list() { if (broken) throw new Error('private connection string'); return [...rows.values()]; },
  create(data) { const item = { ...data, _id: key }; rows.set(key, item); return item; },
  update(id, data) { if (!rows.has(id)) return null; const item = { ...data, _id: id }; rows.set(id, item); return item; },
  remove(id) { return rows.delete(id); },
};
before(async () => {
  await new Promise((resolve) => {
    server = createApp(repository, { reportError: () => {} }).listen(0, '127.0.0.1', resolve);
  });
  endpoint = 'http://127.0.0.1:' + server.address().port + '/api/applications';
});
after(() => new Promise((resolve) => server.close(resolve)));
const call = (method, path = '', body) => fetch(endpoint + path, {
  method, headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

test('create, list, edit status and delete via HTTP', async () => {
  let response = await call('GET');
  assert.deepEqual(await response.json(), []);
  response = await call('POST', '', { ...row, company: ' Northstar Labs ', admin: true });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { ...row, _id: key });
  response = await call('PUT', '/' + key, { ...row, status: 'Interview' });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'Interview');
  response = await call('GET');
  assert.equal((await response.json())[0].status, 'Interview');
  assert.equal((await call('DELETE', '/' + key)).status, 204);
  assert.deepEqual(await (await call('GET')).json(), []);
});
test('rejects malformed JSON, blank fields, arrays, invalid status and overlong notes', async () => {
  for (const body of ['{', { ...row, company: '  ' }, [], { ...row, status: 'Saved' }, { ...row, notes: 'x'.repeat(401) }]) {
    const response = await call('POST', '', body);
    assert.equal(response.status, 400);
    assert.equal(typeof (await response.json()).message, 'string');
  }
});
test('distinguishes invalid ID from a valid ID not found', async () => {
  assert.equal((await call('DELETE', '/not-an-id')).status, 400);
  assert.equal((await call('DELETE', '/' + key)).status, 404);
  assert.equal((await call('PUT', '/' + key, row)).status, 404);
});
test('database failure returns safe JSON without exposing internals', async () => {
  broken = true;
  try {
    const response = await call('GET');
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { message: 'Something went wrong. Please try again.' });
  } finally { broken = false; }
});

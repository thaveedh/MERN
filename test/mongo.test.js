import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connectRepository } from '../server/mongo.js';

test('MongoDB persists records across connections and supports update and delete', async () => {
  const uri = process.env.TEST_MONGODB_URI;
  assert.ok(uri, 'Set TEST_MONGODB_URI to a disposable MongoDB database.');
  const data = { company: 'Sample Labs', role: 'Test Intern ' + Date.now(), status: 'Applied', notes: '' };
  let repo = await connectRepository(uri);
  let id;
  try {
    const created = await repo.create(data);
    id = String(created._id);
    await repo.close();
    repo = await connectRepository(uri);
    assert.equal((await repo.list()).find((item) => String(item._id) === id)?.role, data.role);
    assert.equal((await repo.update(id, { ...data, status: 'Offer' })).status, 'Offer');
    assert.equal(await repo.remove(id), true);
    assert.equal(await repo.update(id, data), null);
    id = undefined;
  } finally {
    if (id) await repo.remove(id);
    await repo.close();
  }
});

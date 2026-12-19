import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { STATUSES } from '../shared/statuses.js';
import './styles.css';

const blank = { company: '', role: '', status: 'Applied', notes: '' };
const statusClass = (status) => status.toLowerCase();
const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

async function request(path = '', method = 'GET', body, signal) {
  const response = await fetch('/api/applications' + path, {
    method, signal, headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 204) return;
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload === null) throw new Error(payload?.message || 'Could not reach the API.');
  return payload;
}

function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [loadKey, setLoadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const firstField = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    request('', 'GET', undefined, controller.signal).then(setItems).catch((error) => {
      if (!controller.signal.aborted) setLoadError(error.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [loadKey]);

  const visible = items.filter((item) => {
    const match = (item.company + ' ' + item.role).toLowerCase().includes(query.trim().toLowerCase());
    return match && (filter === 'All' || item.status === filter);
  });

  function setField(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }
  function resetForm() {
    setEditing(null);
    setForm(blank);
  }
  function startEdit(item) {
    const { _id, company, role, status, notes } = item;
    setNotice('');
    setActionError('');
    setEditing(_id);
    setForm({ company, role, status, notes });
    firstField.current?.focus();
  }
  async function save(event) {
    event.preventDefault();
    setActionError('');
    setNotice('');
    setBusy(true);
    try {
      const saved = await request(editing ? '/' + editing : '', editing ? 'PUT' : 'POST', form);
      setItems((previous) => editing
        ? previous.map((item) => item._id === editing ? saved : item)
        : [saved, ...previous]);
      setNotice(editing ? 'Application updated.' : 'Application added.');
      resetForm();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove(id) {
    setNotice('');
    setActionError('');
    setBusy(true);
    try {
      await request('/' + id, 'DELETE');
      setItems((previous) => previous.filter((item) => item._id !== id));
      if (editing === id) resetForm();
      setDeleting(null);
      setNotice('Application deleted.');
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusy(false);
    }
  }

  function clearFilters() {
    setQuery('');
    setFilter('All');
  }

  return <main>
    <header>
      <span className="eyebrow">CAREER WORKSPACE</span>
      <h1>ApplyTrack<span>.</span></h1>
      <p>Track where you applied and what happened next.</p>
    </header>
    <section className="stats" aria-label="Application counts">
      {['All', ...STATUSES].map((status) => (
        <button key={status} type="button" className={'stat ' + (filter === status ? 'selected' : '')}
          onClick={() => setFilter(status)} aria-pressed={filter === status}>
          <span>{status === 'All' ? 'Total' : status}</span>
          <strong>{loading || loadError ? '–' : status === 'All' ? items.length : items.filter((item) => item.status === status).length}</strong>
        </button>
      ))}
    </section>
    <div className="workspace">
      <section className="panel">
        <h2>{editing ? 'Edit application' : 'Add an application'}</h2>
        <form onSubmit={save}>
          <fieldset disabled={busy || loading || Boolean(loadError)}>
            <label>Company<input ref={firstField} name="company" required maxLength={80} value={form.company} onChange={setField} placeholder="e.g. Northstar Labs" /></label>
            <label>Role<input name="role" required maxLength={100} value={form.role} onChange={setField} placeholder="e.g. Backend Intern" /></label>
            <label>Status<select name="status" value={form.status} onChange={setField}>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select></label>
            <label>Notes <span className="optional">optional</span><textarea name="notes" rows={3} maxLength={400} value={form.notes} onChange={setField} placeholder="Interview date, follow-up, or a quick note" /></label>
            <div className="actions">
              <button className="primary" type="submit">{busy ? 'Working…' : editing ? 'Save changes' : 'Add application'}</button>
              {editing && <button type="button" onClick={resetForm}>Cancel edit</button>}
              {query || filter !== 'All' && <button type="button" onClick={clearFilters}>Clear filters</button>}
            </div>
          </fieldset>
        </form>
        {actionError && <p className="error" role="alert">{actionError}</p>}
        <p className="notice" role="status">{notice}</p>
      </section>
      <section className="panel">
        <div className="list-heading"><h2>Your applications</h2><label className="search"><span className="sr-only">Search by company or role</span>
          <input type="search" placeholder="Search company or role" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label></div>
        {loading ? <p role="status">Loading applications…</p> : loadError ? <div role="alert">
          <p className="error">{loadError}</p><button type="button" disabled={busy} onClick={() => { setLoading(true); setLoadError(''); setLoadKey((x) => x + 1); }}>Retry</button>
        </div> : visible.length === 0 ? <p className="empty">{items.length ? 'No applications match your search.' : 'Nothing here yet. Add your first application.'}</p> :
          <ul className="entries">{visible.map((item) => <li key={item._id} className="entry">
            <div className="entry-head"><div><h3>{item.role}</h3><p className="meta">{item.company} · {date.format(new Date(item.createdAt))}</p></div>
              <span className={'badge ' + statusClass(item.status)}>{item.status}</span></div>
            {item.notes && <p className="notes">{item.notes}</p>}
            {deleting === item._id ? <div className="actions">
              <span>Delete this application?</span>
              <button type="button" className="danger" disabled={busy} onClick={() => remove(item._id)}>Confirm delete</button>
              <button type="button" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
            </div> : <div className="actions">
              <button type="button" disabled={busy} onClick={() => startEdit(item)}>Edit</button>
              <button type="button" disabled={busy} onClick={() => setDeleting(item._id)}>Delete</button>
            </div>}
          </li>)}</ul>}
      </section>
    </div>
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);

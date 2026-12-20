import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from './api.js';
import { useAuth } from './auth.jsx';

const blankPcb = { serialNumber: '', partNumber: '', revision: '', batchNumber: '', manufacturer: '', notes: '' };

export default function PCBPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blankPcb);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(Boolean(user));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const canCreate = ['supervisor', 'admin'].includes(user?.role);

  async function loadItems(term = '') {
    if (!user) { setItems([]); setLoading(false); return; }
    setLoading(true);
    setError('');
    try {
      const query = term ? `&q=${encodeURIComponent(term)}` : '';
      const data = await apiRequest(`/pcbs?limit=100${query}`);
      setItems(data.items);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadItems(appliedSearch); }, [user, appliedSearch]);

  function changeField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function createPcb(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      await apiRequest('/pcbs', { method: 'POST', body: JSON.stringify(form) });
      setForm(blankPcb);
      setShowForm(false);
      setNotice('PCB added to the registry.');
      await loadItems(appliedSearch);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="content-page">
      <section className="page-intro-row">
        <div><span className="eyebrow">INVENTORY</span><h1>PCB registry</h1><p>Browse board records and keep inspection work traceable.</p></div>
        {canCreate && <button className="primary-link-button button-reset" type="button" onClick={() => setShowForm((value) => !value)}>{showForm ? 'Close form' : 'Add PCB'}</button>}
      </section>
      {!user && <div className="dashboard-notice">Sign in to access PCB records. <Link to="/login">Go to sign in</Link></div>}
      {error && <div className="form-message error-message" role="alert">{error}</div>}
      {notice && <div className="form-message success-message" role="status">{notice}</div>}
      {showForm && canCreate && <form className="data-form" onSubmit={createPcb}>
        <div className="form-heading"><span className="eyebrow">NEW BOARD</span><h2>PCB details</h2></div>
        <div className="form-grid">
          <label className="field-label">Serial number *<input name="serialNumber" required maxLength={100} value={form.serialNumber} onChange={changeField} /></label>
          <label className="field-label">Part number *<input name="partNumber" required maxLength={100} value={form.partNumber} onChange={changeField} /></label>
          <label className="field-label">Revision<input name="revision" maxLength={40} value={form.revision} onChange={changeField} /></label>
          <label className="field-label">Batch number<input name="batchNumber" maxLength={100} value={form.batchNumber} onChange={changeField} /></label>
          <label className="field-label">Manufacturer<input name="manufacturer" maxLength={120} value={form.manufacturer} onChange={changeField} /></label>
          <label className="field-label">Notes<input name="notes" maxLength={2000} value={form.notes} onChange={changeField} /></label>
        </div>
        <div className="form-actions"><button className="primary-button compact-button" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save PCB'}</button></div>
      </form>}
      <section className="registry-panel">
        <form className="search-row" onSubmit={(event) => { event.preventDefault(); setAppliedSearch(search.trim()); }}>
          <label className="search-label" htmlFor="pcb-search">Search boards</label>
          <input id="pcb-search" value={search} maxLength={80} placeholder="Serial, part, or batch number" onChange={(event) => setSearch(event.target.value)} />
          <button className="secondary-button" type="submit">Search</button>
          {appliedSearch && <button className="text-button" type="button" onClick={() => { setSearch(''); setAppliedSearch(''); }}>Clear</button>}
        </form>
        {loading ? <p className="empty-state">Loading PCB records...</p> : !user ? <p className="empty-state">Sign in to view the registry.</p> : items.length === 0 ? <p className="empty-state">No PCB records match this view.</p> : (
          <div className="table-wrap"><table><thead><tr><th>Serial number</th><th>Part / revision</th><th>Batch</th><th>Status</th><th>Next step</th></tr></thead><tbody>
            {items.map((pcb) => <tr key={pcb._id}>
              <td><strong>{pcb.serialNumber}</strong><span className="table-subtitle">{pcb.manufacturer || 'Manufacturer not set'}</span></td>
              <td><strong>{pcb.partNumber}</strong><span className="table-subtitle">{pcb.revision ? `Revision ${pcb.revision}` : 'Revision not set'}</span></td>
              <td>{pcb.batchNumber || 'Not set'}</td>
              <td><span className={`result-pill status-${pcb.status}`}>{pcb.status.replace('_', ' ')}</span></td>
              <td>{pcb.status === 'in_inspection' ? <span className="muted-text">In progress</span> : <Link className="inline-link" to={`/inspections?pcb=${encodeURIComponent(pcb._id)}`}>Start inspection</Link>}</td>
            </tr>)}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}

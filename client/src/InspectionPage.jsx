import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { apiRequest } from './api.js';
import { downloadCsv } from './download.js';
import { useAuth } from './auth.jsx';

const emptyDefect = { category: '', description: '', severity: 'medium', location: '' };

function displayDate(value) {
  return value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'Not completed';
}

export default function InspectionPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [inspections, setInspections] = useState([]);
  const [pcbs, setPcbs] = useState([]);
  const [selectedPcb, setSelectedPcb] = useState('');
  const [detail, setDetail] = useState(null);
  const [defects, setDefects] = useState([]);
  const [defectForm, setDefectForm] = useState(emptyDefect);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(Boolean(user));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [downloading, setDownloading] = useState(false);

  async function loadDetail() {
    if (!user || !id) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/inspections/${id}`);
      setDetail(data.item);
      setDefects(data.defects);
      setNotes(data.item.notes || '');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadQueue() {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    setError('');
    try {
      const [inspectionData, pcbData] = await Promise.all([
        apiRequest('/inspections?limit=100'),
        apiRequest('/pcbs?limit=100'),
      ]);
      setInspections(inspectionData.items);
      setPcbs(pcbData.items.filter((pcb) => pcb.status !== 'in_inspection'));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) loadDetail(); else loadQueue();
  }, [id, user]);

  useEffect(() => {
    if (!id) setSelectedPcb(searchParams.get('pcb') || '');
  }, [id, searchParams]);

  async function startInspection(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await apiRequest('/inspections', { method: 'POST', body: JSON.stringify({ pcbId: selectedPcb }) });
      navigate(`/inspections/${data.item._id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function addDefect(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await apiRequest(`/inspections/${id}/defects`, { method: 'POST', body: JSON.stringify(defectForm) });
      setDefectForm(emptyDefect);
      setNotice('Defect recorded.');
      await loadDetail();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function setDefectStatus(defect, status) {
    setBusy(true);
    setError('');
    try {
      await apiRequest(`/inspections/${id}/defects/${defect._id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      await loadDetail();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveInspection(result) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await apiRequest(`/inspections/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ notes, ...(result ? { result } : {}) }),
      });
      setDetail(data.item);
      setNotice(result ? `Inspection completed as ${result}.` : 'Notes saved.');
      await loadDetail();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function exportReport() {
    setDownloading(true);
    setError('');
    try {
      await downloadCsv('/reports/inspections.csv', 'inspectiq-inspections.csv');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDownloading(false);
    }
  }

  if (!user) return <div className="content-page"><div className="dashboard-notice">Sign in to work with inspections. <Link to="/login">Go to sign in</Link></div></div>;
  if (loading) return <div className="content-page"><p className="empty-state">Loading inspection data...</p></div>;
  if (error && id && !detail) return <div className="content-page"><div className="form-message error-message" role="alert">{error}</div><Link to="/inspections">Back to inspections</Link></div>;

  if (id && detail) {
    const openDefects = defects.filter((defect) => defect.status === 'open').length;
    const completed = detail.result !== 'pending';
    return (
      <div className="content-page">
        <div className="page-intro-row"><div><Link className="back-link" to="/inspections">&lt; Inspection queue</Link><span className="eyebrow">INSPECTION RECORD</span><h1>{detail.pcb?.serialNumber || 'Inspection'}</h1><p>{detail.pcb?.partNumber || 'PCB'} | Started {displayDate(detail.startedAt)}</p></div><span className={`result-pill ${detail.result === 'OK' ? 'result-ok' : detail.result === 'NG' ? 'result-ng' : 'result-pending'}`}>{detail.result === 'pending' ? 'In progress' : detail.result}</span></div>
        {error && <div className="form-message error-message" role="alert">{error}</div>}
        {notice && <div className="form-message success-message" role="status">{notice}</div>}
        <section className="inspection-section"><div className="panel-heading inset-heading"><div><span className="eyebrow">DEFECT LOG</span><h2>Recorded defects <span className="count-chip">{defects.length}</span></h2></div><span className="muted-text">{openDefects} open</span></div>
          {defects.length === 0 ? <p className="empty-state">No defects recorded for this inspection.</p> : <div className="defect-list">{defects.map((defect) => <article className="defect-row" key={defect._id}>
            <div className="defect-main"><div className="defect-title-row"><strong>{defect.category}</strong><span className={`severity-pill severity-${defect.severity}`}>{defect.severity}</span></div><p>{defect.description}</p>{defect.location && <span className="table-subtitle">Location: {defect.location}</span>}</div>
            <div className="defect-side"><span className={`result-pill ${defect.status === 'open' ? 'result-ng' : 'result-ok'}`}>{defect.status}</span>{!completed && defect.status !== 'resolved' && <button className="text-button" type="button" disabled={busy} onClick={() => setDefectStatus(defect, 'resolved')}>Resolve</button>}</div>
          </article>)}</div>}
        </section>
        {!completed && <form className="data-form" onSubmit={addDefect}>
          <div className="form-heading"><span className="eyebrow">NEW FINDING</span><h2>Record a defect</h2></div>
          <div className="form-grid">
            <label className="field-label">Category *<input required maxLength={100} value={defectForm.category} onChange={(event) => setDefectForm({ ...defectForm, category: event.target.value })} /></label>
            <label className="field-label">Severity<select value={defectForm.severity} onChange={(event) => setDefectForm({ ...defectForm, severity: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label>
            <label className="field-label">Location<input maxLength={120} value={defectForm.location} onChange={(event) => setDefectForm({ ...defectForm, location: event.target.value })} /></label>
            <label className="field-label field-span">Description *<textarea required maxLength={2000} rows={3} value={defectForm.description} onChange={(event) => setDefectForm({ ...defectForm, description: event.target.value })} /></label>
          </div>
          <div className="form-actions"><button className="primary-button compact-button" type="submit" disabled={busy}>Add defect</button></div>
        </form>}
        <section className="data-form finish-panel">
          <div className="form-heading"><span className="eyebrow">INSPECTION RESULT</span><h2>{completed ? 'Inspection complete' : 'Finish this inspection'}</h2></div>
          <label className="field-label">Inspector notes<textarea rows={3} maxLength={4000} disabled={completed} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
          {completed ? <p className="muted-text">Completed {displayDate(detail.completedAt)}. This record is read-only.</p> : <div className="form-actions finish-actions"><button className="secondary-button" type="button" disabled={busy} onClick={() => saveInspection()}>Save notes</button><button className="result-button result-ng-button" type="button" disabled={busy || defects.length === 0} onClick={() => saveInspection('NG')}>Complete as NG</button><button className="primary-link-button button-reset" type="button" disabled={busy || defects.length > 0} onClick={() => saveInspection('OK')}>Complete as OK</button></div>}
          {!completed && <p className="form-hint">An NG result needs at least one defect. An OK result requires an empty defect log.</p>}
        </section>
      </div>
    );
  }

  return (
    <div className="content-page">
      <section className="page-intro-row"><div><span className="eyebrow">QUALITY CONTROL</span><h1>Inspections</h1><p>Start a board check, record findings, and close with an OK or NG result.</p></div></section>
      {error && <div className="form-message error-message" role="alert">{error}</div>}
      <form className="start-inspection-form" onSubmit={startInspection}>
        <div><span className="eyebrow">START A CHECK</span><h2>Choose a PCB to inspect</h2></div>
        <label className="visually-hidden" htmlFor="inspection-pcb">PCB</label>
        <select id="inspection-pcb" required value={selectedPcb} onChange={(event) => setSelectedPcb(event.target.value)}><option value="">Select a board</option>{pcbs.map((pcb) => <option key={pcb._id} value={pcb._id}>{pcb.serialNumber} - {pcb.partNumber}</option>)}</select>
        <button className="primary-link-button button-reset" type="submit" disabled={busy || pcbs.length === 0}>{busy ? 'Starting...' : 'Start inspection'}</button>
      </form>
      <section className="registry-panel"><div className="panel-heading"><div><span className="eyebrow">WORK HISTORY</span><h2>Inspection queue</h2></div><button className="secondary-button" type="button" disabled={downloading} onClick={exportReport}>{downloading ? 'Preparing...' : 'Export CSV'}</button></div>
        {inspections.length === 0 ? <p className="empty-state">No inspections have been recorded yet.</p> : <div className="table-wrap"><table><thead><tr><th>PCB</th><th>Inspector</th><th>Started</th><th>Result</th><th></th></tr></thead><tbody>
          {inspections.map((inspection) => <tr key={inspection._id}><td><strong>{inspection.pcb?.serialNumber || 'PCB'}</strong><span className="table-subtitle">{inspection.pcb?.partNumber || ''}</span></td><td>{inspection.inspector?.name || 'Not available'}</td><td>{displayDate(inspection.startedAt)}</td><td><span className={`result-pill ${inspection.result === 'OK' ? 'result-ok' : inspection.result === 'NG' ? 'result-ng' : 'result-pending'}`}>{inspection.result === 'pending' ? 'In progress' : inspection.result}</span></td><td><Link className="inline-link" to={`/inspections/${inspection._id}`}>Open</Link></td></tr>)}
        </tbody></table></div>}
      </section>
    </div>
  );
}

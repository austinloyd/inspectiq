import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from './api.js';
import { useAuth } from './auth.jsx';

const emptySummary = { boardTotal: 0, inspectionTotal: 0, pending: 0, openDefects: 0, ok: 0, ng: 0, yieldRate: null, recent: [] };

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(emptySummary);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setSummary(emptySummary);
      setError('');
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      apiRequest('/analytics/summary'),
      apiRequest('/inspections?limit=6'),
    ]).then(([analytics, inspections]) => {
      if (cancelled) return;
      setSummary({
        boardTotal: analytics.boardTotal,
        inspectionTotal: analytics.inspectionTotal,
        pending: analytics.pendingInspections,
        openDefects: analytics.openDefects,
        ok: analytics.okInspections,
        ng: analytics.ngInspections,
        yieldRate: analytics.yieldRate,
        recent: inspections.items.slice(0, 6),
      });
    }).catch((requestError) => {
      if (!cancelled) setError(requestError.message);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [user]);

  const stats = [
    { label: 'Boards registered', value: summary.boardTotal, note: 'Total in the PCB registry', tone: 'mint' },
    { label: 'Inspections', value: summary.inspectionTotal, note: 'Inspection records created', tone: 'blue' },
    { label: 'Awaiting review', value: summary.pending, note: 'Inspections in progress', tone: 'amber' },
    { label: 'Open defects', value: summary.openDefects, note: 'Findings awaiting resolution', tone: 'violet' },
    { label: 'OK rate', value: summary.yieldRate === null ? 'N/A' : `${summary.yieldRate}%`, note: 'All completed inspections', tone: 'blue' },
  ];
  const classifiedTotal = summary.ok + summary.ng;
  const okPercent = classifiedTotal ? Math.round((summary.ok / classifiedTotal) * 100) : 0;

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div><span className="eyebrow">PCB quality operations</span><h1>Good work starts with a clear view.</h1><p>Monitor the inspection flow and move quickly to the next board.</p></div>
        <div className="welcome-actions"><Link className="secondary-button" to="/pcbs">View PCB registry</Link><Link className="primary-link-button" to="/inspections">Open inspections</Link></div>
      </section>
      {!user && <div className="dashboard-notice">Sign in to load your team's inspection data. <Link to="/login">Go to sign in</Link></div>}
      {error && <div className="form-message error-message" role="alert">Could not load dashboard: {error}</div>}
      <section className="stat-grid" aria-label="Inspection metrics">
        {stats.map((stat) => <article className="stat-card" key={stat.label}>
          <div className={`stat-icon ${stat.tone}`} aria-hidden="true" />
          <div className="stat-label">{stat.label}</div>
          <div className="stat-value">{loading ? '...' : stat.value}</div>
          <div className="stat-note">{stat.note}</div>
        </article>)}
      </section>
      <section className="classification-panel" aria-labelledby="classification-title">
        <div className="panel-heading"><div><span className="eyebrow">QUALITY OUTCOMES</span><h2 id="classification-title">OK / NG classification</h2></div><span className="muted-text">{classifiedTotal} completed</span></div>
        <div className="classification-body">
          <div className="classification-count"><span className="classification-dot ok-dot" /> <div><strong>{loading ? '...' : summary.ok}</strong><span>OK boards</span></div></div>
          <div className="classification-count"><span className="classification-dot ng-dot" /> <div><strong>{loading ? '...' : summary.ng}</strong><span>NG boards</span></div></div>
          <div className="classification-bar" role="img" aria-label={`${okPercent} percent OK and ${100 - okPercent} percent NG`}><span style={{ width: `${okPercent}%` }} /></div>
          {!classifiedTotal && !loading && <p className="form-hint">Completed results will appear here after inspections are classified.</p>}
        </div>
      </section>
      <section className="activity-panel">
        <div className="panel-heading"><div><span className="eyebrow">WORK QUEUE</span><h2>Recent inspections</h2></div><Link to="/inspections">View all <span aria-hidden="true">&gt;</span></Link></div>
        {loading ? <p className="empty-state">Loading inspection activity...</p> : !user ? <p className="empty-state">Sign in to see recent inspections.</p> : summary.recent.length === 0 ? <p className="empty-state">No inspections yet. Start one from the inspection queue.</p> : (
          <div className="table-wrap"><table><thead><tr><th>PCB / part</th><th>Inspector</th><th>Date</th><th>Outcome</th></tr></thead>
            <tbody>{summary.recent.map((inspection) => <tr key={inspection._id}>
              <td><strong>{inspection.pcb?.serialNumber || 'PCB record'}</strong><span className="table-subtitle">{inspection.pcb?.partNumber || 'Not available'}</span></td>
              <td>{inspection.inspector?.name || 'Not available'}</td>
              <td>{new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(inspection.createdAt))}</td>
              <td><span className={`result-pill ${inspection.result === 'OK' ? 'result-ok' : inspection.result === 'NG' ? 'result-ng' : 'result-pending'}`}>{inspection.result === 'pending' ? 'Pending' : inspection.result}</span></td>
            </tr>)}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
}

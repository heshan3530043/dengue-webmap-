'use client';
import { useState, useEffect, useCallback } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const ADMIN_PASSWORD = 'Bokka2003#';

const TYPE_ICONS: Record<string, string> = {
  standing_water: '💧', blocked_drain: '🚧', garbage_dump: '🗑️',
  construction_site: '🏗️', abandoned_building: '🏚️', other: '📌',
};
const SC: Record<string, string> = { pending: '#d97706', verified: '#16a34a', rejected: '#dc2626' };
const SB: Record<string, string> = { pending: 'rgba(217,119,6,0.15)', verified: 'rgba(22,163,74,0.15)', rejected: 'rgba(220,38,38,0.15)' };
const SD: Record<string, string> = { pending: 'rgba(217,119,6,0.3)', verified: 'rgba(22,163,74,0.3)', rejected: 'rgba(220,38,38,0.3)' };

type RStatus = 'pending' | 'verified' | 'rejected';
interface Report {
  report_id: number; report_type: string; description: string;
  image_url: string | null; district: string; status: RStatus;
  submitted_date: string; verified_at: string | null;
  reporter_name: string | null; reporter_contact: string | null;
  photo_count: number; lat: number | null; lng: number | null;
}
interface Message {
  id: number; name: string; email: string; subject: string;
  message: string; submitted_at: string;
}

// ── Messages section ──────────────────────────────────────────────────────────
function MessagesSection() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [open,     setOpen]     = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/api/admin/messages`);
      if (r.ok) { const d = await r.json(); setMessages(d.messages || []); }
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (open) load(); }, [open, load]);

  return (
    <div style={{ padding: '0 1.5rem 2rem' }}>
      <button onClick={() => setOpen(p => !p)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '0.85rem 1.25rem', color: 'white', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600, width: '100%' }}>
        <span>📬 Contact Messages {messages.length > 0 ? `(${messages.length})` : ''}</span>
        <span style={{ color: '#ef4444' }}>{open ? '▲ Hide' : '▼ Show'}</span>
      </button>

      {open && (
        <div style={{ marginTop: '0.75rem', background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1rem', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'white' }}>Messages from Contact Form</span>
            <button onClick={load} disabled={loading} style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.25)', color: '#ef4444', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.72rem' }}>
              {loading ? '⏳' : '🔄 Refresh'}
            </button>
          </div>

          {loading && <div style={{ padding: '2rem', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>⏳ Loading...</div>}

          {!loading && messages.length === 0 && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
              No contact messages yet
            </div>
          )}

          {!loading && messages.map(m => (
            <div key={m.id} style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.025)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'white' }}>{m.name}</span>
                  <a href={`mailto:${m.email}`} style={{ color: '#38bdf8', fontSize: '0.78rem', textDecoration: 'none' }}>{m.email}</a>
                </div>
                <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', flexShrink: 0, marginLeft: '8px' }}>
                  {new Date(m.submitted_at).toLocaleString()}
                </span>
              </div>
              {m.subject && (
                <div style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 600, marginBottom: '5px' }}>📌 {m.subject}</div>
              )}
              <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.55, background: 'rgba(255,255,255,0.03)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '6px' }}>
                {m.message}
              </div>
              <a href={`mailto:${m.email}?subject=Re: ${m.subject || 'Your Message'}&body=Hi ${m.name},%0A%0A`} style={{ fontSize: '0.72rem', color: '#38bdf8', textDecoration: 'none', background: 'rgba(3,105,161,0.12)', border: '1px solid rgba(3,105,161,0.25)', padding: '3px 10px', borderRadius: '6px', display: 'inline-block' }}>
                ✉️ Reply via Email
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main admin page ───────────────────────────────────────────────────────────
export default function AdminPage() {
  const [auth,     setAuth]     = useState(false);
  const [pwd,      setPwd]      = useState('');
  const [pwdErr,   setPwdErr]   = useState(false);
  const [reports,  setReports]  = useState<Report[]>([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState<Report | null>(null);
  const [actioning,setActioning]= useState<number | null>(null);
  const [fStatus,  setFStatus]  = useState('all');
  const [fDistrict,setFDistrict]= useState('all');
  const [page,     setPage]     = useState(1);
  const [toast,    setToast]    = useState<{ msg: string; ok: boolean } | null>(null);
  const limit = 15;

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = () => {
    if (pwd === ADMIN_PASSWORD) { setAuth(true); }
    else { setPwdErr(true); setTimeout(() => setPwdErr(false), 2000); }
  };

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ status: fStatus, district: fDistrict, page: String(page), limit: String(limit) });
      const r = await fetch(`${API}/api/admin/reports?${q}`);
      if (r.ok) {
        const d = await r.json();
        setReports(d.reports ?? []);
        setTotal(d.total ?? 0);
      } else {
        const d = await r.json().catch(() => ({}));
        showToast('Fetch failed: ' + (d.error || r.status), false);
      }
    } catch (e: any) {
      showToast('Cannot connect to backend — is it running?', false);
      setReports([]);
    } finally { setLoading(false); }
  }, [fStatus, fDistrict, page]);

  useEffect(() => { if (auth) fetchReports(); }, [auth, fetchReports]);

  const updateStatus = async (id: number, status: string) => {
    setActioning(id);
    try {
      const r = await fetch(`${API}/api/admin/reports/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (r.ok) {
        showToast(`Report #${id} → ${status} ✅`);
        const ns = status as RStatus;
        setReports(prev => prev.map(x => x.report_id === id ? { ...x, status: ns } : x));
        setSelected(prev => prev?.report_id === id ? { ...prev, status: ns } : prev);
      } else {
        const d = await r.json().catch(() => ({}));
        showToast('Update failed: ' + (d.error || r.status), false);
      }
    } catch { showToast('Connection error', false); }
    finally { setActioning(null); }
  };

  const deleteReport = async (id: number) => {
    if (!window.confirm(`Delete report #${id}? This cannot be undone.`)) return;
    setActioning(id);
    try {
      const r = await fetch(`${API}/api/admin/reports/${id}`, { method: 'DELETE' });
      if (r.ok) {
        showToast(`Report #${id} deleted`);
        setReports(prev => prev.filter(x => x.report_id !== id));
        if (selected?.report_id === id) setSelected(null);
      } else { showToast('Delete failed', false); }
    } catch { showToast('Connection error', false); }
    finally { setActioning(null); }
  };

  const totalPages = Math.ceil(total / limit);

  // ── Login screen ────────────────────────────────────────────────────────────
  if (!auth) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Segoe UI',sans-serif", position: 'relative' }}>
        <div style={{ position: 'fixed', inset: 0, zIndex: 0, backgroundImage: "linear-gradient(135deg,rgba(12,10,10,0.93),rgba(25,6,6,0.9)),url('/hero-bg.jpg')", backgroundSize: 'cover' }} />
        <div style={{ position: 'fixed', inset: 0, zIndex: 0, backgroundImage: 'linear-gradient(rgba(220,38,38,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(220,38,38,0.04) 1px,transparent 1px)', backgroundSize: '50px 50px' }} />
        <div style={{ position: 'relative', zIndex: 1, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(24px)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: '20px', padding: '2.5rem 2rem', width: '100%', maxWidth: 380, textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🦟</div>
          <h1 style={{ color: 'white', fontSize: '1.3rem', fontWeight: 800, marginBottom: '4px' }}>Admin Panel</h1>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem', marginBottom: '2rem' }}>DengueWatch WP · Restricted Access</p>
          <div style={{ marginBottom: '1rem' }}>
            <input type="password" placeholder="Enter admin password" value={pwd}
              onChange={e => setPwd(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={{ width: '100%', padding: '0.8rem 1rem', background: pwdErr ? 'rgba(220,38,38,0.1)' : 'rgba(255,255,255,0.06)', border: `1px solid ${pwdErr ? '#dc2626' : 'rgba(255,255,255,0.15)'}`, borderRadius: '10px', color: 'white', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
            />
            {pwdErr && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '6px' }}>❌ Incorrect password</p>}
          </div>
          <button onClick={handleLogin} style={{ width: '100%', padding: '0.85rem', background: 'linear-gradient(135deg,#dc2626,#991b1b)', border: 'none', borderRadius: '10px', color: 'white', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 0 24px rgba(220,38,38,0.4)' }}>
            🔐 Login
          </button>
          <a href="/" style={{ display: 'block', marginTop: '1.25rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.78rem', textDecoration: 'none' }}>← Back to website</a>
        </div>
      </main>
    );
  }

  const pendingCount  = reports.filter(r => r.status === 'pending').length;
  const verifiedCount = reports.filter(r => r.status === 'verified').length;
  const rejectedCount = reports.filter(r => r.status === 'rejected').length;

  // ── Admin panel ─────────────────────────────────────────────────────────────
  return (
    <main style={{ minHeight: '100vh', fontFamily: "'Segoe UI',sans-serif", position: 'relative', color: 'white' }}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, backgroundImage: "linear-gradient(135deg,rgba(12,10,10,0.93),rgba(20,5,5,0.92)),url('/hero-bg.jpg')", backgroundSize: 'cover' }} />
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, backgroundImage: 'linear-gradient(rgba(220,38,38,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(220,38,38,0.03) 1px,transparent 1px)', backgroundSize: '55px 55px' }} />

      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, background: toast.ok ? 'rgba(22,163,74,0.95)' : 'rgba(220,38,38,0.95)', backdropFilter: 'blur(10px)', borderRadius: '10px', padding: '0.75rem 1.2rem', fontSize: '0.85rem', fontWeight: 600, boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(12,10,10,0.95)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(220,38,38,0.2)', padding: '0.85rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.82rem', border: '1px solid rgba(255,255,255,0.12)', padding: '5px 12px', borderRadius: '8px' }}>← Website</a>
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>🔐 Admin Panel</div>
            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)' }}>DengueWatch WP · Report Management</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {pendingCount > 0 && (
            <div style={{ background: 'rgba(217,119,6,0.15)', border: '1px solid rgba(217,119,6,0.35)', borderRadius: '20px', padding: '4px 12px', fontSize: '0.75rem', color: '#d97706', fontWeight: 700 }}>
              ⏳ {pendingCount} pending
            </div>
          )}
          <button onClick={fetchReports} disabled={loading} style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.25)', color: '#ef4444', padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.78rem' }}>
            {loading ? '⏳' : '🔄 Refresh'}
          </button>
          <button onClick={() => setAuth(false)} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.78rem' }}>
            Logout
          </button>
        </div>
      </header>

      {/* Body */}
      <div style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: selected ? '1fr 420px' : '1fr' }}>

        {/* ── LEFT: list ── */}
        <div style={{ padding: '1.5rem' }}>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {[
              { label: 'Total', value: total, color: '#ef4444', icon: '📋' },
              { label: 'Pending', value: pendingCount, color: '#d97706', icon: '⏳' },
              { label: 'Verified', value: verifiedCount, color: '#16a34a', icon: '✅' },
              { label: 'Rejected', value: rejectedCount, color: '#6b7280', icon: '❌' },
            ].map(s => (
              <div key={s.label} style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)', border: `1px solid ${s.color}25`, borderTop: `2px solid ${s.color}`, borderRadius: '12px', padding: '1rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{s.icon}</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '0.85rem', alignItems: 'flex-end' }}>
            <div>
              <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Status</label>
              <select value={fStatus} onChange={e => { setFStatus(e.target.value); setPage(1); }} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '0.82rem', cursor: 'pointer' }}>
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>District</label>
              <select value={fDistrict} onChange={e => { setFDistrict(e.target.value); setPage(1); }} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '0.82rem', cursor: 'pointer' }}>
                <option value="all">All Districts</option>
                <option value="Colombo">Colombo</option>
                <option value="Gampaha">Gampaha</option>
                <option value="Kalutara">Kalutara</option>
              </select>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>Showing {reports.length} of {total}</span>
            </div>
          </div>

          {/* Table */}
          <div style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 100px 110px 120px 210px', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.07)', fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              <div>ID</div><div>Details</div><div>District</div><div>Type</div><div>Status</div><div>Actions</div>
            </div>

            {loading && <div style={{ padding: '3rem', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>⏳ Loading reports...</div>}

            {!loading && reports.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
                <div>No reports found</div>
                <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'rgba(255,255,255,0.2)' }}>Make sure backend is running and click Refresh</div>
              </div>
            )}

            {!loading && reports.map(r => {
              const isSelected = selected?.report_id === r.report_id;
              const busy = actioning === r.report_id;
              return (
                <div key={r.report_id}
                  onClick={() => setSelected(isSelected ? null : r)}
                  style={{ display: 'grid', gridTemplateColumns: '60px 1fr 100px 110px 120px 210px', padding: '0.85rem 1rem', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.04)', background: isSelected ? 'rgba(220,38,38,0.08)' : 'transparent', cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.025)'; }}
                  onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                >
                  <div style={{ fontSize: '0.78rem', color: '#ef4444', fontWeight: 700 }}>#{r.report_id}</div>
                  <div>
                    <div style={{ fontSize: '0.82rem', color: 'white', fontWeight: 500, marginBottom: '2px' }}>
                      {r.description ? (r.description.length > 50 ? r.description.slice(0, 50) + '…' : r.description) : '(no description)'}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)' }}>
                      {new Date(r.submitted_date).toLocaleDateString()} {new Date(r.submitted_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.65)' }}>{r.district || '—'}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span>{TYPE_ICONS[r.report_type] || '📌'}</span>
                    <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.45)' }}>{(r.report_type || '').replace(/_/g, ' ')}</span>
                  </div>
                  <div>
                    <span style={{ background: SB[r.status], color: SC[r.status], border: `1px solid ${SD[r.status]}`, padding: '3px 10px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 700 }}>{r.status}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }} onClick={e => e.stopPropagation()}>
                    {r.status !== 'verified' && (
                      <button disabled={busy} onClick={() => updateStatus(r.report_id, 'verified')} style={{ background: 'rgba(22,163,74,0.15)', border: '1px solid rgba(22,163,74,0.35)', color: '#16a34a', padding: '4px 9px', borderRadius: '7px', cursor: busy ? 'not-allowed' : 'pointer', fontSize: '0.7rem', fontWeight: 600 }}>
                        {busy ? '⏳' : '✅'}
                      </button>
                    )}
                    {r.status !== 'rejected' && (
                      <button disabled={busy} onClick={() => updateStatus(r.report_id, 'rejected')} style={{ background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.3)', color: '#dc2626', padding: '4px 9px', borderRadius: '7px', cursor: busy ? 'not-allowed' : 'pointer', fontSize: '0.7rem', fontWeight: 600 }}>
                        {busy ? '⏳' : '❌'}
                      </button>
                    )}
                    {r.status !== 'pending' && (
                      <button disabled={busy} onClick={() => updateStatus(r.report_id, 'pending')} style={{ background: 'rgba(217,119,6,0.12)', border: '1px solid rgba(217,119,6,0.3)', color: '#d97706', padding: '4px 8px', borderRadius: '7px', cursor: busy ? 'not-allowed' : 'pointer', fontSize: '0.7rem' }}>
                        {busy ? '⏳' : '↩'}
                      </button>
                    )}
                    <button disabled={busy} onClick={() => deleteReport(r.report_id)} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.35)', padding: '4px 8px', borderRadius: '7px', cursor: busy ? 'not-allowed' : 'pointer', fontSize: '0.7rem' }}>
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem', alignItems: 'center' }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', padding: '6px 14px', borderRadius: '8px', cursor: page === 1 ? 'not-allowed' : 'pointer', fontSize: '0.82rem' }}>← Prev</button>
              <span style={{ padding: '6px 14px', fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)' }}>Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', padding: '6px 14px', borderRadius: '8px', cursor: page >= totalPages ? 'not-allowed' : 'pointer', fontSize: '0.82rem' }}>Next →</button>
            </div>
          )}
        </div>

        {/* ── RIGHT: detail panel ── */}
        {selected !== null && (() => {
          const r    = selected;
          const busy = actioning === r.report_id;
          const photos     = r.image_url ? r.image_url.split(',').map(u => u.trim()).filter(Boolean) : [];
          const typeLabel  = (r.report_type || 'unknown').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
          const coordText  = r.lat != null && r.lng != null ? `${Number(r.lat).toFixed(5)}°N, ${Number(r.lng).toFixed(5)}°E` : 'Not recorded';
          const mapsHref   = r.lat != null && r.lng != null ? `https://www.google.com/maps?q=${r.lat},${r.lng}` : null;

          return (
            <div style={{ position: 'sticky', top: 70, height: 'calc(100vh - 70px)', overflowY: 'auto', background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(20px)', borderLeft: '1px solid rgba(255,255,255,0.08)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontWeight: 800, fontSize: '1rem', color: 'white', margin: 0 }}>Report #{r.report_id}</h3>
                <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '1.4rem', lineHeight: 1, padding: 0 }}>×</button>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ background: SB[r.status], color: SC[r.status], border: `1px solid ${SD[r.status]}`, padding: '5px 14px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700 }}>{r.status.toUpperCase()}</span>
              </div>

              {photos.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>Photos ({photos.length})</div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {photos.map((url, i) => (
                      <img key={i} src={`${API}${url}`} alt={`Photo ${i + 1}`} style={{ width: 95, height: 75, objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }} onClick={() => window.open(`${API}${url}`, '_blank')} />
                    ))}
                  </div>
                </div>
              )}

              {[
                { label: 'Type',        value: typeLabel },
                { label: 'District',    value: r.district || 'Unknown' },
                { label: 'Submitted',   value: new Date(r.submitted_date).toLocaleString() },
                { label: 'Coordinates', value: coordText },
                ...(r.reporter_name    ? [{ label: 'Reporter', value: r.reporter_name }]    : []),
                ...(r.reporter_contact ? [{ label: 'Contact',  value: r.reporter_contact }] : []),
              ].map(d => (
                <div key={d.label} style={{ marginBottom: '0.85rem' }}>
                  <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>{d.label}</div>
                  <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>{d.value}</div>
                </div>
              ))}

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '5px' }}>Description</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', padding: '0.75rem' }}>
                  {r.description || 'No description provided.'}
                </div>
              </div>

              {mapsHref !== null && (
                <a href={mapsHref} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: 'rgba(3,105,161,0.15)', border: '1px solid rgba(3,105,161,0.3)', color: '#38bdf8', padding: '0.6rem', borderRadius: '10px', textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.75rem' }}>
                  🗺️ View on Google Maps
                </a>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>Actions</div>
                {r.status !== 'verified' && (
                  <button disabled={busy} onClick={() => updateStatus(r.report_id, 'verified')} style={{ background: 'linear-gradient(135deg,rgba(22,163,74,0.2),rgba(22,163,74,0.1))', border: '1px solid rgba(22,163,74,0.4)', color: '#16a34a', padding: '0.75rem', borderRadius: '10px', cursor: busy ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: '0.88rem' }}>
                    {busy ? '⏳' : '✅'} Verify — Confirmed Breeding Site
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button disabled={busy} onClick={() => updateStatus(r.report_id, 'rejected')} style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', color: '#ef4444', padding: '0.75rem', borderRadius: '10px', cursor: busy ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: '0.88rem' }}>
                    {busy ? '⏳' : '❌'} Reject — Not a Breeding Site
                  </button>
                )}
                {r.status !== 'pending' && (
                  <button disabled={busy} onClick={() => updateStatus(r.report_id, 'pending')} style={{ background: 'rgba(217,119,6,0.1)', border: '1px solid rgba(217,119,6,0.3)', color: '#d97706', padding: '0.65rem', borderRadius: '10px', cursor: busy ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: '0.82rem' }}>
                    {busy ? '⏳' : '↩'} Reset to Pending
                  </button>
                )}
                <button disabled={busy} onClick={() => deleteReport(r.report_id)} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)', padding: '0.65rem', borderRadius: '10px', cursor: busy ? 'not-allowed' : 'pointer', fontSize: '0.82rem' }}>
                  🗑️ Delete Report Permanently
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* ── Messages section at bottom ── */}
      <MessagesSection />

    </main>
  );
}
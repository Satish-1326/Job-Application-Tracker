import { useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, Plus, Search, MapPin, CalendarDays, ExternalLink, Pencil, Trash2, X, LayoutDashboard, TrendingUp, Clock3, CheckCircle2, XCircle } from 'lucide-react';
import { api } from './services/api';

const STATUSES = ['Applied','Interview','Offer','Rejected'];
const blank = () => ({ company:'', role:'', location:'', status:'Applied', appliedDate:new Date().toISOString().slice(0,10), jobUrl:'', notes:'' });

function StatCard({label,value,icon:Icon,tone}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div><p>{label}</p><strong>{value}</strong></div></div>;
}
function ApplicationModal({item,onClose,onSave}) {
  const [form,setForm] = useState(item || blank());
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const change = e => setForm({...form,[e.target.name]:e.target.value});
  async function submit(e) {
    e.preventDefault(); setSaving(true); setError('');
    try { await onSave(form); onClose(); } catch(err) { setError(err.message); } finally { setSaving(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <form className="modal" onSubmit={submit}>
      <div className="modal-head"><div><span className="eyebrow">{item?'UPDATE RECORD':'NEW RECORD'}</span><h2>{item?'Edit application':'Add an application'}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
      <div className="form-grid">
        <label>Company name *<input name="company" value={form.company} onChange={change} required maxLength="100" placeholder="e.g. Infosys"/></label>
        <label>Job title *<input name="role" value={form.role} onChange={change} required maxLength="100" placeholder="e.g. Java Developer"/></label>
        <label>Location<input name="location" value={form.location} onChange={change} placeholder="e.g. Pune"/></label>
        <label>Status<select name="status" value={form.status} onChange={change}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Applied date *<input type="date" name="appliedDate" value={String(form.appliedDate).slice(0,10)} onChange={change} required/></label>
        <label>Job URL<input type="url" name="jobUrl" value={form.jobUrl} onChange={change} placeholder="https://..."/></label>
        <label className="full">Notes<textarea name="notes" value={form.notes} onChange={change} rows="3" maxLength="1000" placeholder="Interview details, contact person, next steps..."/></label>
      </div>
      {error&&<p className="form-error">{error}</p>}
      <div className="modal-actions"><button type="button" className="btn btn-light" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving?'Saving...':'Save application'}</button></div>
    </form>
  </div>;
}

export default function App() {
  const [items,setItems] = useState([]);
  const [search,setSearch] = useState('');
  const [status,setStatus] = useState('All statuses');
  const [modal,setModal] = useState(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (status !== 'All statuses') params.status = status;
      const result = await api.list(params); setItems(result.data);
    } catch(err) { setError(err.message); } finally { setLoading(false); }
  }
  useEffect(()=>{ const timer=setTimeout(load,250); return ()=>clearTimeout(timer); },[search,status]);
  const stats = useMemo(()=>({
    total:items.length,
    interview:items.filter(x=>x.status==='Interview').length,
    offers:items.filter(x=>x.status==='Offer').length,
    rejected:items.filter(x=>x.status==='Rejected').length
  }),[items]);
  async function save(data) {
    if (modal?.item?._id) await api.update(modal.item._id,data); else await api.create(data);
    setNotice(modal?.item?'Application updated':'Application added'); await load();
  }
  async function remove(item) {
    if (!window.confirm(`Delete the ${item.role} application at ${item.company}?`)) return;
    try { await api.remove(item._id); setNotice('Application deleted'); await load(); }
    catch(err) { setError(err.message); }
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><BriefcaseBusiness size={21}/></div><span>jobtrack<span className="brand-dot">.</span></span></div>
      <div className="side-label">WORKSPACE</div><div className="nav-item active"><LayoutDashboard size={18}/> Overview</div>
      <div className="sidebar-bottom"><div className="profile"><div className="avatar">JD</div><div><b>Job Seeker</b><small>Personal workspace</small></div></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-right"><span className="today">{new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span><div className="avatar small">JD</div></div></header>
      <section className="content">
        <div className="welcome-row"><div><span className="eyebrow">YOUR CAREER, ORGANIZED</span><h1>Application overview</h1><p className="subtitle">Keep every opportunity moving forward.</p></div><button className="btn btn-primary" onClick={()=>setModal({item:null})}><Plus size={18}/> Add application</button></div>
        {notice&&<div className="notice">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
        {error&&<div className="alert">{error}<button onClick={()=>setError('')}><X size={14}/></button></div>}
        <div className="stats-grid">
          <StatCard label="Total applications" value={stats.total} icon={BriefcaseBusiness} tone="purple"/>
          <StatCard label="Interviews" value={stats.interview} icon={Clock3} tone="blue"/>
          <StatCard label="Offers received" value={stats.offers} icon={CheckCircle2} tone="green"/>
          <StatCard label="Not selected" value={stats.rejected} icon={XCircle} tone="orange"/>
        </div>
        <section className="panel">
          <div className="panel-heading"><div><h2>Your applications</h2><p>Manage and monitor your job search pipeline.</p></div><span className="count-pill">{items.length} records</span></div>
          <div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search company, role or location..."/></div><select className="filter" value={status} onChange={e=>setStatus(e.target.value)}><option>All statuses</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></div>
          {loading?<div className="state">Loading applications...</div>:items.length===0?<div className="empty"><div className="empty-icon"><TrendingUp size={25}/></div><h3>No applications found</h3><p>{search||status!=='All statuses'?'Try changing your search or filter.':'Add your first application to start tracking your job search.'}</p>{!search&&status==='All statuses'&&<button className="btn btn-primary" onClick={()=>setModal({item:null})}><Plus size={17}/> Add application</button>}</div>:
          <div className="table-wrap"><table><thead><tr><th>COMPANY / ROLE</th><th>LOCATION</th><th>APPLIED DATE</th><th>STATUS</th><th className="actions-head">ACTIONS</th></tr></thead><tbody>{items.map(item=><tr key={item._id}><td><div className="company-cell"><div className="company-logo">{item.company.slice(0,1).toUpperCase()}</div><div><b>{item.company}</b><small>{item.role}</small></div></div></td><td><span className="muted"><MapPin size={14}/>{item.location||'—'}</span></td><td><span className="muted"><CalendarDays size={14}/>{new Date(item.appliedDate).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</span></td><td><span className={`status status-${item.status.toLowerCase()}`}><i/>{item.status}</span></td><td><div className="row-actions">{item.jobUrl&&<a className="icon-btn" href={item.jobUrl} target="_blank" rel="noreferrer" title="Open job"><ExternalLink size={16}/></a>}<button className="icon-btn" title="Edit" onClick={()=>setModal({item})}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete" onClick={()=>remove(item)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}
        </section>
        <footer>JobTrack <span>•</span> Built with MongoDB, Express, React & Node.js</footer>
      </section>
    </main>
    {modal&&<ApplicationModal item={modal.item} onClose={()=>setModal(null)} onSave={save}/>}
  </div>;
}

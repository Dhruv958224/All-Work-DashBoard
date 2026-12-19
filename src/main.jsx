import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const labels = { todo: 'To do', in_progress: 'In progress', client_review: 'Client review', blocked: 'Blocked', done: 'Done' };
const levels = { urgent: 0, high: 1, normal: 2, low: 3 };
const icons = {
  layers: <><rect x="4" y="4" width="16" height="5" rx="1"/><rect x="4" y="11" width="16" height="5" rx="1"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  alert: <><path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5m0 3v.1"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
  search: <><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></>,
  filter: <path d="M3 6h18M6 12h12M9 18h6"/>,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="M5 5l14 14M19 5 5 19"/>,
  moon: <path d="M20.5 15.6A8.5 8.5 0 0 1 8.4 3.5 8.5 8.5 0 1 0 20.5 15.6Z"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/></>,
  spark: <path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z"/>,
  settings: <><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/></>,
};
function Icon({ name, size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}
function ownersOf(item) { return Array.isArray(item.owners) ? item.owners : String(item.owners || '').split(/[, ]+/).filter(Boolean); }
function overdue(item, today) { return item.status !== 'done' && !!item.due && item.due < today; }
function dueToday(item, today) { return item.status !== 'done' && item.due === today; }
function attention(item, today) { return item.status === 'blocked' || overdue(item, today) || dueToday(item, today) || (item.status !== 'done' && item.priority === 'urgent'); }
function dateText(date) { if (!date) return 'No due date'; const d = new Date(date + 'T12:00:00'); return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
function Select({ label, value, onChange, children }) {
  return <label className="select-wrap"><span className="sr-only">{label}</span><select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>{children}</select><span className="select-arrow">⌄</span></label>;
}
function Card({ icon, title, count, tone, note, active, onClick }) {
  return <button type="button" className={`metric metric-${tone} ${active ? 'metric-active' : ''}`} aria-pressed={active} onClick={onClick}>
    <span className="metric-top"><span className="metric-icon"><Icon name={icon}/></span><Icon name="arrow" size={16}/></span>
    <span className="metric-number">{count}</span><span className="metric-label">{title}</span><span className="metric-note">{note}</span>
  </button>;
}
function Row({ item, today, people, onClick }) {
  const late = overdue(item, today);
  const blocked = item.status === 'blocked';
  const owners = ownersOf(item);
  const daysLate = late ? Math.round((new Date(today + 'T12:00:00') - new Date(item.due + 'T12:00:00')) / 86400000) : 0;
  return <button type="button" className={`work-row ${late || blocked ? 'work-row-risk' : ''}`} onClick={onClick}>
    <span className={`row-mark ${blocked ? 'mark-blocked' : late ? 'mark-late' : item.status === 'done' ? 'mark-done' : 'mark-regular'}`}/>
    <span className="row-main"><span className="row-title">{item.title || 'Untitled task'} {blocked && <span className="inline-risk">Blocked</span>}</span>
      <span className="row-sub">{item.client || 'Unknown client'} <span className="bullet">·</span> {item.brand || 'No brand'} <span className="bullet">·</span> {item.type || 'Task'}</span></span>
    <span className={`status status-${item.status}`}>{labels[item.status] || item.status}</span>
    <span className={`priority priority-${item.priority}`}>{item.priority || 'normal'}</span>
    <span className="row-owners">{owners.length ? owners.slice(0, 3).map(o => <span className="avatar" title={people[o] || o} key={o}>{o}</span>) : <span className="muted">Unassigned</span>}{owners.length > 3 && <small>+{owners.length - 3}</small>}</span>
    <span className={`due-pill ${late ? 'due-late' : dueToday(item, today) ? 'due-today' : ''}`}><Icon name="calendar" size={13}/>{late ? `${daysLate}d overdue` : dueToday(item, today) ? 'Due today' : dateText(item.due)}</span>
    <span className="row-chevron"><Icon name="chevron" size={16}/></span>
  </button>;
}
function Group({ name, desc, color, items, today, people, open }) {
  if (!items.length) return null;
  return <section className="list-section"><div className="section-heading"><div className="section-title"><span className={`section-dot dot-${color}`}/><h3>{name}</h3><span className="section-count">{items.length}</span></div><p>{desc}</p></div><div className="rows">{items.map(item => <Row key={item._key} item={item} today={today} people={people} onClick={() => open(item)}/>)}</div></section>;
}
function App() {
  const [work, setWork] = useState([]);
  const [today, setToday] = useState('');
  const [people, setPeople] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('attention');
  const [mode, setMode] = useState('normal');
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('tracker-theme') || 'light'; } catch { return 'light'; } });
  const [search, setSearch] = useState('');
  const [client, setClient] = useState('all');
  const [owner, setOwner] = useState('all');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sort, setSort] = useState('urgency');
  const [quick, setQuick] = useState('all');
  const [limit, setLimit] = useState(15);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('tracker-theme', theme); } catch { /* storage optional */ }
  }, [theme]);

  useEffect(() => {
    async function load() {
      try {
        const [a, b] = await Promise.all([fetch('/data/work-items.json'), fetch('/data/people-and-clients.json')]);
        if (!a.ok || !b.ok) throw new Error('Place the two original JSON files in public/data/.');
        const jobs = await a.json();
        const info = await b.json();
        const list = Array.isArray(jobs) ? jobs : jobs.items ?? jobs.workItems ?? jobs.work_items ?? jobs.jobs;
        const date = jobs.today ?? jobs.currentDate ?? jobs.current_date;
        if (!Array.isArray(list) || !date) throw new Error('Check the data format: work-items.json needs items and today.');
        setWork(list.map((item, index) => ({ ...item, _key: String(item.id ?? index) })));
        setToday(date);
        const source = info.people ?? info.members ?? info.team ?? [];
        if (Array.isArray(source)) {
          const names = {};
          source.forEach(p => { names[p.initials ?? p.id ?? p.code] = p.name ?? p.fullName ?? p.initials; });
          setPeople(names);
        } else {
          const names = {};
          Object.entries(source).forEach(([key, value]) => { names[key] = typeof value === 'string' ? value : value.name ?? key; });
          setPeople(names);
        }
      } catch (e) { setError(e.message); }
      setLoading(false);
    }
    load();
  }, []);

  function changeTab(next) { setTab(next); setQuick('all'); setStatus('all'); setLimit(15); setMenuOpen(false); }
  function clearFilters() { setSearch(''); setClient('all'); setOwner('all'); setStatus('all'); setPriority('all'); setQuick('all'); setLimit(15); }

  let items = mode === 'empty' ? [] : [...work];
  if (mode === 'overloaded') {
    items = [];
    for (let copy = 0; copy < 5; copy++) work.forEach(item => items.push({ ...item, _key: `${item._key}-${copy}`, id: copy ? `${item.id}-copy-${copy}` : item.id }));
  }
  const total = items.length;
  const lateCount = items.filter(i => overdue(i, today)).length;
  const blockedCount = items.filter(i => i.status === 'blocked').length;
  const todayCount = items.filter(i => dueToday(i, today)).length;
  const doneCount = items.filter(i => i.status === 'done').length;
  const attentionCount = items.filter(i => attention(i, today)).length;
  const clients = [...new Set(items.map(i => i.client).filter(Boolean))].sort();
  const owners = [...new Set(items.flatMap(ownersOf))].sort();

  const filtered = items.filter(i => {
    if (tab === 'attention' && !attention(i, today)) return false;
    if (tab === 'completed' && i.status !== 'done') return false;
    if (quick === 'late' && !overdue(i, today)) return false;
    if (quick === 'today' && !dueToday(i, today)) return false;
    if (client !== 'all' && i.client !== client) return false;
    if (owner !== 'all' && !ownersOf(i).includes(owner)) return false;
    if (status !== 'all' && i.status !== status) return false;
    if (priority !== 'all' && i.priority !== priority) return false;
    return [i.title, i.id, i.client, i.brand, i.type, ...ownersOf(i)].join(' ').toLowerCase().includes(search.toLowerCase().trim());
  });
  function rank(i) {
    if (i.status === 'blocked') return 0;
    if (overdue(i, today)) return 1;
    if (dueToday(i, today)) return 2;
    if (i.status === 'done') return 6;
    return (levels[i.priority] ?? 2) + 3;
  }
  filtered.sort((a, b) => {
    if (sort === 'client') return String(a.client || '').localeCompare(String(b.client || ''));
    if (sort === 'priority') return (levels[a.priority] ?? 2) - (levels[b.priority] ?? 2);
    if (sort === 'due') return String(a.due || '9999').localeCompare(String(b.due || '9999'));
    return rank(a) - rank(b) || String(a.due || '9999').localeCompare(String(b.due || '9999'));
  });
  const shown = filtered.slice(0, limit);
  const urgent = shown.filter(i => i.status === 'blocked' || overdue(i, today));
  const next = shown.filter(i => !urgent.includes(i) && (dueToday(i, today) || (i.status !== 'done' && i.priority === 'urgent')));
  const other = shown.filter(i => !urgent.includes(i) && !next.includes(i));
  const hasFilters = search || client !== 'all' || owner !== 'all' || status !== 'all' || priority !== 'all' || quick !== 'all';

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-logo"><Icon name="layers" size={21}/></div><div><strong>studioflow<span className="brand-dot">.</span></strong><span className="brand-caption">WORKSPACE</span></div></div>
      <div className="sidebar-label">WORK VIEWS</div>
      <nav aria-label="Work views">
        <button type="button" className={`nav-item ${tab === 'attention' ? 'nav-active' : ''}`} onClick={() => changeTab('attention')}><Icon name="layers"/> Needs attention</button>
        <button type="button" className={`nav-item ${tab === 'all' ? 'nav-active' : ''}`} onClick={() => changeTab('all')}><Icon name="grid"/> All work <span className="nav-count">{total}</span></button>
        <button type="button" className={`nav-item ${tab === 'completed' ? 'nav-active' : ''}`} onClick={() => changeTab('completed')}><Icon name="check"/> Completed</button>
      </nav>
      <div className="sidebar-bottom"><div className="help-panel"><div className="help-star"><Icon name="spark" size={17}/></div><strong>Stay on top of work</strong><p>Spot what needs your attention without the noise.</p></div><div className="identity"><div className="identity-avatar">SF</div><span><strong>Studio workspace</strong><small>Team dashboard</small></span><Icon name="settings" size={17}/></div></div>
    </aside>
    {menuOpen && <button type="button" className="mobile-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)}/>}
    <main className="main">
      <header className="topbar"><div className="mobile-top"><button type="button" className="icon-button" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Icon name="menu"/></button><span className="mobile-brand">studioflow<span className="brand-dot">.</span></span></div><div className="breadcrumb">Workspace <Icon name="chevron" size={13}/> <strong>All work</strong></div><div className="top-actions"><span className="today-text"><Icon name="calendar" size={16}/> {dateText(today)}</span><button type="button" className="theme-toggle" aria-label="Toggle theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}><Icon name={theme === 'light' ? 'moon' : 'sun'}/></button><span className="top-avatar">SF</span></div></header>
      <div className="page-content">
        <div className="intro"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR WORKSPACE AT A GLANCE</div><h1>All work<span className="heading-period">.</span></h1><p>Know what needs your attention, then get moving.</p></div>
          <div className="mode-control"><span>Preview state</span><Select label="Preview state" value={mode} onChange={v => { setMode(v); clearFilters(); }}><option value="normal">Normal · real data</option><option value="empty">Empty · 0 items</option><option value="overloaded">Overloaded · 5×</option></Select></div></div>
        {loading ? <div className="center-state">Loading work...</div> : error ? <div className="center-state error-state"><h2>Unable to load work data</h2><p>{error}</p></div> : <>
          <div className="metrics">
            <Card icon="alert" title="Overdue" count={lateCount} tone="red" note="Past their due date" active={quick === 'late'} onClick={() => { changeTab('all'); setQuick('late'); }}/>
            <Card icon="clock" title="Blocked" count={blockedCount} tone="orange" note="Waiting on a resolution" active={tab === 'all' && status === 'blocked'} onClick={() => { changeTab('all'); setStatus('blocked'); }}/>
            <Card icon="calendar" title="Due today" count={todayCount} tone="blue" note="Needs action today" active={quick === 'today'} onClick={() => { changeTab('all'); setQuick('today'); }}/>
            <Card icon="check" title="Completed" count={doneCount} tone="green" note={`${total ? Math.round(doneCount / total * 100) : 0}% of total work`} active={tab === 'completed'} onClick={() => changeTab('completed')}/>
          </div>
          <section className="work-panel" id="work-list">
            <div className="panel-top"><div><h2>Work queue <span className="queue-count">{filtered.length}</span></h2><p>Prioritized so you can focus on what matters.</p></div><div className="panel-top-right"><span className="live-dot"/> {total} total work items</div></div>
            <div className="tabbar" role="tablist" aria-label="Work views">
              {[['attention', 'Needs attention', attentionCount], ['all', 'All items', total], ['completed', 'Completed', doneCount]].map(([key, name, count]) => <button key={key} type="button" role="tab" aria-selected={tab === key} className={`tab ${tab === key ? 'active-tab' : ''}`} onClick={() => changeTab(key)}>{name} <span>{count}</span></button>)}
            </div>
            {quick !== 'all' && <div className="focus-banner"><span>Showing {quick === 'late' ? 'overdue' : 'due today'} work</span><button type="button" onClick={() => setQuick('all')}>Clear quick filter ×</button></div>}
            <div className="toolbar"><label className="search-box"><Icon name="search" size={17}/><span className="sr-only">Search work</span><input value={search} placeholder="Search tasks, clients, brands..." onChange={e => { setSearch(e.target.value); setLimit(15); }}/></label>
              <button type="button" className="filter-toggle" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}><Icon name="filter" size={16}/> Filters {hasFilters && <span className="filter-notice"/>}</button>
              <div className="sorter"><span>Sort:</span><Select label="Sort work" value={sort} onChange={setSort}><option value="urgency">Most urgent</option><option value="due">Due date</option><option value="priority">Priority</option><option value="client">Client</option></Select></div>
            </div>
            <div className={`advanced-filters ${filtersOpen ? 'filters-visible' : ''}`}>
              <Select label="Filter clients" value={client} onChange={setClient}><option value="all">All clients</option>{clients.map(c => <option key={c} value={c}>{c}</option>)}</Select>
              <Select label="Filter owners" value={owner} onChange={setOwner}><option value="all">All owners</option>{owners.map(o => <option key={o} value={o}>{people[o] || o}</option>)}</Select>
              <Select label="Filter statuses" value={status} onChange={setStatus}><option value="all">All statuses</option>{Object.entries(labels).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</Select>
              <Select label="Filter priorities" value={priority} onChange={setPriority}><option value="all">All priorities</option>{Object.keys(levels).map(p => <option key={p} value={p}>{p}</option>)}</Select>
              <button type="button" className="clear-button" onClick={clearFilters}>Clear filters</button>
            </div>
            {!filtered.length ? <div className="empty-state"><div className="empty-graphic"><Icon name="search" size={30}/></div><h3>{total ? 'Nothing matches this view' : 'A clean slate'}</h3><p>{total ? 'Try clearing filters or switching views.' : 'No data here. Switch back to Normal to see real data.'}</p>{total > 0 && <button type="button" onClick={() => { clearFilters(); changeTab('all'); }}>Show all work <Icon name="arrow" size={15}/></button>}</div> : <>
              <div className="list-head"><span>WORK ITEM</span><span>STATUS</span><span>PRIORITY</span><span>ASSIGNEE</span><span>DUE DATE</span><span/></div>
              {sort === 'urgency' && tab !== 'completed' ? <>
                <Group name="Needs immediate attention" desc="Blocked or past due" color="danger" items={urgent} today={today} people={people} open={setSelected}/>
                <Group name="Up next" desc="Due today or marked urgent" color="warning" items={next} today={today} people={people} open={setSelected}/>
                <Group name="On track" desc="Everything else" color="calm" items={other} today={today} people={people} open={setSelected}/>
              </> : <Group name={tab === 'completed' ? 'Finished work' : 'Matching work'} desc="Items in this view" color="calm" items={shown} today={today} people={people} open={setSelected}/>}
              <div className="list-footer"><span>Showing {shown.length} of {filtered.length} items</span>{shown.length < filtered.length && <button type="button" onClick={() => setLimit(limit + 25)}>Load 25 more <Icon name="arrow" size={15}/></button>}</div>
            </>}
          </section>
          <p className="footer-note">Designed to make urgent work impossible to miss. <span>StudioFlow · Work overview</span></p>
        </>}
      </div>
    </main>
    {selected && <div className="drawer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}><aside className="drawer" role="dialog" aria-modal="true" aria-label="Work details">
      <div className="drawer-header"><span>WORK DETAILS</span><button type="button" className="icon-button" aria-label="Close details" onClick={() => setSelected(null)}><Icon name="close"/></button></div>
      <h2>{selected.title}</h2><p className="drawer-id">#{selected.id}</p>
      <div className="drawer-tags"><span className={`status status-${selected.status}`}>{labels[selected.status] || selected.status}</span><span className={`priority priority-${selected.priority}`}>{selected.priority || 'normal'}</span></div>
      <dl className="details-grid"><dt>Client</dt><dd>{selected.client || '—'}</dd><dt>Brand</dt><dd>{selected.brand || '—'}</dd><dt>Type</dt><dd>{selected.type || '—'}</dd><dt>Due date</dt><dd>{dateText(selected.due)}</dd><dt>Owners</dt><dd>{ownersOf(selected).map(o => people[o] || o).join(', ') || 'Unassigned'}</dd></dl>
      <div className="drawer-tip"><Icon name="spark" size={18}/><p>Details from the original assignment data.</p></div>
    </aside></div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);

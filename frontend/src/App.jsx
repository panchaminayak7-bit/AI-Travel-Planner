import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass, MapPin, CalendarDays, Wallet, Users, Sparkles, Bookmark,
  LayoutDashboard, Plus, ArrowUpRight, Clock3, Utensils, Hotel, Train,
  RefreshCw, Trash2, ChevronRight, Menu, X, Heart, Mountain, Camera,
  CheckCircle2, AlertCircle, Edit3, Save, Plane, Globe2, Share2, Download, PlusCircle, XCircle
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const today = new Date().toISOString().slice(0, 10);
const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
const interestOptions = ['Sightseeing', 'Food', 'Nature', 'Adventure', 'Culture', 'Shopping', 'Photography', 'Relaxation', 'Nightlife'];

function money(value, currency='INR') {
  try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(value || 0)); }
  catch { return `${currency} ${Math.round(value || 0)}`; }
}
function App() {
  const [page, setPage] = useState('overview');
  const [trips, setTrips] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [form, setForm] = useState({
    destination:'Goa, India', start_date:tomorrow, end_date:tomorrow,
    budget:15000, currency:'INR', traveler_type:'solo', group_size:1,
    pace:'balanced', accommodation:'comfortable', transport_mode:'mixed', interests:['Sightseeing','Food','Nature'], notes:''
  });

  async function request(path, options={}) {
    const response = await fetch(`${API}${path}`, {
      ...options, headers:{'Content-Type':'application/json', ...(options.headers || {})}
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || `Request failed (${response.status})`);
    return data;
  }
  async function loadTrips() {
    try { setTrips(await request('/api/trips')); }
    catch (e) { setError(`Backend connection: ${e.message}. Start FastAPI on port 8000.`); }
  }
  useEffect(() => { loadTrips(); const sharedTripId = new URLSearchParams(window.location.search).get('trip'); if (sharedTripId) openTrip(sharedTripId); }, []);
  const totalBudget = useMemo(() => trips.reduce((sum,t) => sum + Number(t.budget || 0), 0), [trips]);

  function update(key, value) { setForm(old => ({...old, [key]:value})); }
  function toggleInterest(item) {
    setForm(old => ({...old, interests: old.interests.includes(item) ? old.interests.filter(x=>x!==item) : [...old.interests,item]}));
  }
  async function generate(e) {
    e.preventDefault(); setLoading(true); setError(''); setNotice('');
    try {
      const payload = {...form, budget:Number(form.budget), group_size:Number(form.group_size), interests:form.interests.map(x=>x.toLowerCase())};
      const trip = await request('/api/trips/generate', {method:'POST', body:JSON.stringify(payload)});
      await loadTrips(); setSelected(trip); setPage('itinerary'); setNotice('Your personalized itinerary is ready.');
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }
  async function openTrip(id) {
    try { const trip = await request(`/api/trips/${id}`); setSelected(trip); setPage('itinerary'); setError(''); }
    catch(e) { setError(e.message); }
  }
  async function saveEdits() {
    if (!selected) return;
    try {
      const updated = await request(`/api/trips/${selected.id}`, {method:'PUT', body:JSON.stringify({itinerary:selected.itinerary})});
      setSelected(updated); await loadTrips(); setNotice('Itinerary changes saved.'); setError('');
    } catch(e) { setError(e.message); }
  }
  async function regenerate(day) {
    setLoading(true); setError('');
    try { const updated = await request(`/api/trips/${selected.id}/regenerate/${day}`, {method:'POST'}); setSelected(updated); await loadTrips(); setNotice(`Day ${day} regenerated.`); }
    catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }
  async function removeTrip(id) {
    if (!confirm('Delete this saved trip?')) return;
    try { await request(`/api/trips/${id}`, {method:'DELETE'}); setTrips(await request('/api/trips')); if(selected?.id===id){setSelected(null);setPage('overview');} setNotice('Trip deleted.'); }
    catch(e) { setError(e.message); }
  }

  const nav = [
    {id:'overview',label:'Overview',icon:LayoutDashboard},
    {id:'builder',label:'Plan a trip',icon:Plus},
    {id:'saved',label:'My trips',icon:Bookmark}
  ];
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Compass size={21}/></div><span>Wanderwise</span><button className="mobile-close" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(n=><button key={n.id} className={`nav-link ${page===n.id?'active':''}`} onClick={()=>{setPage(n.id);setMobileNav(false);setError('');}}><n.icon size={18}/>{n.label}{n.id==='saved'&&<span className="nav-count">{trips.length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Sparkles size={17}/></div><b>Travel, thoughtfully.</b><p>Make room for the moments that matter.</p></div><div className="profile"><div className="avatar">W</div><div><b>Traveler</b><small>Personal workspace</small></div><Globe2 size={17}/></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <b>{page==='builder'?'Plan a trip':page==='saved'?'My trips':page==='itinerary'?'Itinerary':'Overview'}</b></div><div className="top-actions"><span className="status-dot"></span><span>Planner ready</span><button className="top-plan" onClick={()=>setPage('builder')}><Plus size={16}/> New trip</button></div></header>
      <div className="content">
        {error && <div className="alert error"><AlertCircle size={17}/><span>{error}</span><button onClick={()=>setError('')}><X size={15}/></button></div>}
        {notice && <div className="alert success"><CheckCircle2 size={17}/><span>{notice}</span><button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {page==='overview' && <Overview trips={trips} totalBudget={totalBudget} onPlan={()=>setPage('builder')} onOpen={openTrip} onSaved={()=>setPage('saved')}/>}
        {page==='builder' && <Builder form={form} update={update} toggleInterest={toggleInterest} onSubmit={generate} loading={loading}/>}
        {page==='saved' && <Saved trips={trips} onOpen={openTrip} onDelete={removeTrip} onPlan={()=>setPage('builder')}/>}
        {page==='itinerary' && selected && <Itinerary trip={selected} setTrip={setSelected} onSave={saveEdits} onRegenerate={regenerate} loading={loading} onBack={()=>setPage('saved')}/>}
        {page==='itinerary' && !selected && <div className="empty-state"><Plane size={32}/><h2>No itinerary selected</h2><button className="primary-btn" onClick={()=>setPage('builder')}>Plan a trip</button></div>}
      </div>
      <footer>Wanderwise <span>·</span> Plan less. Experience more.</footer>
    </main>
  </div>;
}

function PageHeading({eyebrow,title,subtitle,action}) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}
function Overview({trips,totalBudget,onPlan,onOpen,onSaved}) {
  return <>
    <PageHeading eyebrow="YOUR TRAVEL SPACE" title="Make every journey count." subtitle="A little inspiration, a thoughtful plan, and more time for the good parts." action={<button className="primary-btn" onClick={onPlan}><Plus size={17}/> Plan a trip</button>}/>
    <section className="hero-banner"><div className="hero-copy"><span className="hero-kicker"><Sparkles size={14}/> YOUR NEXT STORY STARTS HERE</span><h2>Go somewhere<br/>that moves you.</h2><p>Tell us what you love. We'll shape it into a day-by-day travel plan that feels like yours.</p><button className="hero-btn" onClick={onPlan}>Create my itinerary <ArrowUpRight size={17}/></button></div><div className="hero-art"><div className="sun"></div><div className="mountain back"></div><div className="mountain front"></div><div className="lake"></div><div className="hero-stamp"><Compass size={19}/><span>TAKE<br/>THE SCENIC<br/>ROUTE</span></div></div></section>
    <div className="section-row"><div><h2>Your overview</h2><p>A snapshot of your travel planning.</p></div></div>
    <div className="stats-grid">
      <Stat icon={Bookmark} label="Saved trips" value={trips.length} sub="Your travel ideas, all in one place"/>
      <Stat icon={Wallet} label="Planned budgets" value={money(totalBudget)} sub="Combined budget across saved trips"/>
      <Stat icon={Sparkles} label="Planning style" value="Personalized" sub="Built around what you enjoy"/>
    </div>
    <div className="section-row"><div><h2>Recently planned</h2><p>Pick up where your travel inspiration left off.</p></div><button className="text-btn" onClick={onSaved}>View all trips <ChevronRight size={16}/></button></div>
    {trips.length===0?<div className="empty-panel"><div className="empty-illustration"><Plane size={27}/></div><h3>Your next adventure is waiting.</h3><p>Start with a destination. We'll help with the details.</p><button className="outline-btn" onClick={onPlan}>Create your first trip <ArrowUpRight size={16}/></button></div>:<div className="trip-grid">{trips.slice(0,3).map(t=><TripCard key={t.id} trip={t} onOpen={onOpen}/>)}</div>}
  </>;
}
function Stat({icon:Icon,label,value,sub}) {return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={18}/></div></div><strong>{value}</strong><small>{sub}</small></div>}

function Builder({form,update,toggleInterest,onSubmit,loading}) {
  const days = Math.max(1, Math.round((new Date(form.end_date)-new Date(form.start_date))/86400000)+1);
  return <>
    <PageHeading eyebrow="THE TRIP STUDIO" title="Let's plan your escape." subtitle="A few details are all we need to make a trip that feels like you."/>
    <form className="builder-layout" onSubmit={onSubmit}>
      <div className="form-panel">
        <div className="form-section"><div className="form-section-title"><span className="step-number">01</span><div><h3>Where to?</h3><p>Start with the place on your mind.</p></div></div>
          <label className="field-label">DESTINATION</label><div className="input-wrap"><MapPin size={18}/><input required minLength="2" maxLength="100" value={form.destination} onChange={e=>update('destination',e.target.value)} placeholder="e.g. Kyoto, Japan"/></div>
        </div>
        <div className="form-section"><div className="form-section-title"><span className="step-number">02</span><div><h3>When are you going?</h3><p>Choose your travel dates.</p></div></div>
          <div className="two-col"><div><label className="field-label">START DATE</label><div className="input-wrap"><CalendarDays size={17}/><input type="date" required min={today} value={form.start_date} onChange={e=>{update('start_date',e.target.value);if(e.target.value>form.end_date)update('end_date',e.target.value);}}/></div></div><div><label className="field-label">END DATE</label><div className="input-wrap"><CalendarDays size={17}/><input type="date" required min={form.start_date||today} value={form.end_date} onChange={e=>update('end_date',e.target.value)}/></div></div></div>
        </div>
        <div className="form-section"><div className="form-section-title"><span className="step-number">03</span><div><h3>Who's coming along?</h3><p>We'll tune the recommendations to your crew.</p></div></div>
          <div className="choice-grid">{[['solo','Solo','Just me'],['couple','Couple','Two travelers'],['group','Group','Friends or family']].map(([v,t,s])=><button type="button" key={v} className={`choice-card ${form.traveler_type===v?'chosen':''}`} onClick={()=>{update('traveler_type',v);if(v==='solo')update('group_size',1);if(v==='couple')update('group_size',2);}}><Users size={18}/><b>{t}</b><small>{s}</small></button>)}</div>
          {form.traveler_type==='group'&&<div className="group-size"><label className="field-label">GROUP SIZE</label><input type="number" min="3" max="30" value={form.group_size} onChange={e=>update('group_size',e.target.value)}/></div>}
        </div>
        <div className="form-section"><div className="form-section-title"><span className="step-number">04</span><div><h3>What do you love?</h3><p>Pick the experiences you'd like more of.</p></div></div>
          <div className="interest-list">{interestOptions.map(item=><button type="button" key={item} className={`interest-chip ${form.interests.includes(item)?'selected':''}`} onClick={()=>toggleInterest(item)}>{item==='Food'?<Utensils size={14}/>:item==='Nature'||item==='Adventure'?<Mountain size={14}/>:item==='Photography'?<Camera size={14}/>:<Heart size={14}/>} {item}</button>)}</div>
        </div>
        <div className="form-section"><div className="form-section-title"><span className="step-number">05</span><div><h3>Make it your kind of trip.</h3><p>Set a budget and the pace that feels right.</p></div></div>
          <div className="two-col"><div><label className="field-label">{form.traveler_type==='group'?'TOTAL GROUP BUDGET':'TOTAL TRIP BUDGET'}</label><div className="input-wrap"><Wallet size={17}/><input type="number" min="1" required value={form.budget} onChange={e=>update('budget',e.target.value)}/><select value={form.currency} onChange={e=>update('currency',e.target.value)}><option>INR</option><option>USD</option><option>EUR</option><option>GBP</option></select></div></div><div><label className="field-label">DAILY PACE</label><select className="select-field" value={form.pace} onChange={e=>update('pace',e.target.value)}><option value="relaxed">Relaxed</option><option value="balanced">Balanced</option><option value="packed">Packed</option></select></div></div>
          <div className="two-col lower-fields"><div><label className="field-label">ACCOMMODATION</label><select className="select-field" value={form.accommodation} onChange={e=>update('accommodation',e.target.value)}><option value="budget">Budget-friendly</option><option value="comfortable">Comfortable</option><option value="premium">Premium</option></select></div><div><label className="field-label">TRANSPORTATION PREFERENCE</label><select className="select-field" value={form.transport_mode} onChange={e=>update('transport_mode',e.target.value)}><option value="public">Public transport</option><option value="private">Private cab / car</option><option value="rental">Self-drive / rental</option><option value="mixed">Mix of options</option></select></div></div>
          <div className="lower-fields"><label className="field-label">EXTRA NOTES (OPTIONAL)</label><input className="plain-input" value={form.notes} onChange={e=>update('notes',e.target.value)} placeholder="Special requests, accessibility needs, or group preferences"/></div>
        </div>
        <button className="primary-btn generate-btn" disabled={loading||days>21||days<1}><Sparkles size={18}/>{loading?'Creating your itinerary…':'Generate my itinerary'}<ArrowUpRight size={17}/></button>
        {days>21&&<p className="form-warning">Please choose 21 days or fewer.</p>}
      </div>
      <aside className="summary-panel"><div className="summary-top"><span className="summary-icon"><Compass size={20}/></span><span>YOUR TRIP SNAPSHOT</span></div><h3>{form.destination||'Your destination'}</h3><p className="summary-dates">{form.start_date} → {form.end_date}</p><div className="summary-divider"></div><SummaryLine icon={CalendarDays} label="Duration" value={`${days} ${days===1?'day':'days'}`}/><SummaryLine icon={Users} label="Travelers" value={form.traveler_type==='solo'?'1 traveler':form.traveler_type==='couple'?'2 travelers':`${form.group_size} travelers`}/><SummaryLine icon={Wallet} label="Budget" value={money(form.budget,form.currency)}/><SummaryLine icon={Sparkles} label="Pace" value={form.pace}/><SummaryLine icon={Train} label="Transport" value={form.transport_mode}/><div className="summary-tip"><Sparkles size={16}/><p>Your itinerary will balance your interests, budget, and travel pace. You can edit it after generation.</p></div></aside>
    </form>
  </>;
}
function SummaryLine({icon:Icon,label,value}) {return <div className="summary-line"><span><Icon size={16}/>{label}</span><b>{value}</b></div>}

function TripCard({trip,onOpen}) {
  return <button className="trip-card" onClick={()=>onOpen(trip.id)}><div className="trip-cover"><div className="cover-orb"></div><MapPin size={20}/><span>{trip.traveler_type} trip</span></div><div className="trip-card-body"><h3>{trip.destination}</h3><p><CalendarDays size={14}/>{trip.start_date} — {trip.end_date}</p><div className="trip-card-foot"><b>{money(trip.budget,trip.currency)} budget</b><span>View plan <ArrowUpRight size={15}/></span></div></div></button>;
}
function Saved({trips,onOpen,onDelete,onPlan}) {
  return <><PageHeading eyebrow="YOUR COLLECTION" title="Trips worth looking forward to." subtitle="All your saved itineraries, ready whenever you are." action={<button className="primary-btn" onClick={onPlan}><Plus size={17}/> New trip</button>}/>{trips.length===0?<div className="empty-panel"><div className="empty-illustration"><Bookmark size={27}/></div><h3>No saved trips yet.</h3><p>Your generated itineraries will live here.</p><button className="outline-btn" onClick={onPlan}>Plan your first trip <ArrowUpRight size={16}/></button></div>:<div className="trip-grid">{trips.map(t=><div className="saved-wrap" key={t.id}><TripCard trip={t} onOpen={onOpen}/><button className="delete-trip" onClick={()=>onDelete(t.id)} title="Delete trip"><Trash2 size={16}/></button></div>)}</div>}</>;
}
function Itinerary({trip,setTrip,onSave,onRegenerate,loading,onBack}) {
  async function shareTrip() {
    const summary = `${trip.destination} trip (${trip.start_date} to ${trip.end_date})\n${trip.itinerary.map(d => `Day ${d.day}: ${d.activities.map(a => a.title).join(', ')}`).join('\n')}\nEstimated budget: ${money(trip.estimated_total, trip.currency)}.\nPlanning estimates only; verify details before travel.`;
    const shareUrl = `${window.location.origin}/?trip=${trip.id}`;
    if (navigator.share) { try { await navigator.share({title:`${trip.destination} travel plan`, text:summary, url:shareUrl}); } catch (e) { if (e.name !== 'AbortError') alert('Sharing was not available. You can use Print / Save PDF instead.'); } }
    else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(`${summary}\nOpen shared itinerary: ${shareUrl}`); alert('Trip summary and share link copied. Paste them into your group chat.'); }
    else { alert('Sharing is not supported in this browser. Use Print / Save PDF.'); }
  }
  function exportPdf() { window.print(); }

  const [activeDay,setActiveDay]=useState(0);
  useEffect(()=>{setActiveDay(0);},[trip.id]);
  const day=trip.itinerary[activeDay];
  function editActivity(index,key,value) {
    const updated={...trip,itinerary:trip.itinerary.map((d,i)=>i===activeDay?{...d,activities:d.activities.map((a,j)=>j===index?{...a,[key]:value}:a)}:d)};
    setTrip(updated);
  }
  function addActivity() {
    const title = window.prompt('Enter the activity or place name:');
    if (!title?.trim()) return;
    const updated = {...trip, itinerary:trip.itinerary.map((d,i)=>i===activeDay?{...d,activities:[...d.activities,{id:`custom-${Date.now()}`,time:'Flexible',title:title.trim(),category:'Personal choice',description:'Added by you. Check the location and details before travelling.',estimated_cost:0,notes:'',maps_url:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(title.trim()+', '+trip.destination)}`}]}:d)};
    setTrip(updated);
  }
  function removeActivity(index) {
    if (!window.confirm('Remove this activity from the day?')) return;
    setTrip({...trip,itinerary:trip.itinerary.map((d,i)=>i===activeDay?{...d,activities:d.activities.filter((_,j)=>j!==index)}:d)});
  }
  return <><PageHeading eyebrow="YOUR PERSONALIZED PLAN" title={trip.destination} subtitle={`${trip.start_date} — ${trip.end_date} · ${trip.group_size} travelers · ${trip.preferences?.pace||'balanced'} pace · ${trip.preferences?.transport_mode||'mixed'} transport`} action={<button className="outline-btn" onClick={onBack}>← All trips</button>}/>
    <div className="itinerary-toolbar"><div><span className="trip-tag"><CheckCircle2 size={14}/> ITINERARY CREATED</span><span className="trip-tag subtle">{trip.itinerary.length} days</span><span className="trip-tag subtle">Estimated: {money(trip.estimated_total,trip.currency)}</span></div><div className="toolbar-buttons"><button className="outline-btn" onClick={onSave}><Save size={16}/> Save edits</button><button className="outline-btn" onClick={shareTrip}><Share2 size={16}/> Share trip</button><button className="outline-btn" onClick={exportPdf}><Download size={16}/> Export / Print PDF</button></div></div>
    <div className="itinerary-layout"><aside className="day-nav"><h3>Your days</h3>{trip.itinerary.map((d,i)=><button key={i} className={activeDay===i?'day-link active':''} onClick={()=>setActiveDay(i)}><span>DAY {d.day}</span><b>{new Date(`${d.date}T12:00:00`).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</b><ChevronRight size={16}/></button>)}<div className="budget-mini"><Wallet size={17}/><small>TOTAL TRIP BUDGET</small><b>{money(trip.budget,trip.currency)}</b></div></aside>
      <section className="day-content">{day&&<><div className="day-heading"><div><span className="eyebrow">DAY {day.day} · {day.date}</span><h2>{day.title||`Day ${day.day}`}</h2><p>A thoughtful rhythm of places, flavors, and little discoveries.</p>{day.traveler_note&&<p className="traveler-note">{day.traveler_note}</p>}</div><div className="day-actions">{day.activities?.length>0&&<a className="outline-btn" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(day.activities.map(x=>x.title).join(' ')+', '+trip.destination)}`} target="_blank" rel="noreferrer"><MapPin size={15}/> View day on Maps</a>}<button className="outline-btn" onClick={addActivity}><PlusCircle size={15}/> Add activity</button><button className="outline-btn" disabled={loading} onClick={()=>onRegenerate(day.day)}><RefreshCw size={15}/>{loading?'Working…':'Regenerate day'}</button></div></div>
        <div className="timeline">{day.activities?.map((a,i)=><div className="timeline-item" key={a.id||i}><div className="timeline-time"><Clock3 size={14}/>{a.time||'Flexible'}</div><div className="timeline-dot"></div><div className="activity-card">{a.image_url&&<img className="activity-image" src={a.image_url} alt={a.title||'Travel destination'} loading="lazy" onError={e=>{e.currentTarget.style.display='none';}}/>}<div className="activity-card-inner"><div className="activity-meta"><span>{a.category||'Experience'}</span><span>{money(a.estimated_cost,trip.currency)}</span><button type="button" className="remove-activity" onClick={()=>removeActivity(i)} title="Remove activity"><XCircle size={15}/></button></div><input className="activity-title-input" value={a.title||''} onChange={e=>editActivity(i,'title',e.target.value)} aria-label="Activity title"/><p>{a.description}</p><a className="maps-link" href={a.maps_url||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((a.title||trip.destination)+", "+trip.destination)}`} target="_blank" rel="noreferrer"><MapPin size={14}/> Open location in Google Maps <ArrowUpRight size={14}/></a><textarea value={a.notes||''} onChange={e=>editActivity(i,'notes',e.target.value)} placeholder="Add your own note, booking detail, or reminder…"/></div></div></div>)}</div>
        <div className="logistics-grid"><InfoBox icon={Wallet} title="Estimated daily costs"><b>Food & dining</b><p>{money(day.costs?.food,trip.currency)}</p><b>Accommodation</b><p>{money(day.costs?.accommodation,trip.currency)}</p><b>Transportation</b><p>{money(day.costs?.transport,trip.currency)}</p><b>Activities</b><p>{money(day.costs?.activities,trip.currency)}</p><div className="info-separator"></div><b>Daily estimate</b><p>{money(day.costs?.total,trip.currency)}</p></InfoBox><InfoBox icon={Utensils} title="Food & dining"><b>Breakfast</b><p>{day.breakfast}</p><b>Lunch</b><p>{day.lunch}</p><b>Dinner</b><p>{day.dinner}</p></InfoBox><InfoBox icon={Train} title="Getting around"><p>{day.transport}</p><div className="info-separator"></div><b><Hotel size={14}/> Where to stay</b><p>{day.stay}</p></InfoBox></div>
      </>}</section></div>
    <div className="print-itinerary">{trip.itinerary.map((printDay)=><section className="print-day" key={`print-${printDay.day}`}><h2>Day {printDay.day} · {printDay.date} — {printDay.title}</h2><ul>{printDay.activities?.map((activity,index)=><li key={activity.id||index}><b>{activity.time||'Flexible'} · {activity.title}</b> — {activity.description} (Approx. {money(activity.estimated_cost,trip.currency)})</li>)}</ul><p><b>Breakfast:</b> {printDay.breakfast}</p><p><b>Lunch:</b> {printDay.lunch}</p><p><b>Dinner:</b> {printDay.dinner}</p><p><b>Transportation:</b> {printDay.transport}</p><p><b>Accommodation:</b> {printDay.stay}</p><p><b>Daily estimated total:</b> {money(printDay.costs?.total,trip.currency)}</p></section>)}</div>
    <p className="disclaimer">Planning estimates only. Confirm current opening hours, local transport, safety guidance, and prices before travel.</p>
  </>;
}
function InfoBox({icon:Icon,title,children}) {return <div className="info-box"><div className="info-title"><Icon size={17}/><b>{title}</b></div>{children}</div>}

export default App;

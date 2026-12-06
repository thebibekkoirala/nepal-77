import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import { districts, provinceNames } from './data/districts'

const STORAGE_KEY = 'nepal77-progress-v1'
function readProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { districts: [], destinations: [] } }
  catch { return { districts: [], destinations: [] } }
}
function MapFocus({ district }) {
  const map = useMap()
  useEffect(() => { if (district) map.flyTo([district.lat, district.lng], 8, { duration: 1 }) }, [district, map])
  return null
}
function App() {
  const [progress, setProgress] = useState(readProgress)
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('All provinces')
  const [active, setActive] = useState(null)
  const [view, setView] = useState('explore')
  const [showVisited, setShowVisited] = useState(false)

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)) }, [progress])
  const visitedDistricts = new Set(progress.districts)
  const visitedPlaces = new Set(progress.destinations)
  const totalPlaces = districts.reduce((n, d) => n + d.destinations.length, 0)
  const visitedCount = progress.destinations.length
  const filtered = useMemo(() => districts.filter(d =>
    (province === 'All provinces' || d.province === province) &&
    (!showVisited || visitedDistricts.has(d.name)) &&
    (d.name.toLowerCase().includes(query.toLowerCase()) || d.destinations.some(p => p.title.toLowerCase().includes(query.toLowerCase())))
  ), [province, query, showVisited, progress])
  const toggle = (type, id) => setProgress(old => ({
    ...old, [type]: old[type].includes(id) ? old[type].filter(x => x !== id) : [...old[type], id]
  }))
  const percent = Math.round(progress.districts.length / 77 * 100)
  const activeDistrict = districts.find(d => d.name === active) || null
  const completedProvince = provinceNames.map(p => ({
    name: p, done: districts.filter(d => d.province === p && visitedDistricts.has(d.name)).length,
    total: districts.filter(d => d.province === p).length
  }))
  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">N</span><span>NEPAL <b>77</b><small>EXPLORE ONE DISTRICT AT A TIME</small></span></a>
      <nav><button className={view === 'explore' ? 'nav-active' : ''} onClick={() => setView('explore')}>Explore</button><button className={view === 'map' ? 'nav-active' : ''} onClick={() => setView('map')}>Map</button><button className={view === 'progress' ? 'nav-active' : ''} onClick={() => setView('progress')}>My journey</button></nav>
      <div className="top-count"><span className="live-dot"></span>{progress.districts.length} / 77 districts</div>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span></span> YOUR NEPAL, YOUR JOURNEY</div><h1>77 districts.<br/><em>One incredible</em> Nepal.</h1><p>From the plains of the Terai to the roof of the world. Discover the places, cultures and landscapes that make every district worth exploring.</p>
          <div className="hero-actions"><button className="primary-btn" onClick={() => { setView('explore'); document.getElementById('districts')?.scrollIntoView({behavior:'smooth'}) }}>Start exploring <span>↗</span></button><button className="text-btn" onClick={() => setView('map')}>Open the map <span>→</span></button></div>
        </div>
        <div className="hero-art"><img src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85" alt="Himalayan mountain range in Nepal"/><div className="photo-label"><span>01 / 77</span><b>The Himalayas are calling.</b></div><div className="round-stamp">MADE<br/>FOR<br/>WANDERERS</div></div>
      </section>
      <section className="stats-strip">
        <div><span className="stat-number">{progress.districts.length}<small>/77</small></span><span className="stat-label">DISTRICTS VISITED</span></div>
        <div><span className="stat-number">{visitedCount}<small>/{totalPlaces}</small></span><span className="stat-label">PLACES DISCOVERED</span></div>
        <div className="progress-stat"><div className="progress-heading"><span>YOUR NEPAL PROGRESS</span><b>{percent}%</b></div><div className="progress-track"><i style={{width: percent + '%'}}/></div><span className="stat-label">EVERY JOURNEY STARTS SOMEWHERE</span></div>
        <div className="stat-icon">✳</div>
      </section>
      {view === 'map' ? <section className="map-section">
        <div className="section-heading"><div><div className="eyebrow">GET YOUR BEARINGS</div><h2>Nepal, on the map.</h2><p>Explore district locations. Select a pin to open its travel checklist.</p></div><button className="outline-btn" onClick={() => setView('explore')}>Browse districts →</button></div>
        <div className="map-frame"><MapContainer center={[28.25,84.1]} zoom={6} scrollWheelZoom><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><MapFocus district={activeDistrict}/>{districts.map(d => <CircleMarker key={d.name} center={[d.lat,d.lng]} radius={visitedDistricts.has(d.name)?8:6} pathOptions={{color:visitedDistricts.has(d.name)?'#f5f1e8':'#fff',fillColor:visitedDistricts.has(d.name)?'#d45c3c':'#174f45',fillOpacity:1,weight:2}} eventHandlers={{click:()=>setActive(d.name)}}><Popup><b>{d.name}</b><br/>{d.province}<br/><button onClick={()=>{setActive(d.name);setView('explore')}}>Open checklist →</button></Popup></CircleMarker>)}</MapContainer></div>
        <p className="map-note">Map pins show approximate district centres. Select any pin to explore its destinations.</p>
      </section> : view === 'progress' ? <section className="progress-page">
        <div className="eyebrow">THE JOURNEY SO FAR</div><h2>Your Nepal story.</h2><p className="section-intro">Every checked district is a memory in the making.</p>
        <div className="big-progress"><strong>{progress.districts.length}<small> / 77</small></strong><div className="progress-track"><i style={{width:percent+'%'}}/></div><span>{percent}% of Nepal explored</span></div>
        <div className="province-progress">{completedProvince.map(p=><div className="province-row" key={p.name}><span>{p.name}</span><div className="mini-track"><i style={{width:(p.done/p.total*100)+'%'}}/></div><b>{p.done}/{p.total}</b></div>)}</div>
        <button className="primary-btn" onClick={()=>setView('explore')}>Continue exploring →</button>
      </section> : <section id="districts" className="explore-section">
        <div className="section-heading"><div><div className="eyebrow">THE GREAT NEPAL CHECKLIST</div><h2>Where will you go next?</h2><p>Pick a province, find a district, and start collecting experiences.</p></div><div className="section-side"><span className="district-total">77 <small>DISTRICTS</small></span><span className="district-total">7 <small>PROVINCES</small></span></div></div>
        <div className="filters"><div className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search districts or destinations..."/></div><select value={province} onChange={e=>setProvince(e.target.value)}><option>All provinces</option>{provinceNames.map(p=><option key={p}>{p}</option>)}</select><button className={'filter-toggle '+(showVisited?'filter-on':'')} onClick={()=>setShowVisited(!showVisited)}>✓ Visited only</button></div>
        <div className="district-layout"><div className="district-list"><div className="results-line">SHOWING <b>{filtered.length}</b> DISTRICTS <span>·</span> {province === 'All provinces' ? 'ALL OF NEPAL' : province.toUpperCase()}</div>
          {provinceNames.filter(p=>province==='All provinces'||province===p).map(p=><div className="province-group" key={p}><div className="province-title"><span>{p}</span><small>{districts.filter(d=>d.province===p&&visitedDistricts.has(d.name)).length} / {districts.filter(d=>d.province===p).length} EXPLORED</small></div><div className="district-grid">{filtered.filter(d=>d.province===p).map(d=><button key={d.name} className={'district-card '+(active===d.name?'selected':'')} onClick={()=>setActive(active===d.name?null:d.name)}><span className="district-check">{visitedDistricts.has(d.name)?'✓':'+'}</span><span>{d.name}</span><small>{d.destinations.filter(x=>visitedPlaces.has(x.id)).length}/{d.destinations.length} places</small></button>)}</div></div>)}
          {filtered.length===0&&<div className="empty-state">No districts match that search. Try another name or clear the filters.</div>}
        </div>
        <aside className="detail-panel">{activeDistrict ? <><div className="detail-top"><span className="eyebrow">DISTRICT FIELD NOTES</span><button className="close-btn" onClick={()=>setActive(null)}>×</button></div><div className="detail-number">{String(districts.findIndex(d=>d.name===active)+1).padStart(2,'0')} <span>/ 77</span></div><h3>{activeDistrict.name}</h3><p className="detail-province">{activeDistrict.province} · Nepal</p><button className={'visit-district '+(visitedDistricts.has(activeDistrict.name)?'is-visited':'')} onClick={()=>toggle('districts',activeDistrict.name)}>{visitedDistricts.has(activeDistrict.name)?'✓ District visited':'＋ Mark district visited'}</button><div className="places-heading"><b>PLACES TO DISCOVER</b><span>{activeDistrict.destinations.filter(x=>visitedPlaces.has(x.id)).length}/{activeDistrict.destinations.length}</span></div><div className="place-checklist">{activeDistrict.destinations.map(place=><label key={place.id} className={visitedPlaces.has(place.id)?'place-done':''}><input type="checkbox" checked={visitedPlaces.has(place.id)} onChange={()=>toggle('destinations',place.id)}/><span className="fake-check">{visitedPlaces.has(place.id)?'✓':''}</span><span>{place.title}</span></label>)}</div><div className="detail-tip">A little reminder: save the places you have visited. Your checklist stays on this device.</div></> : <div className="empty-detail"><div className="compass">✳</div><span className="eyebrow">YOUR NEXT ADVENTURE</span><h3>Choose a district.</h3><p>Select any district from the list to see its destinations and mark your visits.</p><button className="outline-btn" onClick={()=>setView('map')}>Explore the map →</button></div>}</aside></div>
      </section>}
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark">N</span><span>NEPAL <b>77</b><small>EXPLORE ONE DISTRICT AT A TIME</small></span></a><span>MADE WITH CURIOSITY & A LOVE FOR NEPAL.</span><span>© 2026 NEPAL 77</span></footer>
  </div>
}
export default App

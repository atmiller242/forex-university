import { BrowserRouter, Routes, Route, Link, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ArrowRight, Menu, X, Activity, BookOpen, ChartNoAxesCombined, GraduationCap, Plus, Trash2, RefreshCw, ShieldCheck, WalletCards } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const API = import.meta.env.VITE_API_URL || '';
const pairs = [['EUR','USD'],['GBP','USD'],['USD','JPY'],['GBP','JPY'],['AUD','USD']];

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Something went wrong');
  return body;
}

function Site() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); setMenuOpen(false); document.title = (location.pathname === "/" ? "Home" : location.pathname.slice(1).replace(/^./, c => c.toUpperCase())) + " | Forex University"; }, [location.pathname]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rates, setRates] = useState(null);
  const [marketError, setMarketError] = useState('');
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState([]);
  const [journal, setJournal] = useState([]);
  const [symbol, setSymbol] = useState('EUR/USD');
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({ pair: 'EUR/USD', direction: 'Long', entry: '', exit: '', notes: '' });
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');

  const loadMarkets = async () => {
    setLoading(true);
    setMarketError('');
    try {
      const data = await api('/api/markets?base=USD');
      setRates(data);
    } catch (err) { setMarketError(err.message); }
    finally { setLoading(false); }
  };

  const loadWorkspace = async () => {
    try {
      const [w, j] = await Promise.all([api('/api/watchlist'), api('/api/journal')]);
      setWatchlist(w.items); setJournal(j.items);
    } catch (err) { setWatchlist([]); setJournal([]); setNotice(err.message); }
  };

  useEffect(() => { loadMarkets(); }, []); useEffect(() => { if(location.pathname === "/journal") loadWorkspace(); }, [location.pathname]);
  useEffect(() => {
    const [base, quote] = symbol.split('/');
    api(`/api/markets/${base}/${quote}/history?days=30`)
      .then(data => setHistory(data.rates.map(row => ({ date: row.date.slice(5), rate: row.rate }))))
      .catch(() => setHistory([]));
  }, [symbol]);

  const usdRates = rates?.rates || {};
  const marketRows = useMemo(() => pairs.map(([base, quote]) => {
    if (base === 'USD') return { pair: `${base}/${quote}`, rate: usdRates[quote], note: 'Daily reference rate' };
    const a = usdRates[base], b = quote === 'USD' ? 1 : usdRates[quote];
    return { pair: `${base}/${quote}`, rate: a && b ? b / a : null, note: 'Calculated from USD reference rates' };
  }), [rates]);

  async function addWatch(pair) {
    try { await api('/api/watchlist', { method: 'POST', body: JSON.stringify({ pair }) }); await loadWorkspace(); setNotice(`${pair} added to watchlist`); }
    catch (err) { setNotice(err.message); }
  }
  async function removeWatch(id) {
    try { await api(`/api/watchlist/${id}`, { method: 'DELETE' }); await loadWorkspace(); }
    catch (err) { setNotice(err.message); }
  }
  async function saveTrade(e) {
    e.preventDefault();
    try {
      await api(editing ? `/api/journal/${editing}` : '/api/journal', { method: editing ? 'PUT' : 'POST', body: JSON.stringify({
        pair: form.pair, direction: form.direction, entry: Number(form.entry),
        exit: form.exit === '' ? null : Number(form.exit), notes: form.notes
      })});
      setForm({ pair: 'EUR/USD', direction: 'Long', entry: '', exit: '', notes: '' });
      setEditing(null); await loadWorkspace(); setNotice('Journal entry saved');
    } catch (err) { setNotice(err.message); }
  }
  async function deleteTrade(id) {
    try { await api(`/api/journal/${id}`, { method: 'DELETE' }); await loadWorkspace(); }
    catch (err) { setNotice(err.message); }
  }

  return <div className="site-shell">
    <div className="ticker"><span>DISCIPLINE OVER IMPULSE</span><span>PLAN YOUR TRADE</span><span>MANAGE YOUR RISK</span><span>LEARN THE PROCESS</span></div>
    <header className="nav-wrap">
      <Link className="brand" to="/"><span className="brand-mark">FU</span><span>FOREX<br/>UNIVERSITY</span></Link>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <Link to="/programs" onClick={() => setMenuOpen(false)}>Programs</Link><Link to="/approach" onClick={() => setMenuOpen(false)}>Our approach</Link>
        <Link to="/markets" onClick={() => setMenuOpen(false)}>Markets</Link><Link to="/classroom" onClick={() => setMenuOpen(false)}>Classroom</Link>
        <Link to="/tools">Tools</Link><Link to="/account">Account</Link><Link to="/journal" onClick={() => setMenuOpen(false)}>Journal</Link>
      </nav>
      <Link className="nav-cta" to="/classroom">Explore the academy <ArrowUpRight size={17}/></Link>
    </header>

    <main>
      <Routes>
        <Route path="/" element={<><section className="hero section-grid" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> THE 1% STARTS WITH A DIFFERENT MINDSET</div>
          <h1>Make Trading<br/><em>Make Sense.</em></h1>
          <p className="hero-lede">Learn to read price action, plan entries, manage risk, and review your decisions with a process you understand.</p>
          <div className="hero-actions"><Link className="button button-primary" to="/programs">Explore Forex University <ArrowUpRight/></Link><Link className="text-link" to="/approach">See how we teach <ArrowRight size={16}/></Link></div>
          <div className="proof-line"><span className="proof-dot"/> Education built around preparation, patience and process.</div>
        </div>
        <div className="hero-art">
          <div className="art-top"><span>FOREX UNIVERSITY</span><span>MARKET EDUCATION</span></div>
          <div className="art-orbit"></div><div className="art-number">01<span>%</span></div>
          <div className="candles"><i/><i/><i/><i/><i/><i/><i/></div>
          <div className="art-bottom"><span>YOUR EDGE IS YOUR PROCESS.</span><span>EST. FOR THE NEXT GENERATION</span></div>
        </div>
      </section><section className="content-section"><div className="section-heading"><div><div className="eyebrow">EXPLORE THE ACADEMY</div><h2>Your next step.</h2></div></div><div className="feature-grid">{[{path:'/programs',title:'Programs',description:'Explore trading education.',Icon:GraduationCap},{path:'/markets',title:'Markets',description:'Explore exchange rates and price history.',Icon:ChartNoAxesCombined},{path:'/journal',title:'Journal',description:'Record and review your practice trades.',Icon:BookOpen}].map(({path,title,description,Icon}) => <Link key={path} to={path} className="feature" style={{textDecoration:'none',color:'inherit'}}><span className="feature-icon"><Icon/></span><h3>{title}</h3><p>{description}</p><span className="text-link">Explore <ArrowRight size={16}/></span></Link>)}</div></section></>} />
        <Route path="/markets" element={<><section className="market-strip" id="markets">
        <div className="section-heading compact"><div><div className="eyebrow">THE MARKET, IN CONTEXT</div><h2>Market snapshot</h2></div><button className="icon-button" onClick={loadMarkets} title="Refresh rates"><RefreshCw size={16}/></button></div>
        <div className="data-note"><Activity size={14}/> Daily reference exchange rates · Source: Frankfurter API · Not executable broker quotes</div>
        {marketError && <p className="error">{marketError}. Check your API server and internet connection.</p>}
        <div className="rate-grid">
          {marketRows.map(row => <div className="rate-card" key={row.pair}><span>{row.pair}</span><strong>{loading ? 'Loading…' : row.rate ? row.rate.toFixed(4) : '—'}</strong><small>{row.note}</small></div>)}
        </div>
        {rates?.date && <div className="updated">Reference date: {rates.date}</div>}
      </section><section className="workspace-section"><div className="workspace-grid"><div className="workspace-card"><div className="card-head"><h3>Price history</h3><select value={symbol} onChange={e => setSymbol(e.target.value)}>{pairs.map(p => <option key={p.join('/')} value={p.join('/')}>{p.join('/')}</option>)}</select></div>
            <div className="chart-box">{history.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={history}><defs><linearGradient id="fillRate" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#dfc18a" stopOpacity={0.3}/><stop offset="100%" stopColor="#dfc18a" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#2b3028" vertical={false}/><XAxis dataKey="date" stroke="#73796f" tickLine={false}/><YAxis domain={['auto','auto']} stroke="#73796f" tickLine={false} width={62}/><Tooltip contentStyle={{background:'#171a15',border:'1px solid #353c30',color:'#eee'}}/><Area type="monotone" dataKey="rate" stroke="#dfc18a" fill="url(#fillRate)" strokeWidth={2} dot={false}/></AreaChart></ResponsiveContainer> : <p className="empty">Historical rates unavailable or loading…</p>}</div>
            <small className="muted">Historical daily reference rates, not intraday trading candles.</small>
          </div>
          </div></section></>} />
        <Route path="/approach" element={<><section className="content-section" id="approach">
        <div className="section-heading"><div><div className="eyebrow">A BETTER WAY TO APPROACH THE MARKET</div><h2>Skill before speed.<br/><em>Process before profit.</em></h2></div><p>Trading education should help you make informed decisions, not sell shortcuts. Build the foundation, practice the process, and learn to review your work.</p></div>
        <div className="feature-grid">
          <article className="feature"><span className="feature-icon"><BookOpen/></span><span className="feature-no">01 / LEARN</span><h3>Understand the market</h3><p>Work through structured lessons covering market structure, price action, and trading fundamentals.</p></article>
          <article className="feature"><span className="feature-icon"><ChartNoAxesCombined/></span><span className="feature-no">02 / PRACTICE</span><h3>Build a repeatable plan</h3><p>Use market context, watchlists, and a clear process to prepare before making decisions.</p></article>
          <article className="feature"><span className="feature-icon"><ShieldCheck/></span><span className="feature-no">03 / REVIEW</span><h3>Learn from your decisions</h3><p>Record your trades, reflect on execution, and identify what to improve next time.</p></article>
        </div>
      </section></>} />
        <Route path="/programs" element={<><section className="program-band" id="programs"><div><div className="eyebrow">THE FOREX UNIVERSITY EXPERIENCE</div><h2>Education with<br/><em>a purpose.</em></h2><p>Explore the programs, mentorship and learning resources offered by Forex University.</p></div><div className="program-side"><GraduationCap size={34}/><p>Start with the fundamentals, then develop your market analysis and risk management skills.</p><Link className="button button-outline" to="/classroom">Explore learning tools <ArrowUpRight/></Link></div></section></>} />
        <Route path="/classroom" element={<><section className="content-section classroom" id="classroom"><div className="section-heading"><div><div className="eyebrow">YOUR LEARNING SPACE</div><h2>The classroom<br/><em>starts here.</em></h2></div><p>This is the student-platform starting point. Explore introductory lessons and practice your skills.</p></div>
        <div className="classroom-panel"><div className="panel-icon"><WalletCards/></div><div><h3>Student learning portal</h3><p>Course library, lesson progress, market tools and personal trade journal.</p></div><span className="coming-tag">LEARN</span></div><Lessons/>
      </section></>} />
        <Route path="/journal" element={<><section className="workspace-section" id="journal">
        <div className="section-heading"><div><div className="eyebrow">YOUR PROCESS, DOCUMENTED</div><h2>Build your trading<br/><em>journal.</em></h2></div><p>Save practice entries and review them over time. Your practice records are saved in the database.</p></div>
        <div className="workspace-grid">
          <div className="workspace-card"><div className="card-head"><h3>Watchlist</h3><span>{watchlist.length} saved</span></div>
            <div className="watch-add">{['EUR/USD','GBP/USD','USD/JPY','GBP/JPY','AUD/USD'].map(p => <button key={p} onClick={() => addWatch(p)}>{p} <Plus size={13}/></button>)}</div>
            {watchlist.length ? watchlist.map(item => <div className="list-row" key={item.id}><span>{item.pair}</span><button className="delete-button" onClick={() => removeWatch(item.id)} aria-label={`Remove ${item.pair}`}><Trash2 size={15}/></button></div>) : <p className="empty">Add a pair above to start your watchlist.</p>}
          </div>
          <div className="workspace-card journal-card"><div className="card-head"><h3>Trade journal</h3><span>{journal.length} entries</span></div>
            <form onSubmit={saveTrade} className="journal-form">
              <label>Currency pair<select value={form.pair} onChange={e => setForm({...form,pair:e.target.value})}>{pairs.map(p => <option key={p.join('/')} value={p.join('/')}>{p.join('/')}</option>)}</select></label>
              <label>Direction<select value={form.direction} onChange={e => setForm({...form,direction:e.target.value})}><option>Long</option><option>Short</option></select></label>
              <label>Entry price<input required type="number" min="0.000001" step="any" value={form.entry} onChange={e => setForm({...form,entry:e.target.value})}/></label>
              <label>Exit price (optional)<input type="number" min="0.000001" step="any" value={form.exit} onChange={e => setForm({...form,exit:e.target.value})}/></label>
              <label className="full-field">Notes<textarea maxLength="500" value={form.notes} onChange={e => setForm({...form,notes:e.target.value})} placeholder="What was your plan? What did you learn?"/></label>
              <button className="button button-primary" type="submit">{editing ? "Update journal entry" : "Save journal entry"} <ArrowUpRight size={16}/></button>
            </form>
            <div className="journal-list">{journal.map(item => <div className="journal-entry" key={item.id}><div><strong>{item.pair} · {item.direction}</strong><small>Entry {Number(item.entry_price).toFixed(5)} {item.exit_price ? `· Exit ${Number(item.exit_price).toFixed(5)}` : '· Open practice record'}</small>{item.notes && <small>{item.notes}</small>}</div><button type="button" onClick={()=>{setEditing(item.id);setForm({pair:item.pair,direction:item.direction,entry:String(item.entry_price),exit:item.exit_price == null ? "" : String(item.exit_price),notes:item.notes || ""});}}>Edit</button><button className="delete-button" onClick={() => deleteTrade(item.id)} aria-label="Delete journal entry"><Trash2 size={15}/></button></div>)}</div>
          </div>
        </div>
        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')}>Dismiss</button></div>}
      </section></>} />
        <Route path="/tools" element={<Tools rates={rates}/>}/><Route path="/account" element={<Account/>}/><Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <footer><Link className="brand" to="/"><span className="brand-mark">FU</span><span>FOREX<br/>UNIVERSITY</span></Link><p>Education, preparation and disciplined decision-making.</p><span>© {new Date().getFullYear()} Forex University · Demo build</span></footer>
  </div>;
}

export default function App() { return <BrowserRouter><Site /></BrowserRouter>; }

function Lessons(){return <div className="feature-grid">{[['Forex basics','A currency pair expresses the value of one currency in another. EUR/USD quotes dollars per euro.'],['Market structure','Identify swing highs and lows. A trend is a pattern, not a guarantee.'],['Risk management','Decide how much you can afford to lose before entering a practice trade.']].map(([title,body])=><article className="feature" key={title}><h3>{title}</h3><details><summary>Open lesson</summary><p>{body}</p></details></article>)}</div>}
function Tools({rates}){const [amount,A]=useState(100),[currency,C]=useState('EUR'),[balance,B]=useState(1000),[risk,R]=useState(1),[stop,S]=useState(20),[target,T]=useState(40);return <section className="content-section"><h2>Trading tools</h2><div className="feature-grid"><article className="workspace-card"><h3>Currency converter</h3><label>USD amount<input type="number" min="0" value={amount} onChange={e=>A(e.target.value)}/></label><select value={currency} onChange={e=>C(e.target.value)}>{['EUR','GBP','JPY','AUD'].map(c=><option key={c}>{c}</option>)}</select><h3>{rates?.rates?.[currency] ? (amount*rates.rates[currency]).toFixed(2)+' '+currency : 'Rates unavailable'}</h3></article><article className="workspace-card"><h3>Practice risk calculator</h3>{[['Account USD',balance,B],['Risk %',risk,R],['Stop pips',stop,S],['Target pips',target,T]].map(([label,v,set])=><label key={label}>{label}<input type="number" min="0" value={v} onChange={e=>set(e.target.value)}/></label>)}<p>Risk amount: ${Math.max(0,balance*risk/100).toFixed(2)}</p><p>EUR/USD standard lots: {stop>0 ? (balance*risk/100/stop/10).toFixed(3):'—'}</p><p>Reward to risk: {stop>0 ? (target/stop).toFixed(2):'—'}</p><small>Educational estimate for USD accounts trading EUR/USD; excludes costs.</small></article></div></section>}
function Account(){const [email,E]=useState(''),[password,P]=useState(''),[message,M]=useState(''),[user,U]=useState(null);useEffect(()=>{api('/api/me').then(d=>U(d.email)).catch(()=>{})},[]);async function submit(mode){if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||password.length<12||password.length>128){M('Enter a valid email and a 12–128 character password.');return;}try{const d=await api('/api/'+mode,{method:'POST',body:JSON.stringify({email,password})});U(d.email);P('');M('Signed in. Open Journal to view your records.')}catch(e){M(e.message)}}return <section className="content-section"><h2>Student account</h2><div className="workspace-card">{user?<><p>Signed in as {user}</p><button className="button button-primary" onClick={async()=>{await api('/api/logout',{method:'POST'});U(null);M('Signed out.')}}>Sign out</button><Link to="/journal"> Open journal</Link></>:<form onSubmit={e=>{e.preventDefault();submit('login')}}><label>Email<input type="email" required value={email} onChange={e=>E(e.target.value)}/></label><label>Password (at least 12 characters)<input type="password" required minLength={12} value={password} onChange={e=>P(e.target.value)}/></label><button className="button button-primary">Sign in</button> <button type="button" className="button button-outline" onClick={()=>submit('register')}>Register</button></form>}<p role="status">{message}</p></div></section>}

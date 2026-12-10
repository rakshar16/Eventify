import React,{useState,useEffect} from 'react';import{createRoot}from'react-dom/client';import './style.css';
const icons={Music:'🎵',Comedy:'🎭',Technology:'💻',Food:'🍜',Workshop:'🎨',Art:'🖼️'};
function App(){const [user,U]=useState(null),[page,P]=useState('Explore'),[events,E]=useState([]),[rows,R]=useState([]),[search,S]=useState(''),[cat,C]=useState('All'),[msg,M]=useState(''),[selected,D]=useState(null),[qty,Q]=useState(1),[register,G]=useState(false),[ticket,T]=useState(null),[wish,W]=useState([]);
async function api(path,method='GET',body){let r=await fetch('/api'+path,{method,headers:{'Content-Type':'application/json',...(user?{'X-Token':user.token}:{})},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw Error((await r.json().catch(()=>({}))).message||`Request failed (${r.status})`);return r.json()}
const run=async(fn)=>{try{M('');await fn()}catch(e){M(e.message)}};const load=()=>api('/events').then(E);useEffect(()=>{run(load)},[]);useEffect(()=>{if(user&&['Tickets','Manage'].includes(page))run(async()=>R(await api(page==='Tickets'?'/bookings':'/manage')))},[page,user]);
function go(p){P(p);M('');D(null);T(null)}
async function login(e){e.preventDefault();let data=Object.fromEntries(new FormData(e.target));await run(async()=>{U(await api(register?'/register':'/login','POST',data));go('Explore')})}
async function qr(b){await run(async()=>{let r=await fetch('/api/qr/'+b.id,{headers:{'X-Token':user.token}});if(!r.ok)throw Error('Ticket unavailable');T(URL.createObjectURL(await r.blob()))})}
return <>
<header className="sidebar">
  <a className="brand" onClick={() => go('Explore')}>
    ✳ eventify<span>.</span>
  </a>

  <div className="sidebar-label">MAIN MENU</div>

  <nav>
    <button
      className={page === 'Explore' ? 'active' : ''}
      onClick={() => go('Explore')}
    >
      🏠 Explore Events
    </button>

    {user && (
      <button
        className={page === 'Tickets' ? 'active' : ''}
        onClick={() => go('Tickets')}
      >
        🎟️ My Tickets
      </button>
    )}

    {user && user.role !== 'USER' && (
      <button
        className={page === 'Manage' ? 'active' : ''}
        onClick={() => go('Manage')}
      >
        📊 Dashboard
      </button>
    )}
  </nav>

  <div className="sidebar-bottom">
    {user ? (
      <>
        <div className="profile">
          <span>👤 {user.name}</span>
          <small>{user.role}</small>
        </div>

        <button onClick={() => {
          U(null);
          R([]);
          go('Explore');
        }}>
          🚪 Sign out
        </button>
      </>
    ) : (
      <button
        className="primary"
        onClick={() => go('Login')}
      >
        🔐 Sign in
      </button>
    )}
  </div>
</header>
    <main>{msg&&<div className="notice">{msg}</div>}{page==='Explore'&&<><section className="hero"><small>YOUR NEXT GREAT EXPERIENCE</small><h1>Make memories.<br/>Not just plans.</h1><p>Discover incredible events, right around the corner.</p><input placeholder="Search events or cities…" value={search} onChange={e=>S(e.target.value)}/></section><div className="section"><h2>Discover events</h2><div className="chips">{['All',...new Set(events.map(e=>e.category)),'Saved'].map(c=><button key={c} className={cat===c?'primary':''} onClick={()=>C(c)}>{c}</button>)}</div></div><div className="grid">{events.filter(e=>(cat==='All'||cat===e.category||(cat==='Saved'&&wish.includes(e.id)))&&`${e.title} ${e.city}`.toLowerCase().includes(search.toLowerCase())).map(e=><article key={e.id}><div className={'poster p'+(e.id%6)}><span>{icons[e.category]||'🎟️'}</span><button className="heart" onClick={()=>W(wish.includes(e.id)?wish.filter(x=>x!==e.id):[...wish,e.id])}>{wish.includes(e.id)?'♥':'♡'}</button></div><div className="content"><small>{e.category} · {e.date}</small><h3>{e.title}</h3><p>📍 {e.city} · {e.capacity} tickets left</p><div className="line"><strong>₹{e.price}</strong><button className="primary" onClick={()=>{D(e);Q(1)}}>Book now</button></div></div></article>)}</div></>}{page==='Login'&&<form className="panel" onSubmit={login}><h2>{register?'Create account':'Welcome back'}</h2>{register&&<input name="name" placeholder="Full name" required/>}<input name="email" type="email" placeholder="Email" required/><input name="password" type="password" placeholder="Password (8+ characters)" required/>{register&&<select name="role"><option value="USER">Attendee</option><option value="ORGANIZER">Organizer</option></select>}<button className="primary">{register?'Register':'Sign in'}</button><button type="button" onClick={()=>G(!register)}>{register?'Already registered? Sign in':'New here? Create account'}</button></form>}{page==='Tickets'&&<><h2>My tickets</h2>{!rows.length&&<p>No bookings yet.</p>}{rows.map(b=><article className="ticket" key={b.id}><h3>{b.title}</h3><p>{b.quantity} tickets · ₹{b.total} · {b.status}</p><small>{b.code}</small>{b.status==='CONFIRMED'&&<div className="chips"><button onClick={()=>qr(b)}>Show QR ticket</button><button onClick={()=>run(async()=>{await api('/cancel/'+b.id,'POST');R(await api('/bookings'));await load();T(null)})}>Cancel</button></div>}</article>)}{ticket&&<div className="panel"><img src={ticket} alt="Ticket QR"/><a href={ticket} download="eventify-ticket.png">Download QR ticket</a></div>}</>}{page==='Manage'&&<>

<div className="dashboard-heading">
  <h2>
    {user.role === 'ADMIN' ? 'Admin' : 'Organizer'} Dashboard
  </h2>
  <p>Welcome back! Manage your events in one place.</p>
</div>

<div className="dashboard-stats">

  <div className="stat-card">
    <span>📅</span>
    <p>Total Events</p>
    <h2>{rows.length}</h2>
  </div>

  <div className="stat-card approved">
    <span>✅</span>
    <p>Approved Events</p>
    <h2>
      {rows.filter(e => e.status === 'APPROVED').length}
    </h2>
  </div>

  <div className="stat-card pending">
    <span>⏳</span>
    <p>Pending Events</p>
    <h2>
      {rows.filter(e => e.status === 'PENDING').length}
    </h2>
  </div>

  <div className="stat-card rejected">
    <span>📊</span>
    <p>Rejected Events</p>
    <h2>
      {rows.filter(e => e.status === 'REJECTED').length}
    </h2>
  </div>

</div>

{user.role==='ORGANIZER'&&<form className="panel" onSubmit={e=>{e.preventDefault();let f=e.target;let d=Object.fromEntries(new FormData(f));run(async()=>{await api('/events','POST',{...d,price:+d.price,capacity:+d.capacity});R(await api('/manage'));f.reset()})}}><h3>Create event</h3>{['title','category','city','description'].map(n=><input key={n} name={n} placeholder={n} required/>)}<input name="date" type="date" required/><input name="price" type="number" min="0" placeholder="Price" required/><input name="capacity" type="number" min="1" placeholder="Capacity" required/><button className="primary">Submit for approval</button></form>}{rows.map(e=><article className="ticket" key={e.id}><h3>{e.title}</h3><p>{e.status} · {e.capacity} remaining</p>{user.role==='ADMIN'&&[true,false].map(v=><button key={String(v)} onClick={()=>run(async()=>{await api(`/approve/${e.id}?approved=${v}`,'POST');R(await api('/manage'));await load()})}>{v?'Approve':'Reject'}</button>)}</article>)}<form className="panel" onSubmit={e=>{e.preventDefault();let code=new FormData(e.target).get('code');run(async()=>{let b=await api('/verify?code='+encodeURIComponent(code),'POST');M(b.title+' — '+b.status)})}}><h3>Verify ticket code</h3><input name="code" required placeholder="Ticket code"/><button>Verify</button></form></>}</main>{selected&&<div className="overlay"><div className="panel"><button onClick={()=>D(null)}>✕ Close</button><h2>{selected.title}</h2><p>{selected.description}</p><label>Quantity <input type="number" min="1" max="10" value={qty} onChange={e=>Q(+e.target.value)}/></label><h3>Total ₹{selected.price*qty}</h3><p>Demo payment only. No real money charged.</p><button className="primary" onClick={()=>{if(!user){go('Login');return}run(async()=>{await api(`/book/${selected.id}?quantity=${qty}`,'POST');await load();go('Tickets')})}}>{user?'Confirm simulated payment':'Sign in to book'}</button></div></div>}<footer>Eventify · Discover. Book. Experience.</footer></>}
createRoot(document.getElementById('root')).render(<App/>);

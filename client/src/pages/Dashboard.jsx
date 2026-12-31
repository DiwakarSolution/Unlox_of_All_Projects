import {useEffect,useState} from 'react'
import axios from 'axios'
import {Navigate,useNavigate} from 'react-router-dom'
import {auth} from '../services/analytics'
const fmt=s=>`${Math.floor(s/60)}m ${s%60}s`
const when=d=>new Date(d).toLocaleString()
const Table=({title,head,rows})=><section className="admin-panel block"><h2>{title}</h2><table className="admin-table"><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.length?rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c||'—'}</td>)}</tr>):<tr><td colSpan={head.length}>Nothing recorded yet.</td></tr>}</tbody></table></section>
export default function Dashboard(){
 const token=sessionStorage.getItem('unlox_admin'),go=useNavigate()
 const [data,setData]=useState(null),[error,setError]=useState(''),[person,setPerson]=useState(null)
 const out=()=>{sessionStorage.removeItem('unlox_admin');go('/signin')}
 useEffect(()=>{if(!token)return;let live=true;setData(null)
  const load=()=>axios.get('/api/analytics/admin-dashboard',{...auth(token),params:{viewer:person?.visitorId}}).then(r=>{if(live){setData(r.data);setError('')}}).catch(e=>e.response?.status===401?out():setError('Could not load data. Check that the API is running.'))
  load();const timer=setInterval(load,15000);return()=>{live=false;clearInterval(timer)}},[person])
 if(!token)return <Navigate to="/signin" replace/>
 return <main className="admin-page"><div className="admin-shell">
  <header className="dash-head"><div><h1>{person?person.name:'Admin dashboard'}</h1><p className="admin-muted">{person?'Viewer dashboard':'All viewers and their activity'}</p></div><div className="tabs">{person&&<button className="admin-btn secondary" onClick={()=>setPerson(null)}>All viewers</button>}<button className="admin-btn secondary" onClick={out}>Sign out</button></div></header>
  {error&&<p className="admin-error">{error}</p>}{!data&&!error&&<p className="admin-muted">Loading…</p>}
  {data&&<><div className="admin-grid">{[['Page views',data.summary.pageViews],['Project opens',data.summary.projectOpens],['Time spent',fmt(data.summary.totalSeconds)],['Source clicks',data.summary.sourceClicks]].map(([k,v])=><div className="admin-panel" key={k}><p className="admin-muted">{k}</p><div className="metric-value">{v}</div></div>)}</div>
   <Table title={person?'Viewer details':'Viewers'} head={['Name','Gmail','Country','District','Last seen',...(person?[]:['Dashboard'])]} rows={data.viewers.map(v=>[v.name,v.email,v.country,v.district,when(v.lastSeenAt),...(person?[]:[<button className="admin-btn secondary" onClick={()=>setPerson(v)}>Open</button>])])}/>
   <Table title="Activity" head={['Viewer','Event','Detail','Time']} rows={data.recent.map(a=>[a.name,a.event.replace('_',' '),a.projectName||a.label||a.page,when(a.createdAt)])}/></>}
 </div></main>
}

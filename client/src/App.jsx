import {useEffect} from 'react'
import {BrowserRouter,Routes,Route,Navigate,useLocation} from 'react-router-dom'
import Home from './pages/Home'
import SignIn from './pages/SignIn'
import Dashboard from './pages/Dashboard'
import {trackEvent} from './services/analytics'
function Tracker(){const {pathname}=useLocation()
 useEffect(()=>{trackEvent({event:'page_view'})
  const timer=setInterval(()=>{if(!document.hidden)trackEvent({event:'project_heartbeat'})},15000)
  const click=e=>{const el=e.target.closest('a,button');if(!el||el.textContent.startsWith('Source'))return
   const card=el.closest('.project-card')
   trackEvent(card?{event:'project_open',projectNumber:card.querySelector('.card-topline span').textContent.replace('PROJECT ',''),projectName:card.querySelector('h3').textContent}:{event:'click',label:el.textContent.trim()})}
  document.addEventListener('click',click)
  return()=>{clearInterval(timer);document.removeEventListener('click',click)}},[pathname])
 return null}
const Viewer=({children})=>localStorage.getItem('unlox_viewer')?children:<Navigate to="/signin" replace/>
export default function App(){return <BrowserRouter><Tracker/><Routes>
 <Route path="/signin" element={<SignIn/>}/>
 <Route path="/admin" element={<Dashboard/>}/>
 <Route path="*" element={<Viewer><Home/></Viewer>}/>
</Routes></BrowserRouter>}

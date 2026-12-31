import {useState} from 'react'
import axios from 'axios'
import {useNavigate} from 'react-router-dom'
const titles={login:'Sign in',register:'Create account',reset:'Reset password'}
export default function SignIn(){
 const [role,setRole]=useState('viewer'),[mode,setMode]=useState('login'),[ready,setReady]=useState(false),[show,setShow]=useState(false),[mismatch,setMismatch]=useState(false),[error,setError]=useState(''),[code,setCode]=useState(''),go=useNavigate()
 const viewer=role==='viewer',fresh=mode!=='login'
 const change=(r,m)=>{setRole(r);setMode(m);setReady(false);setShow(false);setMismatch(false);setError('')}
 const next=()=>go(viewer?'/':'/admin')
 function check(e){const f=e.currentTarget,c=f.elements.confirm,bad=Boolean(c?.value)&&c.value!==f.elements.password.value;setMismatch(bad);setReady(f.checkValidity()&&!bad)}
 async function submit(e){e.preventDefault();setError('');const body=Object.fromEntries(new FormData(e.currentTarget))
  try{const {data}=await axios.post(`/api/auth/${mode}`,{...body,role})
   if(viewer)localStorage.setItem('unlox_viewer',data.token)
   else{localStorage.removeItem('unlox_viewer');sessionStorage.setItem('unlox_admin',data.token)}
   data.recovery?setCode(data.recovery):next()
  }catch(x){setError(x.response?.data?.message||'Could not reach the server. Start the API and try again.')}}
 const field=(name,label,props)=><label>{label}<input name={name} required maxLength={100} {...props}/></label>
 const secret=(name,label)=>field(name,label,{type:show?'text':'password',minLength:fresh?8:undefined,autoComplete:fresh?'new-password':'current-password'})
 return <main className="auth">
  <aside><b>Diwakar Projects</b><h1>Student work, in one place.</h1><p>Sign in to explore the projects. Admins can review viewer activity.</p></aside>
  <section>{code?<div className="auth-box"><h2>Save your recovery code</h2><p>You need it to reset your password. It is shown only once.</p><output>{code}</output><button className="admin-btn" onClick={next}>I have saved it</button></div>
  :<div className="auth-box">
   <div className="seg">{['viewer','admin'].map(r=><button key={r} type="button" aria-pressed={r===role} onClick={()=>change(r,mode)}>{r==='viewer'?'Viewer':'Admin'}</button>)}</div>
   <h2>{titles[mode]}</h2>
   <form key={role+mode} onSubmit={submit} onInput={check}>
    {field('name','Name',{autoComplete:'username'})}
    {mode==='register'&&viewer&&<>{field('email','Gmail (optional)',{type:'email',required:false})}{field('country','Country')}{field('district','District')}</>}
    {!viewer&&fresh&&field('passkey','Admin pass key',{type:'password'})}
    {viewer&&mode==='reset'&&field('recovery','Recovery code')}
    {secret('password',mode==='reset'?'New password':'Password')}
    {fresh&&secret('confirm','Confirm password')}
    <label className="check"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/> Show password</label>
    {mode==='register'&&viewer&&<label className="check"><input type="checkbox" required/> I agree that my details and activity are recorded and shown to the admin.</label>}
    {(mismatch||error)&&<p className="admin-error" role="alert">{mismatch?'Passwords do not match.':error}</p>}
    <button className="admin-btn" disabled={!ready}>{titles[mode]}</button>
   </form>
   <nav>{Object.keys(titles).filter(m=>m!==mode).map(m=><button key={m} type="button" onClick={()=>change(role,m)}>{m==='reset'?'Forgot password?':titles[m]}</button>)}</nav>
  </div>}</section></main>
}

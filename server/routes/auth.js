import {Router} from 'express'
import {randomBytes,randomUUID,scryptSync,timingSafeEqual} from 'node:crypto'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import User from '../models/User.js'
import Visitor from '../models/Visitor.js'
import Activity from '../models/Activity.js'
const router=Router()
router.use(rateLimit({windowMs:900000,limit:30,message:{message:'Too many tries. Wait 15 minutes.'}}))
const clean=(v,n=100)=>String(v||'').trim().slice(0,n)
const hash=(v,salt=randomBytes(16).toString('hex'))=>`${salt}:${scryptSync(v,salt,32).toString('hex')}`
const same=(v,stored='')=>{const a=Buffer.from(hash(v,stored.split(':')[0])),b=Buffer.from(stored);return a.length===b.length&&timingSafeEqual(a,b)}
const passkeyOk=v=>Boolean(process.env.ADMIN_PASSKEY)&&v===process.env.ADMIN_PASSKEY
const token=u=>jwt.sign({role:u.role,visitorId:u.visitorId},process.env.JWT_SECRET,{expiresIn:u.role==='admin'?'12h':'30d'})
const fail=(res,status,message)=>res.status(status).json({message})
const route=(path,fn)=>router.post(path,(req,res,next)=>{const b=req.body,name=clean(b.name),role=b.role==='admin'?'admin':'viewer';fn({b,res,name,role,key:name.toLowerCase(),password:String(b.password||'')}).catch(next)})
const badNew=(b,p)=>p.length<8||p.length>100?'Password needs 8 to 100 characters.':p!==b.confirm?'Passwords do not match.':''
route('/register',async({b,res,name,role,key,password})=>{
 const viewer=role==='viewer',email=clean(b.email,254).toLowerCase(),country=clean(b.country),district=clean(b.district)
 if(!name||badNew(b,password))return fail(res,400,badNew(b,password)||'Name is required.')
 if(!viewer&&!passkeyOk(b.passkey))return fail(res,401,'Wrong admin pass key.')
 if(viewer&&(!country||!district))return fail(res,400,'Country and district are required.')
 if(viewer&&email&&!/^[^\s@]+@gmail\.com$/.test(email))return fail(res,400,'Enter a Gmail address or leave it empty.')
 const code=viewer?randomBytes(6).toString('hex'):''
 let user
 try{await User.init();user=await User.create({name,key,role,password:hash(password),recovery:viewer?hash(code):'',visitorId:viewer?randomUUID():''})}
 catch(e){if(e.code===11000)return fail(res,409,'That name is taken. Add a surname or initial.');throw e}
 if(viewer){await Visitor.create({visitorId:user.visitorId,name,email,country,district,consented:true});await Activity.create({visitorId:user.visitorId,event:'sign_in'})}
 res.json({token:token(user),recovery:code})
})
route('/login',async({res,role,key,password})=>{
 const user=await User.findOne({key,role})
 if(!user||!same(password,user.password))return fail(res,401,'Wrong name or password.')
 if(role==='viewer'){await Visitor.updateOne({visitorId:user.visitorId},{lastSeenAt:new Date()});await Activity.create({visitorId:user.visitorId,event:'sign_in'})}
 res.json({token:token(user)})
})
route('/reset',async({b,res,role,key,password})=>{
 if(badNew(b,password))return fail(res,400,badNew(b,password))
 const user=await User.findOne({key,role})
 const ok=user&&(role==='admin'?passkeyOk(b.passkey):same(clean(b.recovery).toLowerCase(),user.recovery))
 if(!ok)return fail(res,401,'Reset details did not match.')
 const code=role==='viewer'?randomBytes(6).toString('hex'):''
 user.password=hash(password);if(code)user.recovery=hash(code);await user.save()
 res.json({token:token(user),recovery:code})
})
export default router

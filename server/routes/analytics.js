import {Router} from 'express'
import rateLimit from 'express-rate-limit'
import Visitor from '../models/Visitor.js'
import Activity from '../models/Activity.js'
import {auth} from '../middleware/auth.js'
const router=Router()
const limit=(n,windowMs)=>rateLimit({windowMs,limit:n})
router.use(limit(300,60000))
const clean=(v,n=100)=>String(v||'').trim().slice(0,n)
router.post('/event',auth('viewer'),async(req,res,next)=>{try{
 const {visitorId}=req.user,b=req.body
 await Activity.create({visitorId,event:b.event,projectNumber:clean(b.projectNumber,10),projectName:clean(b.projectName,150),label:clean(b.label,80),page:clean(b.page,200),durationSeconds:b.event==='project_heartbeat'?15:0})
 await Visitor.updateOne({visitorId},{lastSeenAt:new Date()})
 res.status(201).json({ok:true})
}catch(e){e.name==='ValidationError'?res.status(400).json({message:'Invalid event'}):next(e)}})
async function dashboard(match){
 const count=event=>Activity.countDocuments({...match,event})
 const [pageViews,projectOpens,sourceClicks,time,viewers,recent]=await Promise.all([count('page_view'),count('project_open'),count('source_click'),
  Activity.aggregate([{$match:match},{$group:{_id:null,total:{$sum:'$durationSeconds'}}}]),
  Visitor.find(match).sort({lastSeenAt:-1}).limit(200).lean(),
  Activity.find({...match,event:{$ne:'project_heartbeat'}}).sort({createdAt:-1}).limit(100).lean()])
 const names=new Map(viewers.map(v=>[v.visitorId,v.name]))
 return {summary:{pageViews,projectOpens,totalSeconds:time[0]?.total||0,sourceClicks},viewers,recent:recent.map(a=>({...a,name:names.get(a.visitorId)||'Viewer'}))}
}
router.get('/admin-dashboard',auth('admin'),(_req,res,next)=>dashboard(_req.query.viewer?{visitorId:String(_req.query.viewer)}:{}).then(d=>res.json(d),next))
export default router

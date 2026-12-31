import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import {connectDB} from './config/db.js'
import analyticsRoutes from './routes/analytics.js'
import authRoutes from './routes/auth.js'
const app=express()
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}))
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'}))
app.use(express.json({limit:'20kb'}))
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'Unlox Analytics API'}))
app.use('/api/analytics',analyticsRoutes)
app.use('/api/auth',authRoutes)
app.use((err,_req,res,_next)=>{console.error(err.message);res.status(500).json({message:'Server error'})})
const port=process.env.PORT||5000
connectDB().then(()=>app.listen(port,()=>console.log(`API running on http://localhost:${port}`))).catch(e=>{console.error(e.message);process.exit(1)})
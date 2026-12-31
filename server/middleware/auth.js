import jwt from 'jsonwebtoken'
export const auth=role=>(req,res,next)=>{try{const t=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');req.user=jwt.verify(t,process.env.JWT_SECRET);if(req.user.role!==role)throw Error();next()}catch{res.status(401).json({message:'Unauthorized'})}}

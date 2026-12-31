import mongoose from 'mongoose'
const schema=new mongoose.Schema({name:String,key:String,role:{type:String,enum:['viewer','admin']},password:String,recovery:String,visitorId:String},{timestamps:true})
schema.index({key:1,role:1},{unique:true})
export default mongoose.model('User',schema)

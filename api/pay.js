import {createClient} from '@supabase/supabase-js'
import {createHash,randomUUID,timingSafeEqual} from 'node:crypto'
import {quote} from '../server/quote.js'
const md=x=>createHash('md5').update(x).digest('hex').toUpperCase()
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).end()
 try{
 const e=process.env,m=e.PAYHERE_MERCHANT_ID,s=e.PAYHERE_SECRET,u=e.SITE_URL?.replace(/\/$/,'')
 if(!m||!s||!u?.startsWith('https://'))return res.status(503).json({error:'Configure PayHere sandbox credentials and SITE_URL in Vercel.'})
 const db=createClient(e.VITE_SUPABASE_URL,e.SUPABASE_SERVICE_ROLE_KEY),b=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body
 if(req.query.notify==='1'){
 const {order_id:id,payhere_amount:a,status_code:c}=b
 const sig=md(m+id+a+'LKR'+c+md(s))
 if(!/^ph_[a-f0-9-]{36}$/.test(id)||b.merchant_id!==m||b.payhere_currency!=='LKR'||!/^\w{32}$/.test(b.md5sig)||!timingSafeEqual(Buffer.from(sig),Buffer.from(b.md5sig)))return res.status(403).end()
 const {data:r}=await db.from('villa_sales').select('amount').eq('id',id).single()
 if(!r||a!==(r.amount/100).toFixed(2))return res.status(400).end()
 if(c==='2'){
 const {error}=await db.rpc('villa_confirm',{oid:id,pid:'ph:'+id})
 if(error)return res.status(503).end()
 }
 return res.status(200).end()
 }
 const {data:{user}}=await db.auth.getUser(req.headers.authorization?.slice(7))
 if(!user?.email_confirmed_at)return res.status(401).json({error:'Sign in with a verified email.'})
 const {data:stock}=await db.from('villa_stock').select()
 const q=quote(b.cart,stock),id='ph_'+randomUUID(),amount=(q.amount/100).toFixed(2)
 if(q.amount!==b.amount)throw Error()
 const {error}=await db.from('villa_sales').insert({...q,id,owner:user.id})
 if(error)throw error
 res.json({merchant_id:m,order_id:id,amount,currency:'LKR',items:'PizzaVilla internship test',first_name:'Test',last_name:'Customer',email:user.email,phone:'0770000000',address:'Demo address',city:'Colombo',country:'Sri Lanka',return_url:u+'/orders',cancel_url:u+'/orders',notify_url:u+'/api/pay?notify=1',hash:md(m+id+amount+'LKR'+md(s))})
 }catch{return res.status(400).json({error:'Check available stock, cart and server settings.'})}
}

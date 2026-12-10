import {createClient} from '@supabase/supabase-js'
import {createHash,randomUUID,timingSafeEqual} from 'node:crypto'
import {quote} from '../server/quote.js'
const md=x=>createHash('md5').update(x).digest('hex').toUpperCase()
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).end()
 try{
 const e=process.env,m=e.PAYHERE_MERCHANT_ID?.trim(),s=e.PAYHERE_SECRET?.trim(),u=e.SITE_URL?.trim()?.replace(/\/$/,'')
 if(!m||!s||!u?.startsWith('https://'))return res.status(503).json({error:'Configure PayHere sandbox credentials and SITE_URL in Vercel.'})
 const db=createClient(e.VITE_SUPABASE_URL,e.SUPABASE_SERVICE_ROLE_KEY.trim()),b=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body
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
 const token=req.headers.authorization?.match(/^Bearer\s+(\S+)$/i)?.[1]
 if(!token)return res.status(401).json({error:'Please sign in again.'})
 const auth=createClient(e.VITE_SUPABASE_URL.trim(),e.VITE_SUPABASE_PUBLISHABLE_KEY.trim(),{auth:{persistSession:false,autoRefreshToken:false}})
 const {data:{user},error:authError}=await auth.auth.getUser(token)
 if(authError){
   if(/api key/i.test(authError.message))return res.status(503).json({error:'Check the Supabase project URL and publishable key in Vercel.'})
   if([400,401,403].includes(authError.status))return res.status(401).json({error:'Session invalid. Sign out and sign back in.'})
   return res.status(503).json({error:'Authentication unavailable. Please retry shortly.'})
 }
 if(!user?.email_confirmed_at)return res.status(401).json({error:'Sign in with a verified email.'})
 const {data:stock,error:stockError}=await db.from('villa_stock').select()
 if(stockError)return res.status(503).json({error:'Inventory unavailable. Check the server key and villa_stock table.'})
 const q=quote(b.cart,stock),id='ph_'+randomUUID(),amount=(q.amount/100).toFixed(2)
 if(q.amount!==b.amount)throw Error()
 const delivery=Object.fromEntries(['first','last','phone','address','city','method'].map(k=>[k,String(b.delivery?.[k]||'').trim()]))
 if(Object.values(delivery).some(x=>!x||x.length>180)||!['cod','online'].includes(delivery.method)||!/^\+?\d{9,15}$/.test(delivery.phone))return res.status(400).json({error:'Check delivery details and phone number.'})
 const {error}=await db.from('villa_sales').insert({...q,id,owner:user.id,delivery})
 if(error)throw error
 if(delivery.method==='cod'){
 const result=await db.rpc('villa_confirm',{oid:id,pid:'cod:'+id})
 if(result.error)return res.status(409).json({error:'Cash order could not be confirmed. Check My orders and stock.'})
 return res.json({cod:true,id})
 }
 res.json({merchant_id:m,order_id:id,amount,currency:'LKR',items:'PizzaVilla internship test',first_name:delivery.first,last_name:delivery.last,email:user.email,phone:delivery.phone,address:delivery.address,city:delivery.city,country:'Sri Lanka',return_url:u+'/orders',cancel_url:u+'/orders',notify_url:u+'/api/pay?notify=1',hash:md(m+id+amount+'LKR'+md(s))})
 }catch{return res.status(400).json({error:'Check available stock, cart and server settings.'})}
}

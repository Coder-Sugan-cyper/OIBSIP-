import {createClient} from '@supabase/supabase-js'


const e=process.env
async function data(q){const r=await q;if(r.error)throw Error();return r.data}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 try{
 const db=createClient(e.VITE_SUPABASE_URL,e.SUPABASE_SERVICE_ROLE_KEY),stock=()=>db.from('villa_stock'),sales=()=>db.from('villa_sales')
 if(req.method==='GET'){
 if(!e.CRON_SECRET||req.headers.authorization!=='Bearer '+e.CRON_SECRET)return res.status(403).end()
 const low=(await data(stock().select())).filter(s=>s.qty<s.threshold&&!s.alerted)
 if(low.length){
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+e.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:e.ALERT_FROM,to:[e.ADMIN_EMAIL],subject:'PizzaVilla low inventory',text:low.map(s=>s.sku+' remaining '+s.qty+' (threshold '+s.threshold+')').join('\n')})})
 if(!r.ok)throw Error()
 for(const s of low)await data(stock().update({alerted:true}).eq('sku',s.sku).eq('qty',s.qty).eq('threshold',s.threshold))
 }
 return res.json({alerts:low.length})
 }
 return res.status(405).end()}catch{return res.status(500).end()}}

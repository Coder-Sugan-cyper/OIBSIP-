import {createClient} from '@supabase/supabase-js'
import {createHash} from 'node:crypto'
const md=x=>createHash('md5').update(x).digest('hex').toUpperCase()
export default async function handler(req,res){
if(req.method!=='POST')return res.status(405).end()
try{
const e=process.env,m=e.PAYHERE_MERCHANT_ID,s=e.PAYHERE_SECRET,u=e.SITE_URL
if(!m||!s||!u)throw Error()
const db=createClient(e.VITE_SUPABASE_URL,e.SUPABASE_SERVICE_ROLE_KEY),table=()=>db.from('pv_orders'),b=req.body
if(req.query.notify==='1'){
const {order_id:id,payhere_amount:a,status_code:c}=b
if(b.merchant_id!==m||b.payhere_currency!=='LKR'||b.md5sig!==md(m+id+a+'LKR'+c+md(s)))return res.status(403).end()
const {data:r}=await table().select().eq('id',id).single()
if(!r||r.total.toFixed(2)!==a)return res.status(400).end()
const status=({'2':'paid','-1':'cancelled','-2':'failed','-3':'charged back'})[c]
if(status){let q=table().update({status}).eq('id',id)
if(c!=='-3')q=q.in('status',c==='2'?['pending','failed','cancelled']:['pending'])
if((await q).error)throw Error()}
return res.status(200).end()}
const {data:{user}}=await db.auth.getUser(req.headers.authorization?.slice(7))
if(!user)return res.status(401).end()
let total=250
const items=b.cart.map(({id,qty,name})=>{
const price=[1290,1890,1990,1790,1490,2190,1690,2490,1890,2690][id]
if(!Number.isInteger(id)||!price||!Number.isInteger(qty)||qty<1||qty>99)throw Error()
total+=price*qty
return {id,qty,price}})
if(!items.length||!b.name||!b.phone||!b.address||!b.city)throw Error()
const {data:r}=await table().insert({owner:user.id,items,total}).select().single()
const amount=total.toFixed(2)
res.json({merchant_id:m,order_id:r.id,amount,currency:'LKR',items:'PizzaVilla demo',first_name:b.name.split(' ')[0],last_name:b.name.split(' ').slice(1).join(' ')||'Demo',email:user.email,phone:b.phone,address:b.address,city:b.city,country:'Sri Lanka',return_url:u+'/orders',cancel_url:u+'/orders',notify_url:u+'/api/pay?notify=1',hash:md(m+r.id+amount+'LKR'+md(s))})
}catch{return res.status(400).json({error:'Check setup and use standard menu pizzas only'})}}

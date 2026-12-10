import {useEffect,useState} from 'react'
import {supabase as db} from './lib/supabase'
import {Link,useLocation} from 'react-router-dom'
import pages from './pages.json'
export function Meta(){
const {pathname:p}=useLocation()
useEffect(()=>{const [title,desc]=(pages as any)[p]||[p.slice(1)||'Home','Manage your PizzaVilla demo account and orders.']
document.title=title+' | PizzaVilla'
document.querySelector('meta[name=description]')?.setAttribute('content',desc)
document.querySelector('link[rel=canonical]')?.setAttribute('href','https://pizzavilla-sugan-omega.vercel.app'+p)
},[p]);return null}
export function Account({admin=false}){
const [user,U]=useState<any>(),[rows,R]=useState<any[]>([]),[msg,M]=useState('')
useEffect(()=>{db.auth.getUser().then(async({data:{user}})=>{U(user);if(user){const {data,error}=await db.from('pv_orders').select().order('created',{ascending:false});R(data||[]);M(error?.message||'')}})},[])
const staff=user?.app_metadata?.pizza_role==='admin'
return <section className="page"><div className="panel pvbox"><h1>{admin?'Admin dashboard':user?'My account':'Sign in'}</h1>{user?<><p>{user.email}</p><button onClick={async()=>{await db.auth.signOut();location.assign('/login')}}>Sign out</button> {staff&&<Link to="/admin">Admin dashboard</Link>}
{admin&&!staff?'Administrator access required':<><h2>{staff?'All sandbox orders':'My sandbox orders'} ({rows.length})</h2><small>Refresh after payment to check confirmation.</small>{rows.map(r=><article key={r.id}><hr/>{r.created} · {r.id}<p>{r.items.map((x:any)=>x.qty+' × menu #'+x.id).join(', ')}</p><strong>LKR {r.total} · {r.status}</strong></article>)}</>}</>:<form onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget),v={email:String(f.get('email')),password:String(f.get('password'))};const r=(e.nativeEvent as SubmitEvent).submitter?.id==='join'?await db.auth.signUp(v):await db.auth.signInWithPassword(v);if(r.data.session)location.assign('/orders');else M(r.error?.message||'Check your email to confirm registration.')}}><label>Email<input name="email" type="email" required/></label><label>Password<input name="password" type="password" required minLength={8}/></label><button className="primary">Sign in</button> <button id="join">Create account</button></form>}<p role="status">{msg}</p><Link to="/menu">Browse menu</Link> · <Link to="/checkout">Checkout</Link></div></section>}
export function Pay({cart,details}:{cart:any,details:any}){
const [city,C]=useState('')
return <div className="pvbox"><p>Separate PayHere sandbox test. Standard menu pizzas only. Use test details above. No delivery.</p><label>City<input value={city} onChange={e=>C(e.target.value)}/></label><button type="button" className="primary" onClick={async()=>{try{const token=(await db.auth.getSession()).data.session?.access_token;if(!token)return location.assign('/login')
const r=await fetch('/api/pay',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({...details,city,cart})})
if(!r.ok)throw Error()
const f=document.createElement('form');f.method='POST';f.action='https://sandbox.payhere.lk/pay/checkout'
for(const [name,value] of Object.entries(await r.json())){const i=document.createElement('input');i.type='hidden';i.name=name;i.value=String(value);f.append(i)}document.body.append(f);f.submit()}catch{alert('Check name, phone, address, city, standard menu items and server configuration.')}}}>Test PayHere</button></div>}

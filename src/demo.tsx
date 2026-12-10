import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {supabase as db} from './lib/supabase'
import {Pay} from './account'
type Item={name:string,price:number,qty:number}
export function Checkout({cart,clear}:{cart:Item[],clear:()=>void}){
 const [status,S]=useState('Approved'),[msg,M]=useState(''),[busy,B]=useState(false),[receipt,R]=useState<any>(),[details,D]=useState({name:'',address:'',phone:''})
 const total=250+cart.reduce((a,i)=>a+i.price*i.qty,0)
 async function submit(){
 B(true);M('')
 try{
 const {data:{user}}=await db.auth.getUser()
 if(!user)return M('Sign in first, then return to checkout. Your cart will stay here.')
 const {data,error}=await db.from('pv_demo').insert({items:cart.map(({name,qty,price})=>({name,qty,price})),total,status}).select().single()
 if(error)throw error
 R(data);if(status!=='Declined')clear()
 }catch(e:any){M(e.message||'Could not save. Check your orders before retrying.')}finally{B(false)}
 }
 return <section className="page"><div className="panel pvbox simulation"><strong>INTERNSHIP DEMO</strong><h1>{receipt?receipt.status==='Declined'?'Payment declined':'Demo order received':'Checkout'}</h1><p>No money is collected. No pizza will be delivered.</p>
 {receipt?<><h2>{receipt.status} · LKR {receipt.total.toLocaleString()}</h2><p>Demo reference {receipt.id}</p>{receipt.status==='Declined'&&<button className="primary" onClick={()=>{R(null);S('Approved')}}>Try again</button>}<Link to="/track">Track demo orders</Link></>:!cart.length?<Link to="/menu">Choose a pizza</Link>:<>
 {cart.map((i,k)=><p key={k}>{i.qty} × {i.name} — LKR {(i.price*i.qty).toLocaleString()}</p>)}<p>Demo delivery · LKR 250</p><h2>Total · LKR {total.toLocaleString()}</h2>
 <label>Choose a simulation<select disabled={busy} value={status} onChange={e=>S(e.target.value)}><option value="Approved">Test card · approve payment</option><option value="Declined">Test card · decline payment</option><option>Cash on delivery</option></select></label>
 {status!=='Cash on delivery'&&<div className="mockCard">PizzaVilla · TEST CARD<p>••••　••••　••••　{status==='Approved'?'0001':'0002'}</p>Simulation only</div>}
 <button disabled={busy} className="primary full" onClick={submit}>{busy?'Saving…':'Place demo order'}</button><p role="status">{msg}</p><Link to="/login">Sign in or view account</Link>
 {import.meta.env.VITE_ENABLE_PAYHERE==='true'&&<details><summary>Separate PayHere sandbox</summary>{Object.keys(details).map(k=><label key={k}>{k}<input onChange={e=>D({...details,[k]:e.target.value})}/></label>)}<Pay cart={cart} details={details}/></details>}</>}</div></section>
}
export function DemoHistory({admin}:{admin:boolean}){
 const [rows,R]=useState<any[]>([]),[msg,M]=useState('Loading…')
 async function refresh(){const {data,error}=await db.from('pv_demo').select().order('created',{ascending:false});R(data||[]);M(error?.message||(data?.length?'':'No demo orders yet.'))}
 useEffect(()=>{void refresh()},[])
 return <div className="simulation"><div className="orderHeading"><h2>{admin?'All orders':'My orders'}</h2><button onClick={refresh}>↻ Refresh</button></div>
 <small>Demo mode · Payments and deliveries are simulated.</small>
 {msg==='No demo orders yet.'?<div className="firstOrder">
 <svg aria-hidden="true" width="76" height="76" viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="40" fill="#fff0ce"/><path d="M19 27Q40 12 61 27L40 63Z" fill="#ffc856" stroke="#783219" strokeWidth="2"/><path d="M20 27Q40 13 60 27" stroke="#bf641f" strokeWidth="8" strokeLinecap="round"/><g fill="#b92332"><circle cx="33" cy="33" r="4"/><circle cx="47" cy="34" r="4"/><circle cx="40" cy="46" r="4"/></g></svg>
 <h3>No orders yet</h3><p>Choose a pizza or build your own. Your demo orders will appear here.</p>
 <div className="choices"><Link to="/menu">Browse menu</Link><Link to="/build">Build a pizza</Link></div></div>:<p role="status">{msg}</p>}{rows.map(r=><article key={r.id}><small>{new Date(r.created).toLocaleString()} · {r.id}</small><p>{r.items.map((i:any)=>String(i?.qty)+' × '+String(i?.name)).join(', ')}</p><strong>Demo · {r.status} · LKR {r.total.toLocaleString()}</strong>{r.status==='Declined'?<p>No delivery</p>:admin?<label>Delivery stage<select value={r.stage} onChange={async e=>{const {error}=await db.from('pv_demo').update({stage:e.target.value}).eq('id',r.id).select().single();if(error)M(error.message);else await refresh()}}>{['Received','Preparing','Out for delivery','Delivered'].map(s=><option key={s}>{s}</option>)}</select></label>:<p><b className="stage">{r.stage}</b></p>}</article>)}</div>
}


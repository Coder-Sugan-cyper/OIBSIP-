import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {supabase as db} from './lib/supabase'
async function api(body:any){
 const token=(await db.auth.getSession()).data.session?.access_token
 if(!token)throw Error('Please sign in first.')
 const r=await fetch('/api/pay',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.headers.get('content-type')?.includes('json'))throw Error('Use Vercel or vercel dev for payment functions.')
 const result=await r.json();if(!r.ok)throw Error(result.error);return result
}
export function Summary({cart,clear}:{cart:any[],clear:()=>void}){
 const [msg,M]=useState(''),[busy,B]=useState(false)
 const total=250+cart.reduce((n,x)=>n+x.price*x.qty,0)
 const [method,setMethod]=useState('online')
 async function pay(formData:FormData){
 B(true);M('')
 try{
 const fields=await api({cart,amount:total*100,delivery:{first:formData.get('first'),last:formData.get('last'),phone:formData.get('phone'),city:formData.get('city'),address:formData.get('address'),method}})
 if(fields.cod){clear();M('Demo order received. Cash due on delivery. Reference '+fields.id);B(false);return}
 const form=document.createElement('form')
 form.method='POST';form.action='https://sandbox.payhere.lk/pay/checkout'
 for(const [name,value] of Object.entries(fields)){const input=document.createElement('input');input.type='hidden';input.name=name;input.value=String(value);form.append(input)}
 document.body.append(form);form.submit() }catch(e:any){M(e.message);B(false)}
 }
 return <section className="page"><div className="panel pvbox store"><h1>Order summary</h1><p>Demo checkout · Sri Lanka</p>{cart.map(x=><article key={x.id}><strong>{x.qty} × {x.name} · LKR {x.price*x.qty}</strong>{x.customization&&<p>{Object.values(x.customization).flat().join(' · ')}</p>}</article>)}{!!cart.length&&<><p>Delivery · LKR 250</p><h2>Total · LKR {total}</h2><form style={{display:'grid',gridTemplateColumns:'minmax(0,1fr)',alignItems:'stretch',gap:16,margin:'24px 0',textAlign:'left'}} onSubmit={ev=>{ev.preventDefault();if(!busy)void pay(new FormData(ev.currentTarget))}}>
<h2>Delivery details</h2><small>Internship demo · Use sample details. No real delivery or charge.</small>
<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))',gap:16}}>{[['first','First name'],['last','Last name'],['phone','Phone number'],['city','City'],['address','House number, street and area']].map(([key,label])=><label key={key} style={{display:'grid',gap:6,gridColumn:key==='address'?'1 / -1':undefined}}>{label}<input required name={key} maxLength={180} type={key==='phone'?'tel':'text'} placeholder={key==='phone'?'0771234567':label} pattern={key==='phone'?'[+]?[0-9]{9,15}':'.*[^ ].*'} style={{width:'100%',minWidth:0,boxSizing:'border-box',padding:13,borderRadius:10,background:'transparent',color:'inherit',border:'1px solid #888',fontSize:16}}/></label>)}</div>
<h2>Payment method</h2>{[['online','Pay online with PayHere','Choose a card or wallet on the secure sandbox page.'],['cod','Cash on delivery','Place a demo order without entering card details.']].map(([id,title,desc])=><label key={id} style={{display:'flex',alignItems:'center',gap:14,width:'100%',minWidth:0,boxSizing:'border-box',margin:0,padding:16,borderRadius:14,border:method===id?'2px solid #df4247':'2px solid #8886',cursor:'pointer'}}><input type="radio" name="payment" checked={method===id} onChange={()=>setMethod(id)} style={{width:20,minWidth:20,maxWidth:20,height:20,minHeight:20,flex:'0 0 20px',padding:0,margin:0,alignSelf:'center',accentColor:'#bf2333'}}/><span style={{display:'grid',gap:4,minWidth:0,lineHeight:1.45}}><strong>{title}</strong><small>{desc}</small></span></label>)}
<button disabled={busy} className="primary" style={{textDecoration:'none',justifyContent:'center',whiteSpace:'normal',width:'100%',padding:16}}>{busy?'Processing…':(method==='cod'?'Place cash order':'Continue to PayHere')+' · LKR '+total.toLocaleString()}</button></form></>}<p role="status">{msg}</p><Link to="/cart">Cart</Link><Link to="/login">Sign in</Link><Link to="/orders">My orders</Link></div></section>
}
const stages=['Order Received','In Kitchen','Sent to Delivery']
export function Board({admin,uid}:{admin:boolean,uid:string}){
 const [rows,R]=useState<any[]>([]),[stock,S]=useState<any[]>([]),[msg,M]=useState('')
 async function load(){
 let q=db.from('villa_sales').select().like('id','ph_%').order('created',{ascending:false})
 const r=await (admin?q.not('payment','is',null):q.eq('owner',uid))
 if(r.error)M(r.error.message);else R(r.data)
 if(admin){const s=await db.from('villa_stock').select().order('sku');if(s.error)M(s.error.message);else S(s.data)}
 }
 useEffect(()=>{void load();const i=setInterval(load,5000);return()=>clearInterval(i)},[admin,uid])
 return <div className="store">{!admin&&<><h2>Pizza dashboard</h2><Link to="/menu">All pizza varieties</Link><Link to="/build">Build your own</Link><details open><summary>Explore pizzas</summary><div className="varieties">{['Classic Margherita','Chicken Supreme','BBQ Chicken','Spicy Chicken','Veggie Delight','Pepperoni Feast','Cheese Lovers','Seafood Special','Hawaiian Pizza','PizzaVilla Special'].map(n=><Link key={n} to={'/menu/'+n.toLowerCase().replaceAll(' ','-')}>{n}</Link>)}</div></details></>}
 <p role="status">{msg}</p>
 {admin&&<details open><summary>Inventory · {stock.filter(s=>s.qty<s.threshold).length} low</summary><p>Save each item separately. Low stock triggers the scheduled email.</p>{stock.map(s=><form key={s.sku+'-'+s.qty+'-'+s.threshold} onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const r=await db.from('villa_stock').update({qty:Number(f.get('qty')),threshold:Number(f.get('threshold'))}).eq('sku',s.sku).eq('qty',s.qty).eq('threshold',s.threshold).select().single();M(r.error?'Stock changed or save failed. Review and retry.':s.sku+' saved');await load()}}><strong>{s.sku} {s.qty<s.threshold?' · LOW':''}</strong><label>Stock<input required type="number" min="0" name="qty" defaultValue={s.qty}/></label><label>Alert below<input required type="number" min="0" name="threshold" defaultValue={s.threshold}/></label><button>Save</button></form>)}</details>}
 <h2>{admin?'Incoming orders':'My orders'}</h2><small>Demo orders · Updates every five seconds</small>{!rows.length&&<p>No orders yet.</p>}
 {rows.map(r=><article key={r.id}><strong>{r.stage} · LKR {r.amount/100}</strong>{r.delivery&&<p>{r.delivery.method==='cod'?(r.payment?'Cash due on delivery':'Cash order unconfirmed'):'PayHere sandbox'}<br/>{r.delivery.first} {r.delivery.last} · {r.delivery.phone}<br/>{r.delivery.address}, {r.delivery.city}</p>}<p>{r.id} · {new Date(r.created).toLocaleString()}</p>{r.items.map((x:any,i:number)=><p key={i}>{x.qty} × {x.name} · {[x.size,x.base,x.sauce,x.cheese,...x.vegetables].join(', ')}</p>)}
 {admin?<label>Update status<select value={r.stage} onChange={async e=>{const u=await db.from('villa_sales').update({stage:e.target.value}).eq('id',r.id).select().single();M(u.error?.message||'Status saved');await load()}}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>:r.payment?<ol>{stages.map((s,i)=><li key={s}>{i<=stages.indexOf(r.stage)?'✓ ':''}{s}</li>)}</ol>:<small>Unconfirmed. Cancelled or unsuccessful payments stay here. Check your order before retrying.</small>}</article>)}</div>
}


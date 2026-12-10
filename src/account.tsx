import {Board} from './store';import {DemoHistory} from './demo';import {useEffect,useState} from 'react'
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
useEffect(()=>{db.auth.getUser().then(async({data:{user}})=>{U(user);if(user&&import.meta.env.VITE_ENABLE_PAYHERE==="true"){const {data,error}=await db.from('pv_orders').select().order('created',{ascending:false});R(data||[]);M(error?.message||'')}})},[])
const staff=user?.app_metadata?.pizza_role==='admin'
if(admin&&!staff)return <Gate mode='admin'/>;return <section className="page"><div className={user?"member":"panel pvbox"}><h1>{admin?'Admin dashboard':user?'My account':location.pathname==='/signup'?'Create account':'Sign in'}</h1>{user?<><div className="identity"><b className="avatar">{String(user.user_metadata?.full_name||user.email)[0].toUpperCase()}</b><h2>{String(user.user_metadata?.full_name||"PizzaVilla member")}</h2><p>{user.email}</p><button onClick={async()=>{await db.auth.signOut();location.assign('/login')}}>Sign out</button> {staff&&<Link to="/admin">Admin dashboard</Link>}
<Link to="/checkout">Checkout</Link></div><div className="history">{admin&&!staff?'Administrator access required':<><Board admin={admin&&staff} uid={user.id}/><details><summary>Archived simulations</summary><DemoHistory admin={!!(admin&&staff)}/></details>{import.meta.env.VITE_ENABLE_PAYHERE==="true"&&<><h2>{staff?'All sandbox orders':'My sandbox orders'} ({rows.length})</h2><small>Refresh after payment to check confirmation.</small>{rows.map(r=><article key={r.id}><hr/>{r.created} · {r.id}<p>{r.items.map((x:any)=>x.qty+' × menu #'+x.id).join(', ')}</p><strong>LKR {r.total} · {r.status}</strong></article>)}</>}</>}</div></>:<Access key={location.pathname}/>}<p role="status">{msg}</p><Link to="/menu">Browse menu</Link> · <Link to="/checkout">Checkout</Link></div></section>}
export function Pay({cart,details}:{cart:any,details:any}){
const [city,C]=useState('')
return <div className="pvbox"><p>Separate PayHere sandbox test. Standard menu pizzas only. Use test details above. No delivery.</p><label>City<input value={city} onChange={e=>C(e.target.value)}/></label><button type="button" className="primary" onClick={async()=>{try{const token=(await db.auth.getSession()).data.session?.access_token;if(!token)return location.assign('/login')
const r=await fetch('/api/pay',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({...details,city,cart})})
if(!r.ok)throw Error()
const f=document.createElement('form');f.method='POST';f.action='https://sandbox.payhere.lk/pay/checkout'
for(const [name,value] of Object.entries(await r.json())){const i=document.createElement('input');i.type='hidden';i.name=name;i.value=String(value);f.append(i)}document.body.append(f);f.submit()}catch{alert('Check name, phone, address, city, standard menu items and server configuration.')}}}>Test PayHere</button></div>}
function Password({confirm=false,join=false}){
 const [show,S]=useState(false),id=confirm?'confirm':'password'
 return <><label htmlFor={id}>{confirm?'Confirm password':'Password'}</label><div style={{position:'relative'}}><input id={id} name={id} required autoComplete={join?'new-password':'current-password'} type={show?'text':'password'} style={{paddingRight:52,fontSize:16}}/><button type="button" aria-label={(show?'Hide ':'Show ')+id} aria-pressed={show} onClick={()=>S(!show)} style={{position:'absolute',right:2,top:'50%',transform:'translateY(-50%)',background:'transparent',border:0,color:'#333',width:44,height:44}}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>{show&&<path d="M3 3L21 21"/>}</svg></button></div></>
}
const checks=(s:string)=>[Array.from(s).length>=8,/[A-Z]/.test(s),/[a-z]/.test(s),/[0-9]/.test(s),/[\p{P}\p{S}]/u.test(s)]
function Access(){
 const [pw,P]=useState('')
 const join=location.pathname==='/signup',[msg,M]=useState(''),[busy,B]=useState(false)
 return <form className="access" onInput={e=>P(String(new FormData(e.currentTarget).get("password")||""))} onSubmit={async e=>{
 e.preventDefault()
 const f=new FormData(e.currentTarget),email=String(f.get('email')).trim(),password=String(f.get('password'))
 if(join&&!checks(password).every(Boolean))return M('Complete all five password requirements.')
 if(join&&password!==f.get('confirm'))return M('Passwords do not match.')
 B(true);M('')
 try{
 const r=join?await db.auth.signUp({email,password,options:{data:{full_name:String(f.get('name')).trim()},emailRedirectTo:location.origin+'/login'}}):await db.auth.signInWithPassword({email,password})
 if(r.error)M(r.error.message)
 else if(r.data.session)location.assign('/orders')
 else M('Check your inbox and spam folder for a confirmation link. Already registered? Sign in.')
 }catch{M('Could not reach Supabase. Please try again.')}finally{B(false)}
 }}>
 <div className="fields">{join&&<label>Name<input required name="name" autoComplete="name" maxLength={90} pattern=".*\S.*"/></label>}<label>Email address<input type="email" autoComplete="email" required name="email" placeholder="you@example.com"/></label>
 <Password join={join}/>{!join&&<Link to="/forgot">Forgot password?</Link>}{join&&<><ul className="rules">{["8 or more characters","Uppercase letter","Lowercase letter","Number","Symbol (! @ # $)"].map((label,i)=><li key={label} data-ok={checks(pw)[i]}>{checks(pw)[i]?"\u2713 ":"\u25CB "}{label}</li>)}</ul><Password join confirm/></>}
 <p role="status">{msg}</p><div className="submitRow"><button className="primary full" disabled={busy}>{busy?'Please wait…':join?'Create account':'Sign in'}</button>
 <p>{join?'Already registered?':'New to PizzaVilla?'} <Link to={join?'/login':'/signup'}>{join?'Sign in':'Create account'}</Link></p></div></div>
 <aside className="guide"><h2>{join?'Registration instructions':'Welcome back'}</h2><ul>
 {join&&<li>Enter your name and an email address you can access.</li>}
 <li>{join?'Choose a unique password and enter it twice. The checklist updates as you type.':'Use the email and password you registered with.'}</li>
 <li>Check your inbox and spam folder if your email still needs confirmation.</li>
 <li>PizzaVilla is an internship demo. You can track simulated orders without entering payment details.</li>
 </ul></aside></form>
}






export function Gate({mode}:{mode:'admin'|'forgot'|'reset'}){
 const [msg,M]=useState('')
 const reset=mode==='reset',forgot=mode==='forgot'
 return <section className="page"><div className="panel pvbox"><h1>{reset?'New password':forgot?'Reset password':'Admin sign in'}</h1><form className="access" onSubmit={async e=>{
 e.preventDefault();const f=new FormData(e.currentTarget),email=String(f.get('email')).trim(),password=String(f.get('password'))
 try{
 if(forgot){const r=await db.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/reset'});M(r.error?.message||'Check your inbox for the reset link.');return}
 if(reset){if(!checks(password).every(Boolean)||password!==f.get('confirm'))return M('Check password requirements and confirmation.')
 const r=await db.auth.updateUser({password});if(r.error)throw r.error;await db.auth.signOut();location.assign('/login');return}
 const r=await db.auth.signInWithPassword({email,password});if(r.error)throw r.error
 if(r.data.user?.app_metadata?.pizza_role!=='admin'){await db.auth.signOut();return M('Administrator access required.')}
 location.assign('/admin')
 }catch(e:any){M(e.message)}
 }}><div className="fields">{!reset&&<label>Email<input type="email" required name="email"/></label>}{!forgot&&<Password join={reset}/>}{reset&&<><small>At least eight characters including uppercase, lowercase, number and symbol.</small><Password join confirm/></>}<button className="primary">{reset?'Save password':forgot?'Email reset link':'Sign in as admin'}</button><p role="status">{msg}</p>{!forgot&&<Link to="/forgot">Request reset link</Link>}</div></form></div></section>
}

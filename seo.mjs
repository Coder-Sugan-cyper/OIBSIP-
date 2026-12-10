import fs from 'node:fs'
const base='https://pizzavilla-sugan-omega.vercel.app',w=fs.writeFileSync,read=p=>fs.readFileSync(p,'utf8')
const names=[...read('src/main.tsx').matchAll(/\["([^"]+)", \d{4}, "/g)].map(x=>x[1])
const pages={'/':['Interactive pizza ordering demo','Explore PizzaVilla, build a custom pizza and try a simulated checkout.'],'/menu':['Pizza menu and prices','Compare ten pizzas and their demo prices in Sri Lankan rupees.'],'/build':['Build your own pizza','Choose toppings and explore your pizza in the interactive builder.'],'/offers':['Pizza offers','Explore sample pizza promotions in the PizzaVilla student project.'],'/about':['About PizzaVilla','Discover the student project behind this interactive pizza ordering experience.'],'/contact':['Contact PizzaVilla','Explore the contact options in the PizzaVilla demonstration.']}
for(const k of ['privacy','terms','refund','cookies'])pages['/'+k]=[k+' policy','Read the '+k+' information for the PizzaVilla demonstration.']
const redirects=[]
names.forEach((n,i)=>{let destination='/menu/'+n.toLowerCase().replaceAll(' ','-');pages[destination]=[n,n+' demo price and menu details. Explore other pizzas or build your own.'];redirects.push({source:'/menu/'+i,destination,permanent:true})})
w('src/pages.json',JSON.stringify(pages))
w('vercel.json',JSON.stringify({crons:[{path:"/api/store",schedule:"0 3 * * *"}],redirects,rewrites:[...Object.keys(pages).filter(x=>x!='/').map(source=>({source,destination:source+'.html'})),...['admin/login','forgot','reset','login','signup','orders','admin','track','checkout','cart'].map(k=>({source:'/'+k,destination:'/index.html'}))]}))
w('public/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml')
w('public/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).map(p=>'<url><loc>'+base+p+'</loc></url>').join('')+'</urlset>')
if(process.argv[2]){
const html=read('dist/index.html')
fs.mkdirSync('dist/menu',{recursive:true})
for(const [p,[t,d]] of Object.entries(pages))w('dist'+(p==='/'?'/index':p)+'.html',html.replace(/<title>.*?<\/title>/,'<title>'+t+' | PizzaVilla</title>').replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+d+'">').replace('content="/og-image.png"', 'content="'+base+'/og-image.png"').replace('</head>','<link rel="canonical" href="'+base+p+'"><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:t,url:base+p,description:d,image:base+'/og-image.png'})+'</script></head>'))
}




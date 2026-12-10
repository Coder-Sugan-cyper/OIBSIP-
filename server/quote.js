const names=['Classic Margherita','Chicken Supreme','BBQ Chicken','Spicy Chicken','Veggie Delight','Pepperoni Feast','Cheese Lovers','Seafood Special','Hawaiian Pizza','PizzaVilla Special']
const veg=['Tomato','Onion','Bell Pepper','Onion','Mushroom,Olives,Bell Pepper','','','Onion','','Mushroom,Onion']
export function quote(cart,stock){
 const needs={},items=[]
 let amount=250
 if(!Array.isArray(cart)||!cart.length||cart.length>50)throw Error()
 for(const {id,qty,customization:c} of cart){
 if(!Number.isInteger(qty)||qty<1||qty>30||!Number.isInteger(id)||id>=10)throw Error()
 const {base,sauce,cheese,vegetables:v,size}=id<0?c:{base:'Classic',sauce:id===2?'BBQ':id===3?'Spicy Tomato':'Tomato',cheese:id===6?'Cheese Blend':'Mozzarella',vegetables:veg[id]?veg[id].split(','):[],size:'Medium'}
 if(!['Small','Medium','Large'].includes(size)||!Array.isArray(v)||new Set(v).size!==v.length)throw Error()
 for(const k of ['Base/'+base,'Sauce/'+sauce,'Cheese/'+cheese,...v.map(x=>'Veg/'+String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,''))]){
 needs[k]=(needs[k]||0)+qty
 if(!(stock.find(s=>s.sku===k)?.qty>=needs[k]))throw Error('Unavailable ingredient: '+k)
 }
 const price=id<0?1290+(base==='Cheese Stuffed'?350:0)+(cheese==='Cheese Blend'?200:0)+90*v.length+({Small:-200,Medium:0,Large:450})[size]:[1290,1890,1990,1790,1490,2190,1690,2490,1890,2690][id]
 amount+=price*qty
 items.push({name:names[id]||'Custom pizza',qty,price,base,sauce,cheese,size,vegetables:v})
 }
 return {amount:amount*100,items,needs}
}


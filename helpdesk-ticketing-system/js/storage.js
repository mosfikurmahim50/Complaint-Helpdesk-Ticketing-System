const KEY='helpdesk_v1';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(16)};
function seed(){const u=(id,name,role,pw)=>({id,name,role,email:role+'@demo.com',pass:hash(pw)});
return{users:[u('a1','Admin','admin','admin123'),u('g1','Agent Rahim','agent','agent123'),u('u1','User Karim','user','user123')],tickets:[],cats:['Technical','Billing','Service','Other'],notes:[],seq:1}}
let db;
function load(){try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!db){db=seed();save()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){toast('Storage is full or blocked. Remove large images or back up and clear data.');try{db=JSON.parse(localStorage.getItem(KEY))||db}catch(x){}return false}}

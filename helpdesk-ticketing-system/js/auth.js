let me=null;
const find=id=>db.users.find(u=>u.id===id);
const nameOf=id=>(find(id)||{}).name||'—';
function session(){try{me=find(sessionStorage.getItem('hd_user'))||null}catch(e){}}
function setMe(u){me=u;try{u?sessionStorage.setItem('hd_user',u.id):sessionStorage.removeItem('hd_user')}catch(e){}}
function login(email,pw){const u=db.users.find(x=>x.email===email.trim().toLowerCase()&&x.pass===hash(pw));if(u)setMe(u);return!!u}
function addUser(name,email,pw,role='user'){email=email.trim().toLowerCase();
if(!name.trim()||!/^\S+@\S+\.\S+$/.test(email)||pw.length<6)return'Enter a name, a valid email and a password of 6+ characters.';
if(db.users.some(u=>u.email===email))return'That email is already registered.';
db.users.push({id:uid(),name:name.trim(),email,pass:hash(pw),role});return save()?'':'Could not save.'}

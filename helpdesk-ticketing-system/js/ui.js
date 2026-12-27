const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const when=n=>new Date(n).toLocaleString();
function toast(m){const e=$('#toast');e.textContent=m;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3500)}
const opts=(list,sel)=>list.map(x=>{const[v,l]=Array.isArray(x)?x:[x,x];return`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(l)}</option>`}).join('');
const empty=m=>`<div class="card mut">${m}</div>`;
const bars=(title,pairs)=>{const max=Math.max(1,...pairs.map(p=>p[1]));return`<div class="card"><h3>${title}</h3>${pairs.map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><span><i style="display:block;height:100%;width:${v/max*100}%"></i></span><b>${v}</b></div>`).join('')}</div>`};
const count=(list,keys,f)=>keys.map(k=>[k,list.filter(t=>f(t)===k).length]);
function dark(toggle){let d=false;try{d=localStorage.getItem('hd_dark')==='1';if(toggle){d=!d;localStorage.setItem('hd_dark',d?'1':'0')}}catch(e){}document.documentElement.classList.toggle('dark',d)}
function authPage(){$('#app').innerHTML=`<div class="login"><h1>HelpDesk</h1><form id="in" class="card stack"><input name="email" type="email" placeholder="Email" required><input name="pw" type="password" placeholder="Password" required><button>Log in</button></form>
<form id="reg" class="card stack"><b>New here? Create an account</b><input name="name" placeholder="Name" required><input name="email" type="email" placeholder="Email" required><input name="pw" type="password" placeholder="Password (6+ characters)" minlength="6" required><button class="alt">Register</button></form>
<div class="card"><b>Demo accounts</b><br>admin@demo.com / admin123<br>agent@demo.com / agent123<br>user@demo.com / user123</div></div>`;
$('#in').onsubmit=e=>{e.preventDefault();const f=e.target;if(!login(f.email.value,f.pw.value))return toast('Wrong email or password.');location.hash='#home';route()};
$('#reg').onsubmit=e=>{e.preventDefault();const f=e.target,err=addUser(f.elements.name.value,f.email.value,f.pw.value);if(err)return toast(err);login(f.email.value,f.pw.value);location.hash='#home';route()}}
function route(){session();if(!me)return authPage();const[page,arg]=location.hash.slice(1).split('/');
const links=[['home','Dashboard'],['tickets','Tickets'],['alerts',`Notifications (${db.notes.filter(n=>n.to===me.id&&!n.read).length})`]];
if(me.role==='user')links.push(['new','New complaint']);if(me.role==='admin')links.push(['users','Users'],['cats','Categories'],['reports','Reports & backup']);
const pages={home:dashboard,tickets:listPage,ticket:ticketPage,alerts:alertsPage};
if(me.role==='user')pages.new=newPage;if(me.role==='admin')Object.assign(pages,{users:usersPage,cats:catsPage,reports:reportsPage});
$('#app').innerHTML=`<div class="shell"><nav><b>HelpDesk</b><small style="color:#b8c4da">${esc(me.name)} (${esc(me.role)})</small>${links.map(([h,l])=>`<a href="#${h}" class="${page===h?'on':''}">${l}</a>`).join('')}<button class="alt" id="dk">Dark / light</button><button class="alt" id="out">Log out</button></nav><main id="main"></main></div>`;
$('#dk').onclick=()=>dark(true);$('#out').onclick=()=>{setMe(null);location.hash='';route()};
(pages[page]||dashboard)(arg)}
function start(){load();dark();onhashchange=route;route()}

function ticketPage(id){const t=get(id),m=$('#main');if(!t){m.innerHTML=empty('Ticket not found, or you do not have access.');return}
const done=['Resolved','Closed'].includes(t.status),staff=me.role!=='user';
m.innerHTML=`<h1>${esc(t.id)}: ${esc(t.title)}</h1><div class="card ${esc(t.pri)}${late(t)?' late':''}"><p style="white-space:pre-wrap">${esc(t.desc)}</p><small>${esc(t.status)}${late(t)?' (overdue)':''}, ${esc(t.pri)}, ${esc(t.cat)}. By ${esc(nameOf(t.by))}, agent ${esc(nameOf(t.agent))}. Created ${when(t.created)}, updated ${when(t.updated)}, due ${when(t.due)}</small>${String(t.img).startsWith('data:image/')?`<p><img src="${esc(t.img)}" alt="Attachment"></p>`:''}</div>
<div class="row card">${nextStates(t).map(s=>`<button data-s="${s}">Mark ${s}</button>`).join('')}${done&&me.role!=='agent'?'<button class="alt" id="ro">Reopen</button>':''}
${me.role==='admin'&&t.status!=='Closed'?`<select id="as">${opts([['','Assign to agent'],...db.users.filter(u=>u.role==='agent').map(u=>[u.id,u.name])],t.agent)}</select>`:''}
${me.role==='user'&&done?`<select id="rt">${opts([['','Rate this'],['1','1'],['2','2'],['3','3'],['4','4'],['5','5']],String(t.rating||''))}</select>`:''}${t.rating?`<span>Rating ${esc(t.rating)}/5</span>`:''}</div>
<h3>Comments</h3>${t.comments.filter(c=>staff||!c.internal).map(c=>`<div class="card${c.internal?' late':''}"><b>${esc(nameOf(c.who))}</b>${c.internal?' (internal note)':''} <small>${when(c.at)}</small><br>${esc(c.text)}</div>`).join('')||empty('No replies yet.')}
${t.status==='Closed'?'':`<form id="cf" class="card stack"><textarea name="x" placeholder="Write a reply" required></textarea>${staff?'<label><input type="checkbox" name="n"> Internal note (hidden from user)</label>':''}<button>Send</button></form>`}
<h3>History</h3><div class="card">${t.history.map(h=>`<div>${esc(h.text)} <small>${esc(nameOf(h.who))}, ${when(h.at)}</small></div>`).join('')}</div>`;
const act=ok=>{if(!ok)toast('That action could not be saved.');route()};
m.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>act(setStatus(id,b.dataset.s)));
if($('#ro'))$('#ro').onclick=()=>act(reopen(id));if($('#as'))$('#as').onchange=e=>e.target.value&&act(assign(id,e.target.value));
if($('#rt'))$('#rt').onchange=e=>e.target.value&&act(rate(id,+e.target.value));
if($('#cf'))$('#cf').onsubmit=e=>{e.preventDefault();act(comment(id,e.target.x.value,e.target.n&&e.target.n.checked))}}
function alertsPage(){const l=db.notes.filter(n=>n.to===me.id);$('#main').innerHTML='<h1>Notifications</h1>'+(l.map(n=>`<a class="card ticket" href="#ticket/${esc(n.tid)}">${n.read?esc(n.text):'<b>'+esc(n.text)+'</b>'}</a>`).join('')||empty('Nothing new.'));l.forEach(n=>n.read=true);save()}

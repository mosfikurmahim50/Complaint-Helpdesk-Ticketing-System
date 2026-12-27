const SLA={Low:72,Medium:48,High:24,Urgent:4},STATUS=['Open','Assigned','In Progress','Resolved','Closed'];
const canSee=t=>me.role==='admin'||(me.role==='agent'?t.agent===me.id:t.by===me.id);
const mine=()=>db.tickets.filter(canSee);
const get=id=>mine().find(t=>t.id===id);
const late=t=>!['Resolved','Closed'].includes(t.status)&&Date.now()>t.due;
function notify(to,text,tid){if(to&&to!==me.id)db.notes.unshift({id:uid(),to,text,tid,read:false});db.notes=db.notes.slice(0,200)}
function log(t,text){t.updated=Date.now();t.history.push({at:t.updated,who:me.id,text})}
function create(d){if(me.role!=='user'||!d.title.trim()||!d.desc.trim()||!SLA[d.pri])return false;
const now=Date.now(),t={id:'TKT-'+String(db.seq++).padStart(4,'0'),title:d.title.trim(),desc:d.desc.trim(),cat:d.cat,pri:d.pri,img:d.img||'',status:'Open',by:me.id,agent:'',created:now,due:now+SLA[d.pri]*36e5,comments:[],history:[]};
log(t,'Created');db.tickets.push(t);db.users.filter(u=>u.role==='admin').forEach(a=>notify(a.id,'New ticket '+t.id,t.id));return save()}
function assign(id,agent){const t=get(id);if(!t||me.role!=='admin'||t.status==='Closed'||(find(agent)||{}).role!=='agent')return false;
t.agent=agent;if(t.status==='Open')t.status='Assigned';log(t,'Assigned to '+nameOf(agent));notify(agent,t.id+' assigned to you',id);notify(t.by,t.id+' was assigned',id);return save()}
function nextStates(t){if(t.status==='Resolved'&&me.role!=='agent')return['Closed'];
if(me.role==='user')return[];return{Assigned:['In Progress'],'In Progress':['Resolved']}[t.status]||[]}
function setStatus(id,s){const t=get(id);if(!t||!nextStates(t).includes(s))return false;t.status=s;log(t,'Status: '+s);[t.by,t.agent].forEach(x=>notify(x,id+' is now '+s,id));return save()}
function reopen(id){const t=get(id);if(!t||me.role==='agent'||!['Resolved','Closed'].includes(t.status))return false;
t.status=t.agent?'Assigned':'Open';t.due=Date.now()+SLA[t.pri]*36e5;delete t.rating;log(t,'Reopened');notify(t.agent,id+' was reopened',id);return save()}
function comment(id,text,internal){const t=get(id);if(!t||!text.trim()||t.status==='Closed')return false;internal=!!internal&&me.role!=='user';
t.comments.push({at:Date.now(),who:me.id,text:text.trim(),internal});if(!internal){log(t,'Reply added');[t.by,t.agent].forEach(x=>notify(x,'New reply on '+id,id))}return save()}
function rate(id,n){const t=get(id);if(!t||me.role!=='user'||!['Resolved','Closed'].includes(t.status)||!(n>=1&&n<=5))return false;t.rating=n;log(t,'Rated '+n+'/5');return save()}

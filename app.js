const sb = supabase.createClient(window.RADD_CONFIG.url, window.RADD_CONFIG.key);
const $ = s => document.querySelector(s), root = $('#root');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ar = n => Number(n).toLocaleString('ar-EG');
const CH = {all:'الكل', messenger:'ماسنجر', telegram:'تيليجرام', comments:'التعليقات'};
const CHL = Object.assign({whatsapp:'واتساب'}, CH);
const MST={REPLIED:'رد تلقائي',NO_MATCH:'بدون رد',HANDOFF:'تحويل للصيدلي'};
const DEMO = !!window.RADD_DEMO;
let DEMO_ON = false;
const demoBar = () => `<div class="demobar"><b>عرض تجريبي</b> · كل الأسماء والأرقام في هذه الصفحة وهمية. بيانات الصيدلية الحقيقية محمية بتسجيل الدخول.<br><span dir="ltr">Demo preview with sample data. The live pharmacy data stays behind the pharmacist login.</span><a href="/login">دخول لوحة التحكم</a></div>`;
function demoChat(){const c=window.RADD_DEMO_CHAT||[];if(!c.length)return '';
 return `<div class="card"><h3>محادثة نموذجية مع البوت</h3><div class="meta" style="margin-bottom:12px">واتساب · البوت يرد من كتالوج الصيدلية، ويسلّم للصيدلي لما السؤال يخرج عن الكتالوج</div><div class="chat">${c.map(m=>`<div class="bub ${m.from}"><i>${m.from==='bot'?'البوت':'عميل'}</i>${esc(m.text)}<span>${esc(m.time)}</span></div>`).join('')}</div></div>`}
window.tg=id=>{const e=document.getElementById('d'+id);if(e)e.style.display=e.style.display==='block'?'none':'block'};
function msgs(){const fm=d=>new Date(d).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'});
 return hdr('الرسائل','آخر ١٠٠ رسالة وصلت للبوت. اضغط على أي رسالة لعرض التفاصيل')+`<div class="card"><h3>الرسائل (${ar(S.msgs.length)})</h3>${S.msgs.length?S.msgs.map(m=>`<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line);cursor:pointer" onclick="tg('${m.id}')"><div class="q">${esc(m.text||'')}</div><div class="meta">${CHL[m.channel]||esc(m.channel||'')} · ${esc(MST[m.status]||m.status||'')} · ${fm(m.created_at)}</div><div id="d${m.id}" style="display:none;margin-top:8px" class="card"><div class="meta">النص الكامل:</div><div style="white-space:pre-wrap;margin:6px 0">${esc(m.text||'')}</div><div class="meta">القناة: ${CHL[m.channel]||esc(m.channel||'')}<br>الحالة: ${esc(MST[m.status]||m.status||'')}<br>الوقت: ${fm(m.created_at)}<br>مكالمات النموذج: ${ar(m.model_calls||0)}</div></div></div>`).join(''):'<div class="empty">لا توجد رسائل بعد</div>'}</div>`}
let S = {page:'home', client:null, rules:[], un:[], logs:[], reports:[], monthly:[]};
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',2500)}

const demoBoot=()=>{DEMO_ON=true;document.title='Radd | ردّ — عرض تجريبي';
  S={page:'home',client:window.RADD_DEMO.client,rules:window.RADD_DEMO.rules,un:window.RADD_DEMO.un,msgs:window.RADD_DEMO.msgs,logs:window.RADD_DEMO.logs,reports:window.RADD_DEMO.reports,monthly:window.RADD_DEMO.monthly};
  render()};
const withTimeout=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
const hasStoredSession=()=>{try{for(let i=0;i<localStorage.length;i++){if(/^sb-.*-auth-token/.test(localStorage.key(i)))return true}}catch(e){}return false};
async function boot(){
  const path=location.pathname.replace(/\/+$/,'');
  if(path==='/demo') return demoBoot();
  if(!hasStoredSession() && DEMO && path!=='/login') return demoBoot();
  let session=null;
  try{ const r=await withTimeout(sb.auth.getSession(),6000); session=r&&r.data?r.data.session:null; }catch(e){ session=null; }
  if(!session){ if(DEMO && path!=='/login') return demoBoot(); return loginView(); }
  document.title='Radd | ردّ';
  const {data:cl,error} = await sb.from('clients').select('*').limit(1);
  if(error||!cl||!cl.length){root.innerHTML=`<div class="login"><h2>Radd | ردّ</h2><p class="meta">هذا الحساب غير مربوط بأي نشاط تجاري بعد. تواصل معنا.</p><button class="btn g" onclick="logout()">خروج</button></div>`;return}
  S.client = cl[0]; await load(); render();
}
function loginView(msg=''){
  document.title='Radd | ردّ — دخول الصيدلي';
  root.innerHTML=`<form class="login" id="lf"><h2>Radd | ردّ</h2><div class="meta">لوحة التحكم في رد البوت</div>
  <label>البريد الإلكتروني</label><input type="email" id="em" required dir="ltr">
  <label>كلمة المرور</label><input type="password" id="pw" required dir="ltr">
  <div class="err" id="er">${esc(msg)}</div><button class="btn" style="width:100%;margin-top:6px">دخول</button></form>
  <div class="meta" style="text-align:center;margin-top:14px">مش صيدلي؟ <a href="/demo">شوف نسخة تجريبية</a></div>`;
  $('#lf').onsubmit=async e=>{e.preventDefault();$('#er').textContent='';
    const {error}=await sb.auth.signInWithPassword({email:$('#em').value.trim(),password:$('#pw').value});
    if(error) $('#er').textContent='البريد أو كلمة المرور غير صحيحة'; else boot();}
}
window.logout=async()=>{await sb.auth.signOut();loginView()};
async function load(){
  if(DEMO_ON) return;
  const since=new Date(Date.now()-35*864e5).toISOString();
  const [r,u,l,p,mg]=await Promise.all([
    sb.from('rules').select('*').order('updated_at',{ascending:false}),
    sb.from('unanswered').select('*').eq('status','new').order('created_at',{ascending:false}),
    sb.from('message_log').select('status,created_at').gte('created_at',since),
    sb.from('reports').select('*').order('month',{ascending:false}),
    sb.from('message_log').select('id,channel,text,status,created_at,model_calls').order('created_at',{ascending:false}).limit(100)]);
  let mo={data:[]};
  try{ mo=await sb.from('shop_monthly').select('*').order('month',{ascending:false}); }catch(e){ mo={data:[]}; }
  S.rules=r.data||[];S.un=u.data||[];S.logs=l.data||[];S.reports=p.data||[];S.msgs=mg.data||[];S.monthly=mo.data||[];
}
function stats(){
  const now=Date.now(),wk=now-7*864e5,mo=new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime();
  const inM=S.logs.filter(x=>new Date(x.created_at)>=mo),inW=S.logs.filter(x=>new Date(x.created_at)>=wk);
  const rep=inM.filter(x=>x.status==='REPLIED').length;
  const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i);
    const e=new Date(d);e.setDate(e.getDate()+1);
    days.push({d,n:S.logs.filter(x=>{const t=new Date(x.created_at);return t>=d&&t<e}).length})}
  return {month:inM.length,week:inW.length,rep,rate:inM.length?Math.round(rep/inM.length*100):0,days};
}
function render(){
  const p=S.page,nav=(k,i,t,b='')=>`<a class="${p===k?'on':''}" onclick="go('${k}')">${i} ${t}${b}</a>`;
  root.innerHTML=`<div class="app"><aside><div class="logo">Radd <span>| ردّ</span></div><div class="nav">
   ${nav('home','🏠','الرئيسية')}${nav('rules','💬','الردود')}${nav('un','❓','أسئلة بلا رد',S.un.length?`<span class="badge">${ar(S.un.length)}</span>`:'')}${nav('msgs','📨','الرسائل')}${nav('reports','📊','التقارير')}</div>
   <div class="shop"><b>${esc(S.client.name)}</b>مرحباً بك<br>${DEMO_ON?'<a class="shoplink" href="/login">دخول لوحة التحكم</a>':'<button onclick="logout()">خروج</button>'}</div></aside>
   <main>${DEMO_ON?demoBar():''}${({home,rules,un,msgs,reports})[p]()}</main></div>`;
}
window.go=p=>{S.page=p;render()};
function hdr(t,s){const on=S.client.bot_enabled;return `<div class="top"><div><h1>${t}</h1><div class="sub">${s}</div></div>
 <div class="toggle" onclick="toggleBot()"><div class="sw ${on?'on':''}"></div><b>${on?'البوت شغال':'البوت متوقف'}</b></div></div>`}
window.toggleBot=async()=>{if(DEMO_ON)return toast('نسخة تجريبية — التعديل غير مفعّل');const v=!S.client.bot_enabled;const {error}=await sb.from('clients').update({bot_enabled:v}).eq('id',S.client.id);
  if(error)return toast('تعذّر الحفظ');S.client.bot_enabled=v;render();toast(v?'تم تشغيل البوت':'تم إيقاف البوت')};
function home(){const s=stats(),mx=Math.max(1,...s.days.map(d=>d.n));
 const dn=d=>d.toLocaleDateString('ar-EG',{weekday:'short'});
 return hdr('الرئيسية','ملخص نشاط البوت')+`<div class="grid4">
 <div class="card stat"><div class="l">رسائل هذا الشهر</div><div class="n">${ar(s.month)}</div></div>
 <div class="card stat"><div class="l">رسائل آخر ٧ أيام</div><div class="n">${ar(s.week)}</div></div>
 <div class="card stat"><div class="l">نسبة الرد التلقائي</div><div class="n">${ar(s.rate)}٪</div></div>
 <div class="card stat"><div class="l">أسئلة بلا رد</div><div class="n" style="color:var(--bad)">${ar(S.un.length)}</div></div></div>
 <div class="card"><h3>الرسائل خلال آخر ٧ أيام</h3><div class="bars" style="margin-bottom:24px">${s.days.map(d=>`<div style="height:${Math.max(2,d.n/mx*100)}%" title="${d.n}"><small>${dn(d.d)}</small></div>`).join('')}</div></div>
 <div class="card"><h3>الرسائل والمكالمات الشهرية</h3>
 <div class="meta" style="margin-bottom:10px">كل شهر: عدد الرسائل التي وصلت، وكم رسالة منها استخدمت النموذج، وعدد مكالمات النموذج الفعلية (قد تصل إلى مكالمتين للرسالة الواحدة)</div>
 ${S.monthly.length?`<table><tr><th>الشهر</th><th>رسائل واردة</th><th>رسائل استخدمت النموذج</th><th>مكالمات النموذج</th></tr>
 ${S.monthly.map(m=>`<tr><td>${new Date(m.month).toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}</td><td>${ar(m.messages)}</td><td>${ar(m.model_messages)}</td><td>${ar(m.model_calls)}</td></tr>`).join('')}</table>`:'<div class="empty">لا توجد بيانات بعد</div>'}</div>
 <div class="card"><h3>الرد الاحتياطي</h3><div class="meta" style="margin-bottom:8px">يُرسل عندما لا يجد البوت رداً مناسباً</div>
 <div style="display:flex;gap:8px"><input id="fb" ${DEMO_ON?'disabled':''} value="${esc(S.client.fallback_reply)}"><button class="btn" onclick="saveFb()">حفظ</button></div></div>${DEMO_ON?demoChat():''}`}
window.saveFb=async()=>{if(DEMO_ON)return toast('نسخة تجريبية — التعديل غير مفعّل');const v=$('#fb').value.trim();if(!v)return toast('اكتب نص الرد');
 const {error}=await sb.from('clients').update({fallback_reply:v}).eq('id',S.client.id);if(error)return toast('تعذّر الحفظ');S.client.fallback_reply=v;toast('تم الحفظ')};
function rules(){return hdr('الردود','الكلمات التي يفهمها البوت والرد على كل منها')+`<div class="card"><h3>ردودك (${ar(S.rules.length)}) <button class="btn s" onclick="editRule()">+ رد جديد</button></h3><div id="ed"></div>
 ${S.rules.length?`<table><tr><th>الكلمات</th><th>الرد</th><th>القناة</th><th></th></tr>${S.rules.map(r=>`<tr><td>${r.keywords.map(k=>`<span class="tag">${esc(k)}</span>`).join('')}</td><td>${esc(r.reply)}</td><td class="meta">${CH[r.channel]}</td>
 <td style="white-space:nowrap"><button class="btn g s" onclick="editRule('${r.id}')">تعديل</button> <button class="btn d s" onclick="delRule('${r.id}')">حذف</button></td></tr>`).join('')}</table>`:'<div class="empty">لا توجد ردود بعد. أضف أول رد.</div>'}</div>`}
window.editRule=id=>{const r=S.rules.find(x=>x.id===id)||{keywords:[],reply:'',channel:'all'};
 $('#ed').innerHTML=`<div class="inline" style="grid-template-columns:1fr;gap:10px"><div><div class="meta">الكلمات (افصل بينها بفاصلة)</div><input id="rk" value="${esc(r.keywords.join('، '))}"></div>
 <div><div class="meta">الرد</div><textarea id="rr" rows="3">${esc(r.reply)}</textarea></div>
 <div><div class="meta">القناة</div><select id="rc">${Object.entries(CH).map(([k,v])=>`<option value="${k}" ${r.channel===k?'selected':''}>${v}</option>`).join('')}</select></div>
 <div><button class="btn ok s" onclick="saveRule('${id||''}')">حفظ</button> <button class="btn g s" onclick="$('#ed').innerHTML=''">إلغاء</button></div></div>`};
const kw=s=>s.split(/[,،]/).map(x=>x.trim()).filter(Boolean);
window.saveRule=async id=>{if(DEMO_ON)return toast('نسخة تجريبية — التعديل غير مفعّل');const k=kw($('#rk').value),rep=$('#rr').value.trim();if(!k.length||!rep)return toast('اكتب كلمة ورداً');
 const row={keywords:k,reply:rep,channel:$('#rc').value,updated_at:new Date().toISOString()};
 const q=id?sb.from('rules').update(row).eq('id',id):sb.from('rules').insert({...row,client_id:S.client.id});
 const {error}=await q;if(error)return toast('تعذّر الحفظ');await load();render();toast('تم الحفظ')};
window.delRule=async id=>{if(DEMO_ON)return toast('نسخة تجريبية — التعديل غير مفعّل');if(!confirm('حذف هذا الرد؟'))return;const {error}=await sb.from('rules').delete().eq('id',id);if(error)return toast('تعذّر الحذف');await load();render();toast('تم الحذف')};
const AORDER=['السؤال لمين','السن','من كام يوم','سخونية','أدوية تانية','حساسية'];
const ansList=u=>{const o=(u.answers&&typeof u.answers==='object')?u.answers:{};return AORDER.filter(k=>o[k]!==undefined&&o[k]!=='').map(k=>[k,o[k]])};
const ansHtml=u=>{const o=(u.answers&&typeof u.answers==='object')?u.answers:{};const l=ansList(u);const em=o['الحالة']==='حالة طارئة'?'<div class="emg">⚠ حالة طارئة: تم تحويل العميل لرقم ١٢٣</div>':'';
 return em+(l.length?`<div class="ans">${l.map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(String(v))}</b></div>`).join('')}</div>`:'')};
function un(){return hdr('أسئلة بلا رد','أسئلة عملائك التي لم يجد البوت لها رداً. أضف رداً وسيتعلمه البوت')+`<div class="card"><h3>جديدة (${ar(S.un.length)})</h3>
 ${S.un.length?S.un.map(u=>`<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row" style="cursor:pointer" onclick="tg('u${u.id}')"><div class="q">${esc(u.question)} <span class="meta">▾</span></div><div class="meta">${CHL[u.channel]||esc(u.channel||'')} · ${new Date(u.created_at).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'})}</div></div><div id="du${u.id}" style="display:none;margin-top:8px" class="card"><div class="meta">السؤال الكامل:</div><div style="white-space:pre-wrap;margin:6px 0">${esc(u.question)}</div><div class="meta">القناة: ${CHL[u.channel]||esc(u.channel||'')}<br>الوقت: ${new Date(u.created_at).toLocaleString('ar-EG')}<br>الحالة: جديد</div></div>${ansHtml(u)}
 <div id="u${u.id}" style="margin-top:8px"><button class="btn s" onclick="ansForm('${u.id}')">أضف رداً</button> <button class="btn g s" onclick="ignoreU('${u.id}')">تجاهل</button> <button class="btn g s" onclick="handoff('${u.id}')">ملخص للصيدلي</button></div>
 <div id="h${u.id}"></div></div>`).join(''):'<div class="empty">لا توجد أسئلة معلّقة 🎉</div>'}</div>`}
window.ansForm=id=>{$('#u'+id).innerHTML=`<div class="inline" style="grid-template-columns:1fr"><input id="k${id}" placeholder="كلمات (افصل بفاصلة)"><textarea id="a${id}" rows="2" placeholder="الرد"></textarea>
 <div><button class="btn ok s" onclick="ansU('${id}')">حفظ الرد</button></div></div>`};
window.ansU=async id=>{if(DEMO_ON)return toast('نسخة تجريبية — التعديل غير مفعّل');const k=kw($('#k'+id).value),a=$('#a'+id).value.trim();if(!k.length||!a)return toast('اكتب كلمة ورداً');
 const {error}=await sb.rpc('add_reply_from_unanswered',{p_unanswered_id:id,p_keywords:k,p_reply:a});if(error)return toast('تعذّر الحفظ');await load();render();toast('تمت إضافة الرد')};
window.handoff=id=>{const u=S.un.find(x=>x.id===id);if(!u)return;
 const a=ansList(u);
 const txt=['ملخص للصيدلي','السؤال: '+u.question,'القناة: '+(CHL[u.channel]||u.channel||''),'التاريخ: '+new Date(u.created_at).toLocaleString('ar-EG')]
   .concat(a.map(([k,v])=>k+': '+v)).join('\n');
 $('#h'+id).innerHTML=`<div class="card" style="margin:10px 0 0;background:#f8faff"><h3 style="font-size:14px">ملخص للصيدلي</h3>
 <div class="meta" style="white-space:pre-wrap;line-height:1.9">${esc(txt)}</div>
 <div style="margin-top:8px"><button class="btn s" onclick="navigator.clipboard.writeText(${JSON.stringify(txt).replace(/"/g,'&quot;')});toast('تم النسخ')">نسخ</button></div></div>`};
window.ignoreU=async id=>{if(DEMO_ON)return toast('نسخة تجريبية — التعديل غير مفعّل');const {error}=await sb.from('unanswered').update({status:'ignored'}).eq('id',id);if(error)return toast('تعذّر الحفظ');await load();render()};
function reports(){return hdr('التقارير','تقرير شهري عن أداء البوت')+`<div class="card"><h3>التقارير</h3>${S.reports.length?`<table><tr><th>الشهر</th><th>الرسائل</th><th>رد تلقائي</th><th>بلا رد</th></tr>${S.reports.map(r=>{const t=r.stats||{};
 return `<tr><td>${new Date(r.month).toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}</td><td>${ar(t.total??0)}</td><td>${ar(t.replied??0)}</td><td>${ar(t.unanswered??0)}</td></tr>`}).join('')}</table>`:'<div class="empty">أول تقرير يظهر بنهاية الشهر</div>'}</div>`}
boot();

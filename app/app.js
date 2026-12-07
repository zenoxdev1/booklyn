/* Booklyn. Keep your lights on.
   Your degree is a city. A semester is a district, a module is a building, a teaching unit is a floor.
   Files are stored on this device only (IndexedDB). Progress is stored in localStorage with a schema version. */
import * as ST from './js/storage.js';
import * as IM from './js/imports.js';
import * as QC from './js/quiz-core.js';
import * as BK from './js/backup.js';
import * as SR from './js/search.js';
import * as TD from './js/today.js';
import * as QS from './js/questions.js';
import * as SN from './js/snotes.js';
import * as V from './js/versions.js';
import * as OB from './js/objectives.js';
import * as FN from './js/final.js';
import * as VY from './js/voyage.js';
import * as LOT from './js/lot.js';
import * as VT from './js/traffic.js';
import * as XF from './js/xfer.js';
import * as PL from './js/plan.js';
import {_t,_pl,_tf,LOC,LANGS,getLang,setLang} from './js/i18n.js';
(function(){
'use strict';

/* ================= constants ================= */
var SCHEMA = 1, KEY = 'booklyn:state';
var HUES = [20,215,165,45,270,330,95,0,190,300,120,240];
var ALIASES = {
  BSCM:'bpmn, supply chain, business model, e3 value, ecosystem, digital customer, operations management',
  CNB:'ipv4, ipv6, ethernet, router, switch, icmp, subnet, networking, transport layer, network layer, data link, physical layer, address resolution',
  IAE:'economics, gdp, bond, yield, treasury, inflation, eisenhut, checkup',
  IFA:'accounting, ledger, cherry, cash flow, accrual, bookkeeping, morales',
  PROFU:'programming, weekly_test, weekly test, bootcamp, circle',
  STCSB:'statistics, probability, bayes, midterm, covariance, distribution',
  ITPRB:'prototyping, teamwork, psychological safety, writing skills, documentation_h26'
};

/* demo semester: three generic modules, a short week split, dates counted from today */
var DEMO = [
 {code:'MATH',name:'Mathematics Basics',h:215,kw:'algebra, equation, function, probability, statistics, math',weeks:[
  ['Numbers and algebra',['Week 1 - Numbers and algebra.pdf']],
  ['Functions and graphs',['Week 2 - Functions and graphs.pdf']],
  ['Equations',['Week 3 - Equations.pdf','Equations exercises.pdf']],
  ['Probability',['Week 4 - Probability.pdf']],
  ['Statistics',['Week 5 - Statistics.pdf']],
  ['Review',[]]]},
 {code:'WRIT',name:'Academic Writing',h:20,kw:'writing, essay, argument, citation, sources, editing',weeks:[
  ['Reading and note-taking',['Week 1 - Reading and note-taking.pdf']],
  ['Structuring an argument',['Week 2 - Structuring an argument.pdf']],
  ['Citing sources',['Week 3 - Citing sources.pdf','Citation style guide.pdf']],
  ['Editing your text',['Week 4 - Editing your text.pdf']],
  ['Presenting your work',[]],
  ['Review',[]]]},
 {code:'BIO',name:'Biology Basics',h:165,kw:'biology, cell, genetics, evolution, ecosystem, photosynthesis',weeks:[
  ['Cells',['Week 1 - Cells.pdf']],
  ['Genetics',['Week 2 - Genetics.pdf']],
  ['Evolution',['Week 3 - Evolution.pdf']],
  ['Ecosystems',['Week 4 - Ecosystems.pdf']],
  ['Human body',[]],
  ['Review',[]]]}
];
var DEMO_LIT = {MATH:[1,2,3],WRIT:[1,2],BIO:[1]};
/* [days from today, module code, kind, title] */
var DEMO_DEADLINES = [
 [9,'MATH','Test','Midterm test'],
 [16,'WRIT','Assignment','Essay draft'],
 [27,'BIO','Project','Group poster'],
 [41,'MATH','Exam','Final exam']
];
var QUIZ = {
 'math:4':[
  {q:'A fair die is rolled once. What is the probability of an even number?',o:['1/6','1/3','1/2'],a:2,e:'Three of the six faces are even, so 3/6 = 1/2.'},
  {q:'In how many different orders can 3 distinct books stand on a shelf?',o:['3','6','9'],a:1,e:'3! = 3 × 2 × 1 = 6.'},
  {q:'For two mutually exclusive events A and B, what is P(A or B)?',o:['P(A) · P(B)','P(A) + P(B)','P(A) − P(B)'],a:1,e:'Events that cannot happen together simply add up.'},
  {q:'A fair coin is tossed twice. What is the probability of two heads?',o:['1/4','1/2','3/4'],a:0,e:'Each toss is independent: 1/2 · 1/2 = 1/4.'},
  {q:'What is the probability of an event that is certain to happen?',o:['0','0.5','1'],a:2,e:'A certain event has probability 1.'}],
 'writ:3':[
  {q:'Why do writers cite their sources?',o:['To make the text longer','To give credit and let readers check the claims','To avoid having an opinion'],a:1,e:'Citations give credit to the original authors and let readers verify what you say.'},
  {q:'Which of these needs a citation?',o:['A well-known fact everyone agrees on','A statistic you found in a report','Your own opinion'],a:1,e:'Numbers and ideas that come from someone else need a source.'},
  {q:'What is a paraphrase?',o:['A word-for-word copy in quotation marks','Your own wording of someone else’s idea, with a source','A summary without any source'],a:1,e:'A paraphrase is rewritten in your words and still needs a citation.'},
  {q:'What should every entry in a reference list let the reader do?',o:['Find the source again','Skip the text','Guess the author'],a:0,e:'A reference list exists so readers can locate each source.'},
  {q:'Which action is plagiarism?',o:['Quoting a source with a citation','Copying a paragraph without saying where it is from','Listing your sources at the end'],a:1,e:'Using someone’s words or ideas without credit is plagiarism.'}],
 'bio:2':[
  {q:'What carries genetic information in a cell?',o:['DNA','Water','Fat'],a:0,e:'DNA stores the instructions that cells use.'},
  {q:'How many copies of each chromosome does a typical human body cell have?',o:['1','2','4'],a:1,e:'Humans have two sets of chromosomes, one from each parent.'},
  {q:'What is a gene?',o:['A section of DNA that carries instructions','A type of cell','A kind of protein only'],a:0,e:'Genes are stretches of DNA that code for products such as proteins.'},
  {q:'Which pair of bases is found in DNA?',o:['A with T','A with G','C with T'],a:0,e:'Adenine pairs with thymine, and cytosine pairs with guanine.'},
  {q:'What does a dominant allele do?',o:['Shows its trait even when only one copy is present','Disappears in the next generation','Always makes the organism bigger'],a:0,e:'A dominant allele shows in the trait even with a single copy.'}]
};
var ICON = {
 campus:'<path d="M4 21V8l6-4v17M10 21V11h10v10M3 21h18M7 11h.01M7 15h.01M14 15h2"/>',
 port:'<path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5"/>',
 dead:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
 set:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6"/>',
 acct:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 shop:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'
};

/* ================= helpers ================= */
function $(s,r){return (r||document).querySelector(s);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(){return 'x'+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);}
function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
function ext(n){var m=/\.([a-z0-9]+)$/i.exec(n);return m?m[1].toUpperCase():'FILE';}
function size(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':n>=1024?Math.round(n/1024)+' KB':n+' B';}
function dayStart(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
function pdate(s){var p=String(s||'').split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
function daysTo(d){return Math.round((pdate(d.date)-dayStart(new Date()))/864e5);}
function rel(d){var n=daysTo(d);return n<0?_t('passed'):n===0?_t('today'):n===1?_t('tomorrow'):_tf('in {n} days',{n:n});}
function fmt(d){return (d instanceof Date?d:pdate(d)).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'});}
function toast(msg,sticky){
  var t=$('#toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(toast.t); if(!sticky) toast.t=setTimeout(function(){t.classList.remove('show');},2800);
}

/* ================= state ================= */
var state, readOnly=false, storageOK=true;
var MIGRATIONS = {
  /* One function per schema bump, e.g. 1: function(s){ s.newField = {}; s.schema = 2; return s; }
     Old data is copied to a backup key before migrating. */
};
function blank(){
  return {schema:SCHEMA,name:'',theme:'system',activeSem:null,sems:[],lit:{},seen:{},notes:{},tasksDone:{},deadlines:[],lastImport:[],lastBackup:0,snoozeBackup:0,coins:0,rentAt:0,lvl:{},pin:{},deco:{},paid:{},shields:0,iliasKnown:{},iliasDismissed:{},iliasHash:{},iliasImported:{},iliasLast:0,scenery:{},sceneOwn:{},aiOpt:false,how:{},iliasCourseMap:{},questions:[],qRemind:'daily',qNotify:false,qNotified:'',snotes:[],goals:[],final:{},traffic:{cars:[],peds:[]},ledger:[],qprefs:{lang:'auto',level:'mixed',len:5,src:{}},gentle:true,cars:true,onb:false,calView:'month',rem:{}};
}
function fill(s){var d=blank();if(s.gentle===undefined&&Array.isArray(s.sems)&&s.sems.length)s.gentle=false;Object.keys(d).forEach(function(k){if(s[k]===undefined)s[k]=d[k];});return s;}
/* Untrusted data (backup files, the cloud copy) is cleaned before it is used: ids are checked because they end up in the page, text is trimmed, odd keys are dropped. */
var ID_OK=/^[A-Za-z0-9_-]{1,40}$/;
function scrub(v,d){
  if(d>10)return null;
  if(typeof v==='string')return v.length>20000?v.slice(0,20000):v;
  if(typeof v==='number')return isFinite(v)?v:0;
  if(v===null||typeof v==='boolean')return v;
  if(Array.isArray(v))return v.slice(0,5000).map(function(x){return scrub(x,d+1);});
  if(typeof v==='object'){var o={},n=0;Object.keys(v).forEach(function(k){if(k==='__proto__'||k==='constructor'||k==='prototype'||++n>20000)return;o[k]=scrub(v[k],d+1);});return o;}
  return null;
}
function clean(s){
  s=scrub(s,0);if(!s||typeof s!=='object'||Array.isArray(s))throw new Error('shape');
  fill(s);
  ['lit','seen','notes','tasksDone','lvl','pin','deco','paid','iliasKnown','iliasDismissed','iliasHash','iliasImported','scenery','sceneOwn','how','iliasCourseMap'].forEach(function(k){if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))s[k]={};});
  if(!Array.isArray(s.sems)||!Array.isArray(s.deadlines)||!Array.isArray(s.lastImport))throw new Error('lists');
  s.name=String(s.name||'').slice(0,80);
  ['coins','shields','rentAt','lastBackup','snoozeBackup','iliasLast'].forEach(function(k){s[k]=Math.max(0,+s[k]||0);});
  s.lastImport=s.lastImport.map(String).slice(0,500);
  Object.keys(s.how).forEach(function(k){if(s.how[k]!=='quiz'&&s.how[k]!=='self')delete s.how[k];});
  Object.keys(s.iliasCourseMap).forEach(function(k){if(!/^[a-z0-9-]{1,60}$/.test(k)||!ID_OK.test(String(s.iliasCourseMap[k])))delete s.iliasCourseMap[k];else s.iliasCourseMap[k]=String(s.iliasCourseMap[k]);});
  var used={};
  s.sems.forEach(function(sem){
    if(!sem||typeof sem!=='object'||!ID_OK.test(String(sem.id))||!Array.isArray(sem.modules))throw new Error('sem');
    sem.id=String(sem.id);sem.name=String(sem.name||'').slice(0,120);sem.start=/^\d{4}-\d{2}-\d{2}$/.test(String(sem.start))?sem.start:'';
    sem.demo=!!sem.demo;sem.finished=!!sem.finished;
    sem.modules.forEach(function(m){
      if(!m||typeof m!=='object'||!ID_OK.test(String(m.id))||used[m.id])throw new Error('mod');
      used[m.id]=1;m.id=String(m.id);m.code=String(m.code||'').slice(0,40);m.name=String(m.name||'').slice(0,200);m.kw=String(m.kw||'').slice(0,400);
      m.h=Math.min(360,Math.max(0,+m.h||0));m.units=Math.min(MAXU,Math.max(1,Math.floor(+m.units||1)));
      if(!Array.isArray(m.titles))m.titles=[];m.titles=m.titles.slice(0,MAXU).map(function(t){return String(t).slice(0,200);});
      if(!m.base||typeof m.base!=='object'||Array.isArray(m.base))m.base={};
      if(m.ul!=='topic'&&m.ul!=='chapter')delete m.ul;
    });
  });
  var dk=['Exam','Test','Assignment','Project','Other'],dids={};
  s.deadlines=s.deadlines.filter(function(d){return d&&typeof d==='object';}).slice(0,1000).map(function(d){
    var id=ID_OK.test(String(d.id))&&!dids[d.id]?String(d.id):uid();dids[id]=1;
    return {id:id,date:/^\d{4}-\d{2}-\d{2}$/.test(String(d.date))?d.date:'',mod:ID_OK.test(String(d.mod))?String(d.mod):'',kind:dk.indexOf(d.kind)>-1?d.kind:'Other',title:String(d.title||'').slice(0,200)};
  }).filter(function(d){return d.date;});
  var qAlive={};s.sems.forEach(function(sem){sem.modules.forEach(function(m){qAlive[m.id]=1;});});
  s.questions=QS.clean(s.questions,qAlive,MAXU);
  s.snotes=SN.clean(s.snotes);
  s.goals=OB.clean(s.goals,qAlive,MAXU);
  s.final=FN.clean(s.final,qAlive);
  s.traffic=VT.cleanState(s.traffic);
  s.ledger=PL.cleanLedger(s.ledger);
  var rm={};if(s.rem&&typeof s.rem==='object'&&!Array.isArray(s.rem))Object.keys(s.rem).slice(0,3000).forEach(function(k){var p=k.split(':');if(/^[A-Za-z0-9_-]{1,40}:\d{1,2}$/.test(k)&&qAlive[p[0]]&&/^\d{4}-\d{2}-\d{2}$/.test(String(s.rem[k])))rm[k]=String(s.rem[k]);});s.rem=rm;
  s.gentle=!!s.gentle;s.cars=s.cars!==false;s.onb=!!s.onb;s.tour=!!s.tour;s.calView=s.calView==='list'?'list':'month';
  var qp=s.qprefs&&typeof s.qprefs==='object'&&!Array.isArray(s.qprefs)?s.qprefs:{},sr={};
  if(qp.src&&typeof qp.src==='object'&&!Array.isArray(qp.src))Object.keys(qp.src).slice(0,2000).forEach(function(k){if(ID_OK.test(k)&&(qp.src[k]==='off'||qp.src[k]==='first'))sr[k]=qp.src[k];});
  s.qprefs={lang:['auto','en','de','es','fr'].indexOf(qp.lang)>-1?qp.lang:'auto',level:['easy','mixed','hard'].indexOf(qp.level)>-1?qp.level:'mixed',len:QC.LENGTHS.indexOf(+qp.len)>-1?+qp.len:5,review:!!qp.review,src:sr};
  if(QS.MODES.indexOf(s.qRemind)<0)s.qRemind='daily';
  s.qNotify=!!s.qNotify;s.qNotified=/^\d{4}-\d{2}-\d{2}$/.test(String(s.qNotified))?s.qNotified:'';
  if(s.activeSem!==null&&!ID_OK.test(String(s.activeSem)))s.activeSem=null;
  s.theme=['system','light','dark'].indexOf(s.theme)>-1?s.theme:'system';
  return s;
}
function load(){
  try{
    var raw=localStorage.getItem(KEY); if(!raw) return blank();
    var s=JSON.parse(raw); if(!s||typeof s.schema!=='number') return blank();
    if(s.schema>SCHEMA){readOnly=true;return blank();}
    while(s.schema<SCHEMA){
      try{localStorage.setItem(KEY+'.backup.v'+s.schema,raw);}catch(e){}
      var f=MIGRATIONS[s.schema]; if(!f) return blank(); s=f(s);
    }
    return fill(s);
  }catch(e){storageOK=false;return blank();}
}
function dlBackup(){
  try{
    state.lastBackup=Date.now();save();
    var blob=new Blob([JSON.stringify(state)],{type:'application/json'}),a=document.createElement('a'),d=new Date().toISOString().slice(0,10);
    a.href=URL.createObjectURL(blob);a.download='booklyn-backup-'+d+'.json';document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);
    return true;
  }catch(e){return false;}
}
function backupDue(){
  if(readOnly) return false;
  var real=state.sems.some(function(s){return !s.demo;});
  if(!real) return false;
  var now=Date.now(),week=7*864e5;
  if(state.snoozeBackup&&now<state.snoozeBackup) return false;
  return !state.lastBackup||now-state.lastBackup>week;
}
var saveT;
var SYNC={pks:null,pkBusy:false,me:null,admin:false,uid:'',kind:'',newCode:'',showCode:false,checked:false,na:false,base:0,last:0,dirty:false,known:'',busy:false,pushing:false,msg:'',link:'',conflict:null,timer:null,adopting:false};
try{var _sm=JSON.parse(localStorage.getItem('booklyn:sync')||'{}');SYNC.base=_sm.base||0;SYNC.last=_sm.last||0;SYNC.known=_sm.uid||_sm.email||'';SYNC.dirty=!!_sm.dirty;}catch(e){}
function syncMeta(){try{localStorage.setItem('booklyn:sync',JSON.stringify({base:SYNC.base,last:SYNC.last,uid:SYNC.uid||SYNC.known||'',dirty:SYNC.dirty}));}catch(e){}}
function save(){
  if(readOnly) return; clearTimeout(saveT);
  if(!SYNC.adopting){SYNC.dirty=true;syncMeta();if(SYNC.me)syncSchedule();}
  saveT=setTimeout(function(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch(e){storageOK=false;}},150);
}
state=load();

/* ================= file storage (IndexedDB) ================= */
var FILES=[], filesOK=true, filesReady=false;
/* The storage code lives in js/storage.js. Every write resolves only when the browser confirmed it. */
var dbAll=ST.dbAll, dbPut=ST.dbPut, dbBlob=ST.dbBlob, dbDel=ST.dbDel;
var fileStore={add:ST.dbAdd,putMany:ST.dbPutMany,delMany:ST.dbDelMany};
async function sha(file){
  try{
    var b=await file.arrayBuffer(), h=await crypto.subtle.digest('SHA-256',b);
    return Array.prototype.map.call(new Uint8Array(h),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');
  }catch(e){return null;}
}

/* ================= semesters, modules, units ================= */
function curSem(){return state.sems.filter(function(s){return s.id===state.activeSem;})[0]||null;}
function M(id){for(var i=0;i<state.sems.length;i++){var m=state.sems[i].modules.filter(function(x){return x.id===id;})[0];if(m)return m;}return null;}
function semOf(mid){return state.sems.filter(function(s){return s.modules.some(function(m){return m.id===mid;});})[0]||null;}
function weekNo(sem){
  if(!sem||!sem.start) return 1;
  return clamp(Math.floor((dayStart(new Date())-pdate(sem.start))/(7*864e5))+1,1,60);
}
function mats(m,u){
  var base=((m.base&&m.base[u])||[]).map(function(n,i){return {id:m.id+'-'+u+'-'+i,name:n,type:ext(n),size:0,blob:false};});
  var mine=FILES.filter(function(f){return f.status==='imported'&&f.mod===m.id&&f.unit===u;})
                .map(function(f){return {id:f.id,name:f.name,type:ext(f.name),size:f.size,blob:true};});
  return base.concat(mine);
}
function isSeen(x,m,u){return !!(state.seen[x.id]||state.lit[m.id+':'+u]);}
function uStatus(m,u){
  var li=litInfo(m.id+':'+u); if(li) return li.state;
  var ms=mats(m,u); if(!ms.length) return 'empty';
  if(ms.some(function(x){return state.seen[x.id];})) return 'progress';
  return 'ready';
}
/* ---- lights, rent and coins ---- */
var LV=[7,14,30], FADE=7, RENT_CAP=25, RENT_STORE=3, PRICE={tree:30,lamp:50,garden:80,paint:120,shield:40,pool:90,fountain:70,flowers:40,fence:35,roofpool:110,helipad:140,solar:90,scene:150,statue:100,bench:45,dish:70,tank:80,vehicle:1};
var SCENES={park:1,autumn:1,blossom:1,snow:1,desert:1,rain:1,firefly:1,fog:1,sunset:1};
function sceneName(k){return {park:_t("Evening park"),autumn:_t("Autumn"),blossom:_t("Cherry blossom"),snow:_t("Snow"),desert:_t("Desert"),rain:_t("Rain"),firefly:_t("Fireflies"),fog:_t("Mist"),sunset:_t("Golden hour")}[k]||k;}
function sceneInfo(k){return {park:_t("The default look: a calm evening."),autumn:_t("Falling leaves and warm colours over the whole island."),blossom:_t("Cherry petals drift across the island."),snow:_t("Snowfall over every district and white lawns."),desert:_t("Warm sand, cacti and drifting dust."),rain:_t("A soft rain over the whole island."),firefly:_t("Fireflies glow over a warm summer night."),fog:_t("Slow mist rolls over the water."),sunset:_t("A golden evening sky with seagulls.")}[k]||'';}
/* one look for the whole island (it used to be one per semester: the old choice is still honoured until a new one is made) */
function sceneKey(){var k=state.scenery['*'];if(!SCENES[k]){var sm=curSem();k=sm&&state.scenery[sm.id];}return SCENES[k]?k:'park';}
function roofOf(d){return (d&&(d.roof||(d.garden?'garden':'')))||'';}
var GUESTS=['Mira','Jonas','Ana','Lukas','Sofia','Elias','Lena','Marco','Nora','Tim','Chiara','Noah','Ida','Leo','Emma','Aron'];
function litTs(k){var t=state.lit[k];return t?(typeof t==='number'&&t>1e12?t:Date.now()):0;}
function natInfo(k){
  var t=litTs(k);if(!t)return null;
  var iv=LV[Math.min(state.lvl[k]||0,2)],age=(Date.now()-t)/864e5;
  if(age<iv)return {state:'lit',left:Math.max(1,Math.ceil(iv-age)),until:t+iv*864e5};
  if(age<iv+FADE)return {state:'fading',left:Math.max(1,Math.ceil(iv+FADE-age)),until:t+(iv+FADE)*864e5};
  /* gentle mode: a light that was not renewed in time stays on, marked as due for review, and nothing is lost */
  if(state.gentle)return {state:'fading',left:0,until:0,due:true};
  return null;
}
function litInfo(k){
  if(state.pin&&state.pin[k])return {state:'lit',pinned:true};
  return natInfo(k);
}
function realOn(m,u){return !!natInfo(m.id+':'+u);}
function fmtLeft(ms,compact){
  var s=Math.max(0,Math.floor(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),mi=Math.floor(s%3600/60),sc=s%60;
  function p(n){return n<10?'0'+n:''+n;}
  if(compact){return d>0?d+'d '+h+'h':h>0?h+'h '+mi+'m':mi+'m '+p(sc)+'s';}
  return d>0?d+'d '+p(h)+'h '+p(mi)+'m '+p(sc)+'s':h>0?h+'h '+p(mi)+'m '+p(sc)+'s':mi+'m '+p(sc)+'s';
}
function cdSpan(until,compact){return '<span class="cd" data-until="'+(+until||0)+'"'+(compact?' data-compact="1"':'')+'>'+fmtLeft(until-Date.now(),compact)+'</span>';}
function isOn(st){return st==='lit'||st==='fading';}
function guestFor(k){return GUESTS[hashStr(k)%GUESTS.length];}
function rentPerDay(){
  var n=0;state.sems.forEach(function(sem){if(sem.finished)return;sem.modules.forEach(function(m){for(var u=1;u<=m.units;u++){var k=m.id+':'+u;if(isOn(uStatus(m,u))&&!(state.pin&&state.pin[k]))n++;}});});
  return Math.min(RENT_CAP,n);
}
function collectRent(){
  if(readOnly)return 0;
  var now=Date.now();
  if(!state.rentAt){state.rentAt=now;save();return 0;}
  var days=Math.floor((now-state.rentAt)/864e5);if(days<1)return 0;
  var pay=Math.min(days,RENT_STORE)*rentPerDay();
  state.rentAt=days>RENT_STORE?now:state.rentAt+days*864e5;
  state.coins+=pay;if(pay)PL.addLedger(state.ledger,pay,_t("Rent from your guests"),'');save();return pay;
}
var MAXU=30;
/* how a unit is called in this module: Week, Topic or Chapter */
function UL(m){if(typeof m==='string')m=M(m);var k=m&&m.ul;return k==='topic'?_t("Topic "):k==='chapter'?_t("Chapter "):_t("Week ");}
function ulSet(m,k){var old=UL(m),re=new RegExp('^'+old.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(\\d+)$');if(k==='topic'||k==='chapter')m.ul=k;else delete m.ul;var nw=UL(m);m.titles=m.titles.map(function(t){var x=re.exec(t);return x?nw+x[1]:t;});}
function ensureUnits(m,n){n=clamp(n,1,MAXU);if(n<=m.units)return false;for(var u=m.units+1;u<=n;u++)m.titles[u-1]=m.titles[u-1]||(UL(m)+u);m.units=n;save();return true;}
function litCount(m){var n=0;for(var u=1;u<=m.units;u++) if(isOn(uStatus(m,u))) n++;return n;}
function totals(sem){var l=0,t=0;sem.modules.forEach(function(m){l+=litCount(m);t+=m.units;});return {l:l,t:t};}
function pending(){var s=curSem();return FILES.filter(function(f){return f.status==='pending'&&(!s||f.sem===s.id);});}
function semDeadlines(sem){var ids={};sem.modules.forEach(function(m){ids[m.id]=1;});return state.deadlines.filter(function(d){return !d.mod||ids[d.mod];});}
function nextUp(sem){
  var up=semDeadlines(sem).filter(function(d){return d.mod&&!state.tasksDone[d.id]&&daysTo(d)>=0;}).sort(function(a,b){return pdate(a.date)-pdate(b.date);});
  for(var i=0;i<up.length;i++){var m=M(up[i].mod);if(!m)continue;
    for(var u=1;u<=m.units;u++) if(uStatus(m,u)!=='lit'&&mats(m,u).length) return {m:m,u:u,why:up[i].title+' · '+rel(up[i])};}
  for(var j=0;j<sem.modules.length;j++){var mm=sem.modules[j];
    for(var k=1;k<=mm.units;k++) if(uStatus(mm,k)!=='lit'&&mats(mm,k).length) return {m:mm,u:k,why:_t("The next dark floor in your district")};}
  return null;
}

/* ================= smart sorting (by file name) ================= */
function suggest(text,sem){
  var low=text.toLowerCase().replace(/\.[a-z0-9]+$/,''), best=null, second=0;
  sem.modules.forEach(function(m){
    var sc=0,hits=[],code=m.code.toLowerCase().replace(/[^a-z0-9]/g,'');
    if(code&&new RegExp('(^|[^a-z0-9])'+code+'([^a-z0-9]|$)').test(low)){sc+=5;hits.push(m.code);}
    String(m.kw||'').split(',').forEach(function(k){k=k.trim().toLowerCase();if(k.length>2&&low.indexOf(k)>-1){sc+=2;hits.push(k);}});
    if(!sc) return;
    if(!best||sc>best.sc){if(best)second=Math.max(second,best.sc);best={m:m,sc:sc,hits:hits};}
    else second=Math.max(second,sc);
  });
  var mod=best&&best.sc>second?best.m:null, unit=0;
  var mm=/(?:^|[^a-z])(?:sw|week|woche|wk|lecture|lec|lesson|lektion|session|chapter|chapitre|capitulo|capítulo|cap|ch|kapitel|kap|topic|thema|tema|tópico|topico|sujet|unit|unidad|unité|unite|einheit|semana|semaine|teil|part|block|bloque|module)\.?[ _.\-]?0*(\d{1,2})(?![0-9])/i.exec(text);
  if(mm) unit=+mm[1];
  /* a module that is organised by topics or chapters often has files that just start with the number: "05_Business_Cycle.pdf" */
  if(!unit&&mod&&mod.ul){var lead=/^\s*0*(\d{1,2})(?=[\s_.\-)])/.exec(text.replace(/^.*[\\\/]/,''));if(lead)unit=+lead[1];}
  if(mod&&(unit<1||unit>MAXU)) unit=0;
  if(mod&&unit>mod.units) ensureUnits(mod,unit);
  var why;
  if(mod&&unit) why=_t("Matched ")+best.hits.slice(0,2).join(', ')+_t(" and unit ")+unit;
  else if(mod) why=_t("Matched ")+best.hits.slice(0,2).join(', ')+_t(", but no week number in the name");
  else if(best&&second===best.sc) why=_t("Several modules match this name");
  else if(unit) why=_t("Found week ")+unit+_t(" but no module");
  else why=_t("No module or week found in the name");
  return {mod:mod?mod.id:'',unit:unit,sure:!!(mod&&unit),why:why};
}

/* ================= adding files ================= */
var busyAdd=0;
async function addFiles(list,preset,skipDups,hint){busyAdd++;try{return await addFilesRun(list,preset,skipDups,hint);}finally{busyAdd--;}}
async function addFilesRun(list,preset,skipDups,hint){
  var sem=curSem(); if(!sem){toast(_t("Set up a semester first."));return;}
  var arr=Array.prototype.slice.call(list); if(!arr.length) return;
  try{if(navigator.storage&&navigator.storage.persist) navigator.storage.persist();}catch(e){}
  /* A file is listed only after the browser confirmed it stored it (see js/imports.js). */
  var res=await IM.ingest(arr,{
    files:FILES,store:fileStore,hashOf:sha,skipDuplicates:skipDups!==false,
    isQuota:ST.isQuota,explain:ST.explainStorageError,
    onProgress:function(i,n){toast(_t("Adding ")+(i+1)+_t(" of ")+n+'…',true);},
    build:function(f,h,dup){
      var rec={id:uid(),name:f.name,path:f.webkitRelativePath||'',size:f.size,type:f.type,mtime:f.lastModified,hash:h,addedAt:Date.now(),sem:sem.id,dup:null};
      if(preset){
        rec.status='imported';rec.mod=preset.mod;rec.unit=preset.unit;rec.include=true;rec.confirmed=true;rec.flag=false;rec.why='';
      } else if(hint&&hint.mod&&M(hint.mod)){
        /* the file comes from a known ILIAS course: the module is not guessed from the file name */
        var hm=M(hint.mod);
        rec.status='pending';rec.mod=hint.mod;rec.unit=hint.unit||clamp(weekNo(sem),1,hm.units);
        rec.dup=dup?dup.id:null;rec.flag=!hint.unit||!!dup;rec.include=!dup;rec.confirmed=false;
        rec.why=dup?(_t("Same content as “")+dup.name+'”'):hint.why;
      } else {
        var sg=suggest(rec.path||rec.name,sem),m=sg.mod?M(sg.mod):null;
        rec.status='pending';rec.mod=sg.mod;rec.unit=sg.unit||(m?clamp(weekNo(sem),1,m.units):1);
        rec.dup=dup?dup.id:null;rec.flag=!sg.sure||!!dup;rec.include=!dup;rec.confirmed=false;
        rec.why=dup?(_t("Same content as “")+dup.name+'”'):sg.why;
      }
      return rec;
    }
  });
  $('#toast').classList.remove('show');
  /* files that could not be saved stay in a retry list; retrying cannot create duplicates */
  if(res.failed.length){
    var prev=ui.failed?ui.failed.items:[];
    res.failed.forEach(function(x){x.preset=preset||null;});
    ui.failed={items:prev.concat(res.failed)};
  }
  var added=res.added.length,failed=res.failed.length;
  var msg=added+_pl(added,' file added',' files added')+(res.dups?', '+res.dups+_pl(res.dups,' duplicate skipped',' duplicates skipped'):'')+(failed?', '+failed+_t(" could not be saved"):'')+'.';
  if(failed&&res.failed.some(function(x){return x.quota;}))msg+=_t(" The storage on this device is full.");
  if(!preset&&added&&route().name!=='port'){go('#/port');}
  render(); toast(msg);
  return {added:added,dups:res.dups,failed:failed,hashes:res.hashes};
}
async function openFile(id,page,at){
  var rec=FILES.filter(function(f){return f.id===id;})[0]; if(!rec) return;
  try{
    var b=await dbBlob(id); if(!b){toast(_t("This file is missing from storage."));return;}
    var url=URL.createObjectURL(b), w=null;
    try{w=window.open(url+(page>0&&/\.pdf$/i.test(rec.name)?'#page='+page:at>0&&SN.kindOf(rec.name)==='time'?'#t='+at:''),'_blank');}catch(e){}
    if(!w){var a=document.createElement('a');a.href=url;a.download=rec.name;document.body.appendChild(a);a.click();a.remove();}
    setTimeout(function(){URL.revokeObjectURL(url);},120000);
  }catch(e){toast(_t("Could not open this file."));}
}

/* ================= building (svg) ================= */
function building(m,pop){
  var N=m.units,fh=Math.min(13,91/N),base=106,rb=base-N*fh,s='<svg class="bsvg" viewBox="0 0 48 109" style="--h:'+m.h+'" aria-hidden="true" focusable="false">';
  var rk=0;for(var ci=0;ci<m.code.length;ci++)rk+=m.code.charCodeAt(ci);rk=rk%3;
  if(rk===0) s+='<polygon class="roof" points="5,'+rb+' 24,'+(rb-11)+' 43,'+rb+'"/>';
  else if(rk===1) s+='<rect class="roof" x="19" y="'+(rb-14)+'" width="10" height="14" rx="1"/><rect class="roof" x="5" y="'+(rb-6)+'" width="38" height="6" rx="1"/>';
  else s+='<rect class="roof" x="5" y="'+(rb-6)+'" width="38" height="6" rx="1"/><rect class="roof" x="30" y="'+(rb-11)+'" width="6" height="5"/>';
  for(var u=N;u>=1;u--){
    var y=rb+(N-u)*fh,st=uStatus(m,u),wh=Math.max(1.2,fh*0.42),wy=y+(fh-1-wh)/2;
    s+='<g class="st-'+st+(pop===u?' pop':'')+'"><rect class="wall" x="5" y="'+y.toFixed(2)+'" width="38" height="'+(fh-1).toFixed(2)+'" rx="1"/>'
     +'<rect class="win" x="10" y="'+wy.toFixed(2)+'" width="7" height="'+wh.toFixed(2)+'" rx="1"/><rect class="win" x="20.5" y="'+wy.toFixed(2)+'" width="7" height="'+wh.toFixed(2)+'" rx="1"/><rect class="win" x="31" y="'+wy.toFixed(2)+'" width="7" height="'+wh.toFixed(2)+'" rx="1"/></g>';
  }
  return s+'</svg>';
}
function chip(st){var t={lit:_t("Lights on"),fading:_t("Fading"),progress:_t("In progress"),ready:_t("Ready"),empty:_t("Waiting for files")}[st];return '<span class="chip s-'+st+'">'+t+'</span>';}

/* ================= isometric city ================= */
var CITY={TW:32,TH:16,P:4.2,F:1.8,ZB:2.4};
/* a well mixed 0..1 number from a text (hashStr alone gives nearly equal numbers for names that differ in the last character) */
function rnd(s){var h=hashStr(s);h^=h>>>16;h=Math.imul(h,0x45d9f3b);h^=h>>>16;h=Math.imul(h,0x45d9f3b);h^=h>>>16;return (h>>>0)/4294967296;}
function hashStr(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
function iso(x,y,z){return [(x-y)*CITY.TW,(x+y)*CITY.TH-(z||0)];}
function pts(a){return a.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' ');}
function cityLayout(n){
  var best=null;
  for(var c=1;c<=n;c++){var r=Math.ceil(n/c),sc=(c*r-n)*1.2+Math.abs(Math.log((c/r)/1.4))*2;if(!best||sc<best.sc)best={c:c,r:r,sc:sc};}
  return best;
}
function cityMods(sem){
  return sem.modules.map(function(m){
    var st=[];for(var u=1;u<=m.units;u++)st.push(uStatus(m,u));
    var dc=state.deco[m.id]||{};return {id:m.id,k:m.id,code:m.code,name:m.name,h:dc.hue!=null?dc.hue:m.h,N:m.units,st:st,link:'#/m/'+m.id,d:dc};
  });
}
function sampleMods(){
  function mk(code,N,h,l,p,r){var st=[];for(var i=0;i<N;i++)st.push(i<l?'lit':i<l+p?'progress':i<l+p+r?'ready':'empty');return {id:code,code:code,name:code,h:h,N:N,st:st,link:''};}
  return [mk('PROG',14,215,6,1,2),mk('NET',12,165,5,1,1),mk('DATA',10,20,3,2,1),mk('TEAM',8,270,8,0,0),mk('LAW',10,45,2,1,2),mk('MATH',12,330,4,1,2)];
}
function setupMods(){
  var out=[];
  ui.setup.mods.forEach(function(m,i){
    var nm0=String(m.name||'').trim(),code=String(m.code).trim().toUpperCase().slice(0,8)||(nm0?PL.autoCode(nm0,modCodes(i)):'');if(!code)return;
    var N=clamp(parseInt(m.units,10)||14,1,MAXU),st=[];for(var u=0;u<N;u++)st.push('ready');
    out.push({id:'s'+i,code:code,name:m.name,h:HUES[(state.sems.length*3+i)%HUES.length],N:N,st:st,link:'',nocount:true});
  });
  if(!out.length){var st=[];for(var u=0;u<6;u++)st.push('empty');out.push({id:'ghost',code:_t("Your first module"),name:'',h:215,N:6,st:st,link:'',nocount:true});}
  return out;
}
function boxP(x0,y0,x1,y1,z0,z1,c){
  return '<polygon class="'+c[0]+'" points="'+pts([iso(x0,y1,z0),iso(x1,y1,z0),iso(x1,y1,z1),iso(x0,y1,z1)])+'"/>'
   +'<polygon class="'+c[1]+'" points="'+pts([iso(x1,y1,z0),iso(x1,y0,z0),iso(x1,y0,z1),iso(x1,y1,z1)])+'"/>'
   +'<polygon class="'+c[2]+'" points="'+pts([iso(x0,y0,z1),iso(x1,y0,z1),iso(x1,y1,z1),iso(x0,y1,z1)])+'"/>';
}
var SCENE='park';
function cactusSVG(x,y,s,z){
  var p=iso(x,y,z||0);
  return '<g transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"><ellipse class="ts" cx="3" cy="1" rx="'+(6*s).toFixed(1)+'" ry="'+(2.8*s).toFixed(1)+'"/><rect class="cac" x="'+(-2*s).toFixed(1)+'" y="'+(-15*s).toFixed(1)+'" width="'+(4*s).toFixed(1)+'" height="'+(15*s).toFixed(1)+'" rx="'+(2*s).toFixed(1)+'"/><rect class="cac" x="'+(-6.5*s).toFixed(1)+'" y="'+(-11*s).toFixed(1)+'" width="'+(3*s).toFixed(1)+'" height="'+(6*s).toFixed(1)+'" rx="'+(1.5*s).toFixed(1)+'"/><rect class="cac" x="'+(-6.5*s).toFixed(1)+'" y="'+(-6.2*s).toFixed(1)+'" width="'+(5*s).toFixed(1)+'" height="'+(2.6*s).toFixed(1)+'"/><rect class="cac" x="'+(3.5*s).toFixed(1)+'" y="'+(-13*s).toFixed(1)+'" width="'+(3*s).toFixed(1)+'" height="'+(6*s).toFixed(1)+'" rx="'+(1.5*s).toFixed(1)+'"/><rect class="cac" x="'+(0.5*s).toFixed(1)+'" y="'+(-8.2*s).toFixed(1)+'" width="'+(5*s).toFixed(1)+'" height="'+(2.6*s).toFixed(1)+'"/></g>';
}
function pineSVG(x,y,s,z){
  var p=iso(x,y,z||0);
  function tri(w,y0,y1){return '<polygon class="tc1" points="'+(-w*s).toFixed(1)+','+(y0*s).toFixed(1)+' '+(w*s).toFixed(1)+','+(y0*s).toFixed(1)+' 0,'+(y1*s).toFixed(1)+'"/>';}
  return '<g transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"><ellipse class="ts" cx="3" cy="1" rx="'+(7*s).toFixed(1)+'" ry="'+(3.2*s).toFixed(1)+'"/><rect class="tk" x="-1" y="'+(-5*s).toFixed(1)+'" width="2" height="'+(5*s).toFixed(1)+'"/>'+tri(7.5,-4,-15)+tri(5.6,-10,-21)+tri(3.6,-16,-26)+'<polygon class="snowcap" points="'+(-2.2*s).toFixed(1)+','+(-20.2*s).toFixed(1)+' '+(2.2*s).toFixed(1)+','+(-20.2*s).toFixed(1)+' 0,'+(-26*s).toFixed(1)+'"/></g>';
}
function treeSVG(x,y,s,z){
  if(SCENE==='desert')return cactusSVG(x,y,s,z);
  if(SCENE==='snow')return pineSVG(x,y,s,z);
  var p=iso(x,y,z||0);
  return '<g transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"><ellipse class="ts" cx="3" cy="1" rx="'+(7*s).toFixed(1)+'" ry="'+(3.2*s).toFixed(1)+'"/><rect class="tk" x="-1" y="'+(-7*s).toFixed(1)+'" width="2" height="'+(7*s).toFixed(1)+'"/><circle class="tc1" cy="'+(-12*s).toFixed(1)+'" r="'+(7*s).toFixed(1)+'"/><circle class="tc2" cx="-1.6" cy="'+(-14.2*s).toFixed(1)+'" r="'+(4.6*s).toFixed(1)+'"/></g>';
}
/* one decoration of the lot plan (lot.js), placed at the lot whose corner is (ox, oy) */
function decoSVG(it,ox,oy,add,m){
  var x=ox+it.x,y=oy+it.y,d=x+y;
  if(it.k==='tree')add(d,treeSVG(x,y,it.s));
  else if(it.k==='lamp')add(d+.05,lampSVG(x,y));
  else if(it.k==='fountain')add(d,fountainSVG(x,y));
  else if(it.k==='pool')add(d,poolSVG(ox+it.x0,oy+it.y0,ox+it.x1,oy+it.y1,0));
  else if(it.k==='flowers')add(d,flowersSVG(ox+it.x0+.05,oy+it.y0+.05,ox+it.x1-.05,oy+it.y1-.05,it.seed));
  else if(it.k==='statue')add(d,statueSVG(x,y));
  else if(it.k==='bench')add(d,benchSVG(x,y));
}
function statueSVG(x,y){
  var h=iso(x,y,12.5),r=iso(x,y,13);
  return boxP(x-.2,y-.2,x+.2,y+.2,0,3,['st-l','st-r','st-t'])+boxP(x-.1,y-.1,x+.1,y+.1,3,10,['sf-l','sf-r','sf-t'])+'<circle class="sf-h" cx="'+h[0].toFixed(1)+'" cy="'+(h[1]-2).toFixed(1)+'" r="2.6"/>';
}
function benchSVG(x,y){
  return boxP(x-.18,y-.28,x+.18,y+.28,0,2.2,['bn-l','bn-r','bn-t'])+boxP(x-.22,y-.28,x-.1,y+.28,2.2,5.6,['bn-l','bn-r','bn-t']);
}
function lampSVG(x,y){
  var p=iso(x,y,0);
  return '<g transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"><line class="lp" x1="0" y1="0" x2="0" y2="-15"/><circle class="lamph" cy="-16" r="7"/><circle class="lamp" cy="-16" r="2.6" filter="url(#cglow)"/></g>';
}
function flatP(x0,y0,x1,y1,z,c){return '<polygon class="'+c+'" points="'+pts([iso(x0,y0,z),iso(x1,y0,z),iso(x1,y1,z),iso(x0,y1,z)])+'"/>';}
function poolSVG(x0,y0,x1,y1,z){
  var a=iso((x0+x1)/2-.1,(y0+y1)/2-.1,z+.4),b=iso((x0+x1)/2+.12,(y0+y1)/2+.12,z+.4);
  return boxP(x0,y0,x1,y1,z,z+.8,['pool-rl','pool-rr','pool-r'])+flatP(x0+.08,y0+.08,x1-.08,y1-.08,z+.85,'pool-w')+'<line class="pool-h" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';
}
function fountainSVG(x,y){
  var t=iso(x,y,9),b=iso(x,y,3);
  return boxP(x-.3,y-.3,x+.3,y+.3,0,2.4,['pool-rl','pool-rr','pool-r'])+flatP(x-.23,y-.23,x+.23,y+.23,2.6,'pool-w')
   +'<line class="fnj" x1="'+b[0].toFixed(1)+'" y1="'+b[1].toFixed(1)+'" x2="'+t[0].toFixed(1)+'" y2="'+t[1].toFixed(1)+'"/><circle class="fnd" cx="'+(t[0]-3).toFixed(1)+'" cy="'+(t[1]+3).toFixed(1)+'" r="1.2"/><circle class="fnd" cx="'+(t[0]+3).toFixed(1)+'" cy="'+(t[1]+3).toFixed(1)+'" r="1.2"/><circle class="fnd" cx="'+t[0].toFixed(1)+'" cy="'+(t[1]-1).toFixed(1)+'" r="1.4"/>';
}
function flowersSVG(x0,y0,x1,y1,seed){
  var o=flatP(x0,y0,x1,y1,.3,'bed'),n=0;
  for(var i=0;i<9;i++){var fx=x0+(x1-x0)*(((seed>>(i%7))*7+i*37)%10)/10+.04,fy=y0+(y1-y0)*(((seed>>(i%5))*3+i*53)%10)/10+.04,p=iso(fx,fy,.8);o+='<circle class="fw fw'+((seed+i)%4)+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="1.7"/>';}
  return o;
}
function fenceSVG(x0,y0,x1,y1){
  var o='',n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/.38)),a=iso(x0,y0,5.5),b=iso(x1,y1,5.5);
  for(var i=0;i<=n;i++){var fx=x0+(x1-x0)*i/n,fy=y0+(y1-y0)*i/n,p=iso(fx,fy,0),q=iso(fx,fy,6);o+='<line class="fp" x1="'+p[0].toFixed(1)+'" y1="'+p[1].toFixed(1)+'" x2="'+q[0].toFixed(1)+'" y2="'+q[1].toFixed(1)+'"/>';}
  return o+'<line class="fr" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';
}
function dishSVG(cx,cy,z){
  var t=iso(cx,cy,z+9),f=iso(cx+.18,cy+.18,z+15);
  return boxP(cx-.1,cy-.1,cx+.1,cy+.1,z,z+6,['rb-l','rb-r','rb-t'])+'<ellipse class="dsh" cx="'+t[0].toFixed(1)+'" cy="'+t[1].toFixed(1)+'" rx="9" ry="5.5" transform="rotate(-24 '+t[0].toFixed(1)+' '+t[1].toFixed(1)+')"/><line class="dshf" x1="'+t[0].toFixed(1)+'" y1="'+t[1].toFixed(1)+'" x2="'+f[0].toFixed(1)+'" y2="'+f[1].toFixed(1)+'"/><circle class="dshh" cx="'+f[0].toFixed(1)+'" cy="'+f[1].toFixed(1)+'" r="1.4"/>';
}
function tankSVG(cx,cy,z){
  var a=[[-.32,-.32],[.32,-.32],[-.32,.32],[.32,.32]],s='',pk=iso(cx,cy,z+25);
  a.forEach(function(q){var p=iso(cx+q[0],cy+q[1],z),r=iso(cx+q[0]*.9,cy+q[1]*.9,z+10);s+='<line class="wtl" x1="'+p[0].toFixed(1)+'" y1="'+p[1].toFixed(1)+'" x2="'+r[0].toFixed(1)+'" y2="'+r[1].toFixed(1)+'"/>';});
  var l=iso(cx-.4,cy+.4,z+10),r2=iso(cx+.4,cy-.4,z+10),b1=iso(cx-.4,cy+.4,z+19),b2=iso(cx+.4,cy-.4,z+19);
  return s+boxP(cx-.4,cy-.4,cx+.4,cy+.4,z+10,z+19,['wt-l','wt-r','wt-t'])+'<polygon class="wt-c" points="'+pts([iso(cx-.46,cy+.46,z+19),iso(cx+.46,cy+.46,z+19),iso(cx+.46,cy-.46,z+19)])+' '+pk[0].toFixed(1)+','+pk[1].toFixed(1)+'"/>';
}
function helipadSVG(cx,cy,z){
  var ring=[],i;for(i=0;i<24;i++){var an=i/24*Math.PI*2;ring.push(iso(cx+Math.cos(an)*.78,cy+Math.sin(an)*.78,z+.3));}
  function L(ax,ay,bx,by){var p=iso(ax,ay,z+.4),q=iso(bx,by,z+.4);return '<line class="hp-l" x1="'+p[0].toFixed(1)+'" y1="'+p[1].toFixed(1)+'" x2="'+q[0].toFixed(1)+'" y2="'+q[1].toFixed(1)+'"/>';}
  return '<polygon class="hp-c" points="'+pts(ring)+'"/>'+L(cx-.25,cy-.3,cx-.25,cy+.3)+L(cx+.25,cy-.3,cx+.25,cy+.3)+L(cx-.25,cy,cx+.25,cy);
}
function solarSVG(cx,cy,z){
  var o='';
  [[cx-.72,cx-.06],[cx+.06,cx+.72]].forEach(function(r){
    o+='<polygon class="sol" points="'+pts([iso(r[0],cy-.5,z+3.2),iso(r[1],cy-.5,z+3.2),iso(r[1],cy+.5,z+.6),iso(r[0],cy+.5,z+.6)])+'"/>';
    var m1=iso((r[0]+r[1])/2,cy-.5,z+3.2),m2=iso((r[0]+r[1])/2,cy+.5,z+.6),m3=iso(r[0],cy,z+1.9),m4=iso(r[1],cy,z+1.9);
    o+='<line class="sol-g" x1="'+m1[0].toFixed(1)+'" y1="'+m1[1].toFixed(1)+'" x2="'+m2[0].toFixed(1)+'" y2="'+m2[1].toFixed(1)+'"/><line class="sol-g" x1="'+m3[0].toFixed(1)+'" y1="'+m3[1].toFixed(1)+'" x2="'+m4[0].toFixed(1)+'" y2="'+m4[1].toFixed(1)+'"/>';
  });
  return o;
}
var GN=['Mara','Luca','Noah','Lena','Elias','Sofia','Jonas','Nina','Ben','Lia','Marco','Aylin','Dario','Yara','Tim','Alma','Finn','Elena','Omar','Mila','Leo','Anja','Samir','Clara','Nico','Ida','Tariq','Jana','Remo','Emma','Davide','Selin','Paul','Mia','Andri','Laura','Kian','Rosa','Fabio','Zoe','Milo','Nora','Aron','Lucia','Jari','Eva','Timo','Dina','Gian','Alba','Pablo','Irene','Hugo','Lotte','Enzo','Maya','Rafa','Tina','Yusuf','Carla'];
function guestName(modId,u){return GN[(hashStr(String(modId))+u*7)%GN.length];}
function personSVG(xc,y1,z,hp,v){
  var p=iso(xc,y1,z),b=hp*.3,r=hp*.17,o='<g class="guest" transform="matrix(1 .5 0 1 '+p[0].toFixed(2)+' '+p[1].toFixed(2)+')">';
  o+='<path d="M'+(-b).toFixed(2)+',0 L'+(-b).toFixed(2)+','+(-hp*.4).toFixed(2)+' Q'+(-b).toFixed(2)+','+(-hp*.6).toFixed(2)+' 0,'+(-hp*.62).toFixed(2)+' Q'+b.toFixed(2)+','+(-hp*.6).toFixed(2)+' '+b.toFixed(2)+','+(-hp*.4).toFixed(2)+' L'+b.toFixed(2)+',0 Z"/>';
  o+='<rect x="'+(-r*.45).toFixed(2)+'" y="'+(-hp*.7).toFixed(2)+'" width="'+(r*.9).toFixed(2)+'" height="'+(hp*.12).toFixed(2)+'"/>';
  o+='<ellipse cx="0" cy="'+(-hp*.8).toFixed(2)+'" rx="'+(r*.92).toFixed(2)+'" ry="'+(r*1.08).toFixed(2)+'"/>';
  if(v===1)o+='<path class="gh" d="M'+(-r).toFixed(2)+','+(-hp*.8).toFixed(2)+' Q'+(-r).toFixed(2)+','+(-hp*1.02).toFixed(2)+' 0,'+(-hp*1.0).toFixed(2)+' Q'+r.toFixed(2)+','+(-hp*1.02).toFixed(2)+' '+r.toFixed(2)+','+(-hp*.8).toFixed(2)+' Q'+(r*.4).toFixed(2)+','+(-hp*.9).toFixed(2)+' '+(-r).toFixed(2)+','+(-hp*.8).toFixed(2)+'Z"/>';
  if(v===2)o+='<path class="ga" d="M'+b.toFixed(2)+','+(-hp*.38).toFixed(2)+' L'+(b+hp*.22).toFixed(2)+','+(-hp*.78).toFixed(2)+'"/>';
  return o+'</g>';
}
function bldgSVG(m,x0,y0,x1,y1,idx,I){
  var N=m.N,fh=clamp(96/N,4,9),H=N*fh,zb=CITY.ZB,lit=0;
  m.st.forEach(function(s){if(isOn(s))lit++;});
  var s='<g class="bgrp" data-s="'+idx+'" style="--h:'+m.h+';--i:'+idx+'"'+(I&&m.link?' data-a="go" data-to="'+m.link+'"':'')+'>';
  if(I&&m.link) s+='<title>'+esc(m.code+' · '+m.name+': '+lit+_t(" of ")+N+_t(" lights on"))+'</title>';
  s+='<polygon class="shadow" points="'+pts([iso(x0+.2,y0+.2,0),iso(x1+.55,y0+.2,0),iso(x1+.55,y1+.55,0),iso(x0+.2,y1+.55,0)])+'"/>';
  s+=boxP(x0-.2,y0-.2,x1+.2,y1+.2,0,zb,['pl-l','pl-r','pl-t']);
  var fl='',wl='',wo='',wg='',T=[[.14,.4],[.6,.86]];
  for(var u=1;u<=N;u++){
    var z0=zb+(u-1)*fh,z1=zb+u*fh,st=m.st[u-1];
    fl+='<polygon class="fl fl-l fl-'+st+'" points="'+pts([iso(x0,y1,z0),iso(x1,y1,z0),iso(x1,y1,z1),iso(x0,y1,z1)])+'">'+(I&&!m.nocount&&(st==='lit'||st==='fading')?'<title>'+esc(m.code+_t(" · floor ")+u+' · '+guestName(m.k||m.code,u)+(st==='fading'?(natInfo((m.k||m.id||m.code)+':'+u)||{}).due?_t(" (due for review)"):_t(" (leaving soon)"):_t(" lives here"))+(function(){var q=natInfo((m.k||m.id||m.code)+':'+u);return q&&q.until&&!(state.pin&&state.pin[(m.k||m.id||m.code)+':'+u])?' · '+fmtLeft(q.until-Date.now(),true)+_t(" left"):'';})())+'</title>':'')+'</polygon>'
      +'<polygon class="fl fl-r fl-'+st+'" points="'+pts([iso(x1,y1,z0),iso(x1,y0,z0),iso(x1,y0,z1),iso(x1,y1,z1)])+'"/>';
    if(st!=='empty'){
      var za=z0+fh*.18,zc=z0+fh*.8,wc='w w-'+st,buf='';
      T.forEach(function(t){
        var xa=x0+(x1-x0)*t[0],xb=x0+(x1-x0)*t[1],ya=y0+(y1-y0)*t[0],yb=y0+(y1-y0)*t[1];
        buf+='<polygon class="'+wc+'" points="'+pts([iso(xa,y1,za),iso(xb,y1,za),iso(xb,y1,zc),iso(xa,y1,zc)])+'"/>'
          +'<polygon class="'+wc+'" points="'+pts([iso(x1,ya,za),iso(x1,yb,za),iso(x1,yb,zc),iso(x1,ya,zc)])+'"/>';
      });
      if(st==='lit'){wl+=buf;var gv=hashStr((m.k||m.code)+':'+u)%3,xc=x0+(x1-x0)*.27;wg+=personSVG(xc,y1,za,(zc-za)*.9,gv);
        if(!m.nocount){var tp=iso(x0+(x1-x0)*.46,y1,z0+fh*.34);wg+='<text class="gname" transform="matrix(1 .5 0 1 '+tp[0].toFixed(2)+' '+tp[1].toFixed(2)+')" font-size="'+(fh*.5).toFixed(2)+'">'+esc(guestName(m.k||m.code,u))+'</text>';}}
      else wo+=buf;
    }
  }
  var allEmpty=m.st.every(function(x){return x==='empty';});
  s+=fl+'<polygon class="door'+(allEmpty&&I?' door-new':'')+'" points="'+pts([iso(x0+(x1-x0)*.44,y1,zb),iso(x0+(x1-x0)*.56,y1,zb),iso(x0+(x1-x0)*.56,y1,zb+fh*.62),iso(x0+(x1-x0)*.44,y1,zb+fh*.62)])+'"/>'
   +'<g>'+wo+'</g><g class="lw" filter="url(#cglow)">'+wl+'</g><g>'+wg+'</g>';
  var HT=zb+H,cx=(x0+x1)/2,cy=(y0+y1)/2,v=hashStr(m.code)%3,top=HT;
  s+='<polygon class="roof" points="'+pts([iso(x0,y0,HT),iso(x1,y0,HT),iso(x1,y1,HT),iso(x0,y1,HT)])+'"/>';
  var rf=roofOf(m.d);
  if(rf==='garden'){s+=boxP(cx-.75,cy-.75,cx+.75,cy+.75,HT,HT+1.6,['gd-l','gd-r','gd-t'])+treeSVG(cx-.3,cy-.35,.5,HT+1.6)+treeSVG(cx+.35,cy+.1,.45,HT+1.6)+treeSVG(cx-.2,cy+.4,.4,HT+1.6);top=HT+10;}
  else if(rf==='roofpool'){s+=poolSVG(cx-.7,cy-.7,cx+.7,cy+.7,HT);top=HT+3;}
  else if(rf==='helipad'){s+=helipadSVG(cx,cy,HT);top=HT+3;}
  else if(rf==='solar'){s+=solarSVG(cx,cy,HT);top=HT+5;}
  else if(rf==='dish'){s+=dishSVG(cx,cy,HT);top=HT+16;}
  else if(rf==='tank'){s+=tankSVG(cx,cy,HT);top=HT+26;}
  else if(v===0){s+=boxP(cx-.3,cy-.3,cx+.3,cy+.3,HT,HT+7,['rb-l','rb-r','rb-t']);top=HT+7;}
  else if(v===1){var a=iso(cx,cy,HT),b=iso(cx,cy,HT+18);s+='<line class="ant" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/><circle class="beacon" cx="'+b[0].toFixed(1)+'" cy="'+b[1].toFixed(1)+'" r="1.8"/>';top=HT+18;}
  else{s+=boxP(cx-.45,cy-.2,cx+.1,cy+.35,HT,HT+4,['rb-l','rb-r','rb-t']);s+=boxP(cx+.05,cy-.5,cx+.45,cy-.1,HT,HT+8,['rb-l','rb-r','rb-t']);top=HT+8;}
  if(lit===N&&N>0){var q=iso(cx,cy,top+4);s+='<circle class="star" cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="4" filter="url(#cglow)"/>';top+=8;}
  var lp=iso(cx,cy,top),cnt=m.nocount?'':(lit+'/'+N),w=Math.max(34,m.code.length*7.4+(cnt?cnt.length*5.8+22:16));
  var LS=window.innerWidth<700?1.6:1;
  s+='<g class="clab" transform="translate('+lp[0].toFixed(1)+' '+(lp[1]-17*LS).toFixed(1)+') scale('+LS+')"><rect x="'+(-w/2).toFixed(1)+'" y="-10" width="'+w.toFixed(1)+'" height="20" rx="10"/><text y="3.6" text-anchor="middle"><tspan class="lc">'+esc(m.code)+'</tspan>'+(cnt?'<tspan class="ln" dx="6">'+cnt+'</tspan>':'')+'</text></g>';
  return s+'</g>';
}
/* ---- island, bridge and port: the city no longer floats in empty space ---- */
function islandLayer(C,R,P,ex,TH,I,deep){
  var X1=C*P+ex,Y1=R*P+ex,cy=R*P/2,SEA=-TH+2,RIM=-3,rm=.75;
  var LB=4.2,XP0=X1+LB,XP1=XP0+3.4,py0=cy-1.9,py1=cy+1.9;
  var sx0=-1.7,sy0=-1.7,sx1=XP1+3.5,sy1=Math.max(Y1+(deep?3.2:1.3),cy+3.3);
  var bot=-TH-8,g='',f='';
  function poly(cl,a){return '<polygon class="'+cl+'" points="'+pts(a)+'"/>';}
  /* sea: only its surface is drawn here (the water itself goes to the horizon, see backdropSVG), plus shallows and slow waves */
  g+=poly('sea-t',[iso(sx0,sy0,SEA),iso(sx1,sy0,SEA),iso(sx1,sy1,SEA),iso(sx0,sy1,SEA)]);
  var sh=function(d,c){return poly(c,[iso(-ex-rm-d,-ex-rm-d,SEA),iso(X1+rm+d,-ex-rm-d,SEA),iso(X1+rm+d,Y1+rm+d,SEA),iso(-ex-rm-d,Y1+rm+d,SEA)]);};
  g+=sh(1.5,'shal2')+sh(.7,'shal1');
  for(var w=0;w<9;w++){
    var wx=sx0+.8+(hashStr('wx'+w)%1000)/1000*(sx1-sx0-2.4),wy=sy0+.8+(hashStr('wy'+w)%1000)/1000*(sy1-sy0-1.6);
    if(wx<X1+rm+.4&&wy<Y1+rm+.4&&wx>-rm-.4&&wy>-rm-.4)continue;
    if(wx>X1+rm&&wx<XP1+.3&&wy>py0-.3&&wy<cy+4.4)continue;
    g+='<polyline class="wave" style="animation-delay:-'+(w*.9).toFixed(1)+'s" points="'+pts([iso(wx,wy,SEA),iso(wx+.7,wy,SEA)])+'"/>';
  }
  /* island rim (sand), then the lawn slab sits on it */
  g+=poly('rim-l',[iso(-ex-rm,Y1+rm,RIM),iso(X1+rm,Y1+rm,RIM),iso(X1+rm,Y1+rm,SEA),iso(-ex-rm,Y1+rm,SEA)])+poly('rim-r',[iso(X1+rm,Y1+rm,RIM),iso(X1+rm,-ex-rm,RIM),iso(X1+rm,-ex-rm,SEA),iso(X1+rm,Y1+rm,SEA)])+poly('rim-t',[iso(-ex-rm,-ex-rm,RIM),iso(X1+rm,-ex-rm,RIM),iso(X1+rm,Y1+rm,RIM),iso(-ex-rm,Y1+rm,RIM)]);
  g+='<polyline class="foam" points="'+pts([iso(-ex-rm,Y1+rm,SEA),iso(X1+rm,Y1+rm,SEA),iso(X1+rm,-ex-rm,SEA)])+'"/>'
   +'<polyline class="foam" points="'+pts([iso(-ex-rm,Y1+rm,RIM),iso(-ex-rm,-ex-rm,RIM),iso(X1+rm,-ex-rm,RIM)])+'"/>';
  /* rocks on the back shore, away from the bridge and the piers */
  [[.18,-ex-rm-.15,1],[.42,-ex-rm-.2,.7],[-ex-rm-.2,.55,.8],[-ex-rm-.15,.3,1.1]].forEach(function(r,i){
    var rx=r[0]<1?r[0]*C*P:r[0],ry=r[1]<0?r[1]:(r[1]<1?r[1]*R*P:r[1]),sz=r[2];
    g+=boxP(rx-.3*sz,ry-.25*sz,rx+.3*sz,ry+.25*sz,SEA,SEA+5*sz+i,['rk-l','rk-r','rk-t']);
  });
  /* bridge: two pylons, deck, back rail (front rail is added after the deck) */
  var by0=cy-.55,by1=cy+.55;
  [X1+1.2,X1+3.0].forEach(function(px){g+=boxP(px-.12,by0+.1,px+.12,by1-.1,SEA,-3,['br-l','br-r','br-t']);});
  g+=boxP(X1,by0,XP0,by1,-3,0,['bd-l','bd-r','bd-t']);
  g+='<polyline class="rail" points="'+pts([iso(X1,by0,6),iso(XP0,by0,6)])+'"/>';
  for(var k=0;k<=5;k++){var bx=X1+.15+k*(LB-.3)/5;g+='<polyline class="rail" points="'+pts([iso(bx,by0,0),iso(bx,by0,6)])+'"/>';}
  for(var k2=1;k2<8;k2++){var bk=X1+k2*LB/8;g+='<polyline class="plank" points="'+pts([iso(bk,by0,0),iso(bk,by1,0)])+'"/>';}
  g+='<polyline class="rail" points="'+pts([iso(X1,by1,6),iso(XP0,by1,6)])+'"/>';
  for(var k3=0;k3<=5;k3++){var bx3=X1+.15+k3*(LB-.3)/5;g+='<polyline class="rail" points="'+pts([iso(bx3,by1,0),iso(bx3,by1,6)])+'"/>';}
  /* port platform on stilts */
  [[XP0+.3,py0+.3],[XP1-.3,py0+.3],[XP0+.3,py1-.3],[XP1-.3,py1-.3]].forEach(function(s){g+=boxP(s[0]-.14,s[1]-.14,s[0]+.14,s[1]+.14,SEA,-3,['br-l','br-r','br-t']);});
  g+=boxP(XP0,py0,XP1,py1,-4,0,['pd-l','pd-r','pd-t']);
  g+='<polyline class="pmark" points="'+pts([iso(XP0+.25,py1-.3,0),iso(XP1-.25,py1-.3,0)])+'"/>';
  /* depth-sorted things standing on the port */
  var it=[];
  function add(x,y,html){it.push({d:x+y,html:html});}
  /* warehouse with a lit window */
  add(XP0+.9,py0+.9,boxP(XP0+.3,py0+.3,XP0+1.5,py0+1.5,0,16,['wh-l','wh-r','wh-t'])+'<polygon class="wh-w" points="'+pts([iso(XP0+.55,py0+1.5,5),iso(XP0+1.25,py0+1.5,5),iso(XP0+1.25,py0+1.5,10),iso(XP0+.55,py0+1.5,10)])+'"/>');
  /* containers, two stacks */
  var cts=[[XP1-1.45,py0+.35,0,'ct1'],[XP1-1.45,py0+.35,8,'ct2'],[XP1-.75,py0+.35,0,'ct3'],[XP0+1.8,py0+.35,0,'ct2'],[XP0+1.8,py0+.35,8,'ct1']];
  cts.forEach(function(c){add(c[0]+.3,c[1]+.4+c[2]/20,boxP(c[0],c[1],c[0]+.6,c[1]+.8,c[2],c[2]+8,[c[3]+'-l',c[3]+'-r',c[3]+'-t']));});
  /* ship moored on the long side, with a cabin and a deck container */
  var sx=XP0+.1,sxe=XP1+1.2,sy=py1+.25,sye=py1+1.65;
  var ship='<g class="ship">'+boxP(sx,sy,sxe,sye,-5,5,['hl-l','hl-r','hl-t'])+boxP(sx+.2,sy+.2,sx+1.1,sye-.2,5,13,['cb-l','cb-r','cb-t'])+'<polygon class="cb-w" points="'+pts([iso(sx+.3,sye-.2,8),iso(sx+1.0,sye-.2,8),iso(sx+1.0,sye-.2,11),iso(sx+.3,sye-.2,11)])+'"/>'+boxP(sx+1.6,sy+.3,sx+2.2,sye-.3,5,11,['ct3-l','ct3-r','ct3-t'])+boxP(sx+2.3,sy+.3,sx+2.9,sye-.3,5,11,['ct1-l','ct1-r','ct1-t'])+'</g>';
  add(sx+1.8,sye,ship);
  /* crane: tower on the pier edge, boom over the ship, cable and a box */
  var cx=XP0+2.3,cyy=py1-.45,top=44;
  var crane=boxP(cx-.1,cyy-.1,cx+.1,cyy+.1,0,top,['cr-l','cr-r','cr-t'])
   +'<polyline class="crb" points="'+pts([iso(cx,cyy-1.1,top),iso(cx,cyy+2.2,top)])+'"/>'
   +'<polyline class="crs" points="'+pts([iso(cx,cyy,top),iso(cx,cyy+.9,top-12),iso(cx,cyy+1.7,top)])+'"/>'
   +'<polyline class="crc" points="'+pts([iso(cx,cyy+1.55,top),iso(cx,cyy+1.55,top-23)])+'"/>'
   +boxP(cx-.25,cyy+1.35,cx+.25,cyy+1.75,top-31,top-23,['ct2-l','ct2-r','ct2-t'])
   +'<circle class="beacon" cx="'+iso(cx,cyy,top+2)[0].toFixed(1)+'" cy="'+iso(cx,cyy,top+2)[1].toFixed(1)+'" r="1.4"/>';
  add(cx,cyy+1.3,crane);
  /* a lamp at the foot of the bridge */
  add(XP0+.2,py1-.3,'<polyline class="lp" points="'+pts([iso(XP0+.2,py1-.3,0),iso(XP0+.2,py1-.3,15)])+'"/><circle class="lampg" cx="'+iso(XP0+.2,py1-.3,16)[0].toFixed(1)+'" cy="'+iso(XP0+.2,py1-.3,16)[1].toFixed(1)+'" r="2"/>');
  it.sort(function(a,b){return a.d-b.d;});
  /* the whole port (platform, ship, crane) opens the Learning Port page */
  if(I){
    var lx=iso(XP0+2.3,py0+.2,58);
    f+='<g class="portbtn" data-a="go" data-to="#/port" aria-label="'+esc(_t("Open the Learning Port"))+'"><title>'+esc(_t("Open the Learning Port"))+'</title>'
      +'<polygon class="phit" points="'+pts([iso(XP0-.1,py0-.1,50),iso(XP1+.1,py0-.1,50),iso(XP1+1.3,py1+1.75,-5),iso(XP0,py1+1.75,-5)])+'"/>'
      +'<g class="plabel"><rect x="'+(lx[0]-21).toFixed(1)+'" y="'+(lx[1]-9).toFixed(1)+'" width="42" height="14" rx="7"/><text x="'+lx[0].toFixed(1)+'" y="'+(lx[1]+1.2).toFixed(1)+'" text-anchor="middle">'+esc(_t("Port"))+'</text></g></g>';
  }
  return {back:g,front:f,items:it,geo:{C:C,R:R,P:P,cy:cy,X1:X1,XP1:XP1,py0:py0,sx1:sx1,sy1:sy1},
    left:iso(sx0,sy1,0)[0],right:iso(sx1,sy0,0)[0],bottom:iso(sx1,sy1,SEA)[1]+34,top:iso(sx0,sy0,SEA)[1]};
}
function citySVG(mods,o){
  o=o||{};var I=!!o.interactive,P=CITY.P,F=CITY.F,items=[],ex=.35,minY=iso(-ex,-ex,0)[1];
  SCENE=o.scene||sceneKey();
  /* districts: one per semester, side by side on one island (a single district when there is only one semester) */
  var dl=(o.districts&&o.districts.length>1)?o.districts:[{id:null,name:'',mods:mods,active:true}],multi=dl.length>1,Rm=1,CW=0;
  dl.forEach(function(d){d.lay=cityLayout(d.mods.length||1);Rm=Math.max(Rm,d.lay.r);});
  dl.forEach(function(d){d.C=d.lay.c;d.R=multi?Rm:d.lay.r;d.x0=CW;CW+=d.C*P;});
  var C=CW/P,R=multi?Rm:dl[0].R,lit=0,tot=0,occupiedAll=0;
  dl.forEach(function(d){
    var act=d.active!==false,dm=multi&&!act,occupied=d.mods.length;
    function add(dd,html){items.push({d:dd,html:dm?'<g class="dim">'+html+'</g>':html});}
    d.mods.forEach(function(m){if(act){tot+=m.N;m.st.forEach(function(s){if(isOn(s))lit++;});}});
    for(var slot=0;slot<d.C*d.R;slot++){
      var cx=slot%d.C,cy=Math.floor(slot/d.C),ox=d.x0+cx*P,oy=cy*P;
      if(slot<occupied){
        var m=d.mods[slot],x0=ox+(P-F)/2,y0=oy+(P-F)/2,x1=x0+F,y1=y0+F,H=CITY.ZB+m.N*clamp(96/m.N,4,9);
        minY=Math.min(minY,iso(x0,y0,H)[1]-50);
        add((x0+x1+y0+y1)/2-.01,bldgSVG(m,x0,y0,x1,y1,slot,I&&act));
        var dc=m.d||{};
        LOT.plan(dc,hashStr(m.code+slot)).forEach(function(it){decoSVG(it,ox,oy,add,m);});
        if(dc.fence){add(ox+oy+P-.3+P-.3+.2,fenceSVG(ox+.3,oy+P-.3,ox+P-.3,oy+P-.3));add(ox+oy+P-.3+P-.3+.1,fenceSVG(ox+P-.3,oy+.3,ox+P-.3,oy+P-.3));}
      } else {
        [[1.2,1.3],[3.0,1.0],[1.8,2.9],[3.2,3.1]].forEach(function(sp,j){add(ox+sp[0]+oy+sp[1],treeSVG(ox+sp[0],oy+sp[1],.9+(j%2)*.2));});
      }
    }
  });
  if(o.traffic)ui.trafGeo={C:Math.round(C),R:R};
  var X0=-ex,Y0=-ex,X1=C*P+ex,Y1=R*P+ex,TH=10;
  var left=iso(X0,Y1,0)[0],right=iso(X1,Y0,0)[0],bottom=iso(X1,Y1,0)[1]+TH,pad=26;
  var ISL=o.island===false?null:islandLayer(C,R,P,ex,TH,I,multi);
  voyGeo=ISL?Object.assign({F:F},ISL.geo):null;
  if(ISL){left=ISL.left;right=ISL.right;bottom=ISL.bottom;minY=Math.min(minY,ISL.top);items=items.concat(ISL.items);}
  var hz=ISL&&o.backdrop!==false?ISL.top-52:null;
  if(hz!==null)minY=Math.min(minY,hz-82);
  var vb=[left-pad,minY-pad,right-left+2*pad,bottom-minY+2*pad];
  ui.cityVB=vb;
  /* where each district is on the screen (for focusing it) */
  var dist=dl.map(function(d){var W=d.C*P,a=iso(d.x0,d.R*P,0),b=iso(d.x0+W,0,0),t=iso(d.x0,0,100),u=iso(d.x0+W,d.R*P,0);
    var xa=a[0]-6,xb=b[0]+6,ya=t[1]-30,yb=u[1]+30;return {id:d.id,cx:(xa+xb)/2,cy:(ya+yb)/2,w:xb-xa,h:yb-ya};});
  if(I){ui.cityDist=dist;if(ui.cityAuto){ui.cityT=cityFocusT(state.activeSem);ui.cityAuto=false;}}
  var T=I?ui.cityT:{x:0,y:0,k:1},g='';
  if(hz!==null)g+=backdropSVG(vb,hz);
  if(ISL)g+=ISL.back;
  g+='<polygon class="slab-l" points="'+pts([iso(X0,Y1,0),iso(X1,Y1,0),iso(X1,Y1,-TH),iso(X0,Y1,-TH)])+'"/><polygon class="slab-r" points="'+pts([iso(X1,Y1,0),iso(X1,Y0,0),iso(X1,Y0,-TH),iso(X1,Y1,-TH)])+'"/><polygon class="slab-t" points="'+pts([iso(X0,Y0,0),iso(X1,Y0,0),iso(X1,Y1,0),iso(X0,Y1,0)])+'"/>';
  dl.forEach(function(d,k){
    var W=d.C*P,dmc=multi&&d.active===false?' dimr':'';
    for(var i=(k?1:0);i<=d.C;i++) g+='<polyline class="road'+dmc+'" points="'+pts([iso(d.x0+P*i,0,0),iso(d.x0+P*i,R*P,0)])+'"/>';
    for(var j=0;j<=R;j++) g+='<polyline class="road'+dmc+'" points="'+pts([iso(d.x0,P*j,0),iso(d.x0+W,P*j,0)])+'"/>';
    for(var s2=0;s2<d.C*R;s2++){var qx=d.x0+(s2%d.C)*P,qy=Math.floor(s2/d.C)*P;g+='<polygon class="lawn" points="'+pts([iso(qx+.3,qy+.3,0),iso(qx+P-.3,qy+.3,0),iso(qx+P-.3,qy+P-.3,0),iso(qx+.3,qy+P-.3,0)])+'"/>';}
  });
  g+='<g id="deptg">'+items.sort(function(a,b){return a.d-b.d;}).map(function(it){return '<g data-d="'+it.d.toFixed(2)+'">'+it.html+'</g>';}).join('')+'</g>';
  if(multi)g+=waterfrontSVG(dl,R,P,ex);
  if(ISL)g+=ISL.front;
  var nb=0;dl.forEach(function(d){if(d.active!==false)nb+=d.mods.length;});
  return '<svg class="cityv sc-'+SCENE+(I&&T.k>=2.3?' zin':'')+'"'+(I?' id="citysvg"':'')+' viewBox="'+vb.map(function(v){return v.toFixed(1);}).join(' ')+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+_tf('Your semester as a city: {b} buildings, {l} of {t} floors have their lights on',{b:nb,l:lit,t:tot})+'"><defs><linearGradient id="hzg" gradientUnits="userSpaceOnUse" x1="0" y1="'+(hz||0).toFixed(1)+'" x2="0" y2="'+((hz||0)+130).toFixed(1)+'"><stop class="hz0" offset="0"/><stop class="hz1" offset="1"/></linearGradient><filter id="cglow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g id="cityg" transform="translate('+T.x.toFixed(1)+' '+T.y.toFixed(1)+') scale('+T.k.toFixed(3)+')">'+g+'</g>'+ambSVG(SCENE,vb,SCENE)+'</svg>';
}
/* ---- the far horizon: water all the way out, two low mountain ranges, a couple of tiny sailboats ---- */
function ridgeSVG(key,xl,xr,hz,hMin,hMax,step,cls,capCls){
  var p=[[xl,hz]],pk=[],x=xl,i=0;
  while(x<xr){
    var r=rnd(key+'|h|'+i),h=hMin+r*(hMax-hMin),w=step*(.7+rnd(key+'|w|'+i)*.6);
    var vx=x+w*.5,vy=hz-h*(.28+rnd(key+'|v|'+i)*.2);
    p.push([vx,vy]);pk.push({x:x+w,y:hz-h,l:[vx,vy],i:i,h:h});
    p.push([x+w,hz-h]);x+=w;i++;
    var nx=x+w*.5;p.push([nx,hz-h*.3]);pk[pk.length-1].r=[nx,hz-h*.3];x=nx;
  }
  p.push([x,hz]);
  var o='<polygon class="'+cls+'" points="'+pts(p)+'"/>',tall=hMin+(hMax-hMin)*.55;
  pk.forEach(function(q,k){
    var nxt=q.r;
    /* shadow side (the right slope) */
    o+='<polygon class="mts" points="'+pts([[q.x,q.y],nxt,[q.x+(nxt[0]-q.x)*.35,hz],[q.x,hz]])+'"/>';
    if(q.h>tall){
      var lt=.7,a=[q.l[0]+(q.x-q.l[0])*lt,q.l[1]+(q.y-q.l[1])*lt],b=[q.x+(nxt[0]-q.x)*(1-lt),q.y+(nxt[1]-q.y)*(1-lt)];
      o+='<polygon class="'+capCls+'" points="'+pts([[q.x,q.y],b,[q.x+(b[0]-q.x)*.45,q.y+(b[1]-q.y)*.75],[q.x,q.y+(a[1]-q.y)*.9],a])+'"/>';
    }
  });
  return o;
}
function backdropSVG(vb,hz){
  var xl=vb[0]-vb[2]*1.1,xr=vb[0]+vb[2]*2.1,yb=vb[1]+vb[3]*2.6,o='';
  o+='<rect class="hzsea" x="'+xl.toFixed(0)+'" y="'+hz.toFixed(1)+'" width="'+(xr-xl).toFixed(0)+'" height="'+(yb-hz).toFixed(0)+'" fill="url(#hzg)"/>';
  o+=ridgeSVG('mtb',xl,xr,hz+3,34,66,150,'mt1','mtc');
  o+=ridgeSVG('mtf',xl,xr,hz+9,20,40,110,'mt2','mtc');
  /* tiny far-away sailboats */
  [[.28,.24,26],[.74,.5,40]].forEach(function(b,i){
    var bx=vb[0]+vb[2]*b[0],by=hz+14+b[1]*30;
    o+='<g class="fboat" style="animation-duration:'+b[2]+'s;animation-delay:-'+(i*9)+'s"><polygon class="fb-h" points="'+(bx-7)+','+by+' '+(bx+7)+','+by+' '+(bx+4)+','+(by+3)+' '+(bx-4)+','+(by+3)+'"/><polygon class="fb-s" points="'+bx+','+(by-1)+' '+bx+','+(by-12)+' '+(bx+6)+','+(by-1)+'"/></g>';
  });
  return o;
}
/* weather and mood over the whole picture: the particles live in the picture's own space, not on one building */
var AMB={snow:{n:120,k:'flake'},blossom:{n:90,k:'petal'},autumn:{n:80,k:'leaf'},rain:{n:170,k:'drop'},firefly:{n:46,k:'fly'},desert:{n:50,k:'dust'},fog:{n:9,k:'mist'},sunset:{n:5,k:'gull'}};
function ambSVG(scene,vb,seed){
  var cf=AMB[scene];if(!cf)return '';
  var x0=vb[0]-vb[2]*.4,W=vb[2]*1.8,y0=vb[1]-vb[3]*.15,H=vb[3]*1.4,o='<g class="amb" aria-hidden="true" pointer-events="none">';
  function R(k,i){return rnd(seed+'|'+k+'|'+i);}
  for(var i=0;i<cf.n;i++){
    var x=x0+R('x',i)*W,y=y0+R('y',i)*H,dur=0,st='',el='';
    if(cf.k==='flake'){dur=9+R('d',i)*8;st='--dx:'+(R('s',i)*50-25).toFixed(0)+'px;--dy:'+H.toFixed(0)+'px';el='<circle class="am-fl" cx="'+x.toFixed(0)+'" cy="'+y0.toFixed(0)+'" r="'+(1+R('r',i)*1.5).toFixed(1)+'"/>';}
    else if(cf.k==='petal'){dur=11+R('d',i)*8;st='--dx:'+(40+R('s',i)*90).toFixed(0)+'px;--dy:'+H.toFixed(0)+'px';el='<ellipse class="am-pe" cx="'+x.toFixed(0)+'" cy="'+y0.toFixed(0)+'" rx="2.4" ry="1.3" transform="rotate('+(R('t',i)*160-80).toFixed(0)+' '+x.toFixed(0)+' '+y0.toFixed(0)+')"/>';}
    else if(cf.k==='leaf'){dur=8+R('d',i)*7;st='--dx:'+(-60+R('s',i)*120).toFixed(0)+'px;--dy:'+H.toFixed(0)+'px';el='<polygon class="am-lf am-lf'+(i%3)+'" points="'+(x-2.6).toFixed(0)+','+y0.toFixed(0)+' '+x.toFixed(0)+','+(y0-1.8).toFixed(0)+' '+(x+2.6).toFixed(0)+','+y0.toFixed(0)+' '+x.toFixed(0)+','+(y0+1.8).toFixed(0)+'"/>';}
    else if(cf.k==='drop'){dur=.8+R('d',i)*.6;st='--dx:'+(-H*.22).toFixed(0)+'px;--dy:'+H.toFixed(0)+'px';el='<line class="am-dr" x1="'+(x+H*.22*0).toFixed(0)+'" y1="'+y0.toFixed(0)+'" x2="'+(x-2.5).toFixed(1)+'" y2="'+(y0+9).toFixed(0)+'"/>';}
    else if(cf.k==='fly'){dur=5+R('d',i)*6;st='--dx:'+(R('s',i)*70-35).toFixed(0)+'px;--dy:'+(R('t',i)*50-25).toFixed(0)+'px;--bl:'+(1.6+R('b',i)*2).toFixed(1)+'s';el='<circle class="am-ff" cx="'+x.toFixed(0)+'" cy="'+(vb[1]+vb[3]*(.35+R('y',i)*.6)).toFixed(0)+'" r="1.7"/>';}
    else if(cf.k==='dust'){dur=7+R('d',i)*6;st='--dx:'+(W*.7).toFixed(0)+'px;--dy:'+(R('s',i)*14-7).toFixed(0)+'px';el='<line class="am-du" x1="'+x0.toFixed(0)+'" y1="'+y.toFixed(0)+'" x2="'+(x0+10+R('r',i)*14).toFixed(0)+'" y2="'+y.toFixed(0)+'"/>';}
    else if(cf.k==='mist'){dur=40+R('d',i)*40;st='--dx:'+(vb[2]*.5).toFixed(0)+'px;--dy:0px';el='<ellipse class="am-mi" cx="'+(x0+R('x',i)*W*.7).toFixed(0)+'" cy="'+(vb[1]+vb[3]*(.3+R('y',i)*.65)).toFixed(0)+'" rx="'+(130+R('r',i)*120).toFixed(0)+'" ry="'+(14+R('s',i)*14).toFixed(0)+'"/>';}
    else if(cf.k==='gull'){dur=34+R('d',i)*24;st='--dx:'+(W*.6).toFixed(0)+'px;--dy:'+(R('s',i)*40-20).toFixed(0)+'px';var gy=vb[1]+vb[3]*(.06+R('y',i)*.18);el='<polyline class="am-gl" points="'+(x0).toFixed(0)+','+(gy).toFixed(0)+' '+(x0+4).toFixed(0)+','+(gy-3).toFixed(0)+' '+(x0+8).toFixed(0)+','+gy.toFixed(0)+' '+(x0+12).toFixed(0)+','+(gy-3).toFixed(0)+' '+(x0+16).toFixed(0)+','+gy.toFixed(0)+'"/>';}
    o+='<g class="am am-'+cf.k+'" style="'+st+';animation-duration:'+dur.toFixed(1)+'s;animation-delay:-'+(R('l',i)*dur).toFixed(1)+'s">'+el+'</g>';
  }
  return o+'</g>';
}
/* the south shore of the island: a pier, a beach spot and the name of each district (only when several semesters share the island) */
function waterfrontSVG(dl,R,P,ex){
  var s='',yb=R*P,rz=-3;
  dl.forEach(function(d,k){
    var W=d.C*P,act=d.active!==false,px=d.x0+Math.min(W*.22,1.6)+.4,ux=d.x0+W*.58,lx=d.x0+W*.5,h='';
    /* pier: posts, deck and a rail, from the lawn edge out to the water */
    [[px-.3,yb+1.5],[px+.3,yb+1.5],[px-.3,yb+.7],[px+.3,yb+.7]].forEach(function(p){h+=boxP(p[0]-.08,p[1]-.08,p[0]+.08,p[1]+.08,-8,-2.5,['br-l','br-r','br-t']);});
    h+=boxP(px-.4,yb-.1,px+.4,yb+1.9,-3,0,['bd-l','bd-r','bd-t']);
    for(var q=1;q<6;q++)h+='<polyline class="plank" points="'+pts([iso(px-.4,yb+q*.3,0),iso(px+.4,yb+q*.3,0)])+'"/>';
    h+='<polyline class="rail" points="'+pts([iso(px+.4,yb+.2,5),iso(px+.4,yb+1.9,5)])+'"/><polyline class="rail" points="'+pts([iso(px+.4,yb+.2,0),iso(px+.4,yb+.2,5)])+'"/><polyline class="rail" points="'+pts([iso(px+.4,yb+1.9,0),iso(px+.4,yb+1.9,5)])+'"/>';
    /* beach: a towel and an umbrella on the sand */
    h+='<polygon class="towel" points="'+pts([iso(ux-.35,yb+.35,rz),iso(ux+.35,yb+.35,rz),iso(ux+.35,yb+.65,rz),iso(ux-.35,yb+.65,rz)])+'"/>';
    var ub=iso(ux+.55,yb+.45,rz),ut=iso(ux+.55,yb+.45,rz+15);
    h+='<polyline class="umbp" points="'+pts([ub,ut])+'"/><ellipse class="umb" cx="'+ut[0].toFixed(1)+'" cy="'+(ut[1]-.5).toFixed(1)+'" rx="8" ry="3.6"/>';
    /* the name of the district, on the water below the island */
    var lp=iso(lx,yb+2.7,0),nm=String(d.name||'').slice(0,16),wd=Math.max(44,nm.length*6.4+14);
    h+='<g class="dlabel'+(act?' on':'')+'"><rect x="'+(lp[0]-wd/2).toFixed(1)+'" y="'+(lp[1]-8).toFixed(1)+'" width="'+wd.toFixed(0)+'" height="15" rx="7.5"/><text x="'+lp[0].toFixed(1)+'" y="'+(lp[1]+2.4).toFixed(1)+'" text-anchor="middle">'+esc(nm)+'</text></g>';
    s+='<g class="'+(act?'':'dim')+'">'+h+'</g>';
  });
  return s;
}
function cityFocusT(id){
  var v=ui.cityVB,ds=ui.cityDist||[],idt={x:0,y:0,k:1};
  if(!v||ds.length<2||ui.cityAll)return idt;
  var d=ds.filter(function(x){return x.id===id;})[0];if(!d)return idt;
  var k=clamp(Math.min(v[2]/d.w,v[3]/d.h),1,3.2);
  return clampT({x:v[0]+v[2]/2-k*d.cx,y:v[1]+v[3]/2-k*d.cy,k:k});
}
/* glide the view to a place (jumps when the device asks for reduced motion) */
function cityGoto(to){
  var from={x:ui.cityT.x,y:ui.cityT.y,k:ui.cityT.k},calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(ui.cityTw)cancelAnimationFrame(ui.cityTw);ui.cityTw=0;
  if(calm||!$('#cityg')){ui.cityT=to;applyCity();return;}
  var t0=null;
  function step(now){
    if(t0===null)t0=now;var u=Math.min(1,(now-t0)/450),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
    ui.cityT={x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e,k:from.k+(to.k-from.k)*e};applyCity();
    ui.cityTw=u<1?requestAnimationFrame(step):0;
  }
  ui.cityTw=requestAnimationFrame(step);
}
function cityBox(mods,o){
  o=o||{};var I=!!o.interactive,lit=0,tot=0;
  mods.forEach(function(m){tot+=m.N;m.st.forEach(function(s){if(isOn(s))lit++;});});
  var cls='city'+(o.full?' full':'')+(o.build?' build':'')+(I?'':' static')+' bg-'+(o.scene||sceneKey());
  var h='<section class="'+cls+'"'+(o.traffic?' data-tr="1"':'')+' aria-label="'+esc(o.label||_t("Your district"))+'"><div class="cityvp"'+(I?' data-pz="1"':'')+'>'+citySVG(mods,o)+'</div>';
  if(o.title) h+='<div class="cstat"><span>'+esc(o.title)+'</span><b>'+_tf('{l} of {t} floors lit',{l:lit,t:tot})+'</b><i class="cbar"><u style="width:'+(tot?Math.round(lit/tot*100):0)+'%"></u></i>'+(o.coins!==undefined?'<button class="ccoin" data-a="go" data-to="#/coins"><i class="cdot"></i>'+o.coins+_t(" coins")+(o.rent?' · +'+o.rent+_t("/day · next in ")+cdSpan((state.rentAt||Date.now())+864e5,true):'')+(_t(" · Details")+"</button>"):'')+'</div>';
  if(I) h+=("<div class=\"cctl\"><button class=\"cbtn\" data-a=\"czoom\" data-d=\"1\" aria-label=\""+_t("Zoom in")+"\">＋</button><button class=\"cbtn\" data-a=\"czoom\" data-d=\"-1\" aria-label=\""+_t("Zoom out")+"\">−</button><button class=\"cbtn\" data-a=\"creset\" aria-label=\""+_t("Reset the view")+"\">⌖</button>")
    +(o.full?("<button class=\"cbtn\" data-a=\"cclose\" aria-label=\""+_t("Close the full screen view")+"\">✕</button>"):("<button class=\"cbtn\" data-a=\"cfull\" aria-label=\""+_t("Open the city full screen")+"\">⛶</button>"))+'</div>';
  if(o.legend!==false) h+=("<div class=\"clegend\"><span><i class=\"lg-lit\"></i>"+_t("Lights on")+"</span><span><i class=\"lg-progress\"></i>"+_t("In progress")+"</span><span><i class=\"lg-fading\"></i>"+_t("Fading")+"</span><span><i class=\"lg-ready\"></i>"+_t("Ready")+"</span><span><i class=\"lg-empty\"></i>"+_t("Waiting for files")+"</span></div>");
  if(I) h+=("<p class=\"chint\">"+_t("Tap a building to open it, or the port to add files. Drag to look around.")+"</p>");
  return h+'</section>';
}
function setupCityHTML(){return cityBox(setupMods(),{interactive:false,legend:false,scene:'park',label:_t("Preview of your district")});}
/* import voyage: a boat per subject sails to the port, a small boat carries the files to the building */
function boatSVG(p,h,big){
  var L=big?.8:.4,W=big?.3:.2,ho=p.ax==='y',a=ho?W:L,b=ho?L:W,x=p.x,y=p.y,z0=big?-5:0,z1=big?5:2.5;
  var s='<g class="vboat" style="--h:'+h+(p.op!=null&&p.op<1?';opacity:'+Math.max(0,p.op).toFixed(2):'')+'">'+boxP(x-a,y-b,x+a,y+b,z0,z1,['vb-l','vb-r','vb-t']);
  if(big){
    var ca=ho?W*.8:.3,cb=ho?.3:W*.8,cx=ho?x:x-L+.45,cy2=ho?y-L+.45:y;
    s+=boxP(cx-ca,cy2-cb,cx+ca,cy2+cb,z1,z1+8,['cb-l','cb-r','cb-t'])+boxP(x-(ho?W*.7:.3)+(ho?0:.35),y-(ho?.3:W*.7)+(ho?.35:0),x+(ho?W*.7:.3)+(ho?0:.35),y+(ho?.3:W*.7)+(ho?.35:0),z1,z1+6,['vc-l','vc-r','vc-t']);
  } else s+=boxP(x-a*.6,y-b*.6,x+a*.6,y+b*.6,z1,z1+3.5,['vc-l','vc-r','vc-t']);
  return s+'</g>';
}
/* things that move through the city sit among the buildings by depth, so a boat or car is never drawn over a building in front of it */
function moverPlace(list,tag){
  var root=document.getElementById('deptg');if(!root)return;
  var old=root.querySelectorAll(':scope > .mv[data-k="'+tag+'"]');for(var i=0;i<old.length;i++)old[i].remove();
  if(!list.length)return;
  list.sort(function(a,b){return a.d-b.d;});
  var kids=Array.prototype.slice.call(root.children),j=0;
  list.forEach(function(m){
    while(j<kids.length&&+kids[j].getAttribute('data-d')<=m.d)j++;
    var el=document.createElementNS('http://www.w3.org/2000/svg','g');el.setAttribute('class','mv');el.setAttribute('data-k',tag);el.setAttribute('data-d',m.d.toFixed(2));el.innerHTML=m.html;
    root.insertBefore(el,kids[j]||null);
  });
}
function voyageFrame(v,t){
  var out=[];
  v.tl.forEach(function(e){
    var st=VY.stateAt(e,t),h=e.b.h;
    if(st.big)out.push({d:st.big.x+st.big.y,html:boatSVG(st.big,h,true)});
    if(st.small)out.push({d:st.small.x+st.small.y,html:boatSVG(st.small,h,false)});
    if(st.arrived&&!v.hit[e.i]){
      v.hit[e.i]=1;var bg=document.querySelector('.voy .bgrp[data-s="'+e.b.slot+'"]');
      if(bg){bg.classList.add('arrive');setTimeout(function(){bg.classList.remove('arrive');},1100);}
    }
  });
  return out;
}
function voyageKick(){
  var v=ui.voyage;if(!v||v.done||v.raf||!voyGeo||!$('.voy #deptg'))return;
  if(!v.tl){v.tl=VY.timeline(v.boats,voyGeo);v.T=VY.totalTime(v.tl);v.st=performance.now();v.hit={};}
  function frame(now){
    if(ui.voyage!==v)return;
    var t=(now-v.st)/1000;
    if(!document.hidden)moverPlace(voyageFrame(v,t),'vy');
    if(t>=v.T+.9){v.raf=0;v.done=true;render();return;}
    v.raf=requestAnimationFrame(frame);
  }
  v.raf=requestAnimationFrame(frame);
}
function voyageStop(){if(ui.voyage&&ui.voyage.raf)cancelAnimationFrame(ui.voyage.raf);ui.voyage=null;}
function voyageCardHTML(){
  var v=ui.voyage,sem=curSem();if(!v||!sem)return '';
  var h='<section class="card stack voy"><div class="row" style="justify-content:space-between"><h3>'+(v.done?_t("Delivered"):_t("Delivering your files"))+'</h3><button class="btn small ghost" data-a="vskip">'+(v.done?_t("Close this"):_t("Skip the animation"))+'</button></div>';
  h+=cityBox(cityMods(sem),{interactive:false,legend:false,voyage:!v.done,label:_t("Your files sailing to their buildings")});
  h+='<div class="row tight">'+v.boats.map(function(b){return '<span class="vleg" style="--h:'+b.h+'"><i></i>'+esc(b.code)+' · '+b.n+'</span>';}).join('')+'</div>';
  if(v.done)h+='<div class="row"><button class="btn small" data-a="go" data-to="#/">'+_t("See your campus")+'</button></div>';
  return h+'</section>';
}
/* ---- cars and people in the city ---- */
var TR={key:'',w:null,raf:0,last:0};
var CAR_NAME=function(t){return {sedan:_t("Sedan"),hatch:_t("Hatchback"),van:_t("Delivery van"),taxi:_t("Taxi"),bus:_t("Bus"),sports:_t("Sports car")}[t]||t;};
var CAR_INFO=function(t){return {sedan:_t("A family car cruising the streets."),hatch:_t("A short, nippy city car."),van:_t("Tall and slow, always delivering."),taxi:_t("A yellow cab with a roof sign."),bus:_t("A long city bus. Slow and steady."),sports:_t("Low and fast.")}[t]||'';};
var PED_NAME=function(k){return {person:_t("Walker"),kid:_t("Child"),jogger:_t("Jogger"),dog:_t("Dog walker")}[k]||k;};
var PED_INFO=function(k){return {person:_t("Strolls along the pavement."),kid:_t("Small, in bright clothes, a bit slower."),jogger:_t("Moves quickly along the pavements."),dog:_t("A person with a dog on a lead.")}[k]||'';};
function carSVG(c){
  var t=c.type,L=VT.LEN[t]||.5,W=t==='bus'?.27:t==='van'?.25:.22,x=c.x,y=c.y,ho=c.ax==='x',d=c.dir,h=t==='taxi'?48:c.h,s='';
  /* a box given in the car's own terms: from a to b towards the front, w across */
  function bx(a,b,w,z0,z1,cl){var l0=Math.min(a*d,b*d),l1=Math.max(a*d,b*d);return boxP(x+(ho?l0:-w),y+(ho?-w:l0),x+(ho?l1:w),y+(ho?w:l1),z0,z1,cl);}
  s+=flatP(x-(ho?L/2+.05:W/2+.04),y-(ho?W/2+.04:L/2+.05),x+(ho?L/2+.05:W/2+.04),y+(ho?W/2+.04:L/2+.05),.1,'vsh');
  [[-L*.3,1],[L*.3,1],[-L*.3,-1],[L*.3,-1]].forEach(function(q){s+=bx(q[0]-.06,q[0]+.06,W/2*q[1]+(q[1]>0?.02:-.02),0,1.4,['vw','vw','vw']);});
  var B=['vh-l','vh-r','vh-t'],G=['vg-l','vg-r','vg-t'];
  if(t==='sedan'||t==='taxi'){s+=bx(-L/2,L/2,W/2,.6,2.6,B)+bx(-.2,.08,W/2-.025,2.6,4.3,G);if(t==='taxi')s+=bx(-.05,.05,.05,4.3,5.3,['vk-l','vk-r','vk-t']);}
  else if(t==='hatch')s+=bx(-L/2,L/2,W/2,.6,2.5,B)+bx(-.2,.1,W/2-.025,2.5,4.2,G);
  else if(t==='van')s+=bx(-L/2,.12,W/2,.6,5,B)+bx(.12,L/2,W/2,.6,2.8,B)+bx(.1,.145,W/2-.03,3.2,4.6,G);
  else if(t==='bus'){s+=bx(-L/2,L/2,W/2,.6,5.2,B);s+=ho?busGlass(x,y,L,W,d,ho):busGlass(x,y,L,W,d,ho);}
  else s+=bx(-L/2,L/2,W/2,.5,1.9,B)+bx(-.1,.12,W/2-.03,1.9,3.2,G);
  var p=iso(x,y,0);
  if(c.ring)s+='<ellipse class="trring" cx="'+p[0].toFixed(1)+'" cy="'+(p[1]+1).toFixed(1)+'" rx="15" ry="7.5"/>';
  return '<g class="vcar" style="--h:'+h+'">'+s+'</g>';
}
function busGlass(x,y,L,W,d,ho){   /* a strip of windows on the two long sides */
  var a=ho?x-L/2+.08:y-L/2+.08,b=ho?x+L/2-.08:y+L/2-.08,z0=3,z1=4.6;
  if(ho)return '<polygon class="vg-l" points="'+pts([iso(a,y+W/2+.004,z0),iso(b,y+W/2+.004,z0),iso(b,y+W/2+.004,z1),iso(a,y+W/2+.004,z1)])+'"/>';
  return '<polygon class="vg-r" points="'+pts([iso(x+W/2+.004,a,z0),iso(x+W/2+.004,b,z0),iso(x+W/2+.004,b,z1),iso(x+W/2+.004,a,z1)])+'"/>';
}
function pedSVG(p){
  var k=p.type,sc=k==='kid'?.78:1,p0=iso(p.x,p.y,0),sw=Math.sin(p.ph)*(k==='jogger'?2:1.4)*sc,bob=Math.abs(Math.sin(p.ph))*.7*sc,skin=['#f0c8a0','#d9a577','#a9774f'][hashStr(p.id)%3];
  var sh='hsl('+p.h+' 58% '+(k==='kid'?'58%':'46%')+')',o='<g class="vped" transform="translate('+p0[0].toFixed(1)+' '+p0[1].toFixed(1)+') scale('+sc+')">';
  if(k==='dog'){
    var dx=p.ax==='x'?p.dir*.24:0,dy=p.ax==='y'?p.dir*.24:0,dp=iso(p.x+dx,p.y+dy,0),ox=dp[0]-p0[0]/1,oy=dp[1]-p0[1];
    o+='<line class="vlead" x1="1.5" y1="-5.5" x2="'+ox.toFixed(1)+'" y2="'+(oy-2.4).toFixed(1)+'"/><ellipse class="vdog" cx="'+ox.toFixed(1)+'" cy="'+(oy-2.2).toFixed(1)+'" rx="3.2" ry="1.7"/><circle class="vdog" cx="'+(ox+(p.dir>0?3:-3)).toFixed(1)+'" cy="'+(oy-3.4).toFixed(1)+'" r="1.4"/>';
  }
  o+='<ellipse class="vsh2" cx="0" cy="0.6" rx="3.4" ry="1.4"/><line class="vlg" x1="-.9" y1="'+(-3.6-bob).toFixed(1)+'" x2="'+(-.9+sw).toFixed(1)+'" y2="0"/><line class="vlg" x1=".9" y1="'+(-3.6-bob).toFixed(1)+'" x2="'+(.9-sw).toFixed(1)+'" y2="0"/>'
   +'<rect class="vbody" x="-1.7" y="'+(-9.2-bob).toFixed(1)+'" width="3.4" height="5.8" rx="1.2" style="fill:'+sh+'"/><circle cx="0" cy="'+(-11.2-bob).toFixed(1)+'" r="1.9" style="fill:'+skin+'"/>';
  if(p.ring)o+='<ellipse class="trring" cx="0" cy="1" rx="8" ry="4"/>';
  return o+'</g>';
}
/* the world follows what you own: new ones appear, sent-away ones leave */
function trafficSync(){
  var g=ui.trafGeo;if(!g)return null;
  var key=g.C+'x'+g.R;if(TR.key!==key||!TR.w){TR.key=key;TR.w=VT.newWorld(g.C,g.R);}
  var cap=VT.capacity(g.C,g.R),want={};
  state.traffic.cars.slice(0,cap.cars).forEach(function(c){want[c.id]={id:c.id,kind:'car',type:c.t,h:c.h};});
  state.traffic.peds.slice(0,cap.peds).forEach(function(p){want[p.id]={id:p.id,kind:'ped',type:p.k,h:p.h};});
  var tr=ui.trTry;if(tr)want.try={id:'try',kind:tr.kind,type:tr.type,h:tr.hue,ring:true};
  TR.w.agents.slice().forEach(function(a){var wn=want[a.id];if(!wn||wn.type!==a.type||wn.h!==a.h)VT.removeAgent(TR.w,a.id);});
  Object.keys(want).forEach(function(id){if(!TR.w.agents.some(function(a){return a.id===id;})){var a=VT.addAgent(TR.w,want[id]);a.ring=!!want[id].ring;}});
  return TR.w;
}
function trafficDraw(){
  var w=TR.w;if(!w||!document.getElementById('deptg'))return;
  moverPlace(w.agents.map(function(a){var p=VT.pose(a),o={id:a.id,type:a.type,h:a.h,x:p.x,y:p.y,ax:p.ax,dir:p.dir,ph:a.ph,ring:a.ring};
    return {d:p.x+p.y+(a.kind==='car'?.02:.04),html:a.kind==='car'?carSVG(o):pedSVG(o)};}),'tr');
}
function trafficFrame(now){
  TR.raf=0;
  var city=document.querySelector('.city[data-tr]');
  if(!city||!document.getElementById('deptg'))return;
  var dt=TR.last?Math.min(.05,(now-TR.last)/1000):0;TR.last=now;
  var w=trafficSync(),r=city.getBoundingClientRect(),on=!document.hidden&&r.bottom>0&&r.top<window.innerHeight;
  if(w&&on){VT.step(w,dt);trafficDraw();}
  TR.raf=requestAnimationFrame(trafficFrame);
}
function trafficKick(){
  var city=document.querySelector('.city[data-tr]');if(!city||!ui.trafGeo)return;
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(state.cars===false){if(TR.raf){cancelAnimationFrame(TR.raf);TR.raf=0;}moverPlace([],'tr');return;}   /* the student switched the moving cars off */
  trafficSync();trafficDraw();            /* right away, so a new picture is never empty */
  if(calm){if(TR.raf){cancelAnimationFrame(TR.raf);TR.raf=0;}return;}
  if(!TR.raf){TR.last=0;TR.raf=requestAnimationFrame(trafficFrame);}
}
function trafficBuy(kind,type,hue){
  var g=ui.trafGeo||{C:1,R:1},cap=VT.capacity(g.C,g.R),list=kind==='car'?state.traffic.cars:state.traffic.peds;
  if(list.length>=(kind==='car'?cap.cars:cap.peds)){toast(_t("There is no more room on your streets. Add buildings or a semester for more."));return;}
  if(!canPay(PRICE.vehicle)){toast(_t("Not enough coins yet."));return;}
  pay(PRICE.vehicle,kind==='car'?_t("A car for your streets"):_t("A person for your streets"));var id='v'+uid().replace(/[^A-Za-z0-9_-]/g,'').slice(0,12);
  if(kind==='car')list.push({id:id,t:type,h:hue});else list.push({id:id,k:type,h:hue});
  ui.trTry=null;save();render();toast(_t("Bought. It is already driving around."));
}
/* pan and zoom */
function vpoint(cx,cy){
  var svg=$('#citysvg');if(!svg||!svg.getScreenCTM)return [0,0];
  var pt=svg.createSVGPoint();pt.x=cx;pt.y=cy;var q=pt.matrixTransform(svg.getScreenCTM().inverse());return [q.x,q.y];
}
function clampT(T){
  var v=ui.cityVB;T.k=clamp(T.k,.8,5);if(!v)return T;
  var cx=v[0]+v[2]/2,cy=v[1]+v[3]/2,px=clamp((cx-T.x)/T.k,v[0],v[0]+v[2]),py=clamp((cy-T.y)/T.k,v[1],v[1]+v[3]);
  T.x=cx-px*T.k;T.y=cy-py*T.k;return T;
}
function applyCity(){var g=$('#cityg');if(g){var sv=$('#citysvg');if(sv)sv.classList.toggle('zin',ui.cityT.k>=2.3);var T=ui.cityT;g.setAttribute('transform','translate('+T.x.toFixed(1)+' '+T.y.toFixed(1)+') scale('+T.k.toFixed(3)+')');}}
function zoomAt(T,p,k2){k2=clamp(k2,.8,5);T.x=p[0]-(p[0]-T.x)*(k2/T.k);T.y=p[1]-(p[1]-T.y)*(k2/T.k);T.k=k2;return clampT(T);}
var cityPtrs={},cityGest=null,citySupp=0;
document.addEventListener('click',function(e){if(Date.now()-citySupp<400){e.stopPropagation();e.preventDefault();}},true);
document.addEventListener('pointerdown',function(e){
  var vp=e.target.closest&&e.target.closest('.cityvp[data-pz]');if(!vp)return;
  if(ui.cityTw){cancelAnimationFrame(ui.cityTw);ui.cityTw=0;}
  if(e.pointerType==='mouse'&&e.button!==0)return;
  cityPtrs[e.pointerId]={x:e.clientX,y:e.clientY};
  var ids=Object.keys(cityPtrs),T=ui.cityT;
  if(ids.length===1) cityGest={mode:'pan',sx:e.clientX,sy:e.clientY,p0:vpoint(e.clientX,e.clientY),T0:{x:T.x,y:T.y,k:T.k},moved:false};
  else if(ids.length===2){var a=cityPtrs[ids[0]],b=cityPtrs[ids[1]];cityGest={mode:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,T0:{x:T.x,y:T.y,k:T.k},mid:vpoint((a.x+b.x)/2,(a.y+b.y)/2),moved:true};}
});
document.addEventListener('pointermove',function(e){
  if(!cityGest||!cityPtrs[e.pointerId])return;
  cityPtrs[e.pointerId]={x:e.clientX,y:e.clientY};
  if(cityGest.mode==='pan'){
    if(!cityGest.moved&&Math.hypot(e.clientX-cityGest.sx,e.clientY-cityGest.sy)<6)return;
    cityGest.moved=true;
    var p=vpoint(e.clientX,e.clientY);
    ui.cityT=clampT({x:cityGest.T0.x+(p[0]-cityGest.p0[0]),y:cityGest.T0.y+(p[1]-cityGest.p0[1]),k:cityGest.T0.k});applyCity();
  } else {
    var ids=Object.keys(cityPtrs);if(ids.length<2)return;
    var a=cityPtrs[ids[0]],b=cityPtrs[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y)||1;
    ui.cityT=zoomAt({x:cityGest.T0.x,y:cityGest.T0.y,k:cityGest.T0.k},cityGest.mid,cityGest.T0.k*d/cityGest.d0);applyCity();
  }
});
function cityEnd(e){
  if(!cityPtrs[e.pointerId])return;
  var wasMoved=cityGest&&cityGest.moved;delete cityPtrs[e.pointerId];
  if(wasMoved) citySupp=Date.now();
  if(!Object.keys(cityPtrs).length) cityGest=null;
  else if(cityGest&&cityGest.mode==='pinch') cityGest=null;
}
document.addEventListener('pointerup',cityEnd);document.addEventListener('pointercancel',cityEnd);
document.addEventListener('wheel',function(e){
  var vp=e.target.closest&&e.target.closest('.cityvp[data-pz]');if(!vp)return;
  if(!ui.cityFull&&!(e.ctrlKey||e.metaKey))return;
  e.preventDefault();
  ui.cityT=zoomAt({x:ui.cityT.x,y:ui.cityT.y,k:ui.cityT.k},vpoint(e.clientX,e.clientY),ui.cityT.k*Math.exp(-e.deltaY*.0018));applyCity();
},{passive:false});
document.addEventListener('toggle',function(e){if(e.target&&e.target.id==='devtools')ui.devOpen=e.target.open;},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ui.prev){ui.prev=null;render();return;}if(e.key==='Escape'&&ui.tour){tourEnd();return;}if(e.key==='Escape'&&ui.cityFull){ui.cityFull=false;render();}});

/* ================= routing ================= */
var memHash='#/';try{memHash=location.hash||'#/';}catch(e){}
var voyGeo=null, lastRendered=null, study=null, ui={trTry:null,trHue:215,voyage:null,cityAuto:true,cityAll:false,cityDist:[],cityTw:0,pkDel:'',tab:'units',q:'',gIdx:{},gMod:'',gUnit:0,goalOpen:'',goalDel:'',goalGaps:false,ver:{},verPick:{},snDel:null,qMod:'',qUnit:0,qFilter:'',qDel:null,todayPick:'',sq:'',smod:'',sIdx:{run:false,done:0,total:0,tried:{}},preset:null,setup:null,dl:null,confirm:null,cityT:{x:0,y:0,k:1},cityFull:false,cityBuild:false,cityVB:null,readyOpen:false,failed:null,restore:null,bk:null,busyImport:false,ilias:{busy:false,items:[],status:'',scanned:false,filter:'todo',skipped:[]}};
var iliasBridge=false, iliasVersion='', iliasRequests={}, CONNECTOR_LATEST='0.4.0', CONNECTOR_MIN_SCAN='0.4.0';
function verNum(v){var p=String(v||'0').split('.');return (+p[0]||0)*1e6+(+p[1]||0)*1e3+(+p[2]||0);}
var READABLE_RX=/\.(pdf|docx|pptx|txt|md|csv|tex|html?|py|java|js|json|sql)$/i,UNREADABLE_RX=/\.(mp4|m4v|mov|mkv|avi|webm|wmv|mpe?g|mp3|m4a|aac|wav|ogg|flac|png|jpe?g|gif|bmp|svg|webp|tiff?|zip|rar|7z|tar|gz|doc|ppt|pps|xls|xlsx|xlsm|ods|odp|odt|exe|dmg|iso|jar|pkt)$/i;
function isMobileDevice(){try{return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900);}catch(e){return false;}}
window.addEventListener('message',function(event){
  if(event.source!==window||event.origin!==location.origin||!event.data||event.data.source!=='booklyn-ilias-extension')return;
  var data=event.data;
  if(data.type==='ready'){iliasBridge=true;iliasVersion=String(data.version||'').slice(0,20);if(route().name==='port')render();return;}
  var request=iliasRequests[data.requestId];if(!request)return;
  clearTimeout(request.timer);delete iliasRequests[data.requestId];request.resolve(data.response||{ok:false,message:_t("No response from ILIAS.")});
});
function iliasRequest(type,details){
  if(!iliasBridge)return Promise.resolve({ok:false,message:_t("Install the Booklyn ILIAS Connector, reload Booklyn, then try again.")});
  return new Promise(function(resolve){
    var id=uid(),timer=setTimeout(function(){delete iliasRequests[id];resolve({ok:false,message:_t("ILIAS took too long to respond. Open ILIAS in a tab, wait for it to load, then try again.")});},type==='fetch'?30000:90000);
    iliasRequests[id]={resolve:resolve,timer:timer};
    window.postMessage(Object.assign({source:'booklyn-app',type:type,requestId:id},details||{}),location.origin);
  });
}
function iliasIn(file){
  var h=state.iliasHash[file.key];
  if(h&&FILES.some(function(f){return f.hash===h;}))return true;
  if(state.iliasImported[file.key]&&!h){var n=String(file.name||'').toLowerCase();return FILES.some(function(f){return String(f.name).toLowerCase()===n;});}
  return false;
}
function iliasCls(file){return iliasIn(file)?'in':state.iliasDismissed[file.key]?'dis':'todo';}
function ckey(name){return String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);}
/* Which module an ILIAS course belongs to: a choice saved earlier, else a module code or keyword in the course name. */
function iliasCourseModule(courseName){
  var sem=curSem();if(!sem||!courseName||courseName==='ILIAS news')return null;
  var saved=state.iliasCourseMap[ckey(courseName)];
  if(saved==='-')return null;
  if(saved){var sm=M(saved);if(sm&&sem.modules.indexOf(sm)>-1)return {m:sm,how:'saved'};}
  var sg=suggest(String(courseName),sem);
  return sg.mod?{m:M(sg.mod),how:'name'}:null;
}
/* 'saved' = you chose it, 'name' = guessed from the course name, 'skip' = you said do not assign, 'open' = nothing known */
function iliasCourseState(c){if(state.iliasCourseMap[ckey(c)]==='-')return 'skip';var r=iliasCourseModule(c);return r?r.how:'open';}
function iliasHint(file){
  var r=iliasCourseModule(file.course);if(!r||!r.m)return null;
  var sg=suggest(String(file.name||'')+' '+String(file.context||''),{modules:[{id:r.m.id,code:r.m.code,kw:'',units:MAXU}]});
  var unit=sg.unit>=1&&sg.unit<=MAXU?sg.unit:0;
  if(unit>r.m.units)ensureUnits(r.m,unit);
  return {mod:r.m.id,unit:unit,why:_t("ILIAS course “")+String(file.course).slice(0,60)+'”'+(unit?_t(" · week ")+unit:_t(" · week not found, please check"))};
}
function iliasSuggest(file){
  var h=iliasHint(file);
  if(h){var m=M(h.mod);return m.code+(h.unit?_t(" · week ")+h.unit:_t(" · week not found"));}
  var sem=curSem();if(!sem)return '';
  var c={modules:sem.modules.map(function(m){return {id:m.id,code:m.code,kw:m.kw,units:MAXU};})};
  var sg=suggest(String(file.name||'')+' '+String(file.context||''),c),m2=sg.mod?M(sg.mod):null;
  return m2?m2.code+(sg.unit?_t(" · week ")+sg.unit:''):'';
}
function iliasCourseNames(){var seen={},out=[];ui.ilias.items.forEach(function(f){var c=f.course;if(!c||c==='ILIAS news'||seen[c])return;seen[c]=1;out.push(c);});return out;}
function iliasMapSelect(c,sem,asking){
  var cur=state.iliasCourseMap[ckey(c)]||'',g=cur?null:iliasCourseModule(c);
  var o='<option value=""'+(cur?'':' selected')+'>'+(asking?_t("Choose a module…"):_t("Automatic (from the course name)")+(g&&g.m?' → '+esc(g.m.code):''))+'</option>';
  o+=sem.modules.map(function(x){return '<option value="'+esc(x.id)+'"'+(cur===x.id?' selected':'')+'>'+esc(x.code+' · '+x.name)+'</option>';}).join('');
  o+='<option value="-"'+(cur==='-'?' selected':'')+'>'+_t("Don't assign to a module")+'</option>';
  return '<label class="f">'+esc(c)+'<select data-c="ilmap" data-k="'+esc(ckey(c))+'">'+o+'</select></label>';
}
function iliasMapHTML(){
  var sem=curSem();if(!sem)return '';
  var all=iliasCourseNames();if(!all.length)return '';
  var open=all.filter(function(c){return iliasCourseState(c)==='open';}),h='';
  if(open.length&&!ui.ilias.mapHide)h+='<div class="notice" role="region" aria-label="'+_t("Match ILIAS courses to modules")+'"><strong>'+_t("Which module is this ILIAS course?")+'</strong><p class="foot">'+_t("Booklyn could not tell from the course name. Choose a module, or “Don't assign to a module” if the course does not belong to any. You can also skip this: Booklyn then guesses from each file name.")+'</p>'
    +open.map(function(c){return iliasMapSelect(c,sem,true);}).join('')+'<div class="row"><button class="btn ghost small" data-a="ilmaplater">'+_t("Ask me later")+'</button></div></div>';
  h+='<details class="foot" id="ilmgr"'+(ui.ilias.mgrOpen?' open':'')+'><summary>'+_t("Courses and modules")+'</summary><p class="foot">'+_t("Each ILIAS course is matched to one of your modules. If Booklyn got one wrong, change it here.")+'</p>'
    +all.map(function(c){return iliasMapSelect(c,sem,false);}).join('')+'<div class="row"><button class="btn ghost small" data-a="ilmapreset">'+_t("Reset all course matches")+'</button></div></details>';
  return h;
}
function ilStepsHTML(){
  var st=[
    _t("Install the Booklyn ILIAS Connector once. You need Edge or Chrome on a computer; it does not work on phones.")+' <a href="/connector/" target="_blank" rel="noopener">'+_t("download and install steps")+'</a>',
    _t("Reload Booklyn so it finds the connector. “Connector ready” then appears below."),
    _t("Open ILIAS in this same browser and sign in with your HSLU account."),
    _t("Come back here and press “Check ILIAS again”. Booklyn lists the files it can read. Nothing is downloaded yet."),
    _t("Booklyn may ask which module an ILIAS course belongs to. Choose one, or skip it: Booklyn then guesses from the file names. You can change it later under “Courses and modules”."),
    _t("Press “Add to Port” on the files you want and dismiss the rest.")];
  return '<details class="steps"'+(iliasBridge?'':' open')+'><summary>'+_t("Step by step")+'</summary><ol>'+st.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol></details>';
}
function iliasCounts(){var c={todo:0,in:0,dis:0};ui.ilias.items.forEach(function(f){c[iliasCls(f)]++;});return c;}

/* ---- ILIAS crawl: runs in Booklyn, the connector only fetches pages with your own ILIAS sign-in ---- */
var IL_ORIGIN='https://elearning.hslu.ch', IL_BASE=IL_ORIGIN+'/ilias/';
var IL_SEEDS=[IL_BASE+'ilias.php?baseClass=ildashboardgui&cmd=show',IL_BASE+'ilias.php?baseClass=ilmembershipoverviewgui',IL_BASE+'ilias.php?baseClass=ildashboardgui&cmd=jumpToMemberships'];
var IL_LIM={pages:260,courses:14,perCourse:20,depth:3,conc:6,budget:100000};
var IL_READ=/^(pdf|docx|pptx|txt|md|csv|tex|html?|py|java|js|json|sql)$/i;
var IL_SKIP=/^(mp4|m4v|mov|mkv|avi|webm|wmv|flv|mpe?g|mp3|m4a|aac|wav|ogg|oga|flac|wma|png|jpe?g|gif|bmp|svg|webp|tiff?|zip|rar|7z|tar|gz|tgz|doc|ppt|pps|xls|xlsx|xlsm|ods|odp|odt|exe|dmg|iso|jar|pkt)$/i;
var IL_HINT=/(?:^|[^a-z])(pdf|docx|pptx|doc|ppt|xlsx|xls|zip|rar|mp4|mov|mkv|avi|webm|mp3|m4a|wav|png|jpe?g|gif|txt|csv)(?![a-z])/i;
var IL_CHROME='nav, header, footer, [role="navigation"], .breadcrumb_wrapper, .il-breadcrumbs, .il-maincontrols, #il_mainmenu, .il-layout-page-header, .ilMainMenu';
function ilExt(n){var m=/\.([a-z0-9]{2,5})$/i.exec(String(n||'').trim());return m?m[1].toLowerCase():'';}
function ilKind(e){return IL_READ.test(e)?'doc':IL_SKIP.test(e)?'skip':'unknown';}
function ilUrl(h,base){try{var u=new URL(h,base||IL_BASE);return u.origin===IL_ORIGIN&&u.pathname.indexOf('/ilias/')===0?u:null;}catch(e){return null;}}
function ilIsFile(u,name){
  var t=u.searchParams.get('target')||'',c=(u.searchParams.get('cmdClass')||'').toLowerCase(),m=(u.searchParams.get('cmd')||'').toLowerCase();
  return /^file_\d+/i.test(t)||c==='ilobjfilegui'||m==='sendfile'||/\.(pdf|docx?|pptx?|xlsx?|zip|txt|csv|png|jpe?g)(?:$|[?#])/i.test(u.href)||/\.(pdf|docx?|pptx?|xlsx?|zip|txt|csv)$/i.test(name);
}
/* A real course / folder / group link. Calendar, member, settings and tool links are NOT containers. */
function ilContainer(u){
  var q=u.searchParams,t=q.get('target')||'',c=(q.get('cmdClass')||'').toLowerCase(),b=(q.get('baseClass')||'').toLowerCase(),m=(q.get('cmd')||'').toLowerCase(),ref=q.get('ref_id')||'';
  var x=/^(crs|fold|grp|cat)_(\d+)$/i.exec(t)||/\/(?:go|goto\.php)\/(crs|fold|grp|cat)\/(\d+)\/?$/i.exec(u.pathname)||/goto_[^_\/]+_(crs|fold|grp|cat)_(\d+)\.html$/i.exec(u.pathname);
  if(x)return {type:x[1].toLowerCase(),id:x[2]};
  var okCmd=/^(|view|render|frameset)$/.test(m);
  x=/^ilobj(course|folder|group|category)gui$/.exec(c);
  if(x&&ref&&okCmd)return {type:{course:'crs',folder:'fold',group:'grp',category:'cat'}[x[1]],id:ref};
  if(b==='ilrepositorygui'&&ref&&(!c||c==='ilrepositorygui')&&okCmd)return {type:'ref',id:ref};
  if(m==='shownews')return {type:'news',id:''};
  return null;
}
function ilFileKey(u,name){
  var t=u.searchParams.get('target'),ref=u.searchParams.get('ref_id'),obj=u.searchParams.get('obj_id'),m=(u.searchParams.get('cmd')||'').toLowerCase();
  if(t&&/^file_\d+/i.test(t))return 'target:'+t.toLowerCase();
  if(ref&&m==='sendfile')return 'target:file_'+ref;
  if(ref)return 'ref:'+ref;
  if(obj)return 'obj:'+obj;
  var rest=[];u.searchParams.forEach(function(v,k){if(!/^(sess|token|auth|phpsessid)/i.test(k))rest.push(k+'='+v);});
  return 'url:'+u.pathname+'?'+rest.sort().join('&')+':'+name;
}
function ilHint(a){
  var box=a.closest('.il-item, .il-std-item, .ilContainerListItem, li, tr, [class*="ListItem"]'),tx=(box&&box.textContent||'').replace(/\s+/g,' ').trim();
  if(!tx||tx.length>500)return '';var m=IL_HINT.exec(tx);return m?m[1].toLowerCase():'';
}
function ilTitle(doc){return ((doc.querySelector('h1')&&doc.querySelector('h1').textContent)||doc.title||'').replace(/\s+/g,' ').trim().slice(0,120);}
function ilShort(h){try{var u=new URL(h);var keep=[];u.searchParams.forEach(function(v,k){if(!/^(sess|token|auth|phpsessid|client_id)/i.test(k))keep.push(k+'='+v);});return u.pathname.replace('/ilias/','')+(keep.length?'?'+keep.join('&'):'');}catch(e){return String(h).slice(0,80);}}
function ilCollect(doc,pageUrl,files,found,ctx,courseName,dump){
  var anchors=doc.querySelectorAll('a[href]'),n=0;
  for(var i=0;i<anchors.length;i++){
    var a=anchors[i];if(a.closest(IL_CHROME))continue;
    var u=ilUrl(a.getAttribute('href'),pageUrl);if(!u)continue;n++;
    var name=(a.getAttribute('title')||a.getAttribute('aria-label')||a.textContent||'').replace(/\s+/g,' ').trim().slice(0,180);
    if(ilIsFile(u,name)){
      if(!name||/^(download|herunterladen|open|öffnen)$/i.test(name))continue;
      var key=ilFileKey(u,name);
      if(!files.has(key)){var ext=ilExt(name)||ilHint(a);files.set(key,{key:key,name:name,url:u.href,openUrl:u.href,context:ctx,course:courseName,ext:ext,kind:ilKind(ext)});}
    }else{var info=ilContainer(u);if(info)found.push({href:u.href,name:name,info:info});else if(dump&&name&&dump.length<70)dump.push(ilShort(u.href)+' "'+name.slice(0,40)+'"');}
  }
  var btns=doc.querySelectorAll('[data-action]');
  for(var j=0;j<btns.length;j++){
    var bu=ilUrl(btns[j].getAttribute('data-action'),pageUrl);
    if(!bu||(bu.searchParams.get('cmd')||'').toLowerCase()!=='sendfile')continue;
    var f=files.get(ilFileKey(bu,''));if(f)f.url=bu.href;
  }
  return n;
}
async function iliasCrawl(){
  var files=new Map(),visited={},courses=[],byKey={},started=Date.now(),pages=0,login=false,blocked=null,timeUp=false,report=[];
  function note(s){if(report.length<500)report.push(s);}
  function progress(){ui.ilias.status=_t("Checking ILIAS… ")+pages+_t(" pages · ")+files.size+_t(" files found so far");if(route().name==='port')render();}
  async function getPage(href){
    var r=await iliasRequest('fetch',{url:href});
    if(r&&r.login)login=true;
    if(r&&!r.ok&&r.code&&!blocked)blocked=r;
    if(!r||!r.ok||typeof r.html!=='string')return null;
    return {url:String(r.url||href),doc:new DOMParser().parseFromString(r.html,'text/html')};
  }
  function addCourse(f){
    var info=f.info;
    if(info.type==='news'){if(byKey.news)return;byKey.news=1;courses.push({key:'news',name:_t("ILIAS news"),queue:[{url:f.href,depth:IL_LIM.depth},
  {q:'What is a persona used for?',o:['To describe a typical user and keep design decisions focused on them','To list the technical requirements','To track the project budget'],a:0,e:'A persona makes the target user concrete so the team designs for real needs.'},
  {q:'A test participant struggles with your prototype. What should the moderator do first?',o:['Explain quickly how it works','Stay quiet and observe','End the session'],a:1,e:'The struggle is the data. Observe and take notes before helping.'}],taken:0,limit:3,pages:0,news:true});return;}
    if(info.type==='cat')return;
    var key=info.type+'_'+info.id,alt='ref_'+info.id;
    if(byKey[key]||byKey[alt]||courses.length>=IL_LIM.courses)return;
    byKey[key]=byKey[alt]=1;
    courses.push({key:key,name:f.name||key,queue:[{url:f.href,depth:0}],taken:0,limit:IL_LIM.perCourse,pages:0});
  }
  async function seeds(list){
    var got=await Promise.all(list.map(async function(h){var u=ilUrl(h);if(!u||visited[u.href])return null;visited[u.href]=1;var p=await getPage(u.href);return p?{h:u.href,p:p}:null;}));
    got.forEach(function(g){
      if(!g)return;pages++;var found=[],dump=[],n=ilCollect(g.p.doc,g.p.url,files,found,ilTitle(g.p.doc)||'ILIAS','',dump);
      note('SEED '+ilShort(g.h)+' -> '+ilShort(g.p.url)+' | "'+ilTitle(g.p.doc)+'" | links:'+n+' | containers: '+(found.filter(function(f){return f.info.type!=='news';}).slice(0,40).map(function(f){return f.info.type+'_'+f.info.id+' "'+f.name.slice(0,40)+'"';}).join(', ')||'none')+(found.some(function(f){return f.info.type==='news';})?' (+news links)':'')+'\n    other links: '+(dump.join(' ; ')||'none'));
      found.forEach(addCourse);
    });
    progress();
  }
  await seeds(IL_SEEDS);
  if(blocked&&!pages)return {ok:false,message:blocked.message||_t("Could not reach ILIAS.")};
  if(!courses.some(function(c){return !c.news;}))note('NO COURSES FOUND on the seed pages');
  var cursor=0;
  while(pages<IL_LIM.pages){
    if(Date.now()-started>IL_LIM.budget){timeUp=true;break;}
    var batch=[],idle=0;
    while(batch.length<IL_LIM.conc&&idle<courses.length&&pages+batch.length<IL_LIM.pages){
      var c=courses[cursor++%courses.length],next=c.queue.length&&c.taken<c.limit?c.queue.shift():null;
      if(!next){idle++;continue;}idle=0;
      var u=ilUrl(next.url);if(!u||visited[u.href])continue;visited[u.href]=1;c.taken++;batch.push({c:c,next:next,u:u});
    }
    if(!batch.length)break;
    var res=await Promise.all(batch.map(async function(b){b.p=await getPage(b.u.href);return b;}));
    res.forEach(function(b){
      if(!b.p)return;pages++;b.c.pages++;
      var title=ilTitle(b.p.doc);if(b.c.pages===1&&title&&!b.c.news)b.c.name=title;
      var ctx=(b.c.name+(title&&title!==b.c.name?' › '+title:'')).slice(0,160),found=[],before=files.size,n=ilCollect(b.p.doc,b.p.url,files,found,ctx,b.c.name);
      var follow=b.next.depth<IL_LIM.depth?found.filter(function(f){return f.info.type!=='news'&&!(f.info.type==='crs'&&'crs_'+f.info.id!==b.c.key&&'ref_'+f.info.id!==b.c.key);}).slice(0,20):[];
      follow.forEach(function(f){b.c.queue.push({url:f.href,depth:b.next.depth+1});});
      note('['+b.c.name.slice(0,30)+'] d'+b.next.depth+' '+ilShort(b.p.url)+' | "'+title+'" | links:'+n+' | +files:'+(files.size-before)+' | follow:'+follow.length);
    });
    progress();
  }
  if(login&&!pages)return {ok:false,code:'login',message:_t("Sign in to ILIAS, then scan again.")};
  var all=Array.from(files.values());
  var keep=all.filter(function(f){return f.kind!=='skip';}).slice(0,500);
  var skipped=all.filter(function(f){return f.kind==='skip';}).slice(0,300).map(function(f){return {key:f.key,name:f.name,ext:f.ext,openUrl:f.openUrl,context:f.context};});
  var summary=courses.filter(function(c){return !c.news;}).map(function(c){return {name:c.name,pages:c.pages,
    files:all.filter(function(f){return f.course===c.name&&f.kind!=='skip';}).length,skipped:all.filter(function(f){return f.course===c.name&&f.kind==='skip';}).length,more:c.queue.length>0&&c.taken>=c.limit};});
  return {ok:true,files:keep,skipped:skipped,pages:pages,courses:summary,report:report.join('\n').slice(0,40000),limited:timeUp||pages>=IL_LIM.pages||summary.some(function(c){return c.more;})};
}
async function scanIlias(){
  if(iliasBridge&&verNum(iliasVersion)<verNum(CONNECTOR_MIN_SCAN)){ui.ilias.status=_t("Booklyn needs connector v")+CONNECTOR_MIN_SCAN+_t(" or newer (yours is v")+(iliasVersion||'?')+_t("). Download it again from the Connector page, extract it over your old connector folder, then press the reload arrow on edge://extensions. After this version, scan improvements arrive with Booklyn itself, so you will rarely need to do it again.");render();return;}
  ui.ilias.busy=true;ui.ilias.mapHide=false;ui.ilias.status=_t("Checking ILIAS…");render();
  var result=await iliasCrawl();
  ui.ilias.busy=false;ui.ilias.scanned=true;
  if(!result.ok){ui.ilias.status=result.message||_t("Could not check ILIAS.");render();return;}
  var discovered=0;
  var rawFiles=(result.files||[]).filter(function(f){return f&&f.key&&f.name;});
  ui.ilias.skipped=(result.skipped||[]).filter(function(f){return f&&f.key&&f.name;}).slice(0,200);
  rawFiles=rawFiles.filter(function(f){if(UNREADABLE_RX.test(String(f.name))&&!READABLE_RX.test(String(f.name))){ui.ilias.skipped.push({key:f.key,name:f.name,ext:'',openUrl:f.openUrl||f.url,context:f.context});return false;}return true;});
  ui.ilias.items=rawFiles.map(function(file){
    file.isNew=!state.iliasKnown[file.key];if(file.isNew)discovered++;
    state.iliasKnown[file.key]=Date.now();return file;
  });
  ui.ilias.report=String(result.report||'');
  ui.ilias.courses=(result.courses||[]).slice(0,30).map(function(x){return {name:String(x.name||'').slice(0,80),pages:+x.pages||0,files:+x.files||0,skipped:+x.skipped||0,more:!!x.more};});
  state.iliasLast=Date.now();save();
  var c=iliasCounts();
  ui.ilias.status=ui.ilias.items.length+_t(" readable files found on ILIAS · ")+c.todo+_t(" to add · ")+c.in+_t(" already in Booklyn · ")+c.dis+_t(" dismissed")+(ui.ilias.skipped.length?' · '+ui.ilias.skipped.length+_t(" skipped (video, audio, images, zips, old Office formats)"):'')+'.';
  if(!ui.ilias.items.length)ui.ilias.status=_t("No readable files found on the scanned ILIAS pages")+(ui.ilias.skipped.length?' ('+ui.ilias.skipped.length+_t(" unreadable files were skipped)."):'.');
  if(result.limited)ui.ilias.status+=_t(" The scan stopped early (page or time limit), so some files may be missing.");
  ui.ilias.filter=c.todo?'todo':(c.in?'in':'all');
  render();
}
async function importIlias(key,batch){
  var file=ui.ilias.items.filter(function(item){return item.key===key;})[0];if(!file)return 'fail';
  if(!batch){ui.ilias.busy=true;ui.ilias.status=_t("Downloading ")+file.name+'…';render();}
  var result=await iliasRequest('download',{url:file.url,name:file.name}),out='fail';
  if(!result.ok){if(result.skipped){out='skip';state.iliasDismissed[key]=Date.now();save();}if(!batch)ui.ilias.status=result.message||_t("Could not download this file.");}
  else{
    try{
      var binary=atob(result.base64),bytes=new Uint8Array(binary.length);
      for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
      var added=await addFiles([new File([bytes],result.name||file.name,{type:result.mime||'application/octet-stream'})],null,true,iliasHint(file));
      if(added&&(added.added||added.dups)){
        state.iliasImported[key]=Date.now();if(added.hashes&&added.hashes[0])state.iliasHash[key]=added.hashes[0];
        delete state.iliasDismissed[key];save();out=added.added?'added':'dup';
      }
      if(!batch)ui.ilias.status=out==='added'?_t("File added to the Port for review."):out==='dup'?_t("This content is already in Booklyn, so nothing was duplicated."):(added&&added.failed?_t("Could not save the file on this device. It stays on ILIAS, and you can retry it from the Port."):_t("Could not add the file."));
    }catch(error){if(!batch)ui.ilias.status=_t("Could not read the downloaded file.");}
  }
  if(!batch){ui.ilias.busy=false;render();}
  return out;
}
async function importAllIlias(){
  var todo=ui.ilias.items.filter(function(f){return iliasCls(f)==='todo';});if(!todo.length)return;
  ui.ilias.busy=true;var n={added:0,dup:0,fail:0,skip:0};
  for(var i=0;i<todo.length;i++){
    ui.ilias.status=_t("Adding ")+(i+1)+_t(" of ")+todo.length+': '+todo[i].name;render();
    var r=await importIlias(todo[i].key,true);n[r]++;
  }
  ui.ilias.busy=false;
  ui.ilias.status=n.added+_t(" added to the Port")+(n.dup?' · '+n.dup+_t(" were identical to files you already have"):'')+(n.skip?' · '+n.skip+_t(" skipped because Booklyn cannot read them"):'')+(n.fail?' · '+n.fail+_t(" could not be downloaded (for example over 12 MB)"):'')+'.';
  go('#/port');
}
function iliasCoursesHTML(){
  var cs=ui.ilias.courses||[],rb=ui.ilias.report?("<button class=\"btn ghost small\" data-a=\"ilreport\">"+_t("Copy scan report")+"</button>"):'';
  if(!cs.length)return ui.ilias.scanned?("<div class=\"row\"><span class=\"foot\">"+_t("No courses were found on your ILIAS dashboard.")+"</span>")+rb+'</div>':'';
  return '<details class="foot"><summary>'+cs.length+(_t(" courses scanned")+"</summary><div class=\"row\">")+rb+'</div><ul class="list">'+cs.map(function(x){
    return '<li class="item"><div class="grow"><div class="t">'+esc(x.name||_t("Course"))+'</div><div class="s">'+x.files+_pl(x.files,' readable file',' readable files')+(x.skipped?' · '+x.skipped+_t(" skipped"):'')+' · '+x.pages+_pl(x.pages,' page checked',' pages checked')+(x.more?_t(" · more pages not checked"):'')+(!x.files&&!x.skipped?_t(" · nothing found here (the content may be in a learning module, wiki or video page)"):'')+'</div></div></li>';
  }).join('')+'</ul></details>';
}
function iliasListHTML(){
  var c=iliasCounts(),f=ui.ilias.filter||'todo',LAB={todo:_t("To add"),in:_t("Already in Booklyn"),dis:_t("Dismissed"),skip:_t("Not readable"),all:_t("All readable")},CNT={todo:c.todo,in:c.in,dis:c.dis,skip:(ui.ilias.skipped||[]).length,all:ui.ilias.items.length};
  var h=iliasCoursesHTML()+iliasMapHTML()+("<div class=\"row tight\" role=\"group\" aria-label=\""+_t("Filter ILIAS files")+"\">")+['todo','in','dis','skip','all'].map(function(k){return '<button class="chip fchip" data-a="ilfilter" data-f="'+k+'" aria-pressed="'+(f===k)+'">'+LAB[k]+' · '+CNT[k]+'</button>';}).join('')+'</div>';
  if(c.todo)h+='<div class="row"><button class="btn small" data-a="iliasall" '+(ui.ilias.busy?'disabled':'')+(">"+_t("Add all "))+c.todo+(_t(" to the Port")+"</button><span class=\"foot\">"+_t("Dismiss what you do not need first.")+"</span></div>");
  if(f==='skip'){
    var sk=ui.ilias.skipped||[];
    if(!sk.length)return h+("<p class=\"foot\">"+_t("Nothing was skipped.")+"</p>");
    return h+("<p class=\"foot\">"+_t("Booklyn cannot make questions from videos, audio, images, zips, spreadsheets or old Office files, so these are not offered for import.")+"</p><ul class=\"list\">")+sk.slice(0,150).map(function(file){return '<li class="item"><div class="grow"><div class="t">'+esc(file.name)+(file.ext?' <span class="chip">.'+esc(file.ext)+'</span>':'')+'</div><div class="s">'+esc(file.context||'ILIAS')+'</div></div><div class="row tight"><a class="btn ghost small" href="'+esc(safeUrl(file.openUrl||file.url))+("\" target=\"_blank\" rel=\"noopener noreferrer\">"+_t("Open ↗")+"</a></div></li>");}).join('')+'</ul>';
  }
  var rows=ui.ilias.items.filter(function(x){return f==='all'||iliasCls(x)===f;});
  if(!rows.length)return h+("<p class=\"foot\">"+_t("Nothing in this list.")+"</p>");
  h+='<ul class="list">'+rows.slice(0,150).map(function(file){
    var k=iliasCls(file),sg=iliasSuggest(file);
    return '<li class="item"><div class="grow"><div class="t">'+esc(file.name)+(file.isNew?(" <span class=\"chip\">"+_t("New")+"</span>"):'')+(k==='in'?(" <span class=\"chip s-lit\">"+_t("In Booklyn")+"</span>"):k==='dis'?(" <span class=\"chip\">"+_t("Dismissed")+"</span>"):'')+'</div><div class="s">'+esc(file.context||'ILIAS')+(sg&&k!=='in'?_t(" · looks like ")+esc(sg):'')+'</div></div><div class="row tight">'
      +(k==='todo'?'<button class="btn small" data-a="iliasimport" data-key="'+esc(file.key)+'" '+(ui.ilias.busy?'disabled':'')+(">"+_t("Add to Port")+"</button><button class=\"btn ghost small\" data-a=\"ildismiss\" data-key=\"")+esc(file.key)+("\">"+_t("Dismiss")+"</button>"):'')
      +(k==='dis'?'<button class="btn ghost small" data-a="ilrestore" data-key="'+esc(file.key)+("\">"+_t("Restore")+"</button>"):'')
      +'<a class="btn ghost small" href="'+esc(safeUrl(file.openUrl||file.url))+("\" target=\"_blank\" rel=\"noopener noreferrer\">"+_t("Open ↗")+"</a></div></li>");}).join('')+'</ul>'+(rows.length>150?("<p class=\"foot\">"+_t("Showing the first 150 of "))+rows.length+(_t(". Dismiss or add some to see the rest.")+"</p>"):'');
  return h;
}
function safeUrl(u){try{var x=new URL(String(u||''),location.href);return /^https:$/.test(x.protocol)&&/(^|\.)hslu\.ch$/.test(x.hostname)?x.href:'#';}catch(e){return '#';}}
function cur(){return memHash;}
function go(to){memHash=to;ui.cityFull=false;try{if(location.hash!==to)location.hash=to;}catch(e){}render(true);}
function route(){
  var p=cur().replace(/^#\/?/,'').split('/').filter(Boolean);
  if(!p.length) return {name:'campus'};
  if(p[0]==='port') return {name:'port'};
  if(p[0]==='deadlines') return {name:'deadlines'};
  if(p[0]==='settings') return {name:'settings'};
  if(p[0]==='shop') return {name:'shop'};
  if(p[0]==='coins') return {name:'coins'};
  if(p[0]==='plan') return {name:'plan'};
  if(p[0]==='search') return {name:'search'};
  if(p[0]==='today') return {name:'today'};
  if(p[0]==='questions') return {name:'questions'};
  if(p[0]==='goals') return {name:'goals'};
  if(p[0]==='account') return {name:'account'};
  if(p[0]==='file'){var ff=fileById(p[1]);return ff?{name:'file',f:ff}:{name:'campus'};}
  if(p[0]==='read'){var rf0=fileById(p[1]);return rf0&&rf0.status==='imported'?{name:'read',f:rf0,n:+p[2]||0}:{name:'campus'};}
  if(p[0]==='setup') return {name:'setup',mode:p[1]==='module'?'module':''};
  if(p[0]==='m'){
    var m=M(p[1]); if(!m) return {name:'campus'};
    if(p[2]==='final') return {name:'final',m:m};
    var u=+p[2];
    if(u>=1&&u<=m.units) return p[3]==='study'?{name:'study',m:m,u:u}:{name:'unit',m:m,u:u};
    return {name:'module',m:m};
  }
  return {name:'campus'};
}

/* ================= views ================= */
/* Flags are drawn as inline SVG, so they look the same on every device (Windows does not draw flag emoji). */
var FLAGS={
 en:'<svg viewBox="0 0 60 40" aria-hidden="true" focusable="false"><rect width="60" height="40" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#C8102E" stroke-width="7"/></svg>',
 de:'<svg viewBox="0 0 60 40" aria-hidden="true" focusable="false"><rect width="60" height="40" fill="#DD0000"/><rect width="60" height="13.4" fill="#000"/><rect y="26.6" width="60" height="13.4" fill="#FFCE00"/></svg>',
 es:'<svg viewBox="0 0 60 40" aria-hidden="true" focusable="false"><rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/></svg>',
 fr:'<svg viewBox="0 0 60 40" aria-hidden="true" focusable="false"><rect width="60" height="40" fill="#fff"/><rect width="20" height="40" fill="#0055A4"/><rect x="40" width="20" height="40" fill="#EF4135"/></svg>'
};
function langBar(){
  return '<div class="langbar" role="group" aria-label="'+esc(_t('Language'))+'">'+LANGS.map(function(l){
    return '<button type="button" class="langbtn" data-a="lang" data-l="'+l[0]+'" lang="'+l[0]+'" aria-pressed="'+(getLang()===l[0])+'" aria-label="'+esc(l[1])+'" title="'+esc(l[1])+'">'+(FLAGS[l[0]]||'')+'<span>'+l[0].toUpperCase()+'</span></button>';}).join('')+'</div>';
}
function foot(){return ("<p class=\"disclaimer\">"+_t("Unofficial student project, not affiliated with HSLU. Your files stay on this device. Your progress stays here too unless you turn on sync. No ads, no tracking. ")+"<a href=\"/privacy/\">"+_t("Privacy")+"</a> · <a href=\"/terms/\">"+_t("Terms")+"</a> · <a href=\"/imprint/\">"+_t("Imprint")+"</a> · <a href=\"/\">"+_t("About Booklyn")+"</a></p>");}

function vWelcome(){
  return ("<section class=\"hero\"><p class=\"eyebrow\">"+_t("Welcome")+"</p><h1 tabindex=\"-1\" id=\"h1\">Booklyn</h1><p class=\"motto\">"+_t("Keep your lights on.")+"</p>")
   +cityBox(sampleMods(),{interactive:false,build:true,scene:'park',label:_t("A sample district")})+("<p class=\"foot\">"+_t("A sample district. Yours builds itself as you add your modules.")+"</p>")
   +("<p class=\"lede\">"+_t("A study app for students that turns each week’s course material into a city you light up as you learn, so you always know what to study next.")+"</p>")
   +("<div class=\"row\"><button class=\"btn\" data-a=\"newsem\">"+_t("Build my first semester")+"</button><button class=\"btn ghost\" data-a=\"demo\">"+_t("Try the demo")+"</button></div></section>")
   +("<section class=\"card stack\"><h3>"+_t("How it works")+"</h3><p class=\"lede\">"+_t("Your degree is a city. A semester is a district, a module is a building and each teaching unit is a floor. Add your files, study a unit, pass the short check, and the light goes on.")+"</p></section>")+foot();
}

function vCampus(){
  var sem=curSem(); if(!sem) return vWelcome();
  var n=nextUp(sem),p=pending().length,t=totals(sem),pct=t.t?Math.round(t.l/t.t*100):0;
  var ups=semDeadlines(sem).filter(function(d){return !state.tasksDone[d.id]&&daysTo(d)>=0;}).sort(function(a,b){return pdate(a.date)-pdate(b.date);}).slice(0,3);
  var h=(SYNC.conflict?("<div class=\"notice warn stack\"><p style=\"margin:0\"><strong>"+_t("Your cloud copy and this device differ.")+"</strong>"+_t(" Open Settings to choose which one to keep.")+"</p><div class=\"row\"><button class=\"btn small\" data-a=\"go\" data-to=\"#/settings\">"+_t("Open Settings")+"</button></div></div>"):'')+(backupDue()?("<div class=\"notice stack\"><p style=\"margin:0\"><strong>"+_t("Protect your work.")+"</strong> ")+(state.lastBackup?_t("Your last backup is more than a week old."):_t("You have no backup yet."))+(_t(" If you clear this browser’s data, your semesters and progress are gone.")+"</p><div class=\"row\"><button class=\"btn small\" data-a=\"dlbackup\">"+_t("Download backup")+"</button><button class=\"btn small ghost\" data-a=\"snoozebk\">"+_t("Remind me in 3 days")+"</button></div></div>"):'')+("<header class=\"stack\"><div class=\"sem\"><p class=\"eyebrow\">"+_t("Week "))+weekNo(sem)+' · '+fmt(new Date())+'</p></div>'
   +("<div class=\"sem\"><label class=\"sr\" for=\"semsel\">"+_t("Semester")+"</label><select id=\"semsel\" data-c=\"sem\">")+state.sems.map(function(s){return '<option value="'+s.id+'"'+(s.id===sem.id?' selected':'')+'>'+esc(s.name)+(s.finished?_t(" (finished)"):'')+'</option>';}).join('')+("<option value=\"__new\">"+_t("＋ New semester…")+"</option></select></div>")
   +'<h1 tabindex="-1" id="h1">'+(state.name?_t("Hello, ")+esc(state.name):_t("Keep your lights on"))+'</h1>'
   +("<p class=\"lede\">"+_t("Tap a building to open its weeks, or search for a module.")+"</p></header>");
  var bld=ui.cityBuild;if(bld)setTimeout(function(){ui.cityBuild=false;},4500);
  var dls=state.sems.length>1?state.sems.map(function(x){return {id:x.id,name:x.name,mods:cityMods(x),active:x.id===sem.id};}):null;
  h+=quickBarHTML(sem);
  h+=cityBox(cityMods(sem),{interactive:true,build:bld,full:ui.cityFull,title:sem.name,coins:state.coins,rent:rentPerDay(),districts:dls,traffic:true});
  h+=cityKeyHTML(sem);
  h+=onboardHTML(sem);
  var due0=planDueNow();if(due0)h+='<section class="card row between"><div><h3>'+due0+_pl(due0,' thing needs you today',' things need you today')+'</h3><p class="foot" style="margin:0">'+_t("Deadlines, questions and review reminders that are due or overdue.")+'</p></div><button class="btn" data-a="go" data-to="#/plan">'+_t("Open the plan")+'</button></section>';
  if(dls)h+='<div class="row cityrow"><button class="btn small ghost" data-a="cityall" aria-pressed="'+(ui.cityAll?'true':'false')+'">'+(ui.cityAll?_t("Focus on this semester"):_t("See all semesters"))+'</button></div>';
  if(n) h+=("<section class=\"card accent stack\"><p class=\"eyebrow\">"+_t("Next up")+"</p><h2>")+esc(n.m.code)+' · '+esc(n.m.titles[n.u-1])+'</h2><p class="lede">'+esc(n.why)+'</p><div class="row"><button class="btn light" data-a="go" data-to="#/m/'+n.m.id+'/'+n.u+("/study\">"+_t("Start block")+"</button><button class=\"btn ghost\" data-a=\"go\" data-to=\"#/m/")+n.m.id+'/'+n.u+("\">"+_t("Open unit")+"</button><button class=\"btn ghost\" data-a=\"go\" data-to=\"#/today\">"+_t("Study today")+"</button></div></section>");
  else if(state.onb&&!pending().length&&!FILES.some(function(f){return f.sem===sem.id;})&&!sem.demo) h+=("<section class=\"card stack\"><h3>"+_t("Add your first files")+"</h3><p class=\"lede\">"+_t("Drop your slides and scripts into the Port. Booklyn suggests where each one belongs.")+"</p><div class=\"row\"><button class=\"btn\" data-a=\"go\" data-to=\"#/port\">"+_t("Open the Port")+"</button></div></section>");
  h+=qCardHTML(sem,3);
  h+=goalCardHTML(sem);
  if(p) h+='<section class="card row between"><div><h3>'+p+_pl(p,' file waiting in the Port',' files waiting in the Port')+("</h3><p class=\"lede\">"+_t("Review where they belong, then import.")+"</p></div><button class=\"btn\" data-a=\"go\" data-to=\"#/port\">"+_t("Review")+"</button></section>");
  if(ups.length) h+=("<section class=\"stack\"><div class=\"row between\"><h2>"+_t("Coming up")+"</h2><button class=\"link\" data-a=\"go\" data-to=\"#/deadlines\">"+_t("All deadlines")+"</button></div><ul class=\"list\">")
   +ups.map(function(d){var m=d.mod?M(d.mod):null;return '<li><div class="item"><span class="floor" style="--h:'+(m?m.h:0)+'">'+(m?esc(m.code.slice(0,2)):'•')+'</span><div class="grow"><div class="t">'+esc(d.title)+'</div><div class="s">'+(m?esc(m.code)+' · ':'')+fmt(d.date)+'</div></div><span class="chip">'+rel(d)+'</span></div></li>';}).join('')+'</ul></section>';
  h+=foot();
  return h;
}

/* ----- where a file goes: shown while it waits, after the import, and on every file so it can be moved at any time ----- */
function destLabel(f){
  var m=f.mod?M(f.mod):null;
  if(!m)return '<span class="chip warn">'+_t("No module chosen yet")+'</span>';
  var sm=semOf(m.id),t=m.titles[f.unit-1]||'',def=UL(m)+f.unit;
  return (sm?esc(sm.name)+' › ':'')+'<strong>'+esc(m.code)+'</strong> · '+esc(m.name)+' › '+esc(def)+(t&&t!==def?' · '+esc(t):'');
}
function destSelects(f){
  var sm=(f.sem&&state.sems.filter(function(s){return s.id===f.sem;})[0])||(f.mod&&semOf(f.mod))||curSem(),m=f.mod?M(f.mod):null,N=m?m.units:14;
  if(!sm)return '';
  return '<div class="sel"><label class="sr" for="m-'+f.id+'">'+esc(_t("Module for ")+f.name)+'</label><select id="m-'+f.id+'" data-c="mod"><option value="">'+_t("Choose a module…")+'</option>'
   +sm.modules.map(function(x){return '<option value="'+x.id+'"'+(x.id===f.mod?' selected':'')+'>'+esc(x.code)+' · '+esc(x.name)+'</option>';}).join('')+'</select>'
   +'<label class="sr" for="u-'+f.id+'">'+esc(_t("Unit for ")+f.name)+'</label><select id="u-'+f.id+'" data-c="unit">'
   +Array.apply(null,{length:N}).map(function(_,i){return '<option value="'+(i+1)+'"'+(i+1===f.unit?' selected':'')+'>'+esc(UL(f.mod)+(i+1))+'</option>';}).join('')+'</select></div>';
}
/* after an import: every file with its destination, and a way to put it somewhere else */
function importedReviewHTML(){
  var rows=state.lastImport.map(fileById).filter(function(f){return f&&f.status==='imported';}).slice(0,80);
  if(!rows.length)return '';
  return '<details class="stack" style="margin-top:6px"'+(ui.reviewOpen?' open':'')+'><summary>'+_t("Check where each file went")+'</summary><p class="foot">'+_t("Wrong place? Pick another module or week. The file moves right away, and its notes and questions stay attached.")+'</p><ul class="list">'
   +rows.map(function(f){return '<li><div class="pfile" data-f="'+f.id+'"><div class="t" style="font-weight:600;overflow-wrap:anywhere">'+esc(f.path||f.name)+'</div><div class="dest foot">'+_t("Now in: ")+destLabel(f)+'</div>'+destSelects(f)+'</div></li>';}).join('')+'</ul></details>';
}
/* what is waiting, grouped by place, so the student sees the result before importing */
function readySummaryHTML(ready){
  var by={};ready.forEach(function(f){var k=f.mod+':'+f.unit;by[k]=(by[k]||0)+1;});
  var keys=Object.keys(by).sort(function(a,b){var pa=a.split(':'),pb=b.split(':'),ma=M(pa[0]),mb=M(pb[0]);return (String(ma&&ma.code).localeCompare(String(mb&&mb.code)))||(+pa[1]-+pb[1]);});
  if(!keys.length)return '';
  return '<ul class="destsum">'+keys.slice(0,40).map(function(k){var p=k.split(':'),m=M(p[0]);return m?'<li><span class="chip">'+esc(m.code)+' · '+esc(UL(m)+p[1])+'</span> <span class="foot">'+by[k]+_pl(by[k],' file',' files')+'</span></li>':'';}).join('')+'</ul>';
}
function moduleEditHTML(m){
  function fld(label,key,val,max,hint){return '<label class="f">'+label+'<input type="text" data-c="medit" data-m="'+m.id+'" data-f="'+key+'" value="'+esc(val)+'" maxlength="'+max+'">'+(hint?'<span class="hint">'+hint+'</span>':'')+'</label>';}
  return '<details class="card"'+(ui.modEdit===m.id?' open':'')+'><summary><h3 style="display:inline">'+_t("Module details")+'</h3></summary><div class="stack" style="margin-top:10px">'
   +fld(_t("Module name"),'name',m.name,60,'')+fld(_t("Short code"),'code',m.code,8,_t("The label on the building."))
   +fld(_t("Words that help sort files"),'kw',m.kw||'',400,_t("Comma separated. Optional."))
   +'<p class="foot" style="margin:0">'+_t("Saved when you leave the field. Your files, notes and lights stay as they are.")+'</p></div></details>';
}

/* ----- preview a waiting file, then import it or discard it ----- */
async function openPreview(id){
  var f=fileById(id);if(!f)return;
  var p=ui.prev={id:id,busy:true,imgs:[],parts:[],pages:0,note:'',discard:false};
  render();
  try{
    var blob=await dbBlob(id),name=String(f.name||'').toLowerCase();
    if(!blob)p.note=_t("This file is missing from storage.");
    else if(/\.pdf$/.test(name)){
      if(!window.pdfjsLib)await loadScript('vendor/pdf.min.js');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js';
      var doc=await window.pdfjsLib.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false,enableXfa:false}).promise;
      p.pages=doc.numPages;
      for(var i=1;i<=Math.min(3,doc.numPages);i++){
        var pg=await doc.getPage(i),v1=pg.getViewport({scale:1}),v2=pg.getViewport({scale:Math.min(1.6,560/v1.width)}),cv=document.createElement('canvas');
        cv.width=Math.ceil(v2.width);cv.height=Math.ceil(v2.height);
        await pg.render({canvasContext:cv.getContext('2d'),viewport:v2}).promise;
        p.imgs.push(cv.toDataURL('image/jpeg',.72));
      }
    }
    else if(/\.(png|jpe?g|gif|webp)$/.test(name)&&blob.size<6e6){
      p.imgs.push(await new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result);};r.onerror=rej;r.readAsDataURL(blob);}));
    }
    else if(/\.(docx|pptx)$/.test(name)){
      var t=await officeText(blob,name),slides=/\.pptx$/.test(name);
      p.parts=(slides?t.split('\f'):[t]).map(function(x){return x.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();}).filter(Boolean).slice(0,slides?6:1).map(function(x){return x.slice(0,slides?500:2500);});
      p.pages=slides?t.split('\f').length:0;p.slides=slides;
      if(!p.parts.length)p.note=_t("No readable text was found in this file.");
    }
    else if(/\.(txt|md|csv|tex|html?|py|java|js|json|sql)$/.test(name)){p.parts=[(await blob.slice(0,6000).text()).trim().slice(0,2500)];if(!p.parts[0])p.note=_t("This file is empty.");}
    else p.note=_t("There is no preview for this kind of file. You can still import it or discard it.");
  }catch(e){p.note=_t("Could not read this file for a preview.");}
  p.busy=false;
  if(ui.prev===p)render();
}
function prevHTML(){
  var p=ui.prev;if(!p)return '';
  var f=fileById(p.id);if(!f||f.status==='imported'){ui.prev=null;return '';}
  var can=!!(f.mod&&f.unit&&!f.dup)&&!ui.busyImport,body='';
  if(p.busy)body='<p class="lede" role="status">'+_t("Loading the preview…")+'</p>';
  else{
    if(p.imgs.length)body+='<div class="pvimgs">'+p.imgs.map(function(u,i){return '<img src="'+u+'" alt="'+esc(_t("Page ")+(i+1))+'">';}).join('')+'</div>'+(p.pages>p.imgs.length?'<p class="foot">'+_t("Showing the first ")+p.imgs.length+_t(" of ")+p.pages+_t(" pages.")+'</p>':'');
    if(p.parts.length)body+=p.parts.map(function(x,i){return '<div class="pvtxt">'+(p.slides?'<p class="eyebrow">'+esc(_t("Slide ")+(i+1))+'</p>':'')+'<pre>'+esc(x)+'</pre></div>';}).join('')+(p.slides&&p.pages>p.parts.length?'<p class="foot">'+_t("Showing the first ")+p.parts.length+_t(" of ")+p.pages+_t(" slides.")+'</p>':'');
    if(p.note)body+='<p class="lede">'+esc(p.note)+'</p>';
  }
  var act=p.discard
    ?'<p class="foot" role="alert" style="margin:0">'+_t("Discard this file? Its stored copy and details are removed from this device. This cannot be undone.")+'</p><div class="row"><button class="btn danger" data-a="prevdiscyes">'+_t("Yes, discard it")+'</button><button class="btn ghost" data-a="prevdiscno">'+_t("Cancel")+'</button></div>'
    :'<div class="row"><button class="btn" data-a="previmp"'+(can?'':' disabled')+'>'+_t("Import this file")+'</button><button class="btn ghost danger" data-a="prevdisc">'+_t("Discard")+'</button><button class="btn ghost" data-a="prevclose">'+_t("Decide later")+'</button></div>'
     +(f.dup?'<p class="foot">'+_t("This file is a copy of one you already have. Discard it, or close and use the other copy.")+'</p>':!f.mod||!f.unit?'<p class="foot">'+_t("Choose a module and week for this file first.")+'</p>':'');
  return '<div class="pvback" data-a="prevclose"></div><section class="pv" role="dialog" aria-modal="true" aria-labelledby="pvt"><div class="row between"><div style="min-width:0"><p class="eyebrow">'+_t("Preview")+'</p><h2 id="pvt" style="overflow-wrap:anywhere">'+esc(f.path||f.name)+'</h2><p class="foot" style="margin:0">'+size(f.size)+' · '+_t("Goes to: ")+destLabel(f)+'</p></div><button class="btn ghost small" data-a="prevclose" aria-label="'+esc(_t("Close the preview"))+'">×</button></div><div class="pvbody">'+body+'</div><div class="pvact stack">'+act+'</div></section>';
}
async function previewImport(){
  var p=ui.prev,f=p&&fileById(p.id);
  if(!f||!f.mod||!f.unit||f.dup||ui.busyImport)return;
  ui.busyImport=true;render();
  var r=await IM.commitPatch(fileStore,[f],function(){return {status:'imported',include:true,confirmed:true};});
  ui.busyImport=false;
  if(!r.ok){render();toast(_t("Import failed. ")+ST.explainStorageError(r.error)+_t(" Your files are still waiting in the Port. Try again."));return;}
  ui.prev=null;state.lastImport=r.changed;save();render(true);toast(r.changed.length+_pl(r.changed.length,' file',' files')+_t(" imported. Your floors are ready."));
}
function pendingRow(f){
  var sem=curSem(),m=f.mod?M(f.mod):null,N=m?m.units:14,held=f.flag&&!f.confirmed;
  return '<li><div class="pfile'+(held?' flag':'')+(f.include?'':' off')+'" data-f="'+f.id+'"><div class="top"><input type="checkbox" data-c="inc" '+(f.include?'checked':'')+(" aria-label=\""+_t("Include "))+esc(f.name)+'"><div class="grow" style="min-width:0"><div class="t" style="font-weight:600;overflow-wrap:anywhere">'+esc(f.path||f.name)+'</div><div class="s" style="font-size:.85rem;color:var(--muted)">'+size(f.size)+' · '+esc(f.why||'')+'</div></div>'
   +(f.dup?("<span class=\"chip warn\">"+_t("Duplicate")+"</span>"):(held?("<span class=\"chip warn\">"+_t("Check this")+"</span>"):''))+'</div>'
   +'<div class="dest foot">'+_t("Goes to: ")+destLabel(f)+'</div>'
   +'<div class="sel"><label class="sr" for="m-'+f.id+("\">"+_t("Module for "))+esc(f.name)+'</label><select id="m-'+f.id+("\" data-c=\"mod\"><option value=\"\">"+_t("Choose a module…")+"</option>")
   +sem.modules.map(function(x){return '<option value="'+x.id+'"'+(x.id===f.mod?' selected':'')+'>'+esc(x.code)+' · '+esc(x.name)+'</option>';}).join('')+'</select>'
   +'<label class="sr" for="u-'+f.id+("\">"+_t("Unit for "))+esc(f.name)+'</label><select id="u-'+f.id+'" data-c="unit">'
   +Array.apply(null,{length:N}).map(function(_,i){return '<option value="'+(i+1)+'"'+(i+1===f.unit?' selected':'')+(">"+UL(f.mod))+(i+1)+'</option>';}).join('')+'</select></div>'
   +'<div class="row tight"><button class="btn small" data-a="prev" data-id="'+f.id+'">'+_t("Preview")+'</button>'+(held&&!f.dup&&f.mod?'<button class="btn small ghost" data-a="confirm" data-id="'+f.id+'">'+_t("Looks right")+'</button>':'')+'</div>'
   +(held&&!f.dup&&!f.mod?("<p class=\"foot\">"+_t("Choose a module to continue.")+"</p>"):'')+verPendingHTML(f)+portRowTools(f)+'</div></li>';
}
/* ----- deleting files that wait in the Port (pending only; imported files are never touched) ----- */
function portBusy(){return !!(ui.busyImport||busyAdd||ui.portBusy);}
function portRowTools(f){
  var d=ui.portDel&&ui.portDel.kind==='one'&&ui.portDel.ids[0]===f.id,off=portBusy()?' disabled':'';
  var h='<div class="pmanage">';
  if(d){
    h+='<p class="foot" role="alert" style="margin:0">'+_t("Delete this file from the Port? Its stored content and details are removed from this device. This cannot be undone.")+'</p>'
      +'<div class="row tight"><button class="btn small danger" data-a="pdelyes"'+off+'>'+_t("Yes, delete this file")+'</button><button class="btn small ghost" data-a="pdelno">'+_t("Cancel")+'</button></div>';
  } else {
    h+='<details class="morebox"'+(ui.sel&&ui.sel[f.id]?' open':'')+'><summary>'+_t("More")+'</summary><div class="row tight"><label class="psel"><input type="checkbox" data-c="delsel" '+(ui.sel&&ui.sel[f.id]?'checked ':'')+'aria-label="'+esc(_t("Select to delete: ")+f.name)+'"><span>'+_t("Select to delete")+'</span></label>'
      +'<button class="btn small ghost" data-a="pdel1" data-id="'+f.id+'"'+off+'>'+_t("Delete this file")+'</button></div></details>';
  }
  return h+'</div>';
}
function portManageHTML(list){
  var sel=ui.sel||{},ids=list.map(function(f){return f.id;}),n=ids.filter(function(i){return sel[i];}).length,all=n===ids.length&&n>0,off=portBusy()?' disabled':'';
  var h='<details class="card stack managebox"'+(ui.portDel||n?' open':'')+'><summary>'+_t("Manage waiting files")+'</summary><p class="foot" style="margin:0">'+_t("Deleting here removes files that are waiting in the Port only. Files already imported into a house and floor are never touched. Deleting cannot be undone.")+'</p>'
    +'<div class="row" style="align-items:center"><label class="psel"><input type="checkbox" data-c="pselall" '+(all?'checked':'')+'><span>'+_t("Select all pending files")+' ('+ids.length+')</span></label>'
    +'<button class="btn small danger" data-a="pdelsel"'+(n&&!off?'':' disabled')+'>'+_t("Delete selected")+' ('+n+')</button>'
    +'<button class="btn small ghost" data-a="pdelall"'+off+'>'+_t("Empty the Port")+'</button></div>';
  var d=ui.portDel;
  if(d&&d.kind!=='one'){
    var c=d.ids.length;
    h+='<div class="notice warn stack" role="alert"><p style="margin:0"><strong>'+(d.kind==='all'?_t("Empty the Port? ")+c+_pl(c,' pending file will be removed.',' pending files will be removed.'):_t("Delete ")+c+_pl(c,' selected file?',' selected files?'))+'</strong></p>'
      +'<p style="margin:0">'+_t("Their stored content and details are removed from this device together, and this cannot be undone. Only files waiting in the Port are removed. Imported and assigned files stay untouched.")+'</p>'
      +'<div class="row"><button class="btn small danger" data-a="pdelyes"'+off+'>'+_t("Yes, delete ")+c+_pl(c,' file',' files')+'</button><button class="btn small ghost" data-a="pdelno">'+_t("Cancel")+'</button></div></div>';
  }
  return h+'</details>';
}
function portResultHTML(){
  var r=ui.portRes;if(!r)return '';
  var h='<section class="card stack" role="status"><h3>'+r.removed.length+_pl(r.removed.length,' file deleted',' files deleted')+'</h3>';
  function names(a){return '<ul class="list">'+a.slice(0,10).map(function(x){return '<li class="foot"><strong>'+esc(x.name)+'</strong>'+(x.reason?' · '+esc(x.reason):'')+'</li>';}).join('')+(a.length>10?'<li class="foot">'+_t("and ")+(a.length-10)+_t(" more.")+'</li>':'')+'</ul>';}
  if(r.removed.length)h+=names(r.removed.map(function(n){return {name:n};}));
  if(r.failed.length)h+='<div class="notice warn stack" role="alert"><p style="margin:0"><strong>'+r.failed.length+_pl(r.failed.length,' file could not be deleted. It is still stored and still in the list.',' files could not be deleted. They are still stored and still in the list.')+'</strong></p>'+names(r.failed)+'</div>';
  if(r.skipped.length)h+='<p class="foot" style="margin:0">'+r.skipped.length+_pl(r.skipped.length,' file was skipped because it is no longer waiting in the Port.',' files were skipped because they are no longer waiting in the Port.')+'</p>'+names(r.skipped);
  return h+'<div class="row"><button class="btn small ghost" data-a="pdelclose">'+_t("Dismiss")+'</button></div></section>';
}
async function portDelete(){
  var d=ui.portDel;if(!d)return;
  if(portBusy()){toast(_t("Wait until the files finish adding or importing, then try again."));return;}
  ui.portBusy=true;render();
  var res={removed:[],failed:[],skipped:[]};
  try{
    /* re-check: only files that are still pending right now are deleted */
    var plan=IM.planDelete(FILES,d.ids);
    plan.skipped.forEach(function(s){res.skipped.push({name:s.name||_t("A file that no longer exists"),reason:s.reason==='imported'?_t("already imported"):_t("already gone")});});
    var out=await IM.removeEach(fileStore,plan.ok.map(function(f){return f.id;}));
    var gone={},byId={};plan.ok.forEach(function(f){byId[f.id]=f;});
    out.removed.forEach(function(id){gone[id]=1;res.removed.push(byId[id].name);});
    out.failed.forEach(function(x){res.failed.push({name:byId[x.id].name,reason:ST.explainStorageError(x.error)});});
    FILES=FILES.filter(function(f){return !gone[f.id];});
    var orph=IM.orphanedDups(FILES,Object.keys(gone));
    if(orph.length)await IM.commitPatch(fileStore,orph,function(){return {dup:null,include:true,flag:true,confirmed:false,why:_t("The other copy was removed from the Port. Check this file.")};});
    Object.keys(gone).forEach(function(id){if(ui.sel)delete ui.sel[id];});
    if(Object.keys(gone).length)snPrune();
  }catch(e){res.failed.push({name:_t("Some files"),reason:ST.explainStorageError(e)});}
  ui.portBusy=false;ui.portDel=null;ui.portRes=res;render();
  toast(res.failed.length?res.removed.length+_pl(res.removed.length,' file deleted, ',' files deleted, ')+res.failed.length+_t(" could not be deleted."):res.removed.length+_pl(res.removed.length,' file deleted.',' files deleted.'));
}
function eligible(f){return f.include&&f.mod&&f.unit&&(!f.flag||f.confirmed);}
function isDupRow(f){return !!f.dup&&f.status==='pending'&&FILES.some(function(x){return x.id===f.dup;});}
function vPort(){
  var sem=curSem(); if(!sem) return vWelcome();
  var list=pending();
  var h="<div class=\"row\"><button class=\"btn ghost small\" data-a=\"go\" data-to=\"#/\">"+_t("← Campus")+"</button></div>";
  h+=("<header class=\"stack\"><p class=\"eyebrow\">"+_t("Learning Port")+"</p><h1 tabindex=\"-1\" id=\"h1\">"+_t("Add and sort files")+"</h1><p class=\"lede\">"+_t("Any file type and any size. Booklyn suggests a module and week from the file name. You decide. Files marked “Check this” stay here until you confirm them.")+"</p></header>");
  h+=("<section class=\"drop\" data-drop><h2>"+_t("Drop files here")+"</h2><p class=\"lede\">"+_t("or choose them from your computer or phone")+"</p><div class=\"row\" style=\"justify-content:center\"><button class=\"btn\" data-a=\"pickfiles\">"+_t("Choose files")+"</button><button class=\"btn ghost\" data-a=\"pickfolder\">"+_t("Choose a folder")+"</button></div>"+(matchMedia('(pointer:coarse)').matches?("<p class=\"lede\" data-tip=\"share\" style=\"margin-top:12px\">"+_t("Tip: with the app installed, share files from Drive, Files or WhatsApp straight to Booklyn.")+"</p>"):'')+"</section>");
  h+=xferCard();
  if(ui.failed&&ui.failed.items.length){
    var fl=ui.failed.items;
    h+='<section class="card stack" role="alert"><h3>'+fl.length+_pl(fl.length,' file could not be saved',' files could not be saved')+'</h3><ul class="list">'
      +fl.slice(0,8).map(function(x){return '<li class="foot"><strong>'+esc(x.name)+'</strong> · '+esc(x.reason)+'</li>';}).join('')+(fl.length>8?("<li class=\"foot\">"+_t("and "))+(fl.length-8)+(_t(" more.")+"</li>"):'')+'</ul>'
      +("<p class=\"lede\">"+_t("Nothing was added twice, and files that did save are already in the list. Free some space or try again: only these files are retried.")+"</p>")
      +("<div class=\"row\"><button class=\"btn small\" data-a=\"retryfailed\">"+_t("Try these again")+"</button><button class=\"btn small ghost\" data-a=\"dismissfailed\">"+_t("Dismiss")+"</button></div></section>");
  }
  h+=voyageCardHTML();
  h+=portResultHTML();
  h+=verCardsHTML(null);
  var lastChk=state.iliasLast?new Date(state.iliasLast).toLocaleString(LOC(),{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  if(!isMobileDevice()||iliasBridge)h+=("<section class=\"card stack\"><div class=\"row\" style=\"justify-content:space-between\"><div><p class=\"eyebrow\">"+_t("HSLU ILIAS")+"</p><h2>"+_t("Find new files")+"</h2></div><a class=\"btn ghost small\" href=\"https://elearning.hslu.ch/ilias/ilias.php?baseClass=ildashboardgui&amp;cmd=show\" target=\"_blank\" rel=\"noopener noreferrer\">"+_t("Open ILIAS ↗")+"</a></div>")
    +("<p class=\"lede\">"+_t("Booklyn lists the ILIAS files it can read: PDF, Word (.docx), PowerPoint (.pptx) and text files. Videos, audio, images and zips are skipped. Files you already have are recognised by their content, so nothing is added twice.")+"</p>")
    +ilStepsHTML()
    +'<div class="row"><button class="btn small" data-a="scanilias" '+(ui.ilias.busy?'disabled':'')+(">"+_t("Check ILIAS again")+"</button><span class=\"foot\">")+(iliasBridge?_t("Connector ready")+(iliasVersion?' (v'+esc(iliasVersion)+')':'')+(verNum(iliasVersion)<verNum(CONNECTOR_LATEST)?(" · <a href=\"/connector/#changelog\" target=\"_blank\" rel=\"noopener\">"+_t("Update available (v"))+CONNECTOR_LATEST+')</a>':''):_t("Needs the Booklyn ILIAS Connector browser extension"))+'</span></div>'
    +'<p class="foot">'+(lastChk?_t("Last checked: ")+lastChk+'.':_t("Not checked yet."))+'</p>'
    +(ui.ilias.status?'<p class="foot" role="status">'+esc(ui.ilias.status)+'</p>':'')
    +(ui.ilias.items.length?iliasListHTML():iliasCoursesHTML())+'</section>';
  if(state.lastImport.length&&!list.length){
    var by={};state.lastImport.forEach(function(id){var f=FILES.filter(function(x){return x.id===id;})[0];if(f&&f.status==='imported'){by[f.mod]=(by[f.mod]||0)+1;}});
    /* lastImport is synced with the progress; on a device that does not hold those files there is nothing to show or undo */
    if(Object.keys(by).length)h+=("<section class=\"card stack\"><h3>"+_t("Imported")+"</h3><div class=\"row tight\">")+Object.keys(by).map(function(k){var m=M(k);return m?'<button class="chip" data-a="go" data-to="#/m/'+m.id+'" style="border:0;cursor:pointer">'+esc(m.code)+' · '+by[k]+'</button>':'';}).join('')+("</div>")+importedReviewHTML()+("<div class=\"row\"><button class=\"btn ghost small\" data-a=\"undo\">"+_t("Undo this import")+"</button></div></section>");
  }
  if(!list.length){
    return h;
  }
  var dupN=list.filter(isDupRow).length;
  if(dupN)h+='<section class="card stack"><h3>'+dupN+_pl(dupN,' duplicate waiting',' duplicates waiting')+("</h3><p class=\"lede\">"+_t("These files have exactly the same content as a file Booklyn already has. Removing them here only clears the extra copy from the Port.")+"</p><div class=\"row\"><button class=\"btn small\" data-a=\"rmdups\">"+_t("Remove "))+dupN+_pl(dupN,' duplicate',' duplicates')+'</button></div></section>';
  h+=portManageHTML(list);
  var ready=list.filter(eligible),check=list.filter(function(f){return !eligible(f);}),ok=ready.length, held=list.filter(function(f){return f.include&&!eligible(f);}).length;
  if(check.length)h+='<ul class="list">'+check.map(pendingRow).join('')+'</ul>';
  if(ready.length){
    h+='<section class="card stack"><div class="row between"><div><h3>'+ready.length+_pl(ready.length,' ready file',' ready files')+("</h3><div class=\"foot\">"+_t("Booklyn is sure where these belong. Looking through them is optional: you can import straight away.")+"</div></div><button class=\"btn ghost small\" data-a=\"togready\" aria-expanded=\"")+(!!ui.readyOpen)+'">'+(ui.readyOpen?_t("Hide the list"):_t("Review the list"))+'</button></div>';
    if(!ui.readyOpen){
      h+=readySummaryHTML(ready);
      if(ready.length<=6)h+='<ul class="list tight readyprev">'+ready.map(function(f){return '<li class="row between"><span class="t" style="min-width:0;overflow-wrap:anywhere">'+esc(f.path||f.name)+'</span><button class="btn small ghost" data-a="prev" data-id="'+f.id+'" aria-label="'+esc(_t("Preview")+' '+f.name)+'">'+_t("Preview")+'</button></li>';}).join('')+'</ul>';
      ready.forEach(function(f){var vh=verPendingHTML(f);if(vh)h+='<div class="stack" data-f="'+f.id+'"><div class="t" style="font-weight:600;overflow-wrap:anywhere">'+esc(f.path||f.name)+'</div>'+vh+'</div>';});
    }
    if(ui.readyOpen){
      var gs={};ready.forEach(function(f){(gs[f.mod]=gs[f.mod]||[]).push(f);});
      h+=Object.keys(gs).sort(function(a,b){var ma=M(a),mb=M(b);return String(ma&&ma.code).localeCompare(String(mb&&mb.code));}).map(function(k){
        var mm=M(k),rows=gs[k].slice().sort(function(a,b){return (a.unit-b.unit)||String(a.name).localeCompare(String(b.name));});
        return '<div class="stack"><h4>'+esc(mm?mm.code+' · '+mm.name:_t("No module"))+' <span class="foot">'+rows.length+_pl(rows.length,' file',' files')+'</span></h4><ul class="list">'+rows.map(pendingRow).join('')+'</ul></div>';
      }).join('');
    }
    h+='</section>';
  }
  h+='<div class="actionbar"><div><strong>'+ok+(_t(" ready to import")+"</strong><div class=\"foot\">")+(held?held+_t(" need a check first."):_t("Nothing is held back."))+'</div></div><button class="btn" data-a="import" '+(ok&&!ui.busyImport?'':'disabled')+'>'+(ui.busyImport?_t("Importing…"):_t("Import ")+ok+_pl(ok,' file',' files'))+'</button></div>';
  return h;
}

function vModule(r){
  var m=r.m,c=litCount(m);
  var h=("<button class=\"back\" data-a=\"go\" data-to=\"#/\">"+_t("← Campus")+"</button><header class=\"row\" style=\"gap:18px;align-items:flex-end\"><div style=\"width:72px;flex:none\">")+building(m)+'</div><div class="stack" style="gap:6px"><p class="eyebrow">'+esc(m.code)+'</p><h1 tabindex="-1" id="h1">'+esc(m.name)+'</h1><p class="lede">'+c+_t(" of ")+m.units+(_t(" lights on")+"</p></div></header>")
   +'<section class="card row between"><div class="grow"><h3>'+_t("Practise this house for the final")+'</h3><p class="foot" style="margin:0">'+_t("20 or 25 questions from all floors, with a review of what you missed. Kept apart from your floors.")+'</p></div><button class="btn" data-a="go" data-to="#/m/'+m.id+'/final">'+_t("Practise this house for the final")+'</button></section>'
   +'<section class="stack">'+paceChip(modPace(m,semOf(m.id)))+weekStrip(m,semOf(m.id))+'</section>'
   +moduleEditHTML(m)
   +'<div class="tabs" role="tablist"><button role="tab" aria-selected="'+(ui.tab==='units')+("\" data-a=\"tab\" data-v=\"units\">"+_t("Units")+"</button><button role=\"tab\" aria-selected=\"")+(ui.tab==='files')+("\" data-a=\"tab\" data-v=\"files\">"+_t("All files")+"</button></div>");
  if(ui.tab==='units'){
    h+='<ul class="list">';
    for(var u=1;u<=m.units;u++){
      var st=uStatus(m,u),n=mats(m,u).length;
      h+='<li><button class="item '+st+'" data-a="go" data-to="#/m/'+m.id+'/'+u+'"><span class="floor" style="--h:'+m.h+'">'+u+'</span><div class="grow"><div class="t">'+esc(m.titles[u-1])+'</div><div class="s">'+(n?n+_pl(n,' file',' files'):_t("No files yet"))+(st==='lit'||st==='fading'?' · '+esc(guestName(m.id,u))+(st==='fading'?((litInfo(m.id+':'+u)||{}).due?_t(" is waiting"):_t(" is packing")):_t(" lives here")):'')+(function(){var q=litInfo(m.id+':'+u);return q&&q.pinned?_t(" · pinned"):q&&q.until?' · '+cdSpan(q.until,true)+_t(" left"):'';})()+'</div></div>'+chip(st)+'</button></li>';
    }
    h+='</ul><label class="f" style="margin-top:12px">'+_t("This module is organised by")+'<select data-c="ulabel" data-m="'+m.id+'">'+[['',_t("Weeks")],['topic',_t("Topics")],['chapter',_t("Chapters")]].map(function(o){return '<option value="'+o[0]+'"'+((m.ul||'')===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label><p class="foot" style="margin:4px 0 0">'+_t("If this course is not taught by weeks, choose Topics or Chapters. Floors are then called Topic 1, Topic 2… You can rename every floor, and a file with no week stays in Check this until you put it on a floor.")+'</p><div class="row" style="margin-top:12px"><button class="btn ghost small" data-a="addfloor" data-m="'+m.id+("\">"+_t("＋ Add a floor")+"</button>")+(m.units>1&&!mats(m,m.units).length&&!state.lit[m.id+':'+m.units]?'<button class="btn ghost small" data-a="rmfloor" data-m="'+m.id+("\">"+_t("Remove last floor (Week "))+m.units+')</button>':'')+'</div>';
  } else {
    h+=("<label class=\"f\">"+_t("Search files")+"<input type=\"search\" id=\"q\" value=\"")+esc(ui.q)+("\" placeholder=\""+_t("Name, type or words inside the files")+"\"></label><div id=\"matlist\">")+fileList(m)+'</div>';
  }
  return h;
}
function fileList(m){
  if(ui.q.trim())return resultsHTML(SR.search(searchDocs(),ui.q,{mod:m.id}),{hideMod:true});
  var q='',out='';
  for(var u=1;u<=m.units;u++){
    var ms=mats(m,u).filter(function(x){return !q||(x.name+' '+x.type).toLowerCase().indexOf(q)>-1;});
    if(!ms.length) continue;
    out+=("<h3 style=\"margin:14px 0 8px\">"+UL(m))+u+' · '+esc(m.titles[u-1])+'</h3><div class="stack">'+ms.map(function(x){return matRow(m,u,x);}).join('')+'</div>';
  }
  return out||("<p class=\"lede\" style=\"margin-top:12px\">"+_t("No files yet.")+"</p>");
}
function matRow(m,u,x){
  var acts='';
  if(x.blob){
    acts='<div class="acts"><button class="btn small ghost" data-a="open" data-id="'+x.id+("\">"+_t("Open")+"</button>")+'<button class="btn small ghost" data-a="go" data-to="#/file/'+x.id+'">'+_t("Notes")+(SN.count(state.snotes,x.id)?' · '+SN.count(state.snotes,x.id):'')+'</button>'
     +'<button class="btn small ghost" data-a="move" data-id="'+x.id+'" aria-expanded="'+(ui.moveId===x.id)+'">'+_t("Move")+'</button>'
     +(ui.confirm===x.id?'<button class="btn small danger" data-a="del2" data-id="'+x.id+("\">"+_t("Remove for good")+"</button><button class=\"btn small ghost\" data-a=\"del0\">"+_t("Cancel")+"</button>"):'<button class="btn small ghost" data-a="del1" data-id="'+x.id+("\">"+_t("Remove")+"</button>"))+'</div>';
  }
  if(ui.confirm===x.id&&acts&&SN.count(state.snotes,x.id)){var li=acts.lastIndexOf('</div>');acts=acts.slice(0,li)+'<span class="foot">'+_t("Its notes will be removed too.")+'</span>'+acts.slice(li);}
  var mv=ui.moveId===x.id&&x.blob&&fileById(x.id)?'<div data-f="'+x.id+'" class="stack"><div class="foot">'+_t("Now in: ")+destLabel(fileById(x.id))+'</div>'+destSelects(fileById(x.id))+'</div>':'';
  return '<div class="matrow"><input type="checkbox" data-c="seen" data-id="'+x.id+'" data-mod="'+m.id+'" data-u="'+u+'" '+(isSeen(x,m,u)?'checked':'')+(" aria-label=\""+_t("Reviewed: "))+esc(x.name)+'"><div class="grow"><div class="t">'+esc(x.name)+'</div><div class="s">'+x.type+(x.size?' · '+size(x.size):'')+(_t(" · tick when reviewed")+"</div>")+acts+mv+'</div></div>';
}

function vUnit(r){
  var m=r.m,u=r.u,st=uStatus(m,u),ms=mats(m,u),k=m.id+':'+u;
  var h='<button class="back" data-a="go" data-to="#/m/'+m.id+'">← '+esc(m.code)+'</button><header class="stack"><p class="eyebrow">'+esc(m.code)+_t(" · Floor ")+u+'</p><h1 tabindex="-1" id="h1">'+esc(m.titles[u-1])+'</h1><div class="row">'+chip(st)+((st==='lit'||st==='fading')?("<span class=\"chip\">"+_t("Guest: "))+esc(guestName(m.id,u))+'</span>':'')+'</div></header>';
  h+=unitGuest(m,u,k,st);
  if(!ms.length) h+=("<section class=\"card stack\"><h3>"+_t("This floor is waiting for files")+"</h3><p class=\"lede\">"+_t("Add the material for this unit and the floor is ready for a study block.")+"</p><div class=\"row\"><button class=\"btn\" data-a=\"pickhere\" data-mod=\"")+m.id+'" data-unit="'+u+("\">"+_t("Add files here")+"</button><button class=\"btn ghost\" data-a=\"go\" data-to=\"#/port\">"+_t("Open the Port")+"</button></div></section>");
  else h+=("<section class=\"card stack\"><h2>"+_t("Study block")+"</h2><p class=\"lede\">"+_t("Focus for 25 minutes, then do a short check. Pass it and the light goes on.")+"</p><div class=\"row\"><button class=\"btn\" data-a=\"go\" data-to=\"#/m/")+m.id+'/'+u+("/study\">"+_t("Start block")+"</button></div></section>")
   +("<section class=\"stack\"><div class=\"row between\"><h2>"+_t("Material")+"</h2><button class=\"btn small ghost\" data-a=\"pickhere\" data-mod=\"")+m.id+'" data-unit="'+u+("\">"+_t("Add files here")+"</button></div><div class=\"stack\">")+ms.map(function(x){return matRow(m,u,x);}).join('')+'</div></section>';
  h+=verCardsHTML(function(f){return f.mod===m.id&&f.unit===u;});
  h+=snUnitHTML(m,u);
  h+=goalUnitHTML(m,u);
  h+=qUnitHTML(m,u);
  h+=bankUnitHTML(m,u);
  h+=remUnitHTML(m,u);
  h+=("<section class=\"stack\"><label class=\"f\" for=\"utitle\">"+_t("Unit name")+"<input type=\"text\" id=\"utitle\" data-k=\"")+k+'" value="'+esc(m.titles[u-1])+'" maxlength="80"></label>'
   +("<label class=\"f\" for=\"note\">"+_t("Your own summary and notes")+"<textarea id=\"note\" data-k=\"")+k+("\" placeholder=\""+_t("Terms you could not explain, questions for the lecturer…")+"\">")+esc(state.notes[k]||'')+("</textarea></label><p class=\"foot\">"+_t("Saved on this device while you type.")+"</p></section>");
  h+='<div class="row between">'+(u>1?'<button class="btn ghost small" data-a="go" data-to="#/m/'+m.id+'/'+(u-1)+("\">"+("← "+UL(m)))+(u-1)+'</button>':'<span></span>')+(u<m.units?'<button class="btn ghost small" data-a="go" data-to="#/m/'+m.id+'/'+(u+1)+("\">"+UL(m))+(u+1)+' →</button>':'')+'</div>';
  return h;
}

function unitGuest(m,u,k,st){
  var li=litInfo(k),g=guestName(m.id,u),pin=!!(state.pin&&state.pin[k]),t='';
  if(li&&li.pinned) t=g+_t(" lives here rent-free. This light stays on.");
  else if(st==='lit') t=g+_t(" lives here and pays rent. The light stays on for \u0001.");
  else if(li&&li.due) t=g+_t(" is waiting. This light is due for review. Pass the check to renew it and earn 5 coins. Nothing is lost if you wait.");
  else if(st==='fading') t=_t("The light is fading and ")+g+_t(" is packing. Pass the check within \u0001 to keep your guest and earn 5 coins.");
  else if(state.lvl[k]!==undefined) t=g+_t(" is away. Pass the check to bring them back and earn 5 coins.");
  var h='';
  if(t) h+=("<div class=\"notice guestnote\"><strong>"+_t("Guest")+"</strong> · ")+esc(t).replace('\u0001',li&&li.until?cdSpan(li.until):'')+(st==='fading'&&state.shields>0?' <button class="btn small" data-a="shield" data-k="'+k+("\">"+_t("Use a shield ("))+state.shields+(_t(" left)")+"</button>"):'')+'</div>';
  h+='<label class="check"><input type="checkbox" data-c="pin" data-k="'+k+'" '+(pin?'checked':'')+("><div class=\"t\">"+_t("Keep this light on for good")+"<div class=\"s\">"+_t("Use it when the unit is easy or will not be in the exam. The light never fades, but it pays no rent. Unpinning later gives no free days: the light follows your real studying.")+"</div></div></label>");
  return h;
}
function mmss(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function quizFor(m,u){var s=semOf(m.id);return s&&s.demo?QUIZ[m.code.toLowerCase()+':'+u]:null;}

/* ================= questions from your own files ================= */
function loadScript(src){return new Promise(function(res,rej){var el=document.createElement('script');el.src=src;el.onload=res;el.onerror=function(){rej(new Error('script'));};document.head.appendChild(el);});}
var TEXT_CAP=600000, PDF_PAGES=300;
async function pdfText(blob){
  if(!window.pdfjsLib){await loadScript('vendor/pdf.min.js');}
  window.pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js';
  var doc=await window.pdfjsLib.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false,enableXfa:false}).promise,out=[],total=doc.numPages,n=Math.min(total,PDF_PAGES),cut=total>n,len=0;
  for(var p=1;p<=n;p++){
    var pg=await doc.getPage(p),tc=await pg.getTextContent(),line='',last=null;
    tc.items.forEach(function(it){if(last!==null&&Math.abs(it.transform[5]-last)>3)line+='\n';line+=it.str+' ';last=it.transform[5];});
    out.push(line);len+=line.length;
    if(len>TEXT_CAP){cut=p<total;break;}
  }
  /* pages are separated by a form feed so questions can say which page they came from */
  return {text:out.join('\f'),cut:cut};
}
async function inflateRaw(d){var ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(d);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer());}
async function unzipSome(buf,want){
  var dv=new DataView(buf),u8=new Uint8Array(buf),n=u8.length,e=-1,i;
  for(i=n-22;i>=Math.max(0,n-65557);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break;}}
  if(e<0)return {};
  var cnt=dv.getUint16(e+10,true),off=dv.getUint32(e+16,true),out={};
  for(var c=0;c<cnt;c++){
    if(dv.getUint32(off,true)!==0x02014b50)break;
    var meth=dv.getUint16(off+10,true),csz=dv.getUint32(off+20,true),nl=dv.getUint16(off+28,true),el=dv.getUint16(off+30,true),cl=dv.getUint16(off+32,true),lho=dv.getUint32(off+42,true),name=new TextDecoder().decode(u8.subarray(off+46,off+46+nl));
    if(want(name)){var ds=lho+30+dv.getUint16(lho+26,true)+dv.getUint16(lho+28,true),data=u8.subarray(ds,ds+csz);out[name]=meth===0?data:await inflateRaw(data);}
    off+=46+nl+el+cl;
  }
  return out;
}
function xmlText(xml,tag){
  var o=xml.replace(new RegExp('</'+tag+':p>','g'),'\n').replace(new RegExp('<'+tag+':t[^>]*>([^<]*)</'+tag+':t>','g'),function(_,t){return t+' ';});
  return o.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'");
}
async function officeText(blob,name){
  var pptx=/\.pptx$/.test(name),files=await unzipSome(await blob.arrayBuffer(),function(n){return pptx?/^ppt\/slides\/slide\d+\.xml$/.test(n):n==='word/document.xml';});
  var keys=Object.keys(files).sort(function(a,b){return (parseInt(a.replace(/\D/g,''),10)||0)-(parseInt(b.replace(/\D/g,''),10)||0);});
  return keys.map(function(k){return xmlText(new TextDecoder().decode(files[k]),pptx?'a':'w');}).join(pptx?'\f':'\n\n');
}
function pageLabelOf(rec){var n=String(rec.name||'').toLowerCase();return /\.pdf$/.test(n)?'p.':/\.pptx$/.test(n)?'slide':'';}
async function fileText(rec){
  /* textV 2 = complete text with page marks; older cached text was cut at 70 000 characters */
  if(rec.text!==undefined&&rec.textV===2)return rec.text;
  var blob=await dbBlob(rec.id),name=String(rec.name||'').toLowerCase(),t='',cut=false;
  if(!blob)return '';
  try{
    if(/\.(txt|md|csv|tex|html?|py|java|js|json|sql)$/.test(name))t=await blob.text();
    else if(/\.pdf$/.test(name)){var pr=await pdfText(blob);t=pr.text;cut=pr.cut;}
    else if(/\.(docx|pptx)$/.test(name))t=await officeText(blob,name);
  }catch(e){t='';}
  t=t.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
  if(t.length>TEXT_CAP){t=t.slice(0,TEXT_CAP);cut=true;}
  rec.text=t;rec.textV=2;rec.textCut=cut;
  try{await dbPut(rec);}catch(e){}
  return t;
}
function bankKey(k){return 'booklyn:bank:'+k;}
function bankGet(k){var b=null;try{b=JSON.parse(localStorage.getItem(bankKey(k))||'null');}catch(e){}return QC.upgradeBank(b);}
function bankPut(k,b){try{localStorage.setItem(bankKey(k),JSON.stringify(b));}catch(e){}}
function allBanks(){var o={};try{for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf('booklyn:bank:')===0){var k=key.slice(13);try{o[k]=JSON.parse(localStorage.getItem(key));}catch(e){}}}}catch(e){}return o;}
function clearBanks(){try{var del=[];for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf('booklyn:bank:')===0)del.push(key);}del.forEach(function(k){localStorage.removeItem(k);});}catch(e){}}
async function aiMore(items,bank){
  /* One request = one section (a few pages with their heading). The server analyses it, writes questions, checks them and returns only what passed. */
  var all=[];
  items.forEach(function(it){QC.sectionChunks(it.text,5500,pageLabelOf(it.rec)).forEach(function(c){if(c.text.length>=300)all.push({rec:it.rec,c:c,h:hashStr(it.rec.id+':'+c.text.length+':'+c.text.slice(0,200))});});});
  if(!all.length)return -1;
  var free=all.filter(function(x){return bank.used.indexOf(x.h)<0;}),pick=free.length?free[0]:all[Math.floor(Math.random()*all.length)];   /* items arrive ordered: slides and chosen files first */
  var qp=state.qprefs,r=await api('POST','/api/quiz',{sections:[{title:pick.c.title||'',text:pick.c.text.replace(/\f/g,'\n\n'),ref:pick.c.ref||''}],n:QC.QUIZ_LEN,lang:qp.lang,level:qp.level});
  if(!r.ok){
    if(r.status===429)SYNC.aiMsg=_t("The daily AI limit is used up. Booklyn used the questions it could make on your device.");
    else if(r.status===503)SYNC.aiMsg=_t("The AI service is not set up yet. Booklyn used the questions it could make on your device.");
    else if(r.status===401)SYNC.aiMsg=_t("Sign in to use AI questions.");
    else SYNC.aiMsg=_t("The AI service did not answer. Booklyn used the questions it could make on your device.");
    return -1;
  }
  bank.used.push(pick.h);
  if(!r.questions||!r.questions.length){bank.aiReason=String(r.reason||'').slice(0,240);return 0;}
  bank.aiReason='';
  var made=r.questions.map(function(q){return {id:'a'+hashStr(q.q),q:q.q,o:q.o,a:q.a,e:q.e,src:'ai',lang:qp.lang,level:qp.level,evidence:String(q.evidence||'').slice(0,240),title:String(q.title||'').slice(0,120),ref:String(q.ref||'').slice(0,40)};});
  return QC.addQuestions(bank,made,QC.fileKey(pick.rec),pick.rec.name);
}
/* Result: {quiz:[5 questions], notes:[]} or {fail:'nofiles'|'notext'|'timeout'|'few'|'error', have:n, reason, aiOn} */
/* Reads the files of one floor and makes sure its question bank has the on-device questions. No AI here. */
async function loadBank(m,u){
  var k=m.id+':'+u,recs=FILES.filter(function(f){return f.status==='imported'&&f.mod===m.id&&f.unit===u;});
  if(!recs.length)return {fail:'nofiles'};
  var texts=await Promise.race([Promise.all(recs.map(fileText)),new Promise(function(res){setTimeout(function(){res(null);},25000);})]);
  if(!texts)return {fail:'timeout'};
  var items=recs.map(function(r,i){return {rec:r,text:texts[i]||''};}).filter(function(x){return x.text.length>=150;});
  if(!items.length)return {fail:'notext'};
  var bank=bankGet(k);QC.syncBank(bank,items.map(function(x){return x.rec;}));
  var wl=qLangKey();if((bank.qlang||'auto')!==wl){bank.q=bank.q.filter(function(q){return q.src!=='def';});bank.done={};bank.qlang=wl;}   /* a new question language: the on-device questions are made again, the history stays */
  /* On-device questions only come from clear definitions in the files; random-word blanks are no longer made. */
  items.forEach(function(it){
    var fk=QC.fileKey(it.rec);if(bank.done[fk])return;
    QC.addQuestions(bank,QC.definitionQuestions(it.text,40,{pageLabel:pageLabelOf(it.rec),lang:qLangOpt()}),fk,it.rec.name);
    bank.done[fk]=true;
  });
  return {k:k,recs:recs,items:items,bank:bank};
}
function qLangKey(){var l=state.qprefs.lang;return l==='auto'?'auto':l==='de'?'de':'en';}
function qLangOpt(){var k=qLangKey();return k==='auto'?undefined:k;}
function quizSize(){return QC.LENGTHS.indexOf(+state.qprefs.len)>-1?+state.qprefs.len:QC.QUIZ_LEN;}
async function prepareQuiz(m,u){
  var lb=await loadBank(m,u);if(lb.fail)return lb;
  var k=lb.k,recs=lb.recs,items=lb.items,bank=lb.bank,qp=state.qprefs,N=quizSize();
  SYNC.aiMsg='';
  var aiOn=!!(state.aiOpt&&SYNC.me&&navigator.onLine!==false);
  /* the student's choice of material: files switched off are left out, "first" and slides come first */
  var offKeys={},rankOf={};
  recs.forEach(function(r){var fk=QC.fileKey(r);if(qp.src[r.id]==='off')offKeys[fk]=1;rankOf[fk]=qp.src[r.id]==='first'?-1:PL.kindRank(r.name);});
  var aiItems=PL.orderSources(items,qp.src);
  function usable(q){if(offKeys[q.fk])return false;if(qp.lang!=='auto'&&q.src==='ai'&&(q.lang||'auto')!==qp.lang)return false;return true;}
  function view(){return Object.assign({},bank,{q:bank.q.filter(usable)});}
  function freshAi(){return bank.q.filter(function(q){return usable(q)&&q.src==='ai'&&!q.bad&&!(bank.stats[q.id]&&bank.stats[q.id].asked);}).length;}
  if(aiOn&&aiItems.length){for(var t=0;t<Math.min(6,Math.ceil(N/5)+1)&&freshAi()<N+1;t++){var got=-1;try{got=await aiMore(aiItems,bank);}catch(e){got=-1;}if(got<0)break;}}
  var v=view(),valid=v.q.filter(QC.validQuestion).length,seed=Date.now()&0xffff;
  var sopt={level:qp.level,rank:function(q){return rankOf[q.fk]!==undefined?rankOf[q.fk]:3;}};
  var quiz=QC.selectQuiz(v,N,seed,sopt),notes=[];
  if(!quiz&&N>QC.QUIZ_LEN){var alt=QC.LENGTHS.filter(function(x){return x<N&&x<=valid;}).pop();if(alt){quiz=QC.selectQuiz(v,alt,seed,sopt);if(quiz)notes.push(_t("Only ")+valid+_pl(valid,' good question was',' good questions were')+_t(" available, so this check has ")+alt+_t(" questions."));}}
  if(!quiz){bankPut(k,bank);return {fail:'few',have:valid,reason:bank.aiReason,aiOn:aiOn};}
  QC.markAsked(bank,quiz.map(function(q){return q.id;}));
  bankPut(k,bank);
  notes=notes.concat(recs.filter(function(r){return r.textCut;}).map(function(r){return _t("Only the first part of “")+r.name+_t("” was read (it is very long).");}));
  return {quiz:quiz.map(function(q){q.k=k;return q;}),notes:notes,ctx:{off:offKeys,rank:rankOf}};
}
/* ----- quiz choices: language, difficulty, length and which material to ask about ----- */
function quizPrefsHTML(m,u,compact){
  var qp=state.qprefs,recs=(m&&u)?FILES.filter(function(f){return f.status==='imported'&&f.mod===m.id&&f.unit===u;}):[];
  function sel(c,val,opts){return '<select data-c="'+c+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(String(val)===String(o[0])?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select>';}
  var h='<details class="qprefs"'+(ui.qpOpen?' open':'')+'><summary>'+_t("Quiz settings")+' <span class="foot">· '+esc(qprefsLine())+'</span></summary><div class="stack" style="margin-top:10px">'
   +'<div class="grid2"><label class="f">'+_t("Question language")+sel('qpl',qp.lang,[['auto',_t("Same as the material")],['en','English'],['de','Deutsch'],['es','Español'],['fr','Français']])+'</label>'
   +'<label class="f">'+_t("Difficulty")+sel('qpv',qp.level,[['easy',_t("Easier: recognise the idea")],['mixed',_t("Mixed")],['hard',_t("Harder: apply and reason")]])+'</label></div>'
   +'<label class="f">'+_t("Length of the check")+sel('qpn',qp.len,[[5,_t("5 questions (4 right to pass)")],[10,_t("10 questions (8 right to pass)")],[15,_t("15 questions (12 right to pass)")],[20,_t("20 questions (16 right to pass)")]])+'</label>'
   +'<label class="check"><input type="checkbox" data-c="qpr" '+(qp.review?'checked':'')+'><div><div class="t">'+_t("Check the questions before I start")+'</div><div class="s">'+_t("You see the questions and their sources first. You can edit one or replace one that is not relevant.")+'</div></div></label>'
   +'<p class="foot" style="margin:0">'+_t("The language changes how questions are worded. With AI questions on, the whole question follows it, even for German or English slides.")+'</p>';
  if(!compact&&recs.length){
    h+='<div class="stack"><h4 style="margin:0">'+_t("Material for the questions")+'</h4><p class="foot" style="margin:0">'+_t("Slides come first by default. Short slides give better questions than a long script.")+'</p><ul class="list">'
     +recs.map(function(r){var p=qp.src[r.id]||'';return '<li><div class="item srcrow"><div class="grow" style="min-width:0"><div class="t" style="overflow-wrap:anywhere">'+esc(r.name)+'</div><div class="s">'+({slides:_t("Slides"),pdf:'PDF',text:_t("Text"),other:_t("Other")}[PL.kindName(r.name)])+'</div></div>'
       +'<label class="sr" for="qps-'+r.id+'">'+esc(_t("Use for questions: ")+r.name)+'</label><select id="qps-'+r.id+'" data-c="qps" data-id="'+r.id+'">'+[['',_t("Automatic")],['first',_t("Ask about this first")],['off',_t("Do not use")]].map(function(o){return '<option value="'+o[0]+'"'+(p===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></div></li>';}).join('')+'</ul></div>';
  }
  return h+'</div></details>';
}
function qprefsLine(){
  var qp=state.qprefs;
  return ({auto:_t("same language"),en:'English',de:'Deutsch',es:'Español',fr:'Français'}[qp.lang])+' · '+({easy:_t("easier"),mixed:_t("mixed"),hard:_t("harder")}[qp.level])+' · '+qp.len;
}
/* flag a question as irrelevant or unsuitable and get another one right away */
function replaceQuestion(why,idx){
  var ix=idx===undefined?(study?study.q:0):idx,q=study&&study.quiz&&study.quiz[ix];if(!q||!q.k)return false;
  var b=bankGet(q.k);b.q.forEach(function(x){if(x.id===q.id){x.bad=true;x.badWhy=why||'offtopic';}});
  var c=study.ctx||{off:{},rank:{}},qp=state.qprefs,inQ={};study.quiz.forEach(function(x){inQ[x.id]=1;});
  var v=Object.assign({},b,{q:b.q.filter(function(x){return !inQ[x.id]&&!(c.off&&c.off[x.fk])&&(qp.lang==='auto'||x.src!=='ai'||(x.lang||'auto')===qp.lang);})});
  var rep=QC.selectQuiz(v,1,Date.now()&0xffff,{level:qp.level,partial:true,rank:function(x){return c.rank&&c.rank[x.fk]!==undefined?c.rank[x.fk]:3;}});
  var ok=!!(rep&&rep.length);
  if(ok){QC.markAsked(b,[rep[0].id]);rep[0].k=q.k;study.quiz[ix]=rep[0];}
  bankPut(q.k,b);
  return ok;
}
function sourceFileOf(q){return q&&q.fk?FILES.filter(function(f){return f.status==='imported'&&QC.fileKey(f)===q.fk;})[0]:null;}
/* where a question came from: file, slide or page, with a button that opens it there */
function sourceHTML(q){
  var line=QC.sourceLine(q);if(!line)return '';
  var f=sourceFileOf(q),page=q.page||0;
  return '<p class="foot">'+_t("Source: ")+esc(line)+(f?' <button class="btn ghost small" data-a="open" data-ext="1" data-id="'+f.id+'" data-page="'+page+'">'+(SN.kindOf(f.name)==='slide'&&page?_t("Open the file"):page?_t("Open at this page"):_t("Open the file"))+'</button>':'')+'</p>';
}
/* the edit form of one question, used on the floor page and in the check before a quiz */
function qbFormHTML(k,q){
  var L=['A','B','C','D','E'];
  return '<form class="card stack" data-form="qbsave" data-k="'+k+'" data-id="'+esc(q.id)+'"><label class="f">'+_t("Question")+'<textarea name="q" rows="2" maxlength="320">'+esc(q.q)+'</textarea></label>'
   +q.o.map(function(o,i){return '<label class="f"><span>'+L[i]+'</span><input type="text" name="o'+i+'" value="'+esc(o)+'" maxlength="220"></label>';}).join('')
   +'<label class="f">'+_t("Right answer")+'<select name="a">'+q.o.map(function(_,i){return '<option value="'+i+'"'+(i===q.a?' selected':'')+'>'+L[i]+'</option>';}).join('')+'</select></label>'
   +'<label class="f">'+_t("Explanation")+'<textarea name="e" rows="2" maxlength="500">'+esc(q.e)+'</textarea></label>'
   +'<div class="row"><button class="btn small" type="submit">'+_t("Save question")+'</button><button class="btn small ghost" type="button" data-a="qbcancel">'+_t("Cancel")+'</button></div></form>';
}
/* step "2 · Check the questions": read the quiz first, edit a question or swap one out, then start */
function reviewQuizHTML(quiz){
  var L=['A','B','C','D','E'];
  var h='<section class="card stack"><p class="eyebrow">'+_t("2 · Check the questions")+'</p><h2>'+_t("These are the questions you will get")+'</h2><p class="lede" style="margin:0">'+_t("Read them first. Edit a question, or replace one that is not relevant. Then start the quiz.")+'</p></section><ul class="list">';
  quiz.forEach(function(q,i){
    if(q.k&&ui.qbEdit===q.id){h+='<li>'+qbFormHTML(q.k,q)+'</li>';return;}
    h+='<li><div class="card stack"><div class="t" style="overflow-wrap:anywhere"><strong>'+(i+1)+'. '+esc(q.q)+'</strong></div><ul class="rvopts">'
     +q.o.map(function(o,j){return '<li'+(j===q.a?' class="ok"':'')+'><span class="k">'+L[j]+'</span><span>'+esc(o)+'</span>'+(j===q.a?' <span class="chip ok">'+_t("Right answer")+'</span>':'')+'</li>';}).join('')+'</ul>'
     +sourceHTML(q)
     +(q.k?'<div class="row tight"><button class="btn small ghost" data-a="qbedit" data-id="'+esc(q.id)+'" data-k="'+esc(q.k)+'">'+_t("Edit")+'</button><button class="btn small ghost" data-a="qrvrep" data-i="'+i+'">'+_t("Replace this question")+'</button></div>':'')+'</div></li>';
  });
  return h+'</ul><div class="row"><button class="btn" data-a="qrvgo">'+_t("Start the quiz")+'</button></div>';
}
/* review and correct what was made for a floor */
function bankUnitHTML(m,u){
  var k=m.id+':'+u,b=bankGet(k),list=b.q.filter(function(q){return !q.bad&&QC.validQuestion(q);}),hid=b.q.filter(function(q){return q.bad;}).length;
  if(!list.length&&!hid)return '';
  var L=['A','B','C','D','E'];
  var h='<details class="stack"'+(ui.qbOpen===k?' open':'')+'><summary><h3 style="display:inline">'+_t("Questions for this floor")+' · '+list.length+'</h3></summary><p class="foot">'+_t("These are the questions the quiz draws from. Fix a wrong answer, rewrite an unclear question, or hide one you do not want.")+'</p><ul class="list">';
  list.slice(0,60).forEach(function(q){
    if(ui.qbEdit===q.id){
      h+='<li>'+qbFormHTML(k,q)+'</li>';
    } else {
      h+='<li><div class="item"><div class="grow" style="min-width:0"><div class="t" style="overflow-wrap:anywhere">'+esc(q.q)+'</div><div class="s">'+_t("Right answer: ")+esc(q.o[q.a])+(q.edited?' · '+_t("edited by you"):'')+(q.file?' · '+esc(q.file):'')+'</div></div>'
       +'<div class="row tight"><button class="btn small ghost" data-a="qbedit" data-id="'+esc(q.id)+'" data-k="'+k+'">'+_t("Edit")+'</button><button class="btn small ghost" data-a="qbhide" data-id="'+esc(q.id)+'" data-k="'+k+'">'+_t("Hide")+'</button></div></div></li>';
    }
  });
  h+='</ul>'+(list.length>60?'<p class="foot">'+_t("Showing the first 60.")+'</p>':'')+(hid?'<div class="row"><button class="btn small ghost" data-a="qbshow" data-k="'+k+'">'+_t("Bring back ")+hid+_pl(hid,' hidden question',' hidden questions')+'</button></div>':'')+'</details>';
  return h;
}
function qbSave(form){
  var k=form.dataset.k,id=form.dataset.id,fd=new FormData(form),b=bankGet(k),q=b.q.filter(function(x){return x.id===id;})[0];if(!q)return;
  var nq={q:String(fd.get('q')||'').replace(/\s+/g,' ').trim(),o:[0,1,2,3,4].slice(0,q.o.length).map(function(i){return String(fd.get('o'+i)||'').trim();}),a:+fd.get('a'),e:String(fd.get('e')||'').trim()};
  var tmp=Object.assign({},q,nq);
  if(!nq.q||!QC.validQuestion(tmp)){toast(_t("Every option needs different text, and the question cannot be empty."));return;}
  q.q=nq.q;q.o=nq.o;q.a=nq.a;q.e=nq.e;q.edited=true;bankPut(k,b);if(study&&study.quiz)study.quiz.forEach(function(x){if(x.id===id){x.q=nq.q;x.o=nq.o;x.a=nq.a;x.e=nq.e;x.edited=true;}});ui.qbEdit='';ui.qbOpen=k;render();toast(_t("Question saved."));
}

function newStudy(k){return {k:k,step:'focus',remaining:1500,end:null,running:false,q:0,score:0,picked:null,checks:[false,false,false],passed:false,answers:[],refunded:false,fail:null,have:0,notes:[],quiz:null,reason:'',aiOn:false};}
function goCheck(){
  var mm=M(study.k.split(':')[0]),uu=+study.k.split(':')[1];
  if(quizFor(mm,uu)){study.step='check';render(true);return;}
  var key=study.k;study.step='prep';render(true);
  prepareQuiz(mm,uu).catch(function(){return {fail:'error'};}).then(function(res){
    if(!study||study.k!==key)return;
    study.quiz=res.quiz||null;study.fail=res.fail||null;study.have=res.have||0;study.notes=res.notes||[];study.ctx=res.ctx||null;study.reason=res.reason||'';study.aiOn=!!res.aiOn;
    study.q=0;study.score=0;study.picked=null;study.answers=[];study.refunded=false;study.step=(state.qprefs.review&&study.quiz&&study.quiz.length)?'review':'check';render(true);
  });
}
function reportBad(why){
  var q=study&&study.quiz&&study.quiz[study.q];if(!q||!q.k)return;
  var b=bankGet(q.k);b.q.forEach(function(x){if(x.id===q.id){x.bad=true;x.badWhy=why||'';}});bankPut(q.k,b);
  var a=study.answers[study.q],msg=_t("Thanks. That question will not come back.");
  if(a&&!a.bad){a.bad=true;if(!a.ok&&!study.refunded){study.refunded=true;study.score++;a.ok=true;msg+=_t(" You get the point back for it.");}}
  toast(msg);
}
function noQuizText(){
  var f=study.fail;
  if(f==='few')return _t("Booklyn could only make ")+study.have+_pl(study.have,' good question',' good questions')+_t(" from the files in this unit. A quiz needs ")+QC.QUIZ_LEN+_t(", so it will not give you a shorter one or invent questions. ")+(study.reason?_t("The AI said: ")+study.reason+' ':'')+(study.aiOn?'':_t("Turn on AI questions in Settings (needs a sync account) for better questions. "))+_t("You can also add more material to the unit, or use the self-check below.");
  if(f==='nofiles')return _t("This unit has no imported files yet, so Booklyn has nothing to ask about. Import the slides or script first, or use the self-check below.");
  if(f==='notext')return _t("Booklyn could not read enough text in these files (scanned pages and pictures cannot be read). You can use the self-check below.");
  if(f==='timeout')return _t("Reading the files took too long. Booklyn keeps what it already read, so trying again is usually faster.");
  if(f==='error')return _t("Something went wrong while preparing the questions. You can try again or use the self-check below.");
  return '';
}

function missedHTML(){
  var miss=study.answers.filter(function(a){return a&&!a.ok&&!a.bad;});
  if(!miss.length)return '';
  return ("<div class=\"stack\"><h3>"+_t("Review what you missed")+"</h3><ul class=\"list\">")+miss.map(function(a){var q=a.q;return '<li class="foot"><strong>'+esc(q.q)+("</strong><br>"+_t("Right answer: "))+esc(q.o[q.a])+'. '+esc(q.e)+'</li>';}).join('')+("</ul><p class=\"foot\">"+_t("These questions come back first next time.")+"</p></div>");
}
function vStudy(r){
  var m=r.m,u=r.u,k=m.id+':'+u;
  if(!study||study.k!==k) study=newStudy(k);
  var quiz=study.quiz||quizFor(m,u),N=quiz?quiz.length:0;
  var steps='<div class="steps" aria-hidden="true"><i class="on"></i><i class="'+(study.step!=='focus'?'on':'')+'"></i><i class="'+(study.step==='result'?'on':'')+'"></i></div>';
  var h='<button class="back" data-a="leave" data-to="#/m/'+m.id+'/'+u+("\">"+_t("← Leave block")+"</button><header class=\"stack\"><p class=\"eyebrow\">")+esc(m.code)+_t(" · Floor ")+u+'</p><h1 tabindex="-1" id="h1">'+esc(m.titles[u-1])+'</h1>'+steps+'</header>';
  if(study.step==='focus'){
    h+=("<section class=\"card stack\"><p class=\"eyebrow\">"+_t("1 · Focus")+"</p><div class=\"timer\" id=\"tm\">")+mmss(study.remaining)+'</div><div class="bar"><i id="tb" style="width:'+Math.round((1500-study.remaining)/15)+'%"></i></div>'
     +'<div class="row" style="justify-content:center"><button class="btn" data-a="timer" id="tbtn">'+(study.running?_t("Pause"):(study.remaining<1500?_t("Resume"):_t("Start 25 minutes")))+("</button><button class=\"btn ghost\" data-a=\"treset\">"+_t("Reset")+"</button></div>")
     +'<p class="foot" style="text-align:center">'+mats(m,u).map(function(x){return esc(x.name);}).join(' · ')+'</p></section>'
     +quizPrefsHTML(m,u)
     +quickNoteHTML(m,u)
     +("<div class=\"row between\"><span class=\"foot\">"+_t("Already studied this unit?")+"</span><button class=\"btn ghost\" data-a=\"tocheck\">"+_t("Skip to the check")+"</button></div>");
  } else if(study.step==='prep'){
    h+=("<section class=\"card stack\" style=\"text-align:center\"><p class=\"eyebrow\">"+_t("2 · Check")+"</p><h2>"+_t("Preparing your questions…")+"</h2><p class=\"lede\">"+_t("Booklyn is reading your files for this unit. This can take a few seconds the first time"))+(state.aiOpt&&SYNC.me?_t(", and up to a minute when the AI writes and checks new questions"):'')+'.</p></section>';
  } else if(study.step==='review'&&quiz){
    h+=reviewQuizHTML(quiz);
  } else if(study.step==='check'&&quiz){
    var q=quiz[study.q],L=['A','B','C','D','E'],srcLine=QC.sourceLine(q);
    h+=("<section class=\"card stack\"><p class=\"eyebrow\">"+_t("2 · Quiz · Question "))+(study.q+1)+_t(" of ")+N+'</p><div class="bar" aria-hidden="true"><i style="width:'+Math.round(study.q/N*100)+'%"></i></div>'
     +("<p class=\"foot\">"+_t("Get "))+QC.passMin(N)+_t(" of ")+N+_t(" right (")+QC.PASS_PCT+_t(" %) to turn the light on. Right so far: ")+study.score+'.</p>'
     +'<h2>'+esc(q.q)+'</h2><div class="stack">'
     +q.o.map(function(o,i){var cls=study.picked===null?'':(i===q.a?' right':(i===study.picked?' wrong':''));return '<button class="opt'+cls+'" data-a="pick" data-i="'+i+'" '+(study.picked!==null?'disabled':'')+'><span class="k">'+L[i]+'</span><span>'+esc(o)+'</span></button>';}).join('')+'</div>'
     +(study.picked!==null?'<div class="notice" role="status"><strong>'+(study.picked===q.a?_t("Correct. "):_t("Not quite. "))+'</strong>'+esc(q.e)+(q.src==='ai'&&q.evidence?("<br><span class=\"foot\">"+_t("From your material: “"))+esc(q.evidence)+'”</span>':'')+'</div><div class="row"><button class="btn" data-a="nextq">'+(study.q<N-1?_t("Next question"):_t("See result"))+'</button>'+(q.k?("<span class=\"foot\">"+_t("Report:")+"</span><button class=\"btn ghost small\" data-a=\"badq\" data-why=\"unclear\">"+_t("Unclear")+"</button><button class=\"btn ghost small\" data-a=\"badq\" data-why=\"wrong\">"+_t("Wrong answer")+"</button><button class=\"btn ghost small\" data-a=\"badq\" data-why=\"offtopic\">"+_t("Not relevant")+"</button>"):'')+'</div>':'')
     +(study.picked===null&&q.k?'<div class="row"><button class="btn ghost small" data-a="swapq">'+_t("Not relevant? Replace this question")+'</button></div>':'')
     +sourceHTML(q)
     +(q.k?'<p class="foot">'+(q.src==='ai'?_t("Written by an AI from your files, then checked by rules and a second review. It can still be wrong: check it against the material."):_t("Made on your device from a definition in your files."))+'</p>':'')+(SYNC.aiMsg&&study.q===0?'<p class="foot">'+esc(SYNC.aiMsg)+'</p>':'')
     +(study.notes.length&&study.q===0?'<p class="foot">'+esc(study.notes.join(' '))+'</p>':'')+'</section>';
  } else if(study.step==='check'){
    var ps=[_t("Explain “")+m.titles[u-1]+_t("” in one sentence without looking."),_t("Name two terms from this unit that you could define to a friend."),_t("Solve or sketch one exercise from the material.")],nq=noQuizText();
    if(nq)h+=("<section class=\"card stack\"><p class=\"eyebrow\">"+_t("2 · Quiz")+"</p><h2>"+_t("No quiz this time")+"</h2><p class=\"lede\">")+esc(nq)+'</p>'+(study.fail==='timeout'||study.fail==='error'?("<div class=\"row\"><button class=\"btn\" data-a=\"retryprep\">"+_t("Try again")+"</button></div>"):'')+'</section>';
    h+=("<section class=\"card stack\"><p class=\"eyebrow\">"+_t("2 · Self-check (not a quiz)")+"</p><h2>"+_t("Tick what you can do without notes")+"</h2><div class=\"stack\">")
     +ps.map(function(p,i){return '<label class="check"><input type="checkbox" data-c="self" data-i="'+i+'" '+(study.checks[i]?'checked':'')+'><div class="t">'+esc(p)+'</div></label>';}).join('')+'</div>'
     +("<p class=\"foot\">"+_t("Tick at least 2 of 3. Be honest. This only marks the floor as “Reviewed”. It does not count as a passed quiz.")+"</p><div class=\"row\"><button class=\"btn\" data-a=\"finishself\" ")+(study.checks.filter(Boolean).length>=2?'':'disabled')+(">"+_t("Finish self-check")+"</button></div></section>");
  } else {
    var viaQuiz=!!quiz;
    h+=study.passed
     ?'<section class="card stack" style="text-align:center"><div class="big">'+building(m,u)+("</div><h2>"+_t("The light is on")+"</h2><p class=\"lede\" style=\"margin:0 auto\">")+(viaQuiz?_t("Quiz passed: ")+study.score+_t(" of ")+N+_t(" correct (")+QC.PASS_PCT+_t(" % needed). "):_t("Reviewed by self-check, not by a quiz. "))+litCount(m)+_t(" of ")+m.units+_t(" floors in ")+esc(m.code)+(_t(" have their lights on.")+"</p>")+rewardHTML()+(viaQuiz?missedHTML():'')+'<div class="row" style="justify-content:center"><button class="btn" data-a="go" data-to="#/m/'+m.id+("\">"+_t("Back to "))+esc(m.code)+("</button><button class=\"btn ghost\" data-a=\"go\" data-to=\"#/\">"+_t("Campus")+"</button></div></section>")
     :'<section class="card stack"><h2>'+study.score+_t(" of ")+(N||QC.QUIZ_LEN)+(_t(". One more pass.")+"</h2><p class=\"lede\">"+_t("You need "))+QC.passMin(N||QC.QUIZ_LEN)+_t(" of ")+(N||QC.QUIZ_LEN)+_t(" correct (")+QC.PASS_PCT+(_t(" %) to turn the light on. Re-read the material, then try again.")+"</p>")+missedHTML()+("<div class=\"row\"><button class=\"btn\" data-a=\"retry\">"+_t("Try again")+"</button><button class=\"btn ghost\" data-a=\"go\" data-to=\"#/m/")+m.id+'/'+u+("\">"+_t("Back to material")+"</button></div></section>");
  }
  return h;
}

/* ================= final practice: a whole house (module) =================
   Questions from all floors, balanced. Results are kept in state.final[houseId], SEPARATE from the floors:
   nothing here turns a light on, marks a floor as reviewed or changes a floor quiz result. */
var fp=null;
function finGet(m){if(!state.final[m.id])state.final[m.id]=FN.blank();return state.final[m.id];}
function newFp(mid){return {m:mid,step:'prep',prog:0,floors:{},info:[],total:0,quiz:[],q:0,picked:null,answers:[],kind:'full',sess:null,plan:null,notes:[]};}
/* all valid questions of the house, by floor (reads the files of each floor the first time) */
async function houseFloors(m,onProg){
  var floors={},info=[],seenId={},seenTxt={};
  for(var u=1;u<=m.units;u++){
    var nf=FILES.filter(function(f){return f.status==='imported'&&f.mod===m.id&&f.unit===u;}).length,row={unit:u,files:nf,n:0,fail:''};
    if(nf){
      if(onProg)onProg(u);
      var lb=null;try{lb=await loadBank(m,u);}catch(e){lb={fail:'error'};}
      if(lb.fail)row.fail=lb.fail;
      else{
        bankPut(lb.k,lb.bank);
        var list=[];
        lb.bank.q.forEach(function(q){
          if(q.bad||!QC.validQuestion(q))return;
          var tx=QC.questionKey(q);if(seenId[q.id]||seenTxt[tx])return;seenId[q.id]=1;seenTxt[tx]=1;
          var c=Object.assign({},q);c.k=lb.k;list.push(c);
        });
        if(list.length){floors[u]=list;row.n=list.length;}
      }
    }
    info.push(row);
  }
  return {floors:floors,info:info};
}
function finLoad(m){
  var id=m.id;
  houseFloors(m,function(u){if(fp&&fp.m===id&&fp.step==='prep'){fp.prog=u;render(true);}}).then(function(r){
    if(!fp||fp.m!==id)return;
    fp.floors=r.floors;fp.info=r.info;fp.total=r.info.reduce(function(a,x){return a+x.n;},0);fp.step='start';render(true);
  }).catch(function(){if(!fp||fp.m!==id)return;fp.step='start';render(true);});
}
function finSrc(m,q){
  if(!q.file)return '';
  var rec=FILES.filter(function(f){return f.status==='imported'&&f.mod===m.id&&q.fk&&QC.fileKey(f)===q.fk;})[0]||FILES.filter(function(f){return f.status==='imported'&&f.mod===m.id&&f.name===q.file;})[0];
  var pg=FN.pageOf(q),txt=QC.sourceLine(q);
  if(!rec)return '<span class="foot">'+_t("Source: ")+esc(txt)+'</span>';
  return '<button class="btn small ghost" data-a="open" data-ext="1" data-id="'+rec.id+'" data-page="'+pg+'">'+_t("Open ")+esc(txt)+'</button>';
}
function finKind(k){return k==='retry'?_t("Retry of missed questions"):k==='focus'?_t("Focused review"):_t("Final practice");}
function finBar(a,b){return '<div class="bar" aria-hidden="true"><i style="width:'+(b?Math.round(a/b*100):0)+'%"></i></div>';}
function vFinal(r){
  var m=r.m,L=['A','B','C','D','E'];
  if(!filesReady)return '<button class="back" data-a="fleave">← '+esc(m.code)+'</button><section class="card stack" style="text-align:center"><h2>'+_t("Preparing the whole house…")+'</h2></section>';
  if(!fp||fp.m!==m.id){fp=newFp(m.id);finLoad(m);}
  var rec=finGet(m),h='<button class="back" data-a="fleave">← '+esc(m.code)+'</button><header class="stack"><p class="eyebrow">'+esc(m.code)+_t(" · Final practice")+'</p><h1 tabindex="-1" id="h1">'+esc(m.name)+'</h1></header>';
  if(fp.step==='prep'){
    return h+'<section class="card stack" style="text-align:center"><h2>'+_t("Preparing the whole house…")+'</h2><p class="lede">'+_t("Booklyn is reading the files of every floor. This takes a few seconds the first time.")+(fp.prog?' '+_t("Floor ")+fp.prog+_t(" of ")+m.units+'.':'')+'</p></section>';
  }
  if(fp.step==='start'){
    var max=0;fp.info.forEach(function(x){max=Math.max(max,x.n);});
    h+='<section class="card stack"><h2>'+_t("Practise this house for the final")+'</h2><p class="lede">'+_t("A practice session mixes questions from all floors of this house, about the same number from each floor. Floors with less material give fewer questions.")+'</p>'
      +'<ul class="list">'+fp.info.map(function(x){
        return '<li class="qrow"><div class="grow"><div class="t">'+_t("Floor ")+x.unit+' · '+esc(m.titles[x.unit-1])+'</div><div class="s">'+(x.n?x.n+_pl(x.n,' question ready',' questions ready'):(x.files?(x.fail==='notext'?_t("The files have no readable text yet."):_t("Not enough clear definitions in the files yet.")):_t("No files yet")))+'</div>'+(x.n?finBar(x.n,max):'')+'</div></li>';}).join('')+'</ul>'
      +'<p class="foot">'+fp.total+_pl(fp.total,' question',' questions')+_t(" in total.")+'</p>'
      +'<div class="row">'+FN.SIZES.map(function(n,i){return '<button class="btn'+(i?' ghost':'')+'" data-a="fstart" data-n="'+n+'"'+(fp.total>=n?'':' disabled')+'>'+_t("Start ")+n+_t(" questions")+'</button>';}).join('')+'</div>'
      +(fp.total<FN.SIZES[0]?'<p class="foot" role="status">'+_t("This house has fewer than ")+FN.SIZES[0]+_t(" good questions so far. Booklyn does not make a shorter practice or invent questions. Add more material to the floors, or turn on AI questions in Settings.")+'</p>':'')
      +'<p class="foot">'+_t("Practice results are kept apart from your floors. A final practice never turns a light on and never marks a floor as reviewed.")+'</p></section>';
    var sm=FN.summary(rec),openN=FN.openMissed(rec,fp.floors).length,focusOn=FN.focusSet(rec,fp.floors,1).length>0;
    if(sm.count){
      h+='<section class="card stack"><h3>'+_t("Your practice so far")+'</h3><p class="lede">'+sm.count+_pl(sm.count,' session',' sessions')+_t(", best result ")+sm.best+' %.</p><ul class="list">'
        +rec.sessions.slice(-5).reverse().map(function(x){return '<li class="foot"><strong>'+esc(finKind(x.kind))+'</strong> · '+new Date(x.t).toLocaleDateString(LOC(),{day:'numeric',month:'short'})+' · '+x.ok+_t(" of ")+x.n+' ('+Math.round(x.ok/x.n*100)+' %)</li>';}).join('')+'</ul>'
        +(openN?'<p class="lede">'+openN+_pl(openN,' missed question is waiting for another try.',' missed questions are waiting for another try.')+'</p>':'<p class="lede">'+_t("No missed questions are waiting.")+'</p>')
        +'<div class="row">'+(openN?'<button class="btn small" data-a="fretry">'+_t("Retry missed questions")+' ('+openN+')</button>':'')+(focusOn?'<button class="btn small ghost" data-a="ffocus">'+_t("Focused review")+'</button>':'')+'</div></section>';
    }
    return h;
  }
  if(fp.step==='run'){
    var N=fp.quiz.length,q=fp.quiz[fp.q],src=finSrc(m,q),wrong=fp.picked!==null&&fp.picked!==q.a;
    return h+'<section class="card stack"><p class="eyebrow">'+esc(finKind(fp.kind))+_t(" · Question ")+(fp.q+1)+_t(" of ")+N+'</p>'+finBar(fp.q,N)
      +'<div class="row tight"><span class="chip">'+_t("Floor ")+q.unit+' · '+esc(m.titles[q.unit-1])+'</span></div>'
      +'<h2>'+esc(q.q)+'</h2><div class="stack">'
      +q.o.map(function(o,i){var cls=fp.picked===null?'':(i===q.a?' right':(i===fp.picked?' wrong':''));return '<button class="opt'+cls+'" data-a="fpick" data-i="'+i+'" '+(fp.picked!==null?'disabled':'')+'><span class="k">'+L[i]+'</span><span>'+esc(o)+'</span></button>';}).join('')+'</div>'
      +(fp.picked!==null?'<div class="notice'+(wrong?' warn':'')+'" role="status"><strong>'+(wrong?_t("Not quite. "):_t("Correct. "))+'</strong>'+(wrong?_t("The right answer is: ")+esc(q.o[q.a])+'. ':'')+esc(q.e)
        +(q.evidence&&q.src!=='def'?'<br><span class="foot">'+_t("From your material: “")+esc(q.evidence)+'”</span>':'')+'</div>'
        +(src?'<div class="row tight">'+(wrong?'<span class="foot">'+_t("Check the source:")+'</span>':'<span class="foot">'+_t("Source:")+'</span>')+src+'</div>':'')
        +'<div class="row"><button class="btn" data-a="fnext">'+(fp.q<N-1?_t("Next question"):_t("See result"))+'</button></div>':'')
      +'<p class="foot">'+_t("Leaving now does not save this session.")+'</p></section>';
  }
  /* result */
  var n=fp.answers.length,ok=fp.answers.filter(function(a){return a.ok;}).length,res=FN.floorResults(fp.answers),plan=fp.plan||[];
  h+='<section class="card stack"><p class="eyebrow">'+esc(finKind(fp.kind))+'</p><h2>'+ok+_t(" of ")+n+' ('+Math.round(ok/n*100)+' %)</h2><p class="lede">'+_t("This result is saved as final practice only. It did not turn any light on or change the status of any floor.")+'</p>'
    +'<ul class="list">'+res.slice().sort(function(a,b){return a.unit-b.unit;}).map(function(x){return '<li class="qrow"><div class="grow"><div class="t">'+_t("Floor ")+x.unit+' · '+esc(m.titles[x.unit-1])+'</div><div class="s">'+x.ok+_t(" of ")+x.n+_t(" right")+'</div>'+finBar(x.ok,x.n)+'</div></li>';}).join('')+'</ul></section>';
  if(plan.length){
    h+='<section class="stack"><h2>'+_t("What to review")+'</h2><p class="foot">'+_t("Floors with mistakes, weakest first. Each link opens your material at the right place when the page is known.")+'</p>'
      +plan.map(function(e){
        return '<div class="card stack"><div class="row between"><div><h3>'+_t("Floor ")+e.unit+' · '+esc(e.title)+'</h3><div class="foot">'+e.ok+_t(" of ")+e.n+_t(" right")+'</div></div><button class="btn small ghost" data-a="go" data-to="#/m/'+m.id+'/'+e.unit+'">'+_t("Open the floor")+'</button></div>'
          +(e.topics.length?'<div class="row tight">'+e.topics.slice(0,8).map(function(t){return '<span class="chip">'+esc(t)+'</span>';}).join('')+'</div>':'')
          +'<ul class="list">'+e.missed.map(function(q){var s=finSrc(m,q);return '<li class="foot"><strong>'+esc(q.q)+'</strong><br>'+_t("Right answer: ")+esc(q.o[q.a])+'. '+esc(q.e)+(s?'<div class="row tight" style="margin-top:6px">'+s+'</div>':'')+'</li>';}).join('')+'</ul></div>';}).join('')+'</section>';
  } else h+='<section class="card stack"><p class="lede">'+_t("No mistakes in this session. Well done.")+'</p></section>';
  var missN=fp.answers.filter(function(a){return !a.ok&&!a.q.bad;}).length,focusN=FN.focusSet(rec,fp.floors,2).length;
  h+='<div class="row">'+(missN?'<button class="btn" data-a="fretry">'+_t("Retry missed questions")+' ('+missN+')</button>':'')+(focusN?'<button class="btn ghost" data-a="ffocus">'+_t("Focused review")+'</button>':'')+'<button class="btn ghost" data-a="fagain">'+_t("New practice session")+'</button><button class="btn ghost" data-a="fleave">'+_t("Back to the house")+'</button></div>';
  return h;
}
function finRun(kind,qs){
  if(!qs.length){toast(_t("Nothing to practise right now."));return;}
  fp.kind=kind;fp.quiz=qs;fp.q=0;fp.picked=null;fp.answers=[];fp.sess=null;fp.plan=null;fp.step='run';render(true);
}
function finDone(m){
  var rec=finGet(m);
  fp.sess=FN.record(rec,fp.answers,{kind:fp.kind,t:Date.now()});
  fp.plan=FN.reviewPlan(fp.answers,m.titles);
  fp.step='result';save();
}

var SHOP_ICON={
  car:'<path d="M3 15v-3l2-5h14l2 5v3z"/><circle cx="7" cy="16" r="2.2" stroke="#fff" stroke-width="1"/><circle cx="17" cy="16" r="2.2" stroke="#fff" stroke-width="1"/>',
  van:'<rect x="2" y="6" width="14" height="10" rx="1.5"/><path d="M16 9h4l2 4v3h-6z"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',
  bus:'<rect x="2" y="5" width="20" height="12" rx="2"/><path d="M4 9h16" stroke="#fff" stroke-width="1.4"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  walk:'<circle cx="12" cy="5" r="2.6"/><path d="M9 21l2-8-2-3 3-2 3 2 1 4-2 1-1-3-1 3 2 6z"/>',
  dog:'<ellipse cx="11" cy="13" rx="7" ry="4"/><circle cx="19" cy="9" r="2.6"/><rect x="6" y="15" width="2" height="5"/><rect x="14" y="15" width="2" height="5"/>',
  tree:'<circle cx="12" cy="9" r="6"/><rect x="11" y="14" width="2" height="7"/>',
  lamp:'<rect x="11" y="10" width="2" height="11"/><circle cx="12" cy="7" r="4.2"/>',
  pool:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M6 12q2-2 4 0t4 0 4 0" fill="none" stroke="#fff" stroke-width="1.6"/>',
  fountain:'<rect x="5" y="16" width="14" height="4" rx="1.5"/><path d="M12 15V6M12 6q-3 1-4 5M12 6q3 1 4 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  flowers:'<circle cx="7" cy="8" r="3"/><circle cx="14" cy="6" r="3"/><circle cx="17" cy="12" r="3"/><path d="M7 11v9M14 9v11M17 15v5" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  fence:'<rect x="3" y="7" width="3" height="13"/><rect x="9" y="7" width="3" height="13"/><rect x="15" y="7" width="3" height="13"/><rect x="2" y="10" width="19" height="2"/><rect x="2" y="15" width="19" height="2"/>',
  statue:'<rect x="6" y="17" width="12" height="4"/><rect x="10" y="9" width="4" height="8"/><circle cx="12" cy="6" r="3"/>',
  bench:'<rect x="3" y="11" width="18" height="3" rx="1"/><rect x="4" y="5" width="16" height="4" rx="1"/><rect x="5" y="14" width="2" height="6"/><rect x="17" y="14" width="2" height="6"/>',
  garden:'<rect x="4" y="15" width="16" height="5" rx="1"/><circle cx="9" cy="10" r="4"/><circle cx="15" cy="11" r="3.5"/>',
  roofpool:'<rect x="3" y="12" width="18" height="8" rx="2"/><rect x="2" y="9" width="20" height="3"/>',
  helipad:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 7v10M15 7v10M9 12h6" stroke="currentColor" stroke-width="2.2" fill="none"/>',
  solar:'<path d="M3 17l3-9h12l3 9z"/><path d="M8 8l-1 9M12 8v9M16 8l1 9M5 12.5h14" stroke="#fff" stroke-width=".9" fill="none"/>',
  dish:'<ellipse cx="12" cy="10" rx="8" ry="5" transform="rotate(-24 12 10)"/><rect x="11" y="12" width="2" height="8"/><circle cx="17" cy="5" r="1.6"/>',
  tank:'<rect x="6" y="6" width="12" height="8" rx="1.5"/><path d="M6 6l6-4 6 4z"/><path d="M8 14l-2 7M16 14l2 7" stroke="currentColor" stroke-width="1.6"/>',
  paint:'<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>'
};
function shopIcon(k){return '<span class="sicon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor">'+(SHOP_ICON[k]||'')+'</svg></span>';}
function shopItem(name,desc,price,control,icon){return '<div class="shopitem">'+(icon?shopIcon(icon):'')+'<div class="grow"><div class="t">'+name+'</div><div class="s">'+desc+'</div></div><div class="shopbuy">'+(price?'<span class="price"><i class="cdot"></i>'+price+'</span>':'')+control+'</div></div>';}
function tryDeco(d,t){
  d=Object.assign({},d);if(!t||!t.item)return d;var k=t.item;
  if(k==='tree')d.tree=Math.min(3,(d.tree|0)+1);
  else if(['lamp','pool','fountain','flowers','fence','statue','bench'].indexOf(k)>=0)d[k]=true;
  else if(['garden','roofpool','helipad','solar','dish','tank'].indexOf(k)>=0){d.roof=k;delete d.garden;}
  else if(k==='paint')d.hue=t.hue;
  return d;
}
function vShop(){
  var sem=curSem();if(!sem)return vWelcome();
  var mods=sem.modules,tab=ui.shopTab||'bld',co=state.coins;
  if(!ui.shopMod||!mods.some(function(x){return x.id===ui.shopMod;}))ui.shopMod=mods[0].id;
  var sm=M(ui.shopMod),d=state.deco[sm.id]||{},tr=ui.shopTry&&ui.shopTry.mod===sm.id?ui.shopTry:null;
  function bb(item,label,off,extra){return '<button class="btn small" data-a="buy" data-item="'+item+'" '+(extra||'')+(off?' disabled':'')+'>'+label+'</button>';}
  function tryB(item,extra){var on=tr&&tr.item===item&&(!extra||tr.hue===+extra);return '<button class="btn small ghost" data-a="shoptry" data-item="'+item+'"'+(extra?' data-hue="'+extra+'"':'')+' aria-pressed="'+(on?'true':'false')+'">'+(on?_t("Previewing"):_t("Try"))+'</button>';}
  function need(p){return !canPay(p)?'<span class="foot need">'+_tf('{n} more coins needed',{n:p-co})+'</span>':'';}
  var h=("<header class=\"stack\"><p class=\"eyebrow\">"+_t("Shop")+"</p><h1 tabindex=\"-1\" id=\"h1\">"+_t("Decorate your city")+"</h1><p class=\"lede\">"+_t("Earn coins by lighting floors, and from the rent your guests pay each day. Everything here is for looks, except the shield.")+"</p><div class=\"coinline\"><i class=\"cdot\"></i><b>")+co+(_t(" coins")+"</b><span>"+_t("Rent right now: +"))+rentPerDay()+(_t(" a day")+"</span></div></header>");
  h+='<div class="shoptabs" role="group" aria-label="'+_t("Shop sections")+'">'+[['bld',_t("For buildings")],['look',_t("Island looks")],['traf',_t("Cars and people")],['use',_t("Useful")]].map(function(t){return '<button class="chip fchip" data-a="shoptab" data-tab="'+t[0]+'" aria-pressed="'+(tab===t[0]?'true':'false')+'">'+t[1]+'</button>';}).join('')+'</div>';
  if(tab==='bld'){
    h+=("<label class=\"f\">"+_t("Place items at")+"<select data-c=\"shopmod\">")+mods.map(function(x){return '<option value="'+x.id+'"'+(x.id===sm.id?' selected':'')+'>'+esc(x.code+' · '+x.name)+'</option>';}).join('')+'</select></label>';
    var pm=cityMods(sem).filter(function(x){return x.id===sm.id;});
    if(tr){pm.forEach(function(x){x.d=tryDeco(x.d,tr);if(tr.item==='paint')x.h=tr.hue;});}
    h+='<div id="shopcity">'+cityBox(pm,{interactive:false,legend:false,island:false,label:_t("Your building")})+'</div>';
    if(tr)h+='<p class="foot tryline" role="status">'+_t("Previewing on ")+esc(sm.code)+_t(". Nothing is bought yet.")+' <button class="link" data-a="shoptry" data-item="">'+_t("Stop previewing")+'</button></p>';
    var c=esc(sm.code);
    function own(k,t,desc,price){return shopItem(t,desc,d[k]?0:price,d[k]?("<span class=\"foot\">"+_t("Owned")+"</span>"):tryB(k)+bb(k,_t("Buy"),!canPay(price))+(canPay(price)?'':need(price)),k);}
    function roof(k,t,desc,price){var on=roofOf(d)===k;return shopItem(t,desc,on?0:price,on?("<span class=\"foot\">"+_t("On the roof")+"</span>"):tryB(k)+bb(k,roofOf(d)?_t("Swap"):_t("Buy"),!canPay(price))+(canPay(price)?'':need(price)),k);}
    h+=("<section class=\"stack\"><h3>"+_t("Around "))+c+'</h3>'
     +shopItem(_t("Tree"),_t("Plant a tree next to ")+c+' ('+(d.tree||0)+' of 3).',(d.tree||0)>=3?0:PRICE.tree,((d.tree||0)>=3?'<span class="foot">'+_t("All planted")+'</span>':tryB('tree')+bb('tree',_t("Plant"),!canPay(PRICE.tree))+(canPay(PRICE.tree)?'':need(PRICE.tree))),'tree')
     +own('lamp',_t("Street lamps"),_t("Two glowing lamps in front of ")+c+'.',PRICE.lamp)
     +own('pool',_t("Swimming pool"),_t("A pool in the garden of ")+c+'.',PRICE.pool)
     +own('fountain',_t("Fountain"),_t("A small fountain at the front door."),PRICE.fountain)
     +own('flowers',_t("Flower beds"),_t("A colourful flower bed next to the entrance."),PRICE.flowers)
     +own('statue',_t("Statue"),_t("A stone statue on a pedestal."),PRICE.statue)
     +own('bench',_t("Bench"),_t("A wooden bench in a quiet corner."),PRICE.bench)
     +own('fence',_t("Fence"),_t("A low white fence around the plot."),PRICE.fence)
     +("<h3>"+_t("On the roof of "))+c+'</h3>'
     +roof('garden',_t("Rooftop garden"),_t("Green planters and small trees."),PRICE.garden)
     +roof('roofpool',_t("Rooftop pool"),_t("A pool with a view. Swapping replaces the current roof item."),PRICE.roofpool)
     +roof('helipad',_t("Helipad"),_t("A landing pad for important guests."),PRICE.helipad)
     +roof('solar',_t("Solar panels"),_t("Two rows of panels catching the moonlight."),PRICE.solar)
     +roof('dish',_t("Satellite dish"),_t("A dish pointing at the stars."),PRICE.dish)
     +roof('tank',_t("Water tower"),_t("A little wooden water tower."),PRICE.tank)
     +("<h3>"+_t("Colour")+"</h3>")
     +shopItem(_t("Paint"),_t("Repaint ")+c+_t(" in another colour."),PRICE.paint,'<div class="swatches">'+[20,45,95,165,215,270,330].map(function(hu){return '<button class="sw'+(d.hue===hu?' on':'')+(tr&&tr.item==='paint'&&tr.hue===hu?' try':'')+'" style="background:hsl('+hu+' 45% 48%)" data-a="shoptry" data-item="paint" data-hue="'+hu+("\" aria-label=\""+_t("Preview colour "))+hu+'"></button>';}).join('')+(d.hue!=null?("<button class=\"btn small ghost\" data-a=\"buy\" data-item=\"unpaint\">"+_t("Original")+"</button>"):'')+'</div>'+(tr&&tr.item==='paint'?bb('paint',_t("Buy this colour"),!canPay(PRICE.paint),'data-hue="'+tr.hue+'"'):'')+(canPay(PRICE.paint)?'':need(PRICE.paint)),'paint')
     +'</section>';
  }
  else if(tab==='look'){
    var sk=sceneKey(),pv=SCENES[ui.shopPrev]?ui.shopPrev:'';
    var dls=state.sems.length>1?state.sems.map(function(x){return {id:x.id,name:x.name,mods:cityMods(x),active:x.id===sem.id};}):null;
    h+=("<p class=\"foot\">"+_t("Buy a look once, then switch between the ones you own for free. A look covers the whole island, with its weather.")+"</p>");
    h+='<div id="shopcity">'+cityBox(cityMods(sem),{interactive:false,legend:false,scene:pv||sk,districts:dls,traffic:true,label:_t("Your island")})+'</div>';
    if(pv)h+='<p class="foot tryline" role="status">'+_t("Previewing ")+esc(sceneName(pv))+_t(". Nothing is bought yet.")+' <button class="link" data-a="shopprev" data-scene="">'+_t("Stop previewing")+'</button></p>';
    h+='<section class="stack">'+Object.keys(SCENES).map(function(k){
      var owned=k==='park'||state.sceneOwn[k],inuse=sk===k,pr=owned?0:PRICE.scene;
      var ctl=(inuse?("<span class=\"foot\">"+_t("In use")+"</span>"):((pv===k?'':'<button class="btn small ghost" data-a="shopprev" data-scene="'+k+'">'+_t("Preview")+'</button>')+'<button class="btn small" data-a="buy" data-item="scene" data-scene="'+k+'" '+(!owned&&!canPay(PRICE.scene)?'disabled':'')+'>'+(owned?_t("Use"):_t("Buy"))+'</button>'+(!owned&&!canPay(PRICE.scene)?need(PRICE.scene):'')));
      return '<div class="shopitem"><span class="city static scthumb bg-'+k+'" aria-hidden="true"></span><div class="grow"><div class="t">'+esc(sceneName(k))+'</div><div class="s">'+esc(sceneInfo(k))+'</div></div><div class="shopbuy">'+(pr?'<span class="price"><i class="cdot"></i>'+pr+'</span>':'')+ctl+'</div></div>';
    }).join('')+'</section>';
  }
  else if(tab==='traf'){
    var dls2=state.sems.length>1?state.sems.map(function(x){return {id:x.id,name:x.name,mods:cityMods(x),active:x.id===sem.id};}):null;
    var tt=ui.trTry,gg=ui.trafGeo||{C:2,R:2},cap=VT.capacity(gg.C,gg.R),hu=ui.trHue;
    h+='<p class="foot">'+_t("Each car or person costs 1 coin. They drive and walk on the streets and pavements, and keep out of the way of buildings and each other.")+'</p>';
    h+='<div id="shopcity">'+cityBox(cityMods(sem),{interactive:false,legend:false,districts:dls2,traffic:true,label:_t("Your island")})+'</div>';
    h+='<div class="row tight swrow"><span class="foot">'+_t("Colour")+'</span><div class="swatches">'+[5,30,55,120,200,265,320].map(function(c){return '<button class="sw'+(hu===c?' on':'')+'" style="background:hsl('+c+' 62% 48%)" data-a="trhue" data-h="'+c+'" aria-pressed="'+(hu===c?'true':'false')+'" aria-label="'+_t("Colour ")+c+'"></button>';}).join('')+'</div></div>';
    if(tt)h+='<p class="foot tryline" role="status">'+_t("Previewing ")+esc(tt.kind==='car'?CAR_NAME(tt.type):PED_NAME(tt.type))+_t(". Nothing is bought yet.")+' <button class="link" data-a="trtry" data-kind="">'+_t("Stop previewing")+'</button></p>';
    function trItem(kind,type,name,info,icon){
      var full=(kind==='car'?state.traffic.cars.length>=cap.cars:state.traffic.peds.length>=cap.peds),on=tt&&tt.kind===kind&&tt.type===type;
      return shopItem(esc(name),esc(info),PRICE.vehicle,'<button class="btn small ghost" data-a="trtry" data-kind="'+kind+'" data-type="'+type+'" aria-pressed="'+(on?'true':'false')+'">'+(on?_t("Previewing"):_t("Try"))+'</button><button class="btn small" data-a="trbuy" data-kind="'+kind+'" data-type="'+type+'"'+((full||!canPay(PRICE.vehicle))?' disabled':'')+'>'+_t("Buy")+'</button>'+(full?'<span class="foot need">'+_t("The streets are full.")+'</span>':(canPay(PRICE.vehicle)?'':need(PRICE.vehicle))),icon);
    }
    h+='<section class="stack"><h3>'+_t("Cars")+' <span class="foot">'+state.traffic.cars.length+' / '+cap.cars+'</span></h3>'+VT.CAR_TYPES.map(function(t){return trItem('car',t,CAR_NAME(t),CAR_INFO(t),t==='bus'?'bus':t==='van'?'van':'car');}).join('')
     +'<h3>'+_t("People")+' <span class="foot">'+state.traffic.peds.length+' / '+cap.peds+'</span></h3>'+VT.PED_KINDS.map(function(k){return trItem('ped',k,PED_NAME(k),PED_INFO(k),k==='dog'?'dog':'walk');}).join('')+'</section>';
    h+='<p class="foot">'+_t("Room depends on how long your streets are. Add buildings or a semester and there is space for more.")+'</p>';
    var mine=state.traffic.cars.map(function(c){return {id:c.id,n:CAR_NAME(c.t),h:c.h};}).concat(state.traffic.peds.map(function(q){return {id:q.id,n:PED_NAME(q.k),h:q.h};}));
    if(mine.length)h+='<section class="card stack"><h3>'+_t("Yours")+'</h3><ul class="list">'+mine.map(function(m){return '<li><div class="matrow" style="align-items:center"><span class="vleg" style="--h:'+m.h+'"><i></i></span><div class="grow t">'+esc(m.n)+'</div><button class="btn small ghost" data-a="trdel" data-id="'+m.id+'">'+_t("Send away")+'</button></div></li>';}).join('')+'</ul></section>';
  }
  else {
    h+='<section class="stack"><h3>'+_t("Useful")+'</h3>'
     +shopItem(_t("Shield"),_t("Saves one fading light, any floor, without a check. You can hold 2 (")+state.shields+_t(" now)."),PRICE.shield,bb('shield',_t("Buy"),!canPay(PRICE.shield)||state.shields>=2)+(canPay(PRICE.shield)?'':need(PRICE.shield)),'shield')+'</section>';
  }
  h+=("<section class=\"card stack\"><h3>"+_t("How coins work")+"</h3><p class=\"lede\">"+_t("First light on a floor +10. Saving a fading light +5. A week lit in every module +15. A finished building +50. Each lit floor pays 1 coin of rent a day (up to 25), stored for 3 days at most. Floors you keep on for good pay no rent.")+"</p></section>")+foot();
  return h;
}
function vDeadlines(){
  var sem=curSem(); if(!sem) return vWelcome();
  if(!ui.dl) ui.dl={title:'',date:'',mod:'',kind:'Exam'};
  var all=semDeadlines(sem).sort(function(a,b){return pdate(a.date)-pdate(b.date);});
  var h=("<header class=\"stack\"><p class=\"eyebrow\">"+_t("Deadlines")+"</p><h1 tabindex=\"-1\" id=\"h1\">"+_t("What is due")+"</h1><p class=\"lede\">"+_t("Tick things off as you finish them.")+"</p></header>");
  h+=("<section class=\"card stack\"><h3>"+_t("Add a deadline")+"</h3><label class=\"f\">"+_t("What")+"<input type=\"text\" id=\"dl-title\" data-dl=\"title\" value=\"")+esc(ui.dl.title)+("\" placeholder=\""+_t("Midterm, assignment 2…")+"\"></label>")
   +("<div class=\"grid2\"><label class=\"f\">"+_t("Date")+"<input type=\"date\" data-dl=\"date\" value=\"")+esc(ui.dl.date)+("\"></label><label class=\"f\">"+_t("Module")+"<select data-dl=\"mod\"><option value=\"\">"+_t("None")+"</option>")+sem.modules.map(function(m){return '<option value="'+m.id+'"'+(ui.dl.mod===m.id?' selected':'')+'>'+esc(m.code)+'</option>';}).join('')+'</select></label></div>'
   +("<label class=\"f\">"+_t("Kind")+"<select data-dl=\"kind\">")+['Exam','Test','Assignment','Project','Other'].map(function(k){return '<option value="'+k+'"'+(ui.dl.kind===k?' selected':'')+'>'+_t(k)+'</option>';}).join('')+("</select></label><div class=\"row\"><button class=\"btn\" data-a=\"adddl\">"+_t("Add")+"</button></div></section>");
  h+='<ul class="list">'+all.map(function(d){var m=d.mod?M(d.mod):null,done=!!state.tasksDone[d.id],n=daysTo(d);
    return '<li><div class="matrow" style="align-items:center"><input type="checkbox" data-c="dead" data-id="'+d.id+'" '+(done?'checked':'')+(" aria-label=\""+_t("Done: "))+esc(d.title)+'"><div class="grow"><div class="t"'+(done?' style="text-decoration:line-through;opacity:.6"':'')+'>'+esc(d.title)+'</div><div class="s">'+(m?esc(m.code)+' · ':'')+esc(_t(d.kind||''))+' · '+fmt(d.date)+'</div></div><span class="chip'+(n<=3&&n>=0&&!done?' warn':'')+'">'+rel(d)+'</span><button class="btn small ghost" data-a="deldl" data-id="'+d.id+("\" aria-label=\""+_t("Delete "))+esc(d.title)+'">✕</button></div></li>';}).join('')+'</ul>';
  if(!all.length) h+=("<p class=\"lede\">"+_t("No deadlines yet.")+"</p>");
  return h;
}

/* ================= setup: one module or a whole semester, with the least typing possible ================= */
function setupDefaults(mode){
  var sm=curSem();
  return {mode:mode==='module'&&sm?'module':'semester',name:state.name||'',sname:_t("Semester ")+(state.sems.length+1),week:1,start:'',mods:[{code:'',name:'',units:14,kw:'',ul:''}]};
}
function setupStart(S){
  if(/^\d{4}-\d{2}-\d{2}$/.test(S.start||''))return S.start;
  return PL.weekStart(parseInt(S.week,10)||1,new Date());
}
function vSetup(r){
  var want=(r&&r.mode)||'';
  if(!ui.setup||(want&&ui.setup.mode!==want&&!ui.setup.touched))ui.setup=setupDefaults(want);
  var S=ui.setup,sm=curSem(),one=S.mode==='module'&&!!sm;
  var h="<header class=\"stack\"><p class=\"eyebrow\">"+(one?_t("New module"):_t("New semester"))+"</p><h1 tabindex=\"-1\" id=\"h1\">"+(one?_t("Add a module"):_t("Build your district"))+"</h1><p class=\"lede\">"+(one?_t("The new building appears in ")+esc(sm.name)+_t(". Only the name is needed. You can change everything later.")
    :_t("A building for each module, a floor for each week. Start with just the names. Everything else is optional and can be changed later."))+"</p></header>";
  if(sm){
    h+='<div class="tabs" role="radiogroup" aria-label="'+esc(_t("What do you want to set up?"))+'">'
      +'<button role="radio" aria-checked="'+(one)+'" aria-selected="'+(one)+'" data-a="setupmode" data-v="module">'+_t("Just one module")+'</button>'
      +'<button role="radio" aria-checked="'+(!one)+'" aria-selected="'+(!one)+'" data-a="setupmode" data-v="semester">'+_t("A whole new semester")+'</button></div>'
      +'<p class="foot" style="margin:0">'+(one?_t("The module is added to your current semester."):_t("A new semester gets its own district. Add as many modules as you like."))+'</p>';
  } else h+='<p class="foot" style="margin:0">'+_t("You can start with a single module and add the others whenever you like.")+'</p>';
  h+='<div id="setupcity">'+setupCityHTML()+'</div>';
  if(!one){
    h+="<section class=\"card stack\"><label class=\"f\">"+_t("Your name (optional)")+"<input type=\"text\" data-sb=\"name\" value=\""+esc(S.name)+"\" maxlength=\"30\"></label>"
     +"<label class=\"f\">"+_t("Semester name")+"<input type=\"text\" data-sb=\"sname\" value=\""+esc(S.sname)+"\" maxlength=\"40\" placeholder=\""+esc(_t("Autumn 2026"))+"\"><span class=\"hint\">"+_t("Only for you, for example “Autumn 2026”.")+"</span></label>"
     +"<label class=\"f\">"+_t("Which week are you in right now?")+"<input type=\"number\" min=\"1\" max=\"30\" data-sb=\"week\" value=\""+esc(S.week)+"\"><span class=\"hint\">"+_t("Not at the start of the semester? Enter the current week. The earlier weeks stay empty and are never marked as late.")+"</span></label>"
     +"<details><summary>"+_t("Exact start date (optional)")+"</summary><label class=\"f\">"+_t("First teaching week starts")+"<input type=\"date\" data-sb=\"start\" value=\""+esc(S.start)+"\"><span class=\"hint\">"+_t("Leave empty to use the week above.")+"</span></label></details></section>";
  }
  h+="<section class=\"stack\"><h2>"+(one?_t("The module"):_t("Modules"))+"</h2>"+S.mods.map(function(m,i){
    return "<div class=\"modrow\"><div class=\"stack\"><label class=\"f\">"+_t("Module name")+"<input type=\"text\" data-sb=\"mods."+i+".name\" value=\""+esc(m.name)+"\" maxlength=\"60\" placeholder=\"Computer Networks Basics\" autocomplete=\"off\"><span class=\"hint\">"+_t("The name you use for the course. Example: Computer Networks Basics.")+"</span></label>"
     +"<details><summary>"+_t("More options (all optional)")+"</summary><div class=\"stack\" style=\"margin-top:10px\">"
     +"<label class=\"f\">"+_t("Short code")+"<input type=\"text\" data-sb=\"mods."+i+".code\" value=\""+esc(m.code)+"\" maxlength=\"8\" placeholder=\""+esc(PL.autoCode(m.name||'Computer Networks Basics',modCodes(i)))+"\"><span class=\"hint\">"+_t("The label on the building. If you leave it empty, Booklyn makes one from the name.")+"</span></label>"
     +"<label class=\"f\">"+_t("How many floors?")+"<input type=\"number\" min=\"1\" max=\"30\" data-sb=\"mods."+i+".units\" value=\""+esc(m.units)+"\"><span class=\"hint\">"+_t("One per week of teaching. Not sure? Keep 14. You can add or remove floors at any time.")+"</span></label>"
     +"<label class=\"f\">"+_t("This module is organised by")+"<select data-sb=\"mods."+i+".ul\">"+[['',_t("Weeks")],['topic',_t("Topics")],['chapter',_t("Chapters")]].map(function(o){return '<option value="'+o[0]+'"'+((m.ul||'')===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+"</select></label>"
     +"<label class=\"f\">"+_t("Words that help sort files")+"<input type=\"text\" data-sb=\"mods."+i+".kw\" value=\""+esc(m.kw)+"\" placeholder=\""+esc(_t("router, ipv4, subnet"))+"\"><span class=\"hint\">"+_t("Booklyn uses them to guess which module a file belongs to. You can skip this: you can always choose the module yourself when you import.")+"</span></label>"
     +"</div></details>"
     +(S.mods.length>1?"<div><button class=\"btn small ghost\" data-a=\"rmmod\" data-i=\""+i+"\">"+_t("Remove module")+"</button></div>":'')+"</div></div>";}).join('')
   +(one?'':"<div class=\"row\"><button class=\"btn ghost\" data-a=\"addmod\">"+_t("＋ Add a module")+"</button></div>")+"</section>";
  h+="<div class=\"row\"><button class=\"btn\" data-a=\"buildsem\">"+(one?_t("Add this module"):_t("Build my district"))+"</button>"+(state.sems.length?"<button class=\"btn ghost\" data-a=\"go\" data-to=\"#/\">"+_t("Cancel")+"</button>":'')+'</div>';
  return h;
}
function modCodes(skip){
  var out=[],sm=curSem();
  if(ui.setup&&ui.setup.mode==='module'&&sm)sm.modules.forEach(function(m){out.push(m.code);});
  if(ui.setup)ui.setup.mods.forEach(function(m,i){if(i!==skip&&String(m.code).trim())out.push(String(m.code).trim());});
  return out;
}
function setupBuild(){
  var S=ui.setup,one=S.mode==='module'&&!!curSem();
  var mods=S.mods.filter(function(m){return String(m.name).trim();});
  if(!mods.length){toast(_t("Enter a name for the module first."));return;}
  var sem=one?curSem():{id:uid(),name:String(S.sname).trim()||_t("Semester"),start:setupStart(S),demo:false,finished:false,modules:[]};
  var base=one?sem.modules.length:0,taken=sem.modules.map(function(m){return m.code;}),firstNew=null;
  mods.forEach(function(m,i){
    var typed=String(m.code).trim().toUpperCase().slice(0,8),code=typed||PL.autoCode(String(m.name).trim(),taken);
    taken.push(code);
    var n=clamp(parseInt(m.units,10)||14,1,MAXU),t=[];
    var ulk=m.ul==="topic"||m.ul==="chapter"?m.ul:"";for(var u=1;u<=n;u++)t.push(UL({ul:ulk})+u);
    var nm={id:uid(),ul:ulk||undefined,code:code,name:String(m.name).trim(),h:HUES[(state.sems.length*3+base+i)%HUES.length],units:n,kw:String(m.kw).trim()||ALIASES[code]||'',titles:t,base:{}};
    sem.modules.push(nm);if(!firstNew)firstNew=nm;
  });
  if(!one){if(S.name)state.name=S.name;state.sems.push(sem);state.activeSem=sem.id;}
  ui.setup=null;ui.cityBuild=true;ui.cityAuto=true;ui.cityT={x:0,y:0,k:1};save();go('#/');
  toast(one?_t("The module is ready. Tap its building to add files."):_t("Your district is ready. Tap a building to add its first files."));
}

/* ================= progress by module and week ================= */
function modPace(m,sem){
  var wk=sem?weekNo(sem):1,due=0,litDue=0,tot=0,litTot=0;
  for(var u=1;u<=m.units;u++){
    var has=mats(m,u).length>0,on=isOn(uStatus(m,u));
    if(has){tot++;if(on)litTot++;if(u<=wk){due++;if(on)litDue++;}}
  }
  return PL.pace(due,litDue,tot,litTot);
}
function paceChip(p){
  if(p.state==='behind')return '<span class="chip warn">'+p.gap+_pl(p.gap,' floor to catch up',' floors to catch up')+'</span>';
  if(p.state==='track')return '<span class="chip ok">'+_t("On track")+'</span>';
  if(p.state==='done')return '<span class="chip ok">'+_t("All lit")+'</span>';
  if(p.state==='early')return '<span class="chip">'+_t("Not due yet")+'</span>';
  return '<span class="chip">'+_t("No files yet")+'</span>';
}
/* one small box per floor: lit, due and still dark, waiting, or no files; the box of the current week has a ring */
function weekStrip(m,sem){
  var wk=sem?weekNo(sem):1;
  return '<div class="wstrip" role="list" aria-label="'+esc(m.code+': '+_t("progress by floor"))+'">'+Array.apply(null,{length:m.units}).map(function(_,i){
    var u=i+1,has=mats(m,u).length>0,on=isOn(uStatus(m,u)),cls=on?'on':has?(u<=wk?'late':'todo'):'none',lab={on:_t("lit"),late:_t("due, not lit yet"),todo:_t("has files, not due yet"),none:_t("no files")}[cls];
    return '<button class="wb '+cls+(u===wk?' cur':'')+'" role="listitem" data-a="go" data-to="#/m/'+m.id+'/'+u+'" title="'+esc(UL(m)+u+' · '+lab)+'" aria-label="'+esc(UL(m)+u+': '+lab)+'"></button>';
  }).join('')+'</div>';
}
/* a key for the city: which building is which module, how far it is, who is behind */
function cityKeyHTML(sem){
  if(!sem.modules.length)return '';
  return '<details class="citykey"><summary>'+_t("What the buildings are")+'</summary><p class="foot" style="margin:0">'+_t("Each building is a module and each floor a week. A lit window is a floor you have passed.")+'</p><ul>'
   +sem.modules.map(function(m){var c=litCount(m),p=modPace(m,sem);return '<li><button class="keyitem" data-a="go" data-to="#/m/'+m.id+'"><i class="kswatch" style="--h:'+m.h+'"></i><strong>'+esc(m.code)+'</strong><span class="foot">'+c+'/'+m.units+'</span>'+paceChip(p)+'</button></li>';}).join('')+'</ul></details>';
}
/* the three things students do all the time, one tap away */
function quickBarHTML(sem){
  var n=nextUp(sem);
  return '<section class="quick" aria-label="'+esc(_t("Quick actions"))+'"><form class="row" data-form="qsearch"><label class="sr" for="qs">'+_t("Find a module or document")+'</label><input type="search" id="qs" class="grow" placeholder="'+esc(_t("Find a module or document…"))+'" autocomplete="off" maxlength="120"><button class="btn" type="submit">'+_t("Search")+'</button></form>'
   +'<div class="row">'+(n?'<button class="btn" data-a="go" data-to="#/m/'+n.m.id+'/'+n.u+'/study">'+_t("Start a quiz")+' · '+esc(n.m.code)+' '+esc(UL(n.m)+n.u)+'</button>':'<button class="btn" data-a="go" data-to="#/port">'+_t("Add files")+'</button>')
   +'<button class="btn ghost" data-a="go" data-to="#/plan">'+_t("Plan")+(planDueNow()?' · '+planDueNow():'')+'</button></div></section>';
}
/* ----- welcome tour: a few short steps that point at the main places, so the screens can stay quiet ----- */
function tourSteps(){return [
  {to:'',t:_t("Your city"),d:_t("Each building is a module and each floor a week. A lit window is a floor you have passed.")},
  {to:'#/port',t:_t("The Port"),d:_t("Drop your slides and scripts here. Preview any file first, then import it or discard it.")},
  {to:'#/search',t:_t("Search"),d:_t("Find modules, floors, files and notes in one place. Every module keeps the colour of its building.")},
  {to:'#/deadlines',t:_t("Deadlines and plan"),d:_t("Deadlines, questions and review reminders, as a calendar or a list.")},
  {to:'#/shop',t:_t("Coins and shop"),d:_t("Coins are a reward for studying. Spend them on decorations whenever you like.")},
  {to:'#/settings',t:_t("Settings"),d:_t("Choose gentle mode, quiz length and the AI option for questions. You can repeat this tour here any time.")}
];}
function tourEnd(){ui.tour=null;state.tour=true;save();render();}
/* starts by itself once, for someone who has not added or studied anything yet */
function tourAutoHTML(r){
  if(!ui.tour&&!ui.tourSeen&&r.name==='campus'&&!state.tour&&!state.onb&&state.sems.length){
    var sem=curSem();
    if(sem&&!sem.demo&&!FILES.some(function(f){return f.status==='imported'&&f.sem===sem.id;})&&totals(sem).l===0){ui.tour={i:0};}
    ui.tourSeen=true;
  }
  var t=ui.tour;if(!t)return '';
  var st=tourSteps(),s=st[Math.min(t.i,st.length-1)],last=t.i>=st.length-1;
  return '<aside class="tour" role="dialog" aria-labelledby="tourt" aria-modal="false"><p class="eyebrow">'+_t("Quick tour")+' · '+(t.i+1)+' / '+st.length+'</p><h2 id="tourt">'+s.t+'</h2><p style="margin:0">'+s.d+'</p><div class="row"><button class="btn ghost small" data-a="tourend">'+_t("Skip the tour")+'</button><span class="grow"></span>'+(t.i>0?'<button class="btn ghost small" data-a="tourprev">'+_t("Back")+'</button>':'')+'<button class="btn small" data-a="tournext">'+(last?_t("Done"):_t("Next"))+'</button></div></aside>';
}
function tourMark(){
  var to=ui.tour?tourSteps()[Math.min(ui.tour.i,tourSteps().length-1)].to:'';
  document.querySelectorAll('.navbtn').forEach(function(b){b.classList.toggle('tourhl',!!to&&b.dataset.to===to);});
}
/* first steps, shown until the student has a lit floor, and always dismissible */
function onboardHTML(sem){
  if(state.onb||sem.demo)return '';
  var hasFiles=FILES.some(function(f){return f.status==='imported'&&f.sem===sem.id;}),lit=totals(sem).l>0;
  if(hasFiles&&lit)return '';
  var n=nextUp(sem);
  function step(done,text,btn){return '<li class="'+(done?'done':'')+'"><span class="tick" aria-hidden="true">'+(done?'✓':'•')+'</span><span class="grow">'+text+'</span>'+(done?'':btn)+'</li>';}
  return '<section class="card stack onb"><div class="row between"><h3>'+_t("How Booklyn works")+'</h3><div class="row tight"><button class="btn small" data-a="tourstart">'+_t("Take the tour")+'</button><button class="btn ghost small" data-a="onbdone">'+_t("Hide this")+'</button></div></div><ol class="steps3">'
   +step(sem.modules.length>0,_t("Set up your modules"),'<button class="btn small ghost" data-a="go" data-to="#/setup/module">'+_t("Add a module")+'</button>')
   +step(hasFiles,_t("Add your slides and scripts in the Port"),'<button class="btn small" data-a="go" data-to="#/port">'+_t("Open the Port")+'</button>')
   +step(lit,_t("Study a floor and pass the short check to light it"),n?'<button class="btn small" data-a="go" data-to="#/m/'+n.m.id+'/'+n.u+'/study">'+_t("Start")+'</button>':'')
   +step(false,_t("Earn coins, decorate your city and see which modules need you"),'<button class="btn small ghost" data-a="go" data-to="#/coins">'+_t("How coins work")+'</button>')
   +'</ol></section>';
}

/* ================= coins: when, why and how many, and what they are for ================= */
function vCoins(){
  var tot=PL.ledgerTotals(state.ledger),rent=rentPerDay();
  var h='<button class="back" data-a="go" data-to="#/">'+_t("← Campus")+'</button><header class="stack"><p class="eyebrow">'+_t("Coins")+'</p><h1 tabindex="-1" id="h1">'+state.coins+' '+_t("coins")+'</h1><p class="lede">'+_t("Coins are a reward for studying. Nothing takes coins away except what you choose to buy.")+'</p></header>';
  h+='<section class="card stack"><h2>'+_t("How you earn them")+'</h2><ul class="list tight earn">'
   +'<li><strong>+10</strong><span>'+_t("the first time you light a floor")+'</span></li>'
   +'<li><strong>+5</strong><span>'+_t("when you light a floor again after it was due")+'</span></li>'
   +'<li><strong>+15</strong><span>'+_t("when a week is lit in every module")+'</span></li>'
   +'<li><strong>+50</strong><span>'+_t("when every floor of a module is lit")+'</span></li>'
   +'<li><strong>+1</strong><span>'+_t("per lit floor, every day")+' · '+_t("rent from your guests, up to 25 a day, kept for 3 days")+(rent?' · '+_t("now: +")+rent+_t(" a day"):'')+'</span></li></ul></section>';
  h+='<section class="card stack"><h2>'+_t("From a quiz to your city")+'</h2><ol class="steps3"><li><span class="tick">1</span><span>'+_t("Pass the check of a floor: its light goes on and you earn coins.")+'</span></li><li><span class="tick">2</span><span>'+_t("A guest moves in and pays rent every day while the light is on.")+'</span></li><li><span class="tick">3</span><span>'+_t("Spend coins in the Shop on trees, lamps, roofs and paint. They appear on your buildings.")+'</span></li></ol>'
   +'<div class="row"><button class="btn" data-a="go" data-to="#/shop">'+_t("Open the Shop")+'</button><button class="btn ghost" data-a="go" data-to="#/">'+_t("See the city")+'</button></div></section>';
  h+='<section class="card"><details><summary><h2 style="display:inline">'+_t("What they buy")+'</h2></summary><ul class="list tight" style="margin-top:10px">'
   +['tree','lamp','flowers','fence','bench','fountain','pool','statue','garden','solar','dish','tank','roofpool','helipad','paint','shield'].map(function(k){return '<li><span>'+esc(shopLabel(k))+'</span> <strong>'+PRICE[k]+'</strong></li>';}).join('')
   +'<li><span>'+_t("New look for the whole island")+'</span> <strong>'+PRICE.scene+'</strong></li><li><span>'+_t("A car or a person for your streets")+'</span> <strong>'+PRICE.vehicle+'</strong></li></ul></details></section>';
  h+='<section class="stack"><h2>'+_t("Your history")+'</h2>';
  if(!state.ledger.length)h+='<p class="lede">'+_t("No coins earned yet. Pass the check of a floor to earn your first 10.")+'</p>';
  else h+='<p class="foot">'+_t("Earned ")+tot.earned+_t(" · spent ")+tot.spent+'</p><ul class="list">'+state.ledger.slice().reverse().map(function(e){var m=e.mod?M(e.mod):null;return '<li><div class="item"><span class="amt '+(e.n>0?'plus':'minus')+'">'+(e.n>0?'+':'−')+Math.abs(e.n)+'</span><div class="grow"><div class="t">'+esc(e.why||'')+'</div><div class="s">'+(m?esc(m.code)+' · ':'')+esc(new Date(e.t).toLocaleDateString(LOC(),{day:'numeric',month:'short'}))+'</div></div></div></li>';}).join('')+'</ul><p class="foot">'+_t("The last 60 changes are kept.")+'</p>';
  return h+'</section>'+foot();
}

/* ================= plan: questions, deadlines and review reminders on one calendar or list ================= */
function planItems(){
  var items=[],alive={};
  state.sems.forEach(function(s){s.modules.forEach(function(m){alive[m.id]=m;});});
  var sem=curSem();
  if(sem)semDeadlines(sem).forEach(function(d){if(!state.tasksDone[d.id])items.push({date:d.date,kind:'deadline',title:d.title,mod:d.mod||'',to:'#/deadlines'});});
  state.questions.forEach(function(q){if(q.due&&!q.done&&alive[q.mod])items.push({date:q.due,kind:'question',title:q.text,mod:q.mod,to:'#/questions'});});
  state.snotes.forEach(function(n){if(!n.due)return;var f=fileById(n.file);if(!f||f.status!=='imported')return;var kk=SN.kindOf(f.name);items.push({date:n.due,kind:'note',title:n.text.length>120?n.text.slice(0,120)+'…':n.text,mod:f.mod&&alive[f.mod]?f.mod:'',to:(kk==='page'||kk==='time')?'#/read/'+f.id+'/'+(n.page||n.at||0):'#/file/'+f.id,nid:n.id});});
  Object.keys(state.rem).forEach(function(k){var p=k.split(':'),m=alive[p[0]];if(m&&+p[1]>=1&&+p[1]<=m.units)items.push({date:state.rem[k],kind:'review',title:_t("Review: ")+m.titles[+p[1]-1],mod:m.id,to:'#/m/'+m.id+'/'+p[1],key:k});});
  return items.sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0;});
}
function planDueNow(){var t=qToday();return planItems().filter(function(i){return i.date<=t;}).length;}
function planRow(i){
  var m=i.mod?M(i.mod):null,today=qToday(),late=i.date<today;
  return '<li><div class="item"><span class="kdot k-'+i.kind+'" aria-hidden="true"></span><div class="grow"><div class="t" style="overflow-wrap:anywhere">'+esc(i.title)+'</div><div class="s">'+({deadline:_t("Deadline"),question:_t("Question"),review:_t("Review"),note:_t("Note")}[i.kind])+(m?' · '+esc(m.code):'')+' · '+esc(fmt(i.date))+'</div></div>'
   +'<div class="row tight planact">'+(late?'<span class="chip warn">'+_t("Overdue")+'</span>':i.date===today?'<span class="chip">'+_t("Today")+'</span>':'')
   +'<button class="btn small ghost" data-a="go" data-to="'+esc(i.to)+'">'+_t("Open")+'</button>'+(i.key?'<button class="btn small ghost" data-a="remclear" data-k="'+esc(i.key)+'">'+_t("Clear")+'</button>':'')+(i.nid?'<button class="btn small ghost" data-a="sndueclear" data-id="'+esc(i.nid)+'">'+_t("Clear")+'</button>':'')+'</div></div></li>';
}
function vPlan(){
  var sem=curSem();if(!sem)return vWelcome();
  var now=new Date();if(ui.calY===undefined){ui.calY=now.getFullYear();ui.calM=now.getMonth();}
  var items=planItems(),by=PL.byDay(items),today=qToday(),view=state.calView==='list'?'list':'month';
  var h='<button class="back" data-a="go" data-to="#/">'+_t("← Campus")+'</button><header class="stack"><p class="eyebrow">'+_t("Plan")+'</p><h1 tabindex="-1" id="h1">'+_t("Your calendar")+'</h1><p class="lede">'+_t("Deadlines, lesson questions with a date, review reminders and note reminders, all in one place.")+'</p></header>';
  h+='<div class="tabs" role="tablist"><button role="tab" aria-selected="'+(view==='month')+'" data-a="calview" data-v="month">'+_t("Month")+'</button><button role="tab" aria-selected="'+(view==='list')+'" data-a="calview" data-v="list">'+_t("List")+'</button></div>';
  h+='<ul class="calkey" aria-hidden="true"><li><i class="kdot k-deadline"></i>'+_t("Deadline")+'</li><li><i class="kdot k-question"></i>'+_t("Question")+'</li><li><i class="kdot k-review"></i>'+_t("Review")+'</li><li><i class="kdot k-note"></i>'+_t("Note")+'</li></ul>';
  if(!items.length)h+='<p class="lede">'+_t("Nothing planned yet. Add a deadline, give a question a lesson date, or plan a review below.")+'</p>';
  if(view==='month'){
    var grid=PL.monthGrid(ui.calY,ui.calM),title=new Date(ui.calY,ui.calM,1).toLocaleDateString(LOC(),{month:'long',year:'numeric'}),dn=[1,2,3,4,5,6,7].map(function(d){return new Date(2024,0,d).toLocaleDateString(LOC(),{weekday:'short'});});
    h+='<section class="card stack cal"><div class="row between"><button class="btn ghost small" data-a="calnav" data-d="-1" aria-label="'+esc(_t("Previous month"))+'">‹</button><h2 style="margin:0">'+esc(title)+'</h2><button class="btn ghost small" data-a="calnav" data-d="1" aria-label="'+esc(_t("Next month"))+'">›</button></div>'
     +'<div class="calgrid" role="grid"><div class="calhead" role="row">'+dn.map(function(d){return '<span role="columnheader">'+esc(d)+'</span>';}).join('')+'</div>'
     +grid.map(function(row){return '<div class="calrow" role="row">'+row.map(function(c){var its=by[c.iso]||[],kinds={};its.forEach(function(i){kinds[i.kind]=1;});
        return '<button role="gridcell" class="calday'+(c.inMonth?'':' out')+(c.iso===today?' today':'')+(ui.calDay===c.iso?' sel':'')+'" data-a="calday" data-d="'+c.iso+'" aria-label="'+esc(fmt(c.iso)+(its.length?', '+its.length+_pl(its.length,' item',' items'):''))+'"><span>'+c.day+'</span><span class="dots">'+Object.keys(kinds).map(function(k){return '<i class="kdot k-'+k+'"></i>';}).join('')+'</span></button>';}).join('')+'</div>';}).join('')+'</div>'
     +'<div class="row"><button class="btn ghost small" data-a="caltoday">'+_t("Today")+'</button></div></section>';
    if(ui.calDay){var di=by[ui.calDay]||[];h+='<section class="stack"><h3>'+esc(fmt(ui.calDay))+'</h3>'+(di.length?'<ul class="list">'+di.map(planRow).join('')+'</ul>':'<p class="lede">'+_t("Nothing on this day.")+'</p>')+'</section>';}
  } else {
    var over=items.filter(function(i){return i.date<today;}),tod=items.filter(function(i){return i.date===today;}),soon=items.filter(function(i){return i.date>today&&daysTo({date:i.date})<=7;}),later=items.filter(function(i){return daysTo({date:i.date})>7;});
    function grp(t,l){return l.length?'<section class="stack"><h3>'+t+'</h3><ul class="list">'+l.map(planRow).join('')+'</ul></section>':'';}
    h+=grp(_t("Overdue"),over)+grp(_t("Today"),tod)+grp(_t("Next 7 days"),soon)+grp(_t("Later"),later);
  }
  /* plan a review of one floor */
  if(!ui.pMod||!M(ui.pMod))ui.pMod=sem.modules[0]?sem.modules[0].id:'';
  var pm=M(ui.pMod);
  h+='<section class="card stack"><h3>'+_t("Plan a review")+'</h3><form class="stack" data-form="remadd"><div class="grid2"><label class="f">'+_t("Module")+'<select data-c="pmod" name="mod">'+state.sems.map(function(sm){return '<optgroup label="'+esc(sm.name)+'">'+sm.modules.map(function(x){return '<option value="'+x.id+'"'+(x.id===ui.pMod?' selected':'')+'>'+esc(x.code+' · '+x.name)+'</option>';}).join('')+'</optgroup>';}).join('')+'</select></label>'
   +'<label class="f">'+_t("Floor")+'<select name="unit">'+(pm?Array.apply(null,{length:pm.units}).map(function(_,i){return '<option value="'+(i+1)+'">'+esc(UL(pm)+(i+1)+(pm.titles[i]&&pm.titles[i]!==UL(pm)+(i+1)?' · '+pm.titles[i]:''))+'</option>';}).join(''):'')+'</select></label></div>'
   +'<label class="f">'+_t("Date")+'<input type="date" name="date" required></label><div class="row"><button class="btn" type="submit">'+_t("Add reminder")+'</button></div></form></section>';
  return h+foot();
}
/* a review date for one floor, set from the floor page */
function remUnitHTML(m,u){
  var k=m.id+':'+u,d=state.rem[k]||'';
  return '<section class="card stack"><h3>'+_t("Review reminder")+'</h3><div class="row"><label class="f grow">'+_t("Remind me to review this floor on")+'<input type="date" data-c="remdate" data-k="'+k+'" value="'+esc(d)+'"></label>'+(d?'<button class="btn ghost small" data-a="remclear" data-k="'+k+'">'+_t("Clear")+'</button>':'')+'</div><p class="foot" style="margin:0">'+_t("It shows up in your calendar and on the campus screen on that day.")+'</p></section>';
}
/* a note while studying: pick the file, add a page, slide or time if you like */
function quickNoteHTML(m,u){
  var recs=mats(m,u).filter(function(x){return x.blob;});
  if(!recs.length)return '';
  return '<form class="card stack" data-form="snadd" data-file="'+recs[0].id+'"><h3>'+_t("Note while you study")+'</h3>'
   +(recs.length>1?'<label class="f">'+_t("About which file?")+'<select name="file">'+recs.map(function(x){return '<option value="'+x.id+'">'+esc(x.name)+'</option>';}).join('')+'</select></label>':'')
   +'<label class="f">'+_t("Your note")+'<textarea id="sntext" name="text" rows="2" maxlength="'+SN.MAX_TEXT+'" placeholder="'+esc(_t("What do you want to remember?"))+'"></textarea></label>'
   +'<label class="f">'+_t("Page, slide or time (optional)")+'<input type="text" name="loc" inputmode="numeric" placeholder="12"></label>'
   +'<div class="row"><button class="btn small" type="submit">'+_t("Save note")+'</button><span class="foot">'+SN.count(state.snotes,recs[0].id)+_pl(SN.count(state.snotes,recs[0].id),' note',' notes')+'</span></div></form>';
}
function rewardSettingsHTML(){
  return '<section class="card stack"><h3>'+_t("Study and rewards")+'</h3>'
   +'<label class="check"><input type="checkbox" data-c="gentle" '+(state.gentle?'checked':'')+'><div><div class="t">'+_t("Gentle mode")+'</div><div class="s">'+_t("A light you do not renew in time is marked “due for review” instead of switching off. You never lose a guest, a light or a coin for missing a goal. Turn it off if you want lights to fade.")+'</div></div></label>'
   +'<label class="check"><input type="checkbox" data-c="cars" '+(state.cars!==false?'checked':'')+'><div><div class="t">'+_t("Moving cars in the city")+'</div><div class="s">'+_t("A small animation that runs only while the city is on screen. It stops by itself if your device asks for less motion.")+'</div></div></label>'
   +quizPrefsHTML(null,0,true)
   +'<div class="row"><button class="btn small ghost" data-a="go" data-to="#/coins">'+_t("How coins work")+'</button><button class="btn small ghost" data-a="tourstart">'+_t("Show the quick tour again")+'</button></div></section>';
}

function vSettings(){
  var sem=curSem();
  var h=("<header class=\"stack\"><p class=\"eyebrow\">"+_t("Settings")+"</p><h1 tabindex=\"-1\" id=\"h1\">"+_t("Your city")+"</h1></header>");
  if(readOnly) h+=("<div class=\"notice warn\">"+_t("The saved data on this device comes from a newer version of Booklyn. This page will not overwrite it.")+"</div>");
  else if(!storageOK) h+=("<div class=\"notice warn\">"+_t("This browser blocks saving, so your progress will be lost when you close the page.")+"</div>");
  if(!filesOK) h+=("<div class=\"notice warn\">"+_t("This browser cannot store files, so importing will not work here.")+"</div>");
  h+=("<section class=\"card stack\"><label class=\"f\">"+_t("Your name")+"<input type=\"text\" id=\"nm\" value=\"")+esc(state.name)+'" maxlength="30"></label>'
   +("<fieldset style=\"border:0;padding:0;margin:0\" class=\"stack\"><legend class=\"f\" style=\"margin-bottom:6px\">"+_t("Theme")+"</legend><div class=\"tabs\" role=\"radiogroup\">")+['system','light','dark'].map(function(t){return '<button role="radio" aria-checked="'+(state.theme===t)+'" aria-selected="'+(state.theme===t)+'" data-a="theme" data-v="'+t+'">'+_t(t[0].toUpperCase()+t.slice(1))+'</button>';}).join('')+'</div></fieldset></section>';
  h+=rewardSettingsHTML();
  if(sem) h+='<section class="card stack"><h3>'+esc(sem.name)+'</h3><div class="row"><button class="btn small ghost" data-a="finish">'+(sem.finished?_t("Reopen this semester"):_t("Mark as finished"))+("</button><button class=\"btn small ghost\" data-a=\"newsem\">"+_t("＋ New semester")+"</button></div>")
   +'<div class="row">'+(ui.confirm==='sem'?("<button class=\"btn small danger\" data-a=\"rmsem2\">"+_t("Remove it and its files")+"</button><button class=\"btn small ghost\" data-a=\"del0\">"+_t("Cancel")+"</button>"):("<button class=\"btn small ghost\" data-a=\"rmsem1\">"+_t("Remove this semester…")+"</button>"))+'</div></section>';
  h+=("<section class=\"card stack\"><h3>"+_t("Storage")+"</h3><p class=\"lede\" id=\"stor\">"+_t("Checking…")+"</p><div class=\"row\"><button class=\"btn small ghost\" data-a=\"persist\">"+_t("Ask the browser to keep my files")+"</button></div></section>");
  h+=backupCardHTML();
  h+=accountCard();
  if(devOn()){var adm=isAdminNow();h+='<section class="card stack"><details id="devtools"'+(ui.devOpen||adm?' open':'')+'><summary><h3 style="display:inline">'+(adm?_t("Admin tools"):_t("Testing tools"))+'</h3></summary><p class="lede" style="margin:8px 0">'+(adm?_t("This account is an admin. Only you see these tools; other accounts cannot turn them on.")+(SYNC.uid?(_t(" Account id: ")+"<code>")+esc(String(SYNC.uid))+'</code>':''):_t("For the project team. Hide these before the user tests."))+'</p>'+(adm?'<label class="check"><input type="checkbox" data-c="unl" '+(unlOn()?'checked':'')+("><div><div class=\"t\">"+_t("Unlimited coins")+"</div><div class=\"s\">"+_t("Everything in the shop is free and your balance never goes down.")+"</div></div></label>")+("<div class=\"row\" style=\"margin:8px 0\"><label class=\"f\" style=\"flex:1\">"+_t("Set coins to")+"<input type=\"number\" id=\"admcoins\" min=\"0\" max=\"99999999\" step=\"1\" value=\"")+state.coins+("\" inputmode=\"numeric\"></label><button class=\"btn small\" data-a=\"tcoinsset\">"+_t("Set")+"</button></div>"):'')+("<div class=\"row\"><button class=\"btn small\" data-a=\"tcoins\" data-n=\"1000\">"+_t("Add 1,000 coins")+"</button>")+(adm?("<button class=\"btn small\" data-a=\"tcoins\" data-n=\"100000\">"+_t("Add 100,000")+"</button>"):'')+("<button class=\"btn small ghost\" data-a=\"tcoins\" data-n=\"-9999999\">"+_t("Set coins to 0")+"</button></div><div class=\"row\" style=\"margin-top:8px\"><button class=\"btn small ghost\" data-a=\"tage\" data-n=\"8\">"+_t("Age all lights 8 days")+"</button><button class=\"btn small ghost\" data-a=\"tage\" data-n=\"20\">"+_t("Age all lights 20 days")+"</button><button class=\"btn small ghost\" data-a=\"trent\">"+_t("Make 3 days of rent due")+"</button></div></details></section>");}
  h+=("<section class=\"card stack\"><h3>"+_t("Reset everything")+"</h3><p class=\"lede\">"+_t("Deletes all semesters, progress and imported files from this device.")+"</p><div class=\"row\">")+(ui.confirm==='all'?("<button class=\"btn small danger\" data-a=\"reset2\">"+_t("Yes, delete everything")+"</button><button class=\"btn small ghost\" data-a=\"del0\">"+_t("Cancel")+"</button>"):("<button class=\"btn small ghost\" data-a=\"reset1\">"+_t("Reset…")+"</button>"))+'</div></section>';
  h+=("<section class=\"stack\"><h3>"+_t("About")+"</h3><p class=\"foot\">"+_t("Booklyn · saved-data schema "))+SCHEMA+(_t(". Older data is migrated automatically and backed up first. Data from a newer version is never overwritten.")+"</p></section>")+foot();
  return h;
}

/* ================= shell ================= */
/* ================= updated material (logic in js/versions.js) ================= */
function verCand(f){return (f.dup||f.noVer||f.replaces)?null:V.findCandidate(f,FILES.filter(function(x){return x.status==='imported'&&x.sem===f.sem&&x.id!==f.id;}));}
/* Reads both files once and compares them. Shows "comparing" until the result is ready. */
function verEnsure(nw,old){
  var k=nw.id+'>'+old.id,v=ui.ver[k];if(v)return v;
  v=ui.ver[k]={busy:true,res:null,empty:false};
  Promise.all([fileText(old),fileText(nw)]).then(function(t){
    if(!String(t[0]||'').trim()||!String(t[1]||'').trim())v.empty=true;else v.res=V.comparePages(t[0],t[1]);
  }).catch(function(){v.empty=true;}).then(function(){v.busy=false;var n=route().name;if(n==='port'||n==='unit')render();});
  return v;
}
function verSummaryHTML(v,newName){
  if(!v)return '';
  if(v.busy)return '<p class="foot">'+_t("Comparing the two files…")+'</p>';
  var r=v.res;
  if(v.empty||!r)return '<p class="foot">'+_t("Booklyn cannot read the text of these files, so it cannot show what changed.")+'</p>';
  if(r.kind==='text')return '<p class="foot">'+(r.identical?_t("The content is identical."):_t("The content changed. About ")+Math.round(r.similarity*100)+_t("% of the words are the same."))+'</p>';
  var W=SN.kindOf(newName)==='slide'?_t("Slides "):_t("Pages "),parts=[_t("Unchanged: ")+(r.same+r.moved)];
  if(r.changed.length)parts.push(_t("Changed: ")+W+V.listPages(r.changed.map(function(x){return x.new;})));
  if(r.added.length)parts.push(_t("New: ")+W+V.listPages(r.added));
  if(r.removed.length)parts.push(_t("Removed: ")+W+V.listPages(r.removed)+_t(" (in the old file)"));
  return '<p class="foot">'+esc(parts.join(' · '))+'</p>';
}
function verWhere(f){var m=f.mod?M(f.mod):null;return m?' · '+esc(m.code)+(f.unit?' · '+esc(UL(m))+f.unit:''):'';}
/* In the Port, under a file that has just been added. */
function verPendingHTML(f){
  var old=f.replaces&&fileById(f.replaces),cand=old?null:verCand(f);
  if(!old&&!cand)return '';
  var o=old||cand.file,v=ui.ver[f.id+'>'+o.id];
  if(old)return '<div class="notice stack"><p style="margin:0"><strong>'+_t("Will replace ")+'“'+esc(o.name)+'”</strong>'+verWhere(o)+'</p><p class="foot">'+_t("The old version stays until you confirm the replacement after the import.")+'</p>'+verSummaryHTML(v,f.name)
    +'<div class="row"><button class="btn small ghost" data-a="vercmp" data-id="'+esc(f.id)+'" data-old="'+esc(o.id)+'">'+_t("Compare")+'</button><button class="btn small ghost" data-a="verundo" data-id="'+esc(f.id)+'">'+_t("Keep both")+'</button></div></div>';
  return '<div class="notice stack"><p style="margin:0"><strong>'+_t("Looks like a new version of ")+'“'+esc(o.name)+'”</strong>'+verWhere(o)+'</p>'+verSummaryHTML(v,f.name)
    +'<div class="row"><button class="btn small" data-a="verreplace" data-id="'+esc(f.id)+'" data-old="'+esc(o.id)+'">'+_t("Replace the old one")+'</button><button class="btn small ghost" data-a="vercmp" data-id="'+esc(f.id)+'" data-old="'+esc(o.id)+'">'+_t("Compare")+'</button><button class="btn small ghost" data-a="verkeep" data-id="'+esc(f.id)+'">'+_t("Keep both")+'</button></div></div>';
}
function verStatusChip(m){
  var t={file:_t("Whole file"),same:_t("Same page"),moved:_t("Moved"),changed:_t("Page changed, check it"),removed:_t("Page removed, check it"),check:_t("Cannot compare, check it")}[m.status]||'';
  return '<span class="chip'+(m.sure?'':' s-fading')+'">'+esc(t)+'</span>';
}
/* After the import: compare, review the notes of the old version, then confirm. The old file stays until then. */
function verCardHTML(nw){
  var old=fileById(nw.replaces);if(!old||old.status!=='imported')return '';
  var v=verEnsure(nw,old),notes=SN.forFile(state.snotes,old.id);
  var h='<section class="card stack"><p class="eyebrow">'+_t("Updated material")+'</p><h3>'+esc(nw.name)+'</h3><p class="lede">'+_t("Replaces ")+'“'+esc(old.name)+'”'+verWhere(old)+'</p>'+verSummaryHTML(v,nw.name);
  if(!v.busy&&notes.length){
    var mapped=V.mapNotes(v.empty?null:v.res,notes),pick=ui.verPick[nw.id]||{};
    h+='<h4 style="margin:4px 0">'+_t("Notes on the old version")+'</h4><ul class="list">'+notes.map(function(n){
      var m=mapped[n.id],val=pick[n.id]!==undefined?pick[n.id]:(m.page||'');
      return '<li class="qrow"><div class="grow"><div class="t">'+esc(n.text.length>160?n.text.slice(0,160)+'…':n.text)+'</div><div class="s">'+snChip(n,old.name)+' '+verStatusChip(m)+'</div>'
        +(n.page?'<label class="f">'+_t("New location")+'<input type="number" min="1" max="9999" data-c="verpage" data-fid="'+esc(nw.id)+'" data-id="'+esc(n.id)+'" value="'+esc(val)+'"></label>':'')+'</div></li>';}).join('')+'</ul>';
  }
  return h+'<p class="foot">'+_t("The old version stays until you confirm. Its notes and review ticks move to the new version.")+'</p><div class="row"><button class="btn" data-a="verconfirm" data-id="'+esc(nw.id)+'" '+(v.busy?'disabled':'')+'>'+_t("Confirm replacement")+'</button><button class="btn ghost" data-a="verundo" data-id="'+esc(nw.id)+'">'+_t("Keep both")+'</button></div></section>';
}
function verCardsHTML(pred){
  return FILES.filter(function(f){return f.status==='imported'&&f.replaces&&fileById(f.replaces)&&(!pred||pred(f));}).map(verCardHTML).join('');
}
async function verConfirm(id){
  var nw=fileById(id),old=nw&&fileById(nw.replaces);if(!nw||!old)return;
  var v=ui.ver[nw.id+'>'+old.id]||{},res=(v.busy||v.empty)?null:v.res,notes=SN.forFile(state.snotes,old.id),mapped=V.mapNotes(res,notes),pick=ui.verPick[nw.id]||{};
  var r=await IM.commitPatch(fileStore,[nw],function(){return {replaces:''};});
  if(!r.ok){toast(saveErr(r.error));return;}
  notes.forEach(function(n){
    var m=mapped[n.id];n.file=nw.id;n.upd=Date.now();
    if(n.page){
      if(pick[n.id]!==undefined){n.page=Math.max(0,Math.min(9999,Math.floor(+pick[n.id])||0));n.unsure=false;}
      else{n.page=m.page;n.unsure=!m.sure;}
    }else if(n.at)n.unsure=true;
  });
  state.goals=OB.relinkFile(state.goals,old.id,nw.id,Date.now());
  if(state.seen[old.id])state.seen[nw.id]=true;
  delete state.seen[old.id];
  save();
  var rr=await IM.removeFiles(fileStore,[old.id]);
  if(rr.ok){FILES=FILES.filter(function(f){return f.id!==old.id;});toast(_t("Replaced. The old version was removed."));}
  else toast(_t("Could not remove the old version. Both files are still here."));
  render();
}
/* ================= learning objectives (logic in js/objectives.js) ================= */
function goalFilesOf(o){return o.files.map(fileById).filter(function(f){return f&&f.status==='imported';});}
function goalPractice(o,cache){
  var qs=[],stats={};
  goalFilesOf(o).forEach(function(f){
    if(!f.mod||!f.unit)return;
    var k=f.mod+':'+f.unit,b=cache[k]||(cache[k]=bankGet(k)),fk=QC.fileKey(f);
    b.q.forEach(function(q){if(q.fk===fk&&!q.bad){qs.push({id:q.id});if(b.stats[q.id])stats[q.id]=b.stats[q.id];}});
  });
  return OB.practice(qs,stats);
}
function goalChip(st,pr){
  var T={none:_t("Nothing linked yet"),notesonly:_t("Notes only, no file linked"),noq:_t("No quiz questions from these files yet"),untested:_t("Not asked in a quiz yet"),weak:pr?pr.missed+_pl(pr.missed,' question still missed',' questions still missed'):'',ok:_t("Asked in quizzes, none missed")};
  return '<span class="chip'+(st==='ok'?' s-lit':st==='weak'?' warn':' s-empty')+'">'+esc(T[st])+'</span>';
}
/* Statuses for a list of objectives (one bank read per unit). */
function goalStatuses(list){
  var cache={};
  return list.map(function(o){var pr=goalPractice(o,cache);return {o:o,pr:pr,st:OB.status(o,pr)};});
}
function goalTally(mods){
  var ids={};mods.forEach(function(m){ids[m.id]=1;});
  return OB.tally(goalStatuses(state.goals.filter(function(o){return ids[o.mod];})).map(function(x){return x.st;}));
}
function goalIndex(mod){
  var todo=FILES.filter(function(f){return f.status==='imported'&&f.mod===mod&&f.textV!==2&&!ui.gIdx[f.id];});
  if(!todo.length)return;
  todo.forEach(function(f){ui.gIdx[f.id]=1;});
  (async function(){for(var i=0;i<todo.length;i++){try{await fileText(todo[i]);}catch(e){}}if(route().name==='goals'||route().name==='unit')render();})();
}
function goalFormHTML(fixed){
  var id='gtext'+(fixed?'-'+fixed.unit:''),pick='';
  if(!fixed){
    var sem=curSem(),m=M(ui.gMod)||sem.modules[0];if(!m)return '';
    var un=Math.min(+ui.gUnit||0,m.units);
    pick='<div class="row"><label class="f grow" for="gmod">'+_t("Module")+'<select id="gmod" name="mod" data-c="gmod">'+sem.modules.map(function(x){return '<option value="'+x.id+'"'+(x.id===m.id?' selected':'')+'>'+esc(x.code+' · '+x.name)+'</option>';}).join('')+'</select></label>'
      +'<label class="f grow" for="gunit">'+_t("Applies to")+'<select id="gunit" name="unit" data-c="gunit"><option value="0"'+(un===0?' selected':'')+'>'+_t("Whole module")+'</option>'+Array.apply(null,{length:m.units}).map(function(_,i){return '<option value="'+(i+1)+'"'+(un===i+1?' selected':'')+'>'+esc(UL(m))+(i+1)+'</option>';}).join('')+'</select></label></div>';
  }
  return '<form class="stack qform" data-form="goaladd" data-focus="'+id+'"'+(fixed?' data-mod="'+esc(fixed.mod)+'" data-unit="'+fixed.unit+'"':'')+'>'+pick
    +'<label class="f" for="'+id+'">'+_t("Add objectives")+'<textarea id="'+id+'" name="text" rows="2" maxlength="6000" placeholder="'+esc(_t("One objective per line. You can paste a list from your syllabus."))+'"></textarea></label>'
    +'<div><button class="btn small" type="submit">'+_t("Add objectives")+'</button></div></form>';
}
function goalPanelHTML(o){
  var m=M(o.mod),recs=FILES.filter(function(f){return f.status==='imported'&&f.mod===o.mod;}).sort(function(a,b){return (a.unit-b.unit)||String(a.name).localeCompare(String(b.name));});
  if(!recs.length)return '<div class="notice"><p class="foot" style="margin:0">'+_t("Add files to this module first, then link them here.")+'</p></div>';
  var sg={};OB.suggest(o.text,recs.map(function(f){return {id:f.id,name:f.name,body:f.textV===2?f.text:''};}),3).forEach(function(s){sg[s.id]=1;});
  var order=recs.filter(function(f){return sg[f.id];}).concat(recs.filter(function(f){return !sg[f.id];}));
  function btn(kind,ref,label,on,hint){return '<button type="button" class="btn small '+(on?'':'ghost ')+'goalpick" data-a="goallink" data-id="'+esc(o.id)+'" data-kind="'+kind+'" data-ref="'+esc(ref)+'" aria-pressed="'+on+'">'+(on?'<span class="sr">'+_t("Linked")+': </span>':'')+label+(hint?' <span class="chip">'+_t("Suggested")+'</span>':'')+'</button>';}
  var h='<div class="stack goalpanel"><p class="foot" style="margin:0">'+_t("Booklyn suggests files whose name or text contains the main words of the objective. You decide what to link.")+'</p><h4 style="margin:4px 0">'+_t("Files for this objective")+'</h4><div class="goalpicks">'
    +order.map(function(f){return btn('file',f.id,esc(f.name)+(f.unit?' · '+esc(UL(f.mod))+f.unit:''),OB.hasLink(o,'file',f.id),!!sg[f.id]);}).join('')+'</div>';
  var rid={};recs.forEach(function(f){rid[f.id]=f;});
  var ns=state.snotes.filter(function(n){return rid[n.file];});
  h+='<h4 style="margin:4px 0">'+_t("Notes for this objective")+'</h4>';
  if(!ns.length)h+='<p class="foot" style="margin:0">'+_t("No notes on this module’s files yet.")+'</p>';
  else h+='<div class="goalpicks">'+ns.map(function(n){return btn('note',n.id,esc(n.text.length>70?n.text.slice(0,70)+'…':n.text)+' <span class="foot">'+esc(rid[n.file].name)+'</span>',OB.hasLink(o,'note',n.id),false);}).join('')+'</div>';
  return h+'<div><button type="button" class="btn small" data-a="goalopen" data-id="'+esc(o.id)+'">'+_t("Done linking")+'</button></div></div>';
}
function goalRowHTML(x,where){
  var o=x.o,open=ui.goalOpen===o.id,del=ui.goalDel===o.id,m=M(o.mod);
  return '<li class="qrow goal"><div class="grow"><textarea class="qtext" rows="1" maxlength="'+OB.MAX_TEXT+'" data-q="goaltext" data-id="'+esc(o.id)+'" aria-label="'+esc(_t("Objective"))+'">'+esc(o.text)+'</textarea>'
    +'<div class="s">'+(where?'<span class="chip">'+esc(o.unit?UL(m)+o.unit:_t("Whole module"))+'</span> ':'')+goalChip(x.st,x.pr)
    +' <span class="chip">'+o.files.length+_pl(o.files.length,' file',' files')+'</span> <span class="chip">'+o.notes.length+_pl(o.notes.length,' note',' notes')+'</span></div>'
    +'<div class="row tight"><button class="btn small ghost" data-a="goalopen" data-id="'+esc(o.id)+'" aria-expanded="'+open+'">'+_t("Link files and notes")+'</button>'
    +(m&&o.unit?'<button class="btn small ghost" data-a="go" data-to="#/m/'+m.id+'/'+o.unit+'">'+_t("Open floor")+'</button>':'')
    +(del?'<button class="btn small" data-a="goaldel2" data-id="'+esc(o.id)+'">'+_t("Remove it")+'</button><button class="btn small ghost" data-a="goalkeep">'+_t("Keep it")+'</button>':'<button class="btn small ghost" data-a="goaldel" data-id="'+esc(o.id)+'">'+_t("Remove objective")+'</button>')+'</div>'
    +(open?goalPanelHTML(o):'')+'</div></li>';
}
function goalUnitHTML(m,u){
  var list=goalStatuses(OB.forUnit(state.goals,m.id,u));
  return '<section class="stack"><div class="row between"><h2>'+_t("Learning objectives")+'</h2><button class="btn small ghost" data-a="go" data-to="#/goals">'+_t("All objectives")+'</button></div>'+goalFormHTML({mod:m.id,unit:u})
    +(list.length?'<ul class="list">'+list.map(function(x){return goalRowHTML(x,false);}).join('')+'</ul>':'')+'</section>';
}
function goalCardHTML(sem){
  var t=goalTally(sem.modules);
  if(!t.all)return '<section class="card row between"><div><p class="eyebrow">'+_t("Learning objectives")+'</p><p class="lede" style="margin:0">'+_t("Write down what each module expects you to do and see what is still uncovered.")+'</p></div><button class="btn small ghost" data-a="go" data-to="#/goals">'+_t("Add objectives")+'</button></section>';
  return '<section class="card row between"><div><p class="eyebrow">'+_t("Learning objectives")+'</p><h3>'+t.all+_pl(t.all,' objective',' objectives')+' · '+t.gaps+_t(" need attention")+'</h3></div><button class="btn small" data-a="go" data-to="#/goals">'+_t("Open objectives")+'</button></section>';
}
function vGoals(){
  var sem=curSem();if(!sem)return vWelcome();
  if(!ui.gMod||!M(ui.gMod))ui.gMod=sem.modules[0]?sem.modules[0].id:'';
  sem.modules.forEach(function(m){goalIndex(m.id);});
  var all=goalStatuses(state.goals.filter(function(o){var m=M(o.mod);return m&&semOf(m.id)===sem;})),t=OB.tally(all.map(function(x){return x.st;}));
  var h='<button class="back" data-a="go" data-to="#/">'+_t("← Campus")+'</button><header class="stack"><p class="eyebrow">'+_t("Learning objectives")+'</p><h1 tabindex="-1" id="h1">'+_t("What you should be able to do")+'</h1><p class="lede">'+_t("Add what each module or week expects you to do, link the files and notes that cover it, and Booklyn shows where you have no material or no practice yet. It is a study aid. It does not tell you whether you are ready for an exam.")+'</p>'
    +'<p class="foot">'+_t("Practice counts the quiz questions made from the linked files. A question is not tied to one objective, so read it as a hint.")+'</p></header>'
    +'<section class="card stack">'+goalFormHTML(null)+'</section>';
  if(!all.length)return h;
  h+='<div class="row between"><p class="foot" role="status" style="margin:0">'+t.all+_pl(t.all,' objective',' objectives')+' · '+t.gaps+_t(" need attention")+'</p><button class="btn small ghost" data-a="goalgaps" aria-pressed="'+!!ui.goalGaps+'">'+(ui.goalGaps?_t("Show all"):_t("Show only gaps"))+'</button></div>';
  var shown=0;
  sem.modules.forEach(function(m){
    var rows=all.filter(function(x){return x.o.mod===m.id&&(!ui.goalGaps||OB.isGap(x.st));}).sort(function(a,b){return (a.o.unit-b.o.unit)||(a.o.created-b.o.created);});
    if(!rows.length)return;shown+=rows.length;
    h+='<section class="stack"><h2>'+esc(m.code)+' · '+esc(m.name)+'</h2><ul class="list">'+rows.map(function(x){return goalRowHTML(x,true);}).join('')+'</ul></section>';
  });
  if(!shown)h+='<p class="lede">'+_t("No gaps found in the objectives you added.")+'</p>';
  return h;
}
/* ================= source notes (logic in js/snotes.js) ================= */
function snLoc(n,name){var k=SN.kindOf(name);if(n.page)return (k==='slide'?_t("Slide "):_t("Page "))+n.page;if(n.at)return SN.fmtAt(n.at);return '';}
function snChip(n,name){var l=snLoc(n,name);return l?'<span class="chip">'+esc(l)+'</span>':'';}
function snOpenBtn(n,rec){return '<button class="btn small ghost" data-a="open" data-id="'+esc(rec.id)+'" data-page="'+(n.page||0)+'" data-at="'+(n.at||0)+'">'+(n.page||n.at?_t("Open at this location"):_t("Open file"))+'</button>';}
function snPrune(){var ids={};FILES.forEach(function(f){ids[f.id]=1;});var b=state.snotes.length;state.snotes=SN.prune(state.snotes,ids);if(state.snotes.length!==b)save();goalPrune();}
function goalPrune(){var f={},n={};FILES.forEach(function(x){f[x.id]=1;});state.snotes.forEach(function(x){n[x.id]=1;});var al={};state.sems.forEach(function(sm){sm.modules.forEach(function(m){al[m.id]=1;});});var r=OB.prune(state.goals,f,n,al);if(r.changed){state.goals=r.list;save();}}
function snRowHTML(n,rec){
  return '<li class="qrow"><div class="grow"><div class="s">'+snChip(n,rec.name)+(n.unsure?' <span class="chip s-fading">'+_t("Check this location")+'</span>':'')+'</div>'
    +'<textarea class="sntext" data-q="sn" data-id="'+esc(n.id)+'" maxlength="'+SN.MAX_TEXT+'" aria-label="'+esc(_t("Note"))+'">'+esc(n.text)+'</textarea>'
    +snDueHTML(n)
    +'<div class="row tight">'+((n.page||n.at)?snOpenBtn(n,rec):'')+(n.unsure?'<button class="btn small" data-a="snok" data-id="'+esc(n.id)+'">'+_t("Confirm location")+'</button>':'')
    +(ui.snDel===n.id?'<button class="btn small danger" data-a="sndel2" data-id="'+esc(n.id)+'">'+_t("Remove for good")+'</button><button class="btn small ghost" data-a="sndel0">'+_t("Cancel")+'</button>':'<button class="btn small ghost" data-a="sndel1" data-id="'+esc(n.id)+'">'+_t("Remove")+'</button>')+'</div></div></li>';
}
function vFile(r){
  var f=r.f,m=f.mod?M(f.mod):null,k=SN.kindOf(f.name),list=SN.forFile(state.snotes,f.id);
  var back=m&&f.unit?'#/m/'+m.id+'/'+f.unit:m?'#/m/'+m.id:'#/';
  var h='<button class="back" data-a="go" data-to="'+back+'">← '+(m?esc(m.code):_t("Campus"))+'</button><header class="stack"><p class="eyebrow">'+_t("File notes")+(m?' · '+esc(m.code)+(f.unit?' · '+esc(_t("Week "))+f.unit:''):'')+'</p><h1 tabindex="-1" id="h1">'+esc(f.name)+'</h1><div class="row"><button class="btn small" data-a="open" data-id="'+esc(f.id)+'" data-page="0">'+_t("Open file")+'</button></div></header>';
  h+='<form class="card stack" data-form="snadd" data-file="'+esc(f.id)+'"><label class="f" for="sntext">'+_t("Your note")+'<textarea id="sntext" name="text" maxlength="'+SN.MAX_TEXT+'" placeholder="'+esc(_t("Write a note about this file or page…"))+'"></textarea></label>'
    +(k==='none'?'':'<label class="f">'+(k==='page'?_t("Page ").trim():k==='slide'?_t("Slide ").trim():_t("Time (mm:ss)"))+(k==='time'?'<input type="text" name="loc" inputmode="numeric" placeholder="1:30" maxlength="8">':'<input type="number" name="loc" min="1" max="9999">')+'</label>')
    +'<div class="row"><button class="btn" type="submit">'+_t("Add a note")+'</button></div></form>';
  if(!list.length)return h+'<p class="lede">'+_t("No notes on this file yet.")+'</p>';
  return h+'<ul class="list">'+list.map(function(n){return snRowHTML(n,f);}).join('')+'</ul>';
}
/* The notes on this floor's files, each with its place and a link that opens the file there. */
function snUnitHTML(m,u){
  var recs={};FILES.forEach(function(f){if(f.status==='imported'&&f.mod===m.id&&f.unit===u)recs[f.id]=f;});
  var list=state.snotes.filter(function(n){return recs[n.file];}).sort(function(a,b){var ra=recs[a.file],rb=recs[b.file];return String(ra.name).localeCompare(String(rb.name))||(a.page-b.page)||(a.at-b.at)||(a.created-b.created);});
  if(!list.length)return '';
  return '<section class="stack"><h2>'+_t("Notes on files")+'</h2><ul class="list">'+list.map(function(n){
    var rec=recs[n.file];
    return '<li class="qrow"><div class="grow"><div class="t">'+esc(n.text.length>200?n.text.slice(0,200)+'…':n.text)+'</div><div class="s">'+esc(rec.name)+' '+snChip(n,rec.name)+(n.unsure?' <span class="chip s-fading">'+_t("Check this location")+'</span>':'')+'</div>'
      +'<div class="row tight">'+snOpenBtn(n,rec)+'<button class="btn small ghost" data-a="go" data-to="#/file/'+esc(rec.id)+'">'+_t("Notes")+'</button></div></div></li>';}).join('')+'</ul></section>';
}

/* ================= reader: a PDF or recording opened inside Booklyn, with notes at the page or time you are on ================= */
function snDueHTML(n){
  return '<div class="row tight"><label class="f grow">'+_t("Remind me on (optional)")+'<input type="date" data-c="sndue" data-id="'+esc(n.id)+'" value="'+esc(n.due||'')+'"></label>'+(n.due?'<button class="btn small ghost" data-a="sndueclear" data-id="'+esc(n.id)+'">'+_t("Clear")+'</button>':'')+'</div>';
}
function rdIsVideo(name){return /\.(mp4|m4v|mov|webm|mkv)$/i.test(name||'');}
function rdNotes(f){
  var k=SN.kindOf(f.name),list=SN.forFile(state.snotes,f.id);
  return k==='page'?list.filter(function(n){return n.page===(ui.rd?ui.rd.page:1);}):list;
}
function rdNoteRow(n,f){
  var k=SN.kindOf(f.name);
  return '<li class="qrow"><div class="grow"><div class="s">'+snChip(n,f.name)+'</div>'
   +'<textarea class="sntext" data-q="sn" data-id="'+esc(n.id)+'" maxlength="'+SN.MAX_TEXT+'" aria-label="'+esc(_t("Note"))+'">'+esc(n.text)+'</textarea>'
   +snDueHTML(n)
   +'<div class="row tight">'+(k==='time'&&n.at?'<button class="btn small ghost" data-a="rdseek" data-at="'+n.at+'">'+_t("Go to ")+esc(SN.fmtAt(n.at))+'</button>':'')
   +(ui.snDel===n.id?'<button class="btn small danger" data-a="rdsndel2" data-id="'+esc(n.id)+'">'+_t("Remove for good")+'</button><button class="btn small ghost" data-a="rdsndel0">'+_t("Cancel")+'</button>':'<button class="btn small ghost" data-a="rdsndel1" data-id="'+esc(n.id)+'">'+_t("Remove")+'</button>')+'</div></div></li>';
}
function rdNotesHTML(f){
  var k=SN.kindOf(f.name),list=rdNotes(f),rd=ui.rd||{};
  var title=k==='page'?_t("Notes on page ")+rd.page:_t("Notes on this recording");
  return '<h2>'+title+'</h2>'
   +'<form class="stack" data-form="rdnote" data-file="'+esc(f.id)+'"><label class="f" for="sntext">'+_t("Your note")+'<textarea id="sntext" name="text" rows="3" maxlength="'+SN.MAX_TEXT+'" placeholder="'+esc(k==='page'?_t("Write what you want to remember about this page…"):_t("Write what you want to remember about this moment…"))+'"></textarea></label>'
   +'<label class="f">'+_t("Remind me on (optional)")+'<input type="date" name="due"></label>'
   +'<div class="row"><button class="btn" type="submit">'+(k==='page'?_t("Add a note to this page"):_t("Add a note at this time"))+'</button></div></form>'
   +(list.length?'<ul class="list">'+list.map(function(n){return rdNoteRow(n,f);}).join('')+'</ul>':'<p class="lede">'+(k==='page'?_t("No notes on this page yet."):_t("No notes on this recording yet."))+'</p>');
}
function rdNotesRefresh(){
  var r=route();if(r.name!=='read')return;
  var box=$('#rdnotes');if(box)box.innerHTML=rdNotesHTML(r.f);
}
function rdBarHTML(){
  var rd=ui.rd;
  return '<div class="row rdbar"><button class="btn small ghost" data-a="rdprev" aria-label="'+esc(_t("Previous page"))+'">‹</button>'
   +'<label class="row tight" style="gap:6px">'+_t("Page")+' <input type="number" id="rdpg" min="1" max="'+(rd.total||9999)+'" value="'+rd.page+'" data-c="rdpage" style="width:5.5em"></label> <span class="foot" id="rdof">'+(rd.total?_t("of ")+rd.total:'')+'</span>'
   +'<button class="btn small ghost" data-a="rdnext" aria-label="'+esc(_t("Next page"))+'">›</button></div>';
}
function vRead(r){
  var f=r.f,k=SN.kindOf(f.name),m=f.mod?M(f.mod):null;
  if(!ui.rd||ui.rd.id!==f.id)ui.rd={id:f.id,page:k==='page'?Math.max(1,r.n||1):0,total:0,at:k==='time'?(r.n||0):0,tok:0};
  if(k==='page'&&r.n>0&&ui.rd.total)ui.rd.page=clamp(r.n,1,ui.rd.total);else if(k==='page'&&r.n>0)ui.rd.page=r.n;
  var back=m&&f.unit?'#/m/'+m.id+'/'+f.unit:m?'#/m/'+m.id:'#/';
  var h='<button class="back" data-a="go" data-to="'+back+'">← '+(m?esc(m.code):_t("Campus"))+'</button><header class="stack"><p class="eyebrow">'+_t("Reading")+(m?' · '+esc(m.code)+(f.unit?' · '+esc(_t("Week "))+f.unit:''):'')+'</p><h1 tabindex="-1" id="h1" style="overflow-wrap:anywhere">'+esc(f.name)+'</h1>'
   +'<div class="row tight"><button class="btn small ghost" data-a="openext" data-id="'+esc(f.id)+'">'+_t("Open in a new tab")+'</button><button class="btn small ghost" data-a="go" data-to="#/file/'+esc(f.id)+'">'+_t("All notes on this file")+'</button></div></header>';
  h+='<div class="rdgrid"><section class="stack rdmain">'+(k==='page'?rdBarHTML()+'<div class="rdview" id="rdview"><canvas id="rdcv" aria-label="'+esc(_t("Page of the document"))+'"></canvas></div><p class="foot" id="rdmsg" role="status">'+_t("Loading the document…")+'</p>':'<div class="rdview" id="rdview"></div><p class="foot" id="rdmsg" role="status"></p>')+'</section>'
   +'<section class="card stack rdnotes" id="rdnotes">'+rdNotesHTML(f)+'</section></div>';
  return h;
}
function readStop(){
  var rd=ui.rd;if(!rd)return;
  try{if(rd.el){rd.el.pause();rd.el.removeAttribute('src');rd.el.load();}}catch(e){}
  if(rd.url){try{URL.revokeObjectURL(rd.url);}catch(e){}}
  try{if(rd.doc)rd.doc.destroy();}catch(e){}
  ui.rd=null;
}
async function readKick(r){
  var rd=ui.rd,f=r.f;if(!rd||rd.id!==f.id)return;var k=SN.kindOf(f.name),msg=$('#rdmsg');
  try{
    if(k==='page'){
      if(!rd.doc){
        var b=await dbBlob(f.id);if(!b){if(msg)msg.textContent=_t("This file is missing from storage.");return;}
        if(!window.pdfjsLib)await loadScript('vendor/pdf.min.js');
        window.pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js';
        rd.doc=await window.pdfjsLib.getDocument({data:await b.arrayBuffer(),isEvalSupported:false,enableXfa:false}).promise;
        rd.total=rd.doc.numPages;rd.page=clamp(rd.page,1,rd.total);
      }
      if(ui.rd!==rd)return;
      var of=$('#rdof');if(of)of.textContent=_t("of ")+rd.total;var pi=$('#rdpg');if(pi){pi.max=rd.total;pi.value=rd.page;}
      await rdDraw();
    } else if(k==='time'){
      var host=$('#rdview');if(!host)return;
      if(!rd.el){
        var bl=await dbBlob(f.id);if(!bl){if(msg)msg.textContent=_t("This file is missing from storage.");return;}
        rd.url=URL.createObjectURL(bl);
        var el=document.createElement(rdIsVideo(f.name)?'video':'audio');el.controls=true;el.preload='metadata';el.src=rd.url;el.id='rdmedia';el.setAttribute('aria-label',f.name);
        el.addEventListener('pause',function(){if(el.isConnected)rd.playing=false;});el.addEventListener('play',function(){rd.playing=true;});
        if(rd.at)el.addEventListener('loadedmetadata',function(){try{el.currentTime=rd.at;}catch(e){}},{once:true});
        rd.el=el;
      }
      host.appendChild(rd.el);if(rd.playing){try{rd.el.play();}catch(e){}}
      if(msg)msg.textContent='';
    } else {
      if(msg)msg.textContent=_t("Booklyn cannot show this kind of file here.");
    }
  }catch(e){if(msg)msg.textContent=_t("Could not open this file.");}
}
async function rdDraw(){
  var rd=ui.rd,cv=$('#rdcv'),msg=$('#rdmsg');if(!rd||!rd.doc||!cv)return;
  var tok=++rd.tok;
  try{
    var page=await rd.doc.getPage(clamp(rd.page,1,rd.total)),host=cv.parentNode,w=Math.max(240,host.clientWidth||600),v0=page.getViewport({scale:1}),dpr=window.devicePixelRatio||1,sc=w/v0.width,vp=page.getViewport({scale:sc*dpr});
    if(tok!==rd.tok)return;
    cv.width=Math.floor(vp.width);cv.height=Math.floor(vp.height);cv.style.width=Math.floor(vp.width/dpr)+'px';
    if(rd.task){try{rd.task.cancel();}catch(e){}}
    rd.task=page.render({canvasContext:cv.getContext('2d'),viewport:vp});
    await rd.task.promise;
    if(msg&&tok===rd.tok)msg.textContent='';
  }catch(e){if(e&&e.name==='RenderingCancelledException')return;if(msg)msg.textContent=_t("Could not show this page.");}
}
function rdPage(p){
  var rd=ui.rd;if(!rd||!rd.doc)return;
  p=clamp(Math.floor(+p)||1,1,rd.total);if(p===rd.page){var pi0=$('#rdpg');if(pi0)pi0.value=p;return;}
  rd.page=p;var pi=$('#rdpg');if(pi)pi.value=p;
  var to='#/read/'+rd.id+'/'+p;memHash=to;try{history.replaceState(null,'',to);}catch(e){}
  rdNotesRefresh();rdDraw();
}
/* ================= lesson questions (logic in js/questions.js) ================= */
function qToday(){return QS.isoDay(new Date());}
function qMat(q){
  if(!q.file)return null;var m=M(q.mod);if(!m)return null;
  for(var u=1;u<=m.units;u++){var f=mats(m,u).filter(function(x){return x.id===q.file;})[0];if(f)return f;}
  return null;
}
function qSrc(q){var f=qMat(q);return f?f.name+(q.page?' · '+(/\.pptx$/i.test(f.name)?_t("Slide "):_t("Page "))+q.page:''):'';}
function qWhere(q,hideMod){var m=M(q.mod),w=[];if(!hideMod&&m)w.push(esc(m.code));w.push(q.unit?esc(UL(m))+q.unit:esc(_t("Whole module")));return w.join(' · ');}
function qLessonChip(q){return q.due?'<span class="chip'+(q.due<qToday()&&!q.done?' s-fading':'')+'">'+esc(_t("Lesson "))+esc(fmt(q.due))+'</span>':'';}
function qRowHTML(q,hideMod){
  var src=qSrc(q),f=qMat(q);
  return '<li class="qrow'+(q.done?' done':'')+'"><input type="checkbox" data-c="qdone" data-id="'+esc(q.id)+'" '+(q.done?'checked':'')+' aria-label="'+esc(_t("Done: ")+q.text)+'"><div class="grow">'
    +'<textarea class="qtext" rows="1" data-q="text" data-c="qtext" data-id="'+esc(q.id)+'" maxlength="'+QS.MAX_TEXT+'" aria-label="'+esc(_t("Question"))+'">'+esc(q.text)+'</textarea>'
    +'<div class="s">'+qWhere(q,hideMod)+' '+qLessonChip(q)+(src?' <span class="chip">'+esc(src)+'</span>':'')+'</div>'
    +'<details class="qans"'+(q.answer?' open':'')+'><summary>'+_t("Answer")+'</summary><textarea data-q="answer" data-id="'+esc(q.id)+'" maxlength="'+QS.MAX_ANSWER+'" placeholder="'+esc(_t("Write the answer you got…"))+'">'+esc(q.answer)+'</textarea></details>'
    +'<div class="row tight">'+(f&&f.blob?'<button class="btn small ghost" data-a="open" data-id="'+esc(f.id)+'" data-page="'+(q.page||0)+'">'+_t("Open file")+'</button>':'')
    +(ui.qDel===q.id?'<button class="btn small danger" data-a="qdel2" data-id="'+esc(q.id)+'">'+_t("Remove for good")+'</button><button class="btn small ghost" data-a="qdel0">'+_t("Cancel")+'</button>':'<button class="btn small ghost" data-a="qdel1" data-id="'+esc(q.id)+'">'+_t("Remove")+'</button>')+'</div></div></li>';
}
function qFileOptions(m,unit){
  var o='<option value="">'+_t("No file")+'</option>';
  for(var u=1;u<=m.units;u++){if(unit&&u!==unit)continue;mats(m,u).forEach(function(x){o+='<option value="'+esc(x.id)+'">'+esc(UL(m)+u+' · '+x.name)+'</option>';});}
  return o;
}
/* One form for both places: fixed = {mod,unit} on a floor page, nothing on the questions page. */
function qFormHTML(fixed){
  var m=fixed?M(fixed.mod):M(ui.qMod)||(curSem()&&curSem().modules[0]),unit=fixed?fixed.unit:ui.qUnit;
  if(!m)return '';
  var pick='';
  if(!fixed){
    pick='<div class="grid2"><label class="f">'+_t("Module")+'<select name="mod" data-c="qmod">'+state.sems.map(function(sm){return '<optgroup label="'+esc(sm.name)+'">'+sm.modules.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===m.id?' selected':'')+'>'+esc(x.code+' · '+x.name)+'</option>';}).join('')+'</optgroup>';}).join('')+'</select></label>'
      +'<label class="f">'+UL(m).trim()+'<select name="unit" data-c="qunit"><option value="0">'+_t("Whole module")+'</option>'+m.titles.slice(0,m.units).map(function(t,i){return '<option value="'+(i+1)+'"'+(unit===i+1?' selected':'')+'>'+esc(UL(m)+(i+1)+' · '+t)+'</option>';}).join('')+'</select></label></div>';
  }
  var id=fixed?'qu':'qtext';
  return '<form class="stack qform" data-form="qadd" data-focus="'+id+'"'+(fixed?' data-mod="'+esc(fixed.mod)+'" data-unit="'+fixed.unit+'"':'')+'>'+pick
    +'<div class="row" style="align-items:flex-end"><label class="f grow" for="'+id+'">'+(fixed?_t("Add a question for this lesson"):_t("Your question"))+'<input type="text" id="'+id+'" name="text" maxlength="'+QS.MAX_TEXT+'" autocomplete="off" placeholder="'+esc(_t("Type a question and press Enter"))+'"></label><button class="btn" type="submit">'+_t("Add a question")+'</button></div>'
    +'<details><summary class="foot" style="cursor:pointer">'+_t("Lesson date, file and page")+'</summary><div class="grid2" style="margin-top:8px"><label class="f">'+_t("Lesson date")+'<input type="date" name="due"></label>'
    +'<label class="f">'+_t("File")+'<select name="file">'+qFileOptions(m,unit)+'</select></label><label class="f">'+_t("Page or slide")+'<input type="number" name="page" min="1" max="9999"></label></div></details></form>';
}
function qUnitHTML(m,u){
  var list=QS.order(QS.open(state.questions.filter(function(q){return q.mod===m.id&&q.unit===u;})));
  return '<section class="stack"><div class="row between"><h2>'+_t("Questions for the lesson")+'</h2><button class="btn small ghost" data-a="go" data-to="#/questions">'+_t("All questions")+'</button></div>'+qFormHTML({mod:m.id,unit:u})
    +(list.length?'<ul class="list">'+list.map(function(q){return qRowHTML(q,true);}).join('')+'</ul>':'')+'</section>';
}
function qMiniHTML(q){
  return '<li><div class="item today"><div class="grow"><div class="t">'+esc(q.text)+'</div><div class="s">'+qWhere(q,false)+'</div></div>'+qLessonChip(q)+'</div></li>';
}
/* A short list of what is still open: on Campus and in Study today. Highlighted when a reminder is due. */
function qCardHTML(sem,limit){
  var ids={};sem.modules.forEach(function(m){ids[m.id]=1;});
  var mine=state.questions.filter(function(q){return ids[q.mod];}),op=QS.open(mine);
  if(!op.length)return '';
  var today=qToday(),nl=QS.nextLesson(mine,today),list=(nl.length?nl:QS.order(op)).slice(0,limit),due=QS.reminder(mine,state.qRemind,today).length>0;
  return '<section class="card stack'+(due?' qdue':'')+'"><div class="row between"><div><p class="eyebrow">'+(due?_t("Reminder"):_t("Lesson questions"))+'</p><h3>'+op.length+_pl(op.length,' open question',' open questions')+'</h3></div><button class="btn small" data-a="go" data-to="#/questions">'+_t("Open questions")+'</button></div><ul class="list">'+list.map(qMiniHTML).join('')+'</ul></section>';
}
function vQuestions(){
  var sem=curSem();if(!sem)return vWelcome();
  if(!ui.qMod||!M(ui.qMod))ui.qMod=sem.modules[0]?sem.modules[0].id:'';
  var all=state.questions.filter(function(q){return !ui.qFilter||q.mod===ui.qFilter;}),op=QS.open(all),nl=QS.nextLesson(all,qToday()),nlIds={};
  nl.forEach(function(q){nlIds[q.id]=1;});
  var rest=QS.order(op.filter(function(q){return !nlIds[q.id];})),dn=all.filter(function(q){return q.done;}).sort(function(a,b){return b.doneAt-a.doneAt;});
  var perm=('Notification' in window)?Notification.permission:'none';
  var h='<button class="back" data-a="go" data-to="#/">'+_t("← Campus")+'</button><header class="stack"><p class="eyebrow">'+_t("Lesson questions")+'</p><h1 tabindex="-1" id="h1">'+_t("Your questions")+'</h1><p class="lede">'+_t("Write down what you want to ask in class or look up later. Press Enter to add. Booklyn keeps them in front of you until you answer or complete them.")+'</p></header>';
  h+='<section class="card stack">'+qFormHTML(null)+'</section>';
  h+='<section class="card stack"><label class="f">'+_t("Remind me")+'<select data-c="qremind">'+[['daily',_t("Every day until answered")],['lesson',_t("The day before the lesson date")],['off',_t("No reminders")]].map(function(x){return '<option value="'+x[0]+'"'+(state.qRemind===x[0]?' selected':'')+'>'+x[1]+'</option>';}).join('')+'</select></label>'
    +(perm==='none'?'<p class="foot">'+_t("This browser cannot show notifications. Booklyn still shows your questions here.")+'</p>':perm==='denied'?'<p class="foot">'+_t("Notifications are blocked in this browser. Booklyn still shows your questions here.")+'</p>'
      :'<label class="check"><input type="checkbox" data-c="qnotify" '+(state.qNotify&&perm==='granted'?'checked':'')+'><div class="t">'+_t("Also show a browser notification when I open Booklyn")+'</div></label>')
    +'<p class="foot">'+_t("Reminders appear when you open Booklyn. Booklyn cannot send notifications while it is closed.")+'</p></section>';
  if(state.sems.some(function(x){return x.modules.length>1;})||state.sems.length>1)h+='<label class="f">'+_t("Module")+'<select data-c="qfilter"><option value="">'+_t("All modules")+'</option>'+state.sems.map(function(sm){return '<optgroup label="'+esc(sm.name)+'">'+sm.modules.map(function(x){return '<option value="'+esc(x.id)+'"'+(ui.qFilter===x.id?' selected':'')+'>'+esc(x.code+' · '+x.name)+'</option>';}).join('')+'</optgroup>';}).join('')+'</select></label>';
  if(!all.length)return h+'<p class="lede">'+_t("No questions yet. Write the first one above.")+'</p>';
  if(nl.length)h+='<section class="stack"><h2>'+_t("For your next lesson")+'</h2><ul class="list">'+nl.map(function(q){return qRowHTML(q,false);}).join('')+'</ul></section>';
  if(rest.length)h+='<section class="stack"><h2>'+(nl.length?_t("Other open questions"):_t("Open questions"))+'</h2><ul class="list">'+rest.map(function(q){return qRowHTML(q,false);}).join('')+'</ul></section>';
  if(dn.length)h+='<details class="stack"><summary><strong>'+_t("Completed")+' · '+dn.length+'</strong></summary><ul class="list" style="margin-top:8px">'+dn.map(function(q){return qRowHTML(q,false);}).join('')+'</ul></details>';
  return h;
}
function qNotifyToggle(on){
  if(!on){state.qNotify=false;save();render();return;}
  try{
    if(Notification.permission==='granted'){state.qNotify=true;state.qNotified='';save();render();maybeNotify();return;}
    Notification.requestPermission().then(function(p){state.qNotify=(p==='granted');state.qNotified='';save();render();if(p==='granted')maybeNotify();});
  }catch(e){render();}
}
/* Once a day at most, and only while Booklyn is open: a browser notification for what the reminder setting says is due. */
function maybeNotify(){
  try{
    if(readOnly||!state.qNotify||!('Notification' in window)||Notification.permission!=='granted')return;
    var today=qToday();if(state.qNotified===today)return;
    var due=QS.reminder(state.questions,state.qRemind,today);if(!due.length)return;
    state.qNotified=today;save();
    new Notification('Booklyn',{body:due.length+_pl(due.length,' open question',' open questions')+' · '+due[0].text.slice(0,80),icon:'icon-192.png',tag:'booklyn-questions'});
  }catch(e){}
}
/* ================= study today (logic in js/today.js) ================= */
function todayChip(st){var t={lit:_t("Quiz passed"),fading:_t("Due for review"),progress:_t("Reviewed, no quiz yet"),ready:_t("Not started")}[st];return t?'<span class="chip s-'+st+'">'+t+'</span>':'';}
function todayFloors(sem){
  var out=[];
  sem.modules.forEach(function(m){for(var u=1;u<=m.units;u++){
    var st=uStatus(m,u),li=(st==='lit'||st==='fading')?litInfo(m.id+':'+u):null;
    out.push({k:m.id+':'+u,m:m,u:u,st:st,until:(li&&li.until)||0,left:(li&&li.left)||0,due:!!(li&&li.due)});
  }});
  return out;
}
function todayRow(x){
  var m=x.m;
  return '<li><div class="item today"><span class="floor" style="--h:'+m.h+'">'+x.u+'</span><div class="grow"><div class="t">'+esc(m.code)+' · '+esc(m.titles[x.u-1])+'</div><div class="s">'
    +(x.st==='fading'?(x.due?_t("Due for review. Nothing is lost if you wait."):_t("The light fades in ")+cdSpan(x.until,true)):esc(m.name))+'</div></div><div class="row tight todayacts">'+todayChip(x.st)
    +'<button class="btn ghost small" data-a="todaypick" data-k="'+esc(x.k)+'">'+_t("Choose this task")+'</button></div></div></li>';
}
function vToday(){
  var sem=curSem();if(!sem)return vWelcome();
  var nx=nextUp(sem),fl=todayFloors(sem),pl=TD.plan(fl,nx?nx.m.id+':'+nx.u:'',ui.todayPick);
  if(ui.todayPick&&pl.why!=='pick')ui.todayPick='';
  var h='<button class="back" data-a="go" data-to="#/">'+_t("← Campus")+'</button><header class="stack"><p class="eyebrow">'+_t("Study today")+'</p><h1 tabindex="-1" id="h1">'+_t("Your plan for today")+'</h1><p class="lede">'+_t("One clear next step, what needs a review, and what is due next. You can pick a different task any time.")+'</p></header>';
  var L=pl.lead;
  if(!L)return h+'<section class="card stack"><h3>'+_t("Nothing to study yet")+'</h3><p class="lede">'+_t("Add files in the Port and Booklyn will plan your day.")+'</p><div class="row"><button class="btn" data-a="go" data-to="#/port">'+_t("Open the Port")+'</button></div></section>';
  var why=pl.why==='next'?(nx?nx.why:''):(pl.why==='urgent'||pl.why==='review')?_t("Due for review · ")+L.left+_pl(L.left,' day left',' days left'):pl.why==='pick'?(L.st==='fading'?_t("Due for review · ")+L.left+_pl(L.left,' day left',' days left'):_t("You chose this task.")):_t("The next dark floor in your district");
  h+='<section class="card accent stack"><p class="eyebrow">'+_t("Your task today")+'</p><h2>'+esc(L.m.code)+' · '+esc(L.m.titles[L.u-1])+'</h2><p class="lede">'+esc(why)+'</p><div class="row"><button class="btn light" data-a="go" data-to="#/m/'+esc(L.m.id)+'/'+L.u+'/study">'+_t("Start block")+'</button><button class="btn ghost" data-a="go" data-to="#/m/'+esc(L.m.id)+'/'+L.u+'">'+_t("Open unit")+'</button>'+(ui.todayPick?'<button class="btn ghost" data-a="todayreset">'+_t("Back to the suggestion")+'</button>':'')+'</div></section>';
  h+=qCardHTML(sem,5);
  var nd=semDeadlines(sem).filter(function(d){return !state.tasksDone[d.id]&&daysTo(d)>=0;}).sort(function(a,b){return pdate(a.date)-pdate(b.date);})[0];
  h+='<section class="card row between"><div><p class="eyebrow">'+_t("Next deadline")+'</p>'+(nd?'<h3>'+esc(nd.title)+'</h3><p class="lede">'+(nd.mod&&M(nd.mod)?esc(M(nd.mod).code)+' · ':'')+fmt(nd.date)+'</p>':'<p class="lede">'+_t("No upcoming deadlines.")+'</p>')+'</div>'+(nd?'<span class="chip">'+rel(nd)+'</span>':'')+'<button class="btn ghost small" data-a="go" data-to="#/deadlines">'+_t("All deadlines")+'</button></section>';
  if(pl.review.length)h+='<section class="stack"><h2>'+_t("Due for review")+'</h2><ul class="list">'+pl.review.slice(0,5).map(todayRow).join('')+'</ul></section>';
  if(pl.other.length)h+='<section class="stack"><h2>'+_t("Other tasks")+'</h2><ul class="list">'+pl.other.slice(0,6).map(todayRow).join('')+'</ul></section>';
  var C=pl.counts;
  h+='<section class="stack"><h2>'+_t("Your floors")+'</h2><div class="row tight">'+['lit','fading','progress','ready'].map(function(k){return todayChip(k).replace('</span>',' · '+C[k]+'</span>');}).join('')+'</div><p class="foot">'+_t("“Reviewed” means you ticked a file but have not passed the quiz yet.")+'</p></section>';
  return h;
}
/* ================= search (logic in js/search.js) ================= */
function searchDocs(){
  var docs=[],recs={};
  FILES.forEach(function(f){if(f.status==='imported')recs[f.id]=f;});
  state.sems.forEach(function(sem){sem.modules.forEach(function(m){
    docs.push({key:'m:'+m.id,kind:'module',mod:m.id,unit:0,title:m.code+' '+m.name});
    for(var u=1;u<=m.units;u++){
      var ft=String(m.titles[u-1]||''),nt=String(state.notes[m.id+':'+u]||'');
      docs.push({key:'u:'+m.id+':'+u+':'+hashStr(ft),kind:'floor',mod:m.id,unit:u,title:ft});
      if(nt.trim())docs.push({key:'n:'+m.id+':'+u+':'+hashStr(nt),kind:'note',mod:m.id,unit:u,title:ft,body:nt});
      mats(m,u).forEach(function(x){
        var rec=x.blob?recs[x.id]:null;
        docs.push({key:'f:'+x.id,kind:'file',mod:m.id,unit:u,title:x.name,body:rec&&rec.textV===2?rec.text:'',fid:x.blob?x.id:'',label:rec?pageLabelOf(rec):''});
      });
    }
  });});
  state.snotes.forEach(function(n){var rec=recs[n.file];if(!rec||!rec.mod||!M(rec.mod))return;docs.push({key:'sn:'+n.id+':'+hashStr(n.text),kind:'note',mod:rec.mod,unit:rec.unit||0,title:rec.name,body:n.text,fid:rec.id,openPage:n.page,openAt:n.at,loc:snLoc(n,rec.name)});});
  return docs;
}
function hl(text,toks){return SR.marks(text,toks).map(function(p){return p.m?'<mark>'+esc(p.t)+'</mark>':esc(p.t);}).join('');}
function resultsHTML(res,opt){
  opt=opt||{};
  if(!res.toks.length)return '<p class="lede">'+_t("Type a word to search.")+'</p>';
  if(!res.results.length)return '<p class="lede">'+_t("Nothing found for these words. Try fewer or shorter words.")+'</p>';
  var KL={module:_t("Module"),floor:_t("Floor"),file:_t("File"),note:_t("Note")};
  var h='<p class="foot" role="status">'+res.total+_pl(res.total,' result',' results')+(res.total>res.results.length?' · '+_t("Showing the first ")+res.results.length:'')+'</p><ul class="list">';
  res.results.forEach(function(r){
    var d=r.doc,m=M(d.mod);if(!m)return;
    var sm=semOf(m.id),where=[];
    if(!opt.hideMod)where.push(esc(m.code+' · '+m.name));
    if(d.unit){where.push(esc(UL(m))+d.unit);if(d.kind!=='floor'&&m.titles[d.unit-1])where.push(esc(m.titles[d.unit-1]));}
    if(d.kind==='module'&&sm&&sm.name)where.push(esc(sm.name));
    if(d.loc)where.push(esc(d.loc));
    if(r.page)where.push(esc((d.label==='p.'?_t("Page "):d.label==='slide'?_t("Slide "):'')+r.page));
    h+='<li class="item sres"><div class="grow"><div class="t"><span class="chip">'+KL[d.kind]+'</span> '+hl(d.title,res.toks)+'</div><div class="s">'+where.join(' · ')+'</div>'
      +(r.snip&&r.field==='body'?'<div class="snip">'+hl(r.snip,res.toks)+'</div>':'')+'</div><div class="row tight">'
      +(d.fid?'<button class="btn small" data-a="open" data-id="'+esc(d.fid)+'" data-page="'+(d.openPage||r.page||0)+'" data-at="'+(d.openAt||0)+'">'+_t("Open")+'</button>':'')
      +'<button class="btn small ghost" data-a="go" data-to="#/m/'+esc(m.id)+(d.unit?'/'+d.unit:'')+'">'+(d.unit?_t("Go to floor"):_t("Go to module"))+'</button></div></li>';
  });
  return h+'</ul>';
}
function idxText(){var x=ui.sIdx;return x.run?_t("Reading files for search: ")+x.done+' / '+x.total:'';}
/* A module as a small building card: its own colour and building, lights on, pace and week strip. Used in search and when browsing. */
function modCardHTML(m,sem,toks){
  var c=litCount(m),nm=toks&&toks.length?hl(m.name,toks):esc(m.name),cd=toks&&toks.length?hl(m.code,toks):esc(m.code);
  return '<div class="modwrap" style="--h:'+m.h+'"><button class="item modcard" data-a="go" data-to="#/m/'+m.id+'"><div class="mini" style="width:100%"><span class="mbld" aria-hidden="true">'+building(m)+'</span><div class="grow"><div class="t">'+nm+'</div><div class="s">'+cd+' · '+c+_t(" of ")+m.units+_t(" lights on")+'</div></div></div><div class="bar" style="width:100%"><i style="width:'+Math.round(c/m.units*100)+'%"></i></div></button><div class="row tight" style="margin-top:6px">'+paceChip(modPace(m,sem))+'</div>'+weekStrip(m,sem)+'</div>';
}
function modGridHTML(mods){return '<section class="stack"><h2>'+_t("Modules")+'</h2><div class="grid2">'+mods.map(function(x){return modCardHTML(x.m,x.sem,x.toks);}).join('')+'</div></section>';}
/* Nothing typed yet: every module is listed, so the search page is also the way to open a module. */
function modBrowseHTML(only){
  var all=[];
  state.sems.forEach(function(sm){sm.modules.forEach(function(m){if(!only||m.id===only)all.push({m:m,sem:sm});});});
  if(!all.length)return '<p class="lede">'+_t("Type a word to search.")+'</p>';
  return '<p class="foot">'+_t("Type a word to search, or pick a module below.")+'</p>'+modGridHTML(all);
}
function searchResultsHTML(){
  var res=SR.search(searchDocs(),ui.sq,{mod:ui.smod||''});
  if(!res.toks.length)return modBrowseHTML(ui.smod||'');
  var mods=[],rest=[];
  res.results.forEach(function(r){if(r.doc.kind==='module'){var m=M(r.doc.mod);if(m)mods.push({m:m,sem:semOf(m.id),toks:res.toks});}else rest.push(r);});
  var h=mods.length?modGridHTML(mods):'';
  if(rest.length||!mods.length){var r2={};Object.keys(res).forEach(function(k){r2[k]=res[k];});r2.results=rest;r2.total=Math.max(rest.length,res.total-mods.length);h+=resultsHTML(r2,{hideMod:!!ui.smod});}
  return h;
}
function paintSearch(){
  var r=route(),el;
  if(r.name==='search'){el=$('#sres');if(el)el.innerHTML=searchResultsHTML();var ix=$('#sidx');if(ix)ix.textContent=idxText();}
  else if(r.name==='module'&&ui.tab==='files'&&ui.q.trim()){el=$('#matlist');if(el)el.innerHTML=fileList(r.m);}
}
/* Reads the text of imported files once (cached with each file) so their contents can be searched. */
async function indexFiles(){
  var x=ui.sIdx;if(x.run)return;
  var todo=FILES.filter(function(f){return f.status==='imported'&&f.textV!==2&&!x.tried[f.id]&&/\.(txt|md|csv|tex|html?|py|java|js|json|sql|pdf|docx|pptx)$/i.test(String(f.name));});
  if(!todo.length)return;
  x.run=true;x.total=todo.length;x.done=0;paintSearch();
  for(var i=0;i<todo.length;i++){
    x.tried[todo[i].id]=1;
    try{await fileText(todo[i]);}catch(e){}
    x.done++;
    if(i%2===1||i===todo.length-1)paintSearch();
    await new Promise(function(res){setTimeout(res,0);});
  }
  x.run=false;paintSearch();
}
function vSearch(){
  if(!state.sems.length)return vWelcome();
  var opts='<option value="">'+_t("All modules")+'</option>'+state.sems.map(function(sm){
    return '<optgroup label="'+esc(sm.name)+'">'+sm.modules.map(function(m){return '<option value="'+esc(m.id)+'"'+(ui.smod===m.id?' selected':'')+'>'+esc(m.code+' · '+m.name)+'</option>';}).join('')+'</optgroup>';}).join('');
  return '<header class="stack"><p class="eyebrow">'+_t("Search")+'</p><h1 tabindex="-1" id="h1">'+_t("Search everything")+'</h1><p class="lede">'+_t("Find anything in your modules, floors, files and notes. Search looks at names, titles, notes and the text inside your PDF, Word, PowerPoint and text files.")+'</p></header>'
    +'<div class="row searchbar"><label class="f grow" for="sq">'+_t("Search for words")+'<input type="search" id="sq" value="'+esc(ui.sq)+'" placeholder="'+esc(_t("e.g. subnet mask"))+'" autocomplete="off" maxlength="120"></label>'
    +'<label class="f" for="smod">'+_t("Where")+'<select id="smod" data-c="smod">'+opts+'</select></label></div>'
    +'<p class="foot" id="sidx" role="status">'+idxText()+'</p><div id="sres">'+searchResultsHTML()+'</div>';
}
function nav(cur){
  var items=[['campus',_t("Campus"),'#/','campus'],['port',_t("Port"),'#/port','port'],['search',_t("Search"),'#/search','search'],['deadlines',_t("Deadlines"),'#/deadlines','dead'],['shop',_t("Shop"),'#/shop','shop'],['settings',_t("Settings"),'#/settings','set']];
  if(!state.sems.length)items=items.filter(function(i){return i[0]==='campus'||i[0]==='settings';});
  var on={module:'campus',final:'campus',unit:'campus',study:'campus',setup:'campus',today:'campus',questions:'campus',goals:'campus',file:'campus',coins:'shop',plan:'deadlines'}[cur]||cur,p=pending().length;
  return items.map(function(i){return '<button class="navbtn" data-a="go" data-to="'+i[2]+'" '+(on===i[0]?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[i[3]]+'</svg><span>'+i[1]+'</span>'+(i[0]==='port'&&p?'<span class="badge" aria-label="'+_pl(p,' file waiting',' files waiting')+'">'+p+'</span>':'')+'</button>';}).join('');
}
function render(focus){
  var r=route(); lastRendered=cur();
  if(r.name!=='campus') ui.cityFull=false;
  if(r.name!=='final') fp=null;
  if(r.name!=='port'&&ui.voyage)voyageStop();
  if(r.name==='campus'&&state.sems.length){var rp=collectRent();if(rp)setTimeout(function(){toast(_t("Rent collected: +")+rp+_t(" coins"));},400);}
  document.documentElement.removeAttribute('data-theme');
  if(state.theme==='light'||state.theme==='dark') document.documentElement.setAttribute('data-theme',state.theme);
  var body;
  if(!state.sems.length&&r.name!=='setup'&&r.name!=='settings'&&r.name!=='account') body=vWelcome();
  else body=r.name==='campus'?vCampus():r.name==='port'?vPort():r.name==='module'?vModule(r):r.name==='unit'?vUnit(r):r.name==='study'?vStudy(r):r.name==='final'?vFinal(r):r.name==='deadlines'?vDeadlines():r.name==='shop'?vShop():r.name==='coins'?vCoins():r.name==='plan'?vPlan():r.name==='search'?vSearch():r.name==='today'?vToday():r.name==='questions'?vQuestions():r.name==='goals'?vGoals():r.name==='account'?vAccount():r.name==='file'?vFile(r):r.name==='read'?vRead(r):r.name==='setup'?vSetup(r):vSettings();
  if(r.name!=='study'&&study){pauseTimer();study=null;}
  if(r.name!=='read'&&ui.rd)readStop();
  $('#app').innerHTML=("<nav class=\"rail\" aria-label=\""+_t("Main")+"\"><div class=\"brand\"><img src=\"icon.svg\" alt=\"\" width=\"30\" height=\"30\">Booklyn<small>"+_t("Keep your lights on")+"</small></div>")+nav(r.name)+'<div class="langrail">'+acctBtn()+langBar()+'</div></nav><main class="main"><div class="langtop">'+acctBtn()+langBar()+'</div>'+body+("</main><nav class=\"tabbar\" aria-label=\""+_t("Main")+"\">")+nav(r.name)+'</nav>'+prevHTML()+tourAutoHTML(r);
  tourMark();
  if(ui.prev&&!ui.prev.focused){var pc=$('.pv [data-a="prevclose"]');if(pc){ui.prev.focused=1;pc.focus({preventScroll:true});}}
  document.documentElement.classList.toggle('cityfull',!!ui.cityFull);
  if(focus){var h1=$('#h1');if(h1)h1.focus({preventScroll:true});window.scrollTo(0,0);}
  if(r.name==='search'){var sqi=$('#sq');if(sqi&&focus&&!ui.sq)sqi.focus({preventScroll:true});indexFiles();}
  if(r.name==='settings') storageInfo();
  if(r.name==='read') readKick(r);
  if(r.name==='port') voyageKick();
  trafficKick();
}
window.addEventListener('hashchange',function(){try{var h=location.hash||'#/';if(h!==memHash){memHash=h;render(true);}}catch(e){}});
async function storageInfo(){
  var el=$('#stor'); if(!el) return;
  try{
    var e=await navigator.storage.estimate(), p=navigator.storage.persisted?await navigator.storage.persisted():null;
    var n=FILES.filter(function(f){return f.status==='imported';}).reduce(function(a,f){return a+f.size;},0);
    el.textContent=FILES.filter(function(f){return f.status==='imported';}).length+_t(" files, ")+size(n)+_t(" of your files. Browser storage used: ")+size(e.usage||0)+_t(" of about ")+size(e.quota||0)+'. '+(p===true?_t("The browser has promised to keep your data."):p===false?_t("The browser may clear this data if the device runs low on space."):'');
  }catch(x){el.textContent=_t("Storage information is not available in this browser.");}
}


/* ================= backups and restore (logic in js/backup.js) ================= */
function saveErr(e){return _t("Could not save that change. ")+ST.explainStorageError(e)+_t(" Nothing was changed.");}
function b64(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){var d=String(r.result);res(d.slice(d.indexOf(',')+1));};r.onerror=function(){rej(r.error);};r.readAsDataURL(blob);});}
function unb64(str){var bin=atob(str),n=bin.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=bin.charCodeAt(i);return u;}
async function sha256Bytes(u8){var h=await crypto.subtle.digest('SHA-256',u8);return Array.prototype.map.call(new Uint8Array(h),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');}
function prepState(s2){
  if(!s2||typeof s2.schema!=='number')throw new Error('shape');
  if(s2.schema>SCHEMA){var e=new Error('newer');e.newer=true;throw e;}
  while(s2.schema<SCHEMA){var mg=MIGRATIONS[s2.schema];if(!mg)throw new Error('migration');s2=mg(s2);}
  return clean(s2);
}
function hideToast(){var t=$('#toast');if(t)t.classList.remove('show');}
async function fullBackup(){
  if(ui.bk&&ui.bk.busy)return;
  ui.bk={busy:true};render();
  try{
    var out=await BK.buildFullBackup({state:state,banks:allBanks(),files:FILES},{readBlob:dbBlob,toBase64:b64,onProgress:function(i,n){toast(_t("Packing file ")+(i+1)+_t(" of ")+n+'…',true);}});
    var blob=new Blob(out.parts,{type:'application/x-ndjson'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='booklyn-full-backup-'+new Date().toISOString().slice(0,10)+'.ndjson';document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},60000);
    state.lastBackup=Date.now();save();ui.bk=null;hideToast();render();
    toast(_t("Full backup saved: ")+out.files+_pl(out.files,' file',' files')+', '+size(out.bytes)+'.'+(out.missing.length?' '+out.missing.length+_pl(out.missing.length,' file could not be read and is not in it.',' files could not be read and are not in it.'):_t(" Keep it somewhere safe.")));
  }catch(e){
    ui.bk=null;hideToast();render();
    toast(_t("Could not create the full backup. ")+(/memory|allocation|quota/i.test(String(e&&(e.name+' '+e.message)))?_t("There is not enough memory for this many files. Use the progress backup and keep your original files."):_t("Try again, or use the progress backup.")));
  }
}
async function startRestore(blob){
  if(ui.restore&&ui.restore.busy)return;
  toast(_t("Checking the backup…"),true);
  try{
    var parsed=await BK.readBackup(blob,{prepareState:prepState,fromBase64:unb64,sha256:sha256Bytes,upgradeBank:QC.upgradeBank,validQuestion:QC.validQuestion,onProgress:function(pos,total){toast(_t("Checking the backup… ")+Math.round(pos/Math.max(1,total)*100)+' %',true);}});
    hideToast();ui.restore={parsed:parsed,desc:BK.describeBackup(parsed),busy:false,error:''};render();
    var el=$('#restorebox');if(el&&el.scrollIntoView)el.scrollIntoView({block:'center'});
  }catch(e){
    hideToast();ui.restore=null;render();
    toast(e instanceof BK.BackupError?e.message:_t("That file could not be read. Nothing was changed."));
  }
}
/* Everything is computed and checked first. The first thing written is the files (one transaction: all or nothing).
   Only after that succeeded do the progress data and question sets change. */
async function applyRestore(mode){
  var R=ui.restore;if(!R||R.busy)return;
  var p=R.parsed;R.busy=true;R.error='';render();
  try{
    var newState,banks={},items=p.files,full=p.kind==='full';
    if(mode==='merge'){
      newState=clean(BK.mergeStates(state,p.state).state);
      var haveId={},haveHash={},semOk={};
      FILES.forEach(function(f){haveId[f.id]=1;if(f.hash)haveHash[f.hash]=1;});
      newState.sems.forEach(function(sm){semOk[sm.id]=1;});
      items=items.filter(function(it){return !haveId[it.meta.id]&&!(it.meta.hash&&haveHash[it.meta.hash])&&semOk[it.meta.sem];});
      Object.keys(p.banks).forEach(function(k){banks[k]=BK.mergeBanks(bankGet(k),p.banks[k]);});
    } else {
      newState=p.state;banks=p.banks;
    }
    if(items.length)await ST.dbAddMany(items.map(function(it){return {meta:it.meta,blob:it.blob};}));
    var oldFiles=FILES;
    if(mode==='replace'&&full)FILES=items.map(function(it){return it.meta;});
    else FILES=FILES.concat(items.map(function(it){return it.meta;}));
    state=newState;
    if(mode==='replace')clearBanks();
    Object.keys(banks).forEach(function(k){bankPut(k,banks[k]);});
    state.lastImport=state.lastImport.filter(function(i){return !!fileById(i);});
    save();
    var warn='';
    if(mode==='replace'&&full){
      var keep={};items.forEach(function(it){keep[it.meta.id]=1;});
      var rr=await IM.removeFiles(fileStore,oldFiles.filter(function(f){return !keep[f.id];}).map(function(f){return f.id;}));
      if(!rr.ok)warn=_t(" Some older files on this device could not be removed.");
    }
    ui.restore=null;render(true);
    toast((mode==='merge'?_t("Merged: "):_t("Restored: "))+items.length+_pl(items.length,' file',' files')+_t(" and your progress.")+warn);
  }catch(e){
    R.busy=false;R.error=_t("Nothing was changed. ")+(ST.isQuota(e)?_t("There is not enough storage left on this device for the files in this backup."):_t("The restore did not finish."));
    render();
  }
}
function backupCardHTML(){
  var imported=FILES.length,bytes=FILES.reduce(function(a,f){return a+(f.size||0);},0),busy=ui.bk&&ui.bk.busy;
  var h=("<section class=\"card stack\"><h3>"+_t("Back up your data")+"</h3><p class=\"lede\">")+(state.lastBackup?_t("Last backup: ")+new Date(state.lastBackup).toLocaleDateString(LOC())+'. ':_t("No backup yet. "))+(_t("Keep backup files somewhere safe, such as your cloud drive.")+"</p>");
  h+='<ul class="list">'+BK.DATA_MAP.map(function(d){return '<li class="foot"><strong>'+esc(d.what)+'</strong><br>'+(d.sync?_t("Synced with your account: yes"):_t("Synced: no, this device only"))+_t(" · Progress backup: ")+_t(d.light?'yes':'no')+_t(" · Full backup: ")+_t(d.full?'yes':'no')+'</li>';}).join('')+'</ul>';
  h+=("<div class=\"row\"><button class=\"btn small\" data-a=\"dlbackup\">"+_t("Download progress backup")+"</button><button class=\"btn small\" data-a=\"dlfull\" ")+(busy?'disabled':'')+'>'+(busy?_t("Packing…"):_t("Download full backup"))+'</button></div>';
  h+=("<p class=\"foot\">"+_t("The full backup adds your "))+imported+_pl(imported,' imported file',' imported files')+' ('+size(bytes)+(_t("), where each one belongs and your practice questions. It is a larger file and takes longer to create.")+"</p>");
  h+=("<div class=\"row\"><button class=\"btn small ghost\" data-a=\"loadbackup\">"+_t("Restore from a backup file…")+"</button><input type=\"file\" id=\"bkfile\" accept=\".json,.ndjson,.txt,application/json\" hidden></div>");
  if(ui.restore){
    var R=ui.restore,d=R.desc,full=d.kind==='full';
    h+=("<div class=\"notice\" id=\"restorebox\" role=\"region\" aria-label=\""+_t("Restore this backup")+"\"><strong>")+(full?_t("Full backup"):_t("Progress backup"))+'</strong>'+(d.createdAt?_t(" · made ")+esc(new Date(d.createdAt).toLocaleDateString(LOC())):'')+("<br>"+_t("It contains "))+d.semesters+_pl(d.semesters,' semester',' semesters')+', '+d.modules+_pl(d.modules,' module',' modules')+', '+d.lights+_pl(d.lights,' lit floor',' lit floors')+', '+d.deadlines+_pl(d.deadlines,' deadline',' deadlines')+', '+d.coins+_t(" coins")+(full?', '+d.files+_pl(d.files,' file',' files')+_t(" and ")+d.banks+_pl(d.banks,' question set',' question sets'):'')+_t(". The backup was checked and nothing has been changed yet.")
      +(R.parsed.notes.length?'<br>'+esc(R.parsed.notes.slice(0,4).join(' ')):'')
      +("<div class=\"stack\" style=\"margin-top:10px\"><div><strong>"+_t("Merge")+"</strong>"+_t(" adds what is missing on this device and keeps what you have. If both have the same item, this device wins. Coins take the higher number, and a light that is on in either place stays on.")+"</div>")
      +("<div><strong>"+_t("Replace")+"</strong>"+_t(" makes this device match the backup. Your current progress is overwritten"))+(full?_t(", and files that are not in the backup are removed from this device."):_t(". Files already on this device stay."))+'</div></div>'
      +(R.error?'<p class="foot" role="alert"><strong>'+esc(R.error)+'</strong></p>':'')
      +'<div class="row" style="margin-top:10px"><button class="btn small" data-a="rmerge" '+(R.busy?'disabled':'')+(">"+_t("Merge")+"</button><button class=\"btn small danger\" data-a=\"rreplace\" ")+(R.busy?'disabled':'')+(">"+_t("Replace")+"</button><button class=\"btn small ghost\" data-a=\"rcancel\" ")+(R.busy?'disabled':'')+(">"+_t("Cancel")+"</button></div>")+(R.busy?("<p class=\"foot\" role=\"status\">"+_t("Restoring… do not close this page.")+"</p>"):'')+'</div>';
  }
  h+=("<details><summary class=\"foot\">"+_t("Progress backup as text")+"</summary><textarea id=\"bk\" aria-label=\""+_t("Backup text")+"\" spellcheck=\"false\" placeholder=\""+_t("Press “Create backup text”, or paste a backup here")+"\"></textarea><div class=\"row\"><button class=\"btn small ghost\" data-a=\"export\">"+_t("Create backup text")+"</button><button class=\"btn small ghost\" data-a=\"restore\">"+_t("Check pasted backup")+"</button></div></details></section>");
  return h;
}

/* ================= timer ================= */
var tick;
function pauseTimer(){if(!study)return;study.running=false;clearInterval(tick);}
function startTimer(){
  study.running=true;study.end=Date.now()+study.remaining*1000;clearInterval(tick);
  tick=setInterval(function(){
    var rem=Math.max(0,Math.ceil((study.end-Date.now())/1000));study.remaining=rem;
    var t=$('#tm'),b=$('#tb');if(t)t.textContent=mmss(rem);if(b)b.style.width=Math.round((1500-rem)/15)+'%';
    if(rem===0){pauseTimer();toast(_t("Time is up. Now the check."));goCheck();}
  },250);
}

/* ================= actions ================= */
function setLit(k){
  var p=k.split(':'),m=M(p[0]),u=+p[1],li=litInfo(k),pinned=!!(state.pin&&state.pin[k]),res={coins:0,notes:[]};
  if(!pinned){
    if(state.lvl[k]===undefined){state.lvl[k]=0;res.coins+=10;res.notes.push(_t("first light on this floor"));}
    else if(!li){state.lvl[k]=Math.max(0,state.lvl[k]-1);res.coins+=5;res.notes.push(_t("back on after fading"));}
    else if(li.state==='fading'){state.lvl[k]=Math.min(2,(state.lvl[k]||0)+1);res.coins+=5;res.notes.push(_t("saved in time, so the light now lasts longer"));}
  }
  if(pinned&&state.lvl[k]===undefined)state.lvl[k]=0;
  state.lit[k]=Date.now();
  if(m)mats(m,u).forEach(function(x){state.seen[x.id]=true;});
  if(m&&!pinned){
    var sem=semOf(m.id);
    if(sem){
      var wk='w:'+sem.id+':'+u;
      if(!state.paid[wk]&&sem.modules.every(function(x){return u>x.units||realOn(x,u);})){state.paid[wk]=1;res.coins+=15;res.notes.push(_t("week ")+u+_t(" lit in every module (+15)"));}
    }
    var bk='b:'+m.id,all=true;for(var i=1;i<=m.units;i++)if(!realOn(m,i))all=false;
    if(!state.paid[bk]&&all){state.paid[bk]=1;res.coins+=50;res.notes.push(m.code+_t(" complete (+50)"));}
  }
  state.coins+=res.coins;
  if(res.coins)PL.addLedger(state.ledger,res.coins,res.notes.join(', '),m?m.id:'');
  save();return res;
}
function rewardHTML(){
  var r=study&&study.reward;if(!r||!r.coins)return '';
  return '<div class="reward"><i class="cdot"></i><b>+'+r.coins+(_t(" coins")+"</b><span>")+esc(r.notes.join(' · '))+'</span></div>';
}
function finishQuiz(){
  var qz=study.quiz||quizFor(M(study.k.split(':')[0]),+study.k.split(':')[1]);
  study.step='result';
  /* a quiz passes with 4 of 5; the self-check is a separate, weaker path and is recorded as such */
  study.passed=qz?QC.isPass(study.score,qz.length):study.score>=2;
  if(study.passed){state.how[study.k]=qz?'quiz':'self';study.reward=setLit(study.k);}
}
function fileById(id){return FILES.filter(function(f){return f.id===id;})[0];}
function demoSem(){
  var mods=DEMO.map(function(d){
    var titles=[],base={};
    for(var u=1;u<=d.weeks.length;u++){var w=d.weeks[u-1];titles.push(w[0]);base[u]=w[1].slice();}
    return {id:d.code.toLowerCase(),code:d.code,name:d.name,h:d.h,units:d.weeks.length,kw:d.kw,titles:titles,base:base};
  });
  var mon=new Date();mon.setHours(12,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7)-7*8);
  return {id:'demo',name:'Semester 1 (demo)',start:QS.isoDay(mon),demo:true,finished:false,modules:mods};
}
function seedDemo(){
  if(state.sems.some(function(s){return s.id==='demo';})){state.activeSem='demo';return;}
  var s=demoSem();state.sems.push(s);state.activeSem='demo';
  Object.keys(DEMO_LIT).forEach(function(c){DEMO_LIT[c].forEach(function(u){state.lit[c.toLowerCase()+':'+u]=Date.now();});});
  state.lit['math:1']=Date.now()-9*864e5;state.lit['writ:1']=Date.now()-20*864e5;state.lvl['math:1']=0;state.lvl['writ:1']=0;
  DEMO_DEADLINES.forEach(function(d){state.deadlines.push({id:uid(),date:QS.isoDay(new Date(Date.now()+d[0]*864e5)),mod:d[1].toLowerCase(),kind:d[2],title:d[3]});});
}
function setPath(o,path,v){var p=path.split('.');for(var i=0;i<p.length-1;i++)o=o[p[i]];o[p[p.length-1]]=v;}
async function sampleFiles(){
  var items=[['MATH_week04_slides.txt','Sample A'],['Week 3 - Citing sources notes.txt','Sample B'],['BIO_week02_genetics.txt','Sample C'],['week05_slides.txt','Sample D'],['weekly_test_04.txt','Sample E'],['MATH_week04_slides (copy).txt','Sample A']];
  var files=items.map(function(x){return new File([x[1]+_t(". This is a placeholder so you can try the Port.")],x[0],{type:'text/plain'});});
  await addFiles(files);
}

document.addEventListener('click',function(e){
  var b=e.target.closest('[data-a]');if(!b||b.disabled)return;
  var a=b.dataset.a,id=b.dataset.id;
  if(a==='go'){go(b.dataset.to);}
  else if(a==='lang'){setLang(b.dataset.l);render(false);}
  else if(a==='czoom'){var cv=ui.cityVB;if(cv){ui.cityT=zoomAt({x:ui.cityT.x,y:ui.cityT.y,k:ui.cityT.k},[cv[0]+cv[2]/2,cv[1]+cv[3]/2],ui.cityT.k*(+b.dataset.d>0?1.4:1/1.4));applyCity();}}
  else if(a==='shoptab'){ui.shopTab=b.dataset.tab;ui.shopTry=null;ui.shopPrev='';ui.trTry=null;render();}
  else if(a==='trhue'){ui.trHue=+b.dataset.h||215;if(ui.trTry)ui.trTry.hue=ui.trHue;render();}
  else if(a==='trtry'){ui.trTry=b.dataset.kind?{kind:b.dataset.kind,type:b.dataset.type,hue:ui.trHue}:null;render();}
  else if(a==='trbuy'){if(VT.CAR_TYPES.indexOf(b.dataset.type)<0&&VT.PED_KINDS.indexOf(b.dataset.type)<0)return;trafficBuy(b.dataset.kind==='car'?'car':'ped',b.dataset.type,ui.trHue);}
  else if(a==='trdel'){state.traffic.cars=state.traffic.cars.filter(function(c){return c.id!==id;});state.traffic.peds=state.traffic.peds.filter(function(q){return q.id!==id;});save();render();}
  else if(a==='shoptry'){ui.shopTry=b.dataset.item?{item:b.dataset.item,hue:+b.dataset.hue||0,mod:ui.shopMod}:null;render();}
  else if(a==='shopprev'){ui.shopPrev=b.dataset.scene||'';render();}
  else if(a==='buy'){
    var it=b.dataset.item,sm2=M(ui.shopMod),dd;
    if(it==='unpaint'){if(sm2&&state.deco[sm2.id]){delete state.deco[sm2.id].hue;save();render();}return;}
    if(it==='scene'){
      var sk2=b.dataset.scene;if(!SCENES[sk2])return;
      if(sk2==='park'||state.sceneOwn[sk2]){state.scenery['*']=sk2;ui.shopPrev='';save();render();return;}
      if(!canPay(PRICE.scene)){toast(_t("Not enough coins yet."));return;}
      pay(PRICE.scene,_t("New look: ")+sceneName(sk2));state.sceneOwn[sk2]=true;state.scenery['*']=sk2;ui.shopPrev='';save();render();toast(_t("Your island has a new look."));return;
    }
    var cost=PRICE[it];if(!cost)return;
    if(!canPay(cost)){toast(_t("Not enough coins yet."));return;}
    if(it==='shield'){if(state.shields>=2){toast(_t("You can hold 2 shields."));return;}state.shields++;}
    else{
      if(!sm2)return;dd=state.deco[sm2.id]=state.deco[sm2.id]||{};
      if(it==='tree'){if((dd.tree||0)>=3){toast(_t("This building has all its trees."));return;}dd.tree=(dd.tree||0)+1;}
      else if(['lamp','pool','fountain','flowers','fence','statue','bench'].indexOf(it)>=0){if(dd[it])return;dd[it]=true;}
      else if(['garden','roofpool','helipad','solar','dish','tank'].indexOf(it)>=0){if(roofOf(dd)===it)return;dd.roof=it;delete dd.garden;}
      else if(it==='paint'){dd.hue=+b.dataset.hue;}
    }
    pay(cost,shopLabel(it),sm2?sm2.id:'');ui.shopTry=null;save();render();toast(_t("Bought. It is already in your city."));
  }
  else if(a==='shield'){var sk=b.dataset.k,sli=litInfo(sk);if(state.shields>0&&sli&&sli.state==='fading'){state.shields--;state.lit[sk]=Date.now();save();render();toast(_t("Shield used. The light is back to full."));}}
  else if(a==='tcoinsset'){if(!isAdminNow())return;var inp=document.getElementById('admcoins'),nv=Math.floor(+(inp&&inp.value));if(!isFinite(nv)||nv<0||nv>99999999){toast(_t("Enter a number from 0 to 99,999,999."));return;}state.coins=nv;save();render();toast(_t("Coins: ")+state.coins);}
  else if(a==='tcoins'){if(!devOn())return;state.coins=Math.max(0,state.coins+(+b.dataset.n||0));save();render();toast(_t("Coins: ")+state.coins);}
  else if(a==='tage'){Object.keys(state.lit).forEach(function(k){state.lit[k]=litTs(k)-(+b.dataset.n||0)*864e5;});save();render();toast(_t("Lights aged. Open Campus to see them fade."));}
  else if(a==='trent'){state.rentAt=Date.now()-3*864e5;save();toast(_t("Open Campus to collect the rent."));}
  else if(a==='creset'){cityGoto(cityFocusT(state.activeSem));}
  else if(a==='cityall'){ui.cityAll=!ui.cityAll;render();cityGoto(cityFocusT(state.activeSem));var ca=$('[data-a="cityall"]');if(ca)ca.focus({preventScroll:true});}
  else if(a==='cfull'){ui.cityFull=true;render();var cb=$('[data-a="cclose"]');if(cb)cb.focus();}
  else if(a==='cclose'){ui.cityFull=false;render();}
  else if(a==='addfloor'){var am=M(b.dataset.m);if(am){if(am.units>=MAXU)toast(_t("A module can have up to ")+MAXU+_t(" floors."));else{ensureUnits(am,am.units+1);render();}}}
  else if(a==='rmfloor'){var rm=M(b.dataset.m);if(rm&&rm.units>1&&!mats(rm,rm.units).length&&!state.lit[rm.id+':'+rm.units]){rm.titles.length=rm.units-1;rm.units--;save();render();}}
  else if(a==='fleave'){var fm=fp&&M(fp.m);fp=null;go(fm?'#/m/'+fm.id:'#/');}
  else if(a==='fstart'&&fp){var fm1=M(fp.m),fn=+b.dataset.n;if(FN.SIZES.indexOf(fn)<0||!fm1)return;finRun('full',FN.pickSession(fp.floors,finGet(fm1),fn,(Date.now()&0xffff)+1));}
  else if(a==='fretry'&&fp){var fm2=M(fp.m);if(!fm2)return;var rq=fp.step==='result'?fp.answers.filter(function(x){return !x.ok&&!x.q.bad;}).map(function(x){return x.q;}):FN.openMissed(finGet(fm2),fp.floors);finRun('retry',FN.retrySet(rq.slice(0,FN.RETRY_MAX),Date.now()&0xffff));}
  else if(a==='ffocus'&&fp){var fm3=M(fp.m);if(!fm3)return;finRun('focus',FN.focusSet(finGet(fm3),fp.floors,(Date.now()&0xffff)+3));}
  else if(a==='fpick'&&fp&&fp.step==='run'&&fp.picked===null){var fi=+b.dataset.i,fq=fp.quiz[fp.q];fp.picked=fi;fp.answers[fp.q]={q:fq,ok:fi===fq.a};render();var fnb=document.querySelector('[data-a="fnext"]');if(fnb)fnb.focus();}
  else if(a==='fnext'&&fp&&fp.step==='run'&&fp.picked!==null){if(fp.q<fp.quiz.length-1){fp.q++;fp.picked=null;render(true);}else{var fm4=M(fp.m);if(fm4)finDone(fm4);render(true);}}
  else if(a==='fagain'&&fp){fp.step='start';fp.quiz=[];fp.answers=[];fp.sess=null;fp.plan=null;render(true);}
  else if(a==='leave'){pauseTimer();study=null;go(b.dataset.to);}
  else if(a==='tab'){ui.tab=b.dataset.v;render();}
  else if(a==='calview'){state.calView=b.dataset.v==='list'?'list':'month';save();render();}
  else if(a==='calnav'){var cm=ui.calM+(+b.dataset.d||0),cy=ui.calY;if(cm<0){cm=11;cy--;}if(cm>11){cm=0;cy++;}ui.calM=cm;ui.calY=cy;render();}
  else if(a==='calday'){ui.calDay=ui.calDay===b.dataset.d?'':b.dataset.d;render();}
  else if(a==='caltoday'){var nw=new Date();ui.calY=nw.getFullYear();ui.calM=nw.getMonth();ui.calDay=qToday();render();}
  else if(a==='onbdone'){state.onb=true;save();render();}
  else if(a==='remclear'){delete state.rem[b.dataset.k];save();render();}
  else if(a==='move'){ui.moveId=ui.moveId===b.dataset.id?'':b.dataset.id;render();}
  else if(a==='newsem'){ui.setup=null;go('#/setup');}
  else if(a==='demo'){seedDemo();ui.cityBuild=true;ui.cityAuto=true;ui.cityT={x:0,y:0,k:1};save();go('#/');}
  else if(a==='addmod'){ui.setup.touched=true;ui.setup.mods.push({code:'',name:'',units:14,kw:'',ul:''});render();}
  else if(a==='rmmod'){ui.setup.mods.splice(+b.dataset.i,1);render();}
  else if(a==='buildsem'){setupBuild();}
  else if(a==='setupmode'){var wm=b.dataset.v==='module'?'module':'semester';if(ui.setup){var keep=ui.setup;ui.setup=setupDefaults(wm);ui.setup.mode=wm;ui.setup.name=keep.name;ui.setup.mods=keep.mods;ui.setup.touched=true;}render();}
  else if(a==='pknew'){pkCreate('create');}
  else if(a==='pkin'){pkLogin();}
  else if(a==='pkadd'){pkCreate('register');}
  else if(a==='pkdel'){ui.pkDel=b.dataset.id;render();}
  else if(a==='pkkeep'){ui.pkDel='';render();}
  else if(a==='pkdel2'){api('DELETE','/api/passkey',{id:b.dataset.id}).then(function(r){ui.pkDel='';SYNC.pks=null;SYNC.msg=r.ok?'':(r.status===409&&r.error==='last'?_t("You cannot remove your last passkey. Add another one first, or delete the account."):_t("Could not remove it. Try again."));if(r.ok)toast(_t("Passkey removed."));render();});}
  else if(a==='sycodenew'){codeEnter('',true);}
  else if(a==='sycodein'){var cv=(($('#sycode')||{}).value||'').trim();if(!cv){SYNC.msg=_t("Enter your sync code.");render();return;}codeEnter(cv,false);}
  else if(a==='sycopy'){var cc=SYNC.newCode||codeStored();try{navigator.clipboard.writeText(cc).then(function(){toast(_t("Code copied."));},function(){toast(_t("Select the code and copy it."));});}catch(e){toast(_t("Select the code and copy it."));}}
  else if(a==='sycodedl'){try{var bl=new Blob([_t("Booklyn sync code: ")+SYNC.newCode+_t("\nKeep this file private. Anyone with the code can open your progress.\n")],{type:'text/plain'}),la=document.createElement('a');la.href=URL.createObjectURL(bl);la.download='booklyn-sync-code.txt';document.body.appendChild(la);la.click();setTimeout(function(){URL.revokeObjectURL(la.href);la.remove();},1000);}catch(e){toast(_t("Could not create the file."));}}
  else if(a==='sycodedone'){SYNC.newCode='';render();}
  else if(a==='syshow'){SYNC.showCode=true;render();}
  else if(a==='syhide'){SYNC.showCode=false;render();}
  else if(a==='sysync'){SYNC.msg='';syncPull().then(function(){if(!SYNC.conflict&&SYNC.dirty)return syncPush();}).then(function(){if(!SYNC.msg&&!SYNC.conflict)toast(_t("Synced."));});}
  else if(a==='sylogout'){ui.confirm='logout';render();}
  else if(a==='sylogout2'){signOutKeep();}
  else if(a==='sylogout3'){signOutWipe();}
  else if(a==='sydel1'){ui.confirm='acct';render();}
  else if(a==='sydel2'){api('DELETE','/api/account',{}).then(function(r){ui.confirm=null;if(r.ok){codeStore('');SYNC.kind='';SYNC.uid='';SYNC.me=null;SYNC.pks=null;SYNC.base=0;SYNC.known='';SYNC.last=0;SYNC.conflict=null;SYNC.msg='';syncMeta();toast(_t("Your cloud data was deleted. Your progress stays on this device."));}else toast(_t("Could not delete just now. Try again."));render();});}
  else if(a==='symerge'){syncMerge();}
  else if(a==='xsend'){xfStart('send');}
  else if(a==='xrecv'){xfStart('recv');}
  else if(a==='xcancel'){if(ui.xfer&&ui.xfer.link)ui.xfer.link.cancel();}
  else if(a==='xyes'){var xa=ui.xfer&&ui.xfer.ask;if(xa){ui.xfer.ask=null;ui.xfer.phase='transfer';ui.xfer.total=xa.n;ui.xfer.bytes=xa.bytes;xa.res(true);xfPaint();}}
  else if(a==='xno'){var xb=ui.xfer&&ui.xfer.ask;if(xb){ui.xfer.ask=null;xb.res(false);}}
  else if(a==='xclose'){ui.xfer=null;xfWake(false);render();}
  else if(a==='sycloud'){if(SYNC.conflict&&syncAdopt(SYNC.conflict.state,SYNC.conflict.updatedAt))toast(_t("Using the cloud copy."));else render();}
  else if(a==='sydevice'){if(SYNC.conflict){SYNC.base=SYNC.conflict.updatedAt;SYNC.conflict=null;SYNC.dirty=true;syncMeta();syncPush().then(function(){toast(_t("Using this device. The cloud copy was replaced."));render();});}}
  else if(a==='scanilias'){if(!ui.ilias.busy)scanIlias();}
  else if(a==='todaypick'){ui.todayPick=b.dataset.k;render(true);}
  else if(a==='todayreset'){ui.todayPick='';render(true);}
  else if(a==='ilmaplater'){ui.ilias.mapHide=true;render();}
  else if(a==='ilmapreset'){state.iliasCourseMap={};save();render();toast(_t("Course matches reset."));}
  else if(a==='ilreport'){var rep=ui.ilias.report||'';try{navigator.clipboard.writeText(rep).then(function(){ui.ilias.status=_t("Scan report copied. Paste it in the chat.");render();},function(){ui.ilias.status=_t("Could not copy. Your browser blocked the clipboard.");render();});}catch(e){ui.ilias.status=_t("Could not copy the report.");render();}}
  else if(a==='iliasimport'){if(!ui.ilias.busy)importIlias(b.dataset.key);}
  else if(a==='iliasall'){if(!ui.ilias.busy)importAllIlias();}
  else if(a==='ilfilter'){ui.ilias.filter=b.dataset.f;render();}
  else if(a==='ildismiss'){state.iliasDismissed[b.dataset.key]=Date.now();save();render();}
  else if(a==='ilrestore'){delete state.iliasDismissed[b.dataset.key];save();render();}
  else if(a==='pickfiles'){ui.preset=null;$('#fi').click();}
  else if(a==='pickfolder'){ui.preset=null;$('#fd').click();}
  else if(a==='pickhere'){ui.preset={mod:b.dataset.mod,unit:+b.dataset.unit};$('#fi').click();}
  else if(a==='samples'){sampleFiles();}
  else if(a==='prev'){openPreview(id);}
  else if(a==='prevclose'){ui.prev=null;render();}
  else if(a==='previmp'){previewImport();}
  else if(a==='prevdisc'){if(ui.prev){ui.prev.discard=true;render();}}
  else if(a==='prevdiscno'){if(ui.prev){ui.prev.discard=false;render();}}
  else if(a==='prevdiscyes'){if(ui.prev){var pid=ui.prev.id;ui.prev=null;ui.portDel={kind:'one',ids:[pid]};ui.portRes=null;portDelete();}}
  else if(a==='tourstart'){ui.tour={i:0};go('#/');render();}
  else if(a==='tournext'){var ts=tourSteps();if(ui.tour&&ui.tour.i<ts.length-1){ui.tour.i++;render();}else{tourEnd();}}
  else if(a==='tourprev'){if(ui.tour&&ui.tour.i>0){ui.tour.i--;render();}}
  else if(a==='tourend'){tourEnd();}
  else if(a==='confirm'){var f=fileById(id);if(f){IM.commitPatch(fileStore,[f],function(){return {confirmed:true};}).then(function(r){if(!r.ok)toast(saveErr(r.error));render();});}}
  else if(a==='import'){
    if(ui.busyImport)return;
    ui.busyImport=true;
    var cnt={};pending().filter(eligible).forEach(function(f){cnt[f.mod]=(cnt[f.mod]||0)+1;});
    var boats=[],calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!calm){var sm=curSem();if(sm)cityMods(sm).forEach(function(m,i){if(cnt[m.id])boats.push({mod:m.id,slot:i,h:m.h,code:m.code,n:cnt[m.id]});});}
    render();
    /* the files are marked as imported only after the browser confirmed the write */
    IM.commitPatch(fileStore,pending().filter(eligible),function(){return {status:'imported'};}).then(function(r){
      ui.busyImport=false;
      if(!r.ok){render();toast(_t("Import failed. ")+ST.explainStorageError(r.error)+_t(" Your files are still waiting in the Port. Try again."));return;}
      state.lastImport=r.changed;save();if(boats.length){voyageStop();ui.voyage={boats:boats.slice(0,VY.MAX_BOATS),done:false};}render(true);toast(r.changed.length+_pl(r.changed.length,' file',' files')+_t(" imported. Your floors are ready."));
    });
  }
  else if(a==='vskip'){voyageStop();render();}
  else if(a==='undo'){
    var back=state.lastImport.map(fileById).filter(Boolean);
    IM.commitPatch(fileStore,back,function(){return {status:'pending',confirmed:true};}).then(function(r){
      if(!r.ok){toast(_t("Could not undo the import. ")+ST.explainStorageError(r.error)+_t(" Nothing was changed."));return;}
      state.lastImport=[];save();render(true);toast(_t("Import undone. The files are back in the Port."));
    });
  }
  else if(a==='open'){var of0=fileById(id),ok0=of0?SN.kindOf(of0.name):'';if(of0&&!b.dataset.ext&&(ok0==='page'||ok0==='time'))go('#/read/'+id+'/'+((+b.dataset.page)||(+b.dataset.at)||0));else openFile(id,+b.dataset.page||0,+b.dataset.at||0);}
  else if(a==='openext'){openFile(id,ui.rd&&ui.rd.id===id?ui.rd.page||0:0,0);}
  else if(a==='rdprev'){rdPage((ui.rd?ui.rd.page:1)-1);}
  else if(a==='rdnext'){rdPage((ui.rd?ui.rd.page:1)+1);}
  else if(a==='rdseek'){var me=ui.rd&&ui.rd.el;if(me){try{me.currentTime=+b.dataset.at||0;me.play();}catch(e){}}}
  else if(a==='rdsndel1'){ui.snDel=id;rdNotesRefresh();}
  else if(a==='rdsndel0'){ui.snDel=null;rdNotesRefresh();}
  else if(a==='rdsndel2'){state.snotes=state.snotes.filter(function(n){return n.id!==id;});ui.snDel=null;save();rdNotesRefresh();}
  else if(a==='sndueclear'){state.snotes.forEach(function(n){if(n.id===id){n.due='';n.upd=Date.now();}});save();if(route().name==='read')rdNotesRefresh();else render();}
  else if(a==='sndel1'){ui.snDel=id;render();}
  else if(a==='sndel0'){ui.snDel=null;render();}
  else if(a==='sndel2'){state.snotes=state.snotes.filter(function(n){return n.id!==id;});ui.snDel=null;save();render();}
  else if(a==='vercmp'){var vf=fileById(id),vo=fileById(b.dataset.old);if(vf&&vo){verEnsure(vf,vo);render();}}
  else if(a==='verreplace'){var rf=fileById(id),ro=fileById(b.dataset.old);if(rf&&ro)IM.commitPatch(fileStore,[rf],function(){return {replaces:ro.id,mod:ro.mod,unit:ro.unit,include:true,confirmed:true};}).then(function(r){if(!r.ok)toast(saveErr(r.error));render();});}
  else if(a==='verkeep'||a==='verundo'){var kf=fileById(id);if(kf)IM.commitPatch(fileStore,[kf],function(){return a==='verundo'?{replaces:'',noVer:true}:{noVer:true};}).then(function(r){if(!r.ok)toast(saveErr(r.error));render();});}
  else if(a==='verconfirm'){verConfirm(id);}
  else if(a==='goalopen'){ui.goalOpen=ui.goalOpen===id?'':id;var go1=state.goals.filter(function(o){return o.id===id;})[0];if(ui.goalOpen&&go1)goalIndex(go1.mod);var gy=window.scrollY;render();window.scrollTo(0,gy);}
  else if(a==='goallink'){var go2=state.goals.filter(function(o){return o.id===id;})[0];if(go2){OB.toggleLink(go2,b.dataset.kind,b.dataset.ref,Date.now());save();var gy2=window.scrollY;render();window.scrollTo(0,gy2);}}
  else if(a==='goaldel'){ui.goalDel=id;render();}
  else if(a==='goalkeep'){ui.goalDel='';render();}
  else if(a==='goaldel2'){state.goals=state.goals.filter(function(o){return o.id!==id;});ui.goalDel='';if(ui.goalOpen===id)ui.goalOpen='';save();render();toast(_t("Objective removed."));}
  else if(a==='goalgaps'){ui.goalGaps=!ui.goalGaps;render();}
  else if(a==='snok'){state.snotes.forEach(function(n){if(n.id===id){n.unsure=false;n.upd=Date.now();}});save();render();}
  else if(a==='qdel1'){ui.qDel=id;render();}
  else if(a==='qdel0'){ui.qDel=null;render();}
  else if(a==='qdel2'){state.questions=state.questions.filter(function(q){return q.id!==id;});ui.qDel=null;save();render();}
  else if(a==='del1'){ui.confirm=id;render();}
  else if(a==='del0'){ui.confirm=null;render();}
  else if(a==='pdel1'){if(portBusy()){toast(_t("Wait until the files finish adding or importing, then try again."));return;}ui.portDel={kind:'one',ids:[id]};ui.portRes=null;render();}
  else if(a==='pdelsel'){var sids=pending().map(function(f){return f.id;}).filter(function(i){return ui.sel&&ui.sel[i];});if(!sids.length)return;ui.portDel={kind:'sel',ids:sids};ui.portRes=null;render();}
  else if(a==='pdelall'){var aids=pending().map(function(f){return f.id;});if(!aids.length)return;ui.portDel={kind:'all',ids:aids};ui.portRes=null;render();}
  else if(a==='pdelno'){ui.portDel=null;render();}
  else if(a==='pdelyes'){portDelete();}
  else if(a==='pdelclose'){ui.portRes=null;render();}
  else if(a==='rmdups'){var gone=pending().filter(isDupRow),gids=gone.map(function(f){return f.id;});IM.removeFiles(fileStore,gids).then(function(r){if(!r.ok){toast(_t("Could not remove the duplicates. ")+ST.explainStorageError(r.error));return;}var ids={};gids.forEach(function(i){ids[i]=1;});FILES=FILES.filter(function(f){return !ids[f.id];});render();toast(gone.length+_pl(gone.length,' duplicate removed.',' duplicates removed.'));});}
  else if(a==='del2'){IM.removeFiles(fileStore,[id]).then(function(r){if(!r.ok){toast(_t("Could not remove the file. ")+ST.explainStorageError(r.error));return;}FILES=FILES.filter(function(f){return f.id!==id;});snPrune();ui.confirm=null;render();toast(_t("File removed."));});}
  else if(a==='retryfailed'){
    var fl=ui.failed?ui.failed.items:[];ui.failed=null;
    var groups={};fl.forEach(function(x){var gk=JSON.stringify(x.preset);(groups[gk]=groups[gk]||{preset:x.preset,files:[]}).files.push(x.file);});
    Object.keys(groups).reduce(function(pr,gk){return pr.then(function(){return addFiles(groups[gk].files,groups[gk].preset);});},Promise.resolve());
  }
  else if(a==='dismissfailed'){ui.failed=null;render();}
  else if(a==='timer'){if(study.running)pauseTimer();else startTimer();render();var btn=$('#tbtn');if(btn)btn.focus();}
  else if(a==='treset'){pauseTimer();study.remaining=1500;render();}
  else if(a==='tocheck'){pauseTimer();goCheck();}
  else if(a==='badq'){reportBad(b.dataset.why);render();}
  else if(a==='swapq'){var swr=replaceQuestion('offtopic');toast(swr?_t("Replaced. The other question will not come back."):_t("There is no other question for this floor right now. This one will not come back."));render();}
  else if(a==='qbedit'){ui.qbEdit=b.dataset.id;ui.qbOpen=b.dataset.k;render();}
  else if(a==='qbcancel'){ui.qbEdit='';render();}
  else if(a==='qrvrep'){var rvr=replaceQuestion('offtopic',+b.dataset.i);toast(rvr?_t("Replaced. The other question will not come back."):_t("There is no other question for this floor right now."));render();}
  else if(a==='qrvgo'){if(study&&study.quiz){ui.qbEdit='';study.step='check';study.q=0;study.picked=null;render(true);}}
  else if(a==='qbhide'){var hk=b.dataset.k,hb=bankGet(hk);hb.q.forEach(function(x){if(x.id===b.dataset.id){x.bad=true;x.badWhy='hidden';}});bankPut(hk,hb);ui.qbOpen=hk;render();toast(_t("Hidden. It will not come back."));}
  else if(a==='qbshow'){var sk3=b.dataset.k,sb3=bankGet(sk3);sb3.q.forEach(function(x){if(x.bad)x.bad=false;});bankPut(sk3,sb3);ui.qbOpen=sk3;render();}
  else if(a==='pick'){var i=+b.dataset.i,qz=study.quiz||quizFor(M(study.k.split(':')[0]),+study.k.split(':')[1]),q=qz[study.q],ok=i===q.a;study.picked=i;if(ok)study.score++;study.answers[study.q]={q:q,ok:ok,bad:false};if(q.k){var bk=bankGet(q.k);QC.recordAnswer(bk,q.id,ok);bankPut(q.k,bk);}render();var nb=document.querySelector('[data-a="nextq"]');if(nb)nb.focus();}
  else if(a==='nextq'){var qz2=study.quiz||quizFor(M(study.k.split(':')[0]),+study.k.split(':')[1]);if(study.q<qz2.length-1){study.q++;study.picked=null;render(true);}else{finishQuiz();render(true);}}
  else if(a==='retryprep'){goCheck();}
  else if(a==='togready'){ui.readyOpen=!ui.readyOpen;var ty=window.scrollY;render();window.scrollTo(0,ty);}
  else if(a==='finishself'){study.score=study.checks.filter(Boolean).length;finishQuiz();render(true);}
  else if(a==='retry'){var k=study.k;study=newStudy(k);study.step='check';goCheck();}
  else if(a==='adddl'){
    var d=ui.dl;if(!d.title.trim()||!d.date){toast(_t("Add a title and a date."));return;}
    state.deadlines.push({id:uid(),date:d.date,mod:d.mod,kind:d.kind,title:d.title.trim()});ui.dl=null;save();render();toast(_t("Deadline added."));
  }
  else if(a==='deldl'){state.deadlines=state.deadlines.filter(function(x){return x.id!==id;});save();render();}
  else if(a==='theme'){state.theme=b.dataset.v;save();render();}
  else if(a==='finish'){var s=curSem();s.finished=!s.finished;save();render();}
  else if(a==='rmsem1'){ui.confirm='sem';render();}
  else if(a==='rmsem2'){
    var sm=curSem(),gone2=FILES.filter(function(f){return f.sem===sm.id;});
    IM.removeFiles(fileStore,gone2.map(function(f){return f.id;})).then(function(r){
      if(!r.ok){toast(_t("Could not remove the files. ")+ST.explainStorageError(r.error)+_t(" Nothing was changed."));return;}
      FILES=FILES.filter(function(f){return f.sem!==sm.id;});snPrune();
      var ids={};sm.modules.forEach(function(m){ids[m.id]=1;});
      Object.keys(state.lit).forEach(function(k){if(ids[k.split(':')[0]])delete state.lit[k];});
      Object.keys(state.how).forEach(function(k){if(ids[k.split(':')[0]])delete state.how[k];});
      state.deadlines=state.deadlines.filter(function(d){return !ids[d.mod];});state.questions=state.questions.filter(function(q){return !ids[q.mod];});state.goals=state.goals.filter(function(o){return !ids[o.mod];});Object.keys(ids).forEach(function(k){delete state.final[k];});
      state.sems=state.sems.filter(function(x){return x.id!==sm.id;});state.activeSem=state.sems.length?state.sems[0].id:null;ui.cityAuto=true;
      ui.confirm=null;save();go('#/');toast(_t("Semester removed."));
    });
  }
  else if(a==='persist'){try{navigator.storage.persist().then(function(ok){toast(ok?_t("The browser will keep your data."):_t("The browser did not agree. Keep your originals."));storageInfo();});}catch(x){toast(_t("Not available in this browser."));}}
  else if(a==='dlbackup'){if(dlBackup()){toast(_t("Backup downloaded. Keep the file somewhere safe."));render();}else toast(_t("Could not create the file. Use the backup text below."));}
  else if(a==='loadbackup'){var bf=$('#bkfile');if(bf)bf.click();}
  else if(a==='dlfull'){fullBackup();}
  else if(a==='snoozebk'){state.snoozeBackup=Date.now()+3*864e5;save();render();}
  else if(a==='export'){$('#bk').value=BK.lightBackupText(state);$('#bk').select();toast(_t("Backup text created. Copy it now."));}
  else if(a==='restore'){var txt=$('#bk').value;if(!txt.trim()){toast(_t("Paste the backup text first."));return;}startRestore(new Blob([txt]));}
  else if(a==='rmerge'){applyRestore('merge');}
  else if(a==='rreplace'){applyRestore('replace');}
  else if(a==='rcancel'){ui.restore=null;render();}
  else if(a==='reset1'){ui.confirm='all';render();}
  else if(a==='reset2'){IM.removeFiles(fileStore,FILES.map(function(f){return f.id;})).then(function(r){if(!r.ok){toast(_t("Could not delete the files. ")+ST.explainStorageError(r.error)+_t(" Nothing was changed."));return;}FILES=[];clearBanks();var th=state.theme;state=blank();state.theme=th;ui.confirm=null;ui.setup=null;ui.failed=null;ui.restore=null;save();go('#/');toast(_t("Everything was deleted."));});}
});
document.addEventListener('change',function(e){
  var t=e.target,c=t.dataset.c;
  if(t.id==='bkfile'){var bf=t.files&&t.files[0];if(!bf)return;startRestore(bf);t.value='';return;}
  if(t.id==='fi'||t.id==='fd'){var files=t.files,p=ui.preset;ui.preset=null;addFiles(files,p).then(function(){t.value='';});return;}
  if(t.dataset.dl){ui.dl[t.dataset.dl]=t.value;return;}
  if(!c)return;
  if(c==='lang'){setLang(t.value);render(false);return;}
  if(c==='medit'){var em=M(t.dataset.m),fk=t.dataset.f;if(!em)return;var v=String(t.value||'').replace(/\s+/g,' ').trim();
    if(fk==='name'){if(!v){t.value=em.name;return;}em.name=v.slice(0,60);}
    else if(fk==='code'){var sm0=semOf(em.id);em.code=(v.toUpperCase().slice(0,8))||PL.autoCode(em.name,sm0?sm0.modules.filter(function(x){return x.id!==em.id;}).map(function(x){return x.code;}):[]);}
    else if(fk==='kw'){em.kw=v.slice(0,400);}
    ui.modEdit=em.id;save();render();toast(_t("Module saved."));return;}
  if(c==='qpl'){state.qprefs.lang=['auto','en','de','es','fr'].indexOf(t.value)>-1?t.value:'auto';ui.qpOpen=true;save();render();return;}
  if(c==='qpv'){state.qprefs.level=['easy','mixed','hard'].indexOf(t.value)>-1?t.value:'mixed';ui.qpOpen=true;save();render();return;}
  if(c==='rdpage'){rdPage(t.value);return;}
  if(c==='sndue'){var dn=state.snotes.filter(function(n){return n.id===t.dataset.id;})[0];if(dn){dn.due=/^\d{4}-\d{2}-\d{2}$/.test(t.value)?t.value:'';dn.upd=Date.now();save();if(route().name==='read')rdNotesRefresh();else render();if(dn.due)toast(_t("Reminder set."));}return;}
  if(c==='qpr'){state.qprefs.review=!!t.checked;ui.qpOpen=true;save();render();return;}
  if(c==='qpn'){state.qprefs.len=QC.LENGTHS.indexOf(+t.value)>-1?+t.value:5;ui.qpOpen=true;save();render();return;}
  if(c==='qps'){if(t.value==='first'||t.value==='off')state.qprefs.src[t.dataset.id]=t.value;else delete state.qprefs.src[t.dataset.id];ui.qpOpen=true;save();render();return;}
  if(c==='quickmod'){if(t.value)go('#/m/'+t.value);return;}
  if(c==='pmod'){ui.pMod=t.value;render();return;}
  if(c==='remdate'){var rk=t.dataset.k;if(/^\d{4}-\d{2}-\d{2}$/.test(t.value))state.rem[rk]=t.value;else delete state.rem[rk];save();render();if(t.value)toast(_t("Reminder set."));return;}
  if(c==='ulabel'){var um=M(t.dataset.m);if(um){ulSet(um,t.value);save();render();}return;}
  if(c==='sem'){if(t.value==='__new'){ui.setup=null;go('#/setup');}else{state.activeSem=t.value;ui.cityAll=false;save();render();cityGoto(cityFocusT(state.activeSem));}}
  else if(c==='seen'){if(t.checked)state.seen[t.dataset.id]=true;else delete state.seen[t.dataset.id];save();render();}
  else if(c==='dead'){if(t.checked)state.tasksDone[t.dataset.id]=true;else delete state.tasksDone[t.dataset.id];save();render();}
  else if(c==='shopmod'){ui.shopMod=t.value;ui.shopTry=null;render();}
  else if(c==='pin'){var pk=t.dataset.k;if(t.checked)state.pin[pk]=true;else delete state.pin[pk];save();render();toast(t.checked?_t("Pinned. This light stays on and pays no rent."):_t("Unpinned. The light follows the normal rules again."));}
  else if(c==='aiopt'){state.aiOpt=t.checked;save();}
  else if(c==='gentle'){state.gentle=t.checked;save();render();toast(t.checked?_t("Gentle mode is on. Lights are never switched off."):_t("Gentle mode is off. Lights switch off when you do not renew them."));}
  else if(c==='cars'){state.cars=t.checked;save();render();}
  else if(c==='unl'){if(!isAdminNow())return;try{if(t.checked)localStorage.setItem('booklyn:unl','1');else localStorage.removeItem('booklyn:unl');}catch(e){}if(t.checked&&state.coins<999999){state.coins=999999;save();}render();toast(t.checked?_t("Unlimited coins on."):_t("Unlimited coins off."));}
  else if(c==='smod'){ui.smod=t.value;paintSearch();}
  else if(c==='verpage'){var vp=ui.verPick[t.dataset.fid]=ui.verPick[t.dataset.fid]||{};vp[t.dataset.id]=t.value;}
  else if(c==='gmod'){ui.gMod=t.value;ui.gUnit=0;render();}
  else if(c==='gunit'){ui.gUnit=+t.value||0;}
  else if(c==='qmod'){ui.qMod=t.value;ui.qUnit=0;render();}
  else if(c==='qunit'){ui.qUnit=+t.value||0;}
  else if(c==='qfilter'){ui.qFilter=t.value;render();}
  else if(c==='qremind'){if(QS.MODES.indexOf(t.value)>-1){state.qRemind=t.value;state.qNotified='';save();render();}}
  else if(c==='qnotify'){qNotifyToggle(t.checked);}
  else if(c==='qdone'){var dq=state.questions.filter(function(q){return q.id===t.dataset.id;})[0];if(dq){dq.done=t.checked;dq.doneAt=t.checked?Date.now():0;dq.upd=Date.now();save();render();}}
  else if(c==='qtext'){var tq=state.questions.filter(function(q){return q.id===t.dataset.id;})[0];if(tq&&!t.value.trim()){t.value=t.defaultValue;tq.text=t.defaultValue;save();}}
  else if(c==='ilmap'){if(t.value)state.iliasCourseMap[t.dataset.k]=t.value;else delete state.iliasCourseMap[t.dataset.k];save();render();}
  else if(c==='self'){study.checks[+t.dataset.i]=t.checked;render();var cb=document.querySelectorAll('[data-c="self"]')[+t.dataset.i];if(cb)cb.focus();}
  else if(c==='delsel'){var rw=t.closest('[data-f]');if(rw){ui.sel=ui.sel||{};if(t.checked)ui.sel[rw.dataset.f]=1;else delete ui.sel[rw.dataset.f];if(ui.portDel&&ui.portDel.kind==='sel')ui.portDel=null;var y2=window.scrollY;render();window.scrollTo(0,y2);}}
  else if(c==='pselall'){ui.sel={};if(t.checked){pending().forEach(function(f){ui.sel[f.id]=1;});ui.readyOpen=true;}ui.portDel=null;var y3=window.scrollY;render();window.scrollTo(0,y3);}
  else{
    var row=t.closest('[data-f]'),f=row&&fileById(row.dataset.f);if(!f)return;
    var patch={};
    if(c==='inc'){patch.include=t.checked;if(t.checked&&f.dup)patch.confirmed=true;}
    else if(c==='mod'){patch.mod=t.value;var m2=M(t.value);if(m2&&f.unit>m2.units)patch.unit=m2.units;patch.confirmed=true;}
    else if(c==='unit'){patch.unit=+t.value;patch.confirmed=true;}
    var y=window.scrollY;if(f.status==='imported')ui.reviewOpen=true;
    IM.commitPatch(fileStore,[f],function(){return patch;}).then(function(r){if(!r.ok)toast(saveErr(r.error));else if(f.status==='imported')toast(_t("Moved. Its notes and questions went with it."));render();window.scrollTo(0,y);});
  }
});
document.addEventListener('submit',function(e){var f=e.target;if(!f||!f.dataset||f.dataset.form!=='qbsave')return;e.preventDefault();qbSave(f);});
document.addEventListener('submit',function(e){var f=e.target;if(!f||!f.dataset)return;
  if(f.dataset.form==='qsearch'){e.preventDefault();ui.sq=String(new FormData(f).get('q')||(f.querySelector('input')||{}).value||'').trim().slice(0,120);go('#/search');return;}
  if(f.dataset.form==='remadd'){e.preventDefault();var fd=new FormData(f),mm=M(fd.get('mod')),uu=+fd.get('unit'),dd=String(fd.get('date')||'');if(!mm||!(uu>=1&&uu<=mm.units)||!/^\d{4}-\d{2}-\d{2}$/.test(dd)){toast(_t("Pick a floor and a date."));return;}state.rem[mm.id+':'+uu]=dd;ui.calDay=dd;save();render();toast(_t("Reminder set."));}});
document.addEventListener('submit',function(e){
  var f=e.target;if(!f||!f.dataset||f.dataset.form!=='snadd')return;e.preventDefault();
  var fd=new FormData(f),rec=fileById(fd.get('file')||f.dataset.file);if(!rec)return;
  var text=String(fd.get('text')||'').trim();if(!text)return;
  if(state.snotes.length>=SN.MAX_N){toast(_t("You have reached the limit of 2000 notes."));return;}
  var n=SN.make(uid(),rec.id,rec.name,text,fd.get('loc'),Date.now());if(!n)return;
  state.snotes.push(n);save();render();
  var i=document.getElementById('sntext');if(i)i.focus();
  toast(_t("Note added."));
});
document.addEventListener('submit',function(e){
  var f=e.target;if(!f||!f.dataset||f.dataset.form!=='rdnote')return;e.preventDefault();
  var rd=ui.rd,rec=fileById(f.dataset.file);if(!rd||!rec)return;
  var fd=new FormData(f),text=String(fd.get('text')||'').trim();if(!text)return;
  if(state.snotes.length>=SN.MAX_N){toast(_t("You have reached the limit of 2000 notes."));return;}
  var k=SN.kindOf(rec.name),loc=k==='page'?rd.page:k==='time'&&rd.el?Math.floor(rd.el.currentTime||0):0;
  var n=SN.make(uid(),rec.id,rec.name,text,loc,Date.now());if(!n)return;
  var due=String(fd.get('due')||'');if(/^\d{4}-\d{2}-\d{2}$/.test(due))n.due=due;
  state.snotes.push(n);save();rdNotesRefresh();
  var i=document.getElementById('sntext');if(i)i.focus();
  toast(due?_t("Note added. Reminder set."):_t("Note added."));
});
document.addEventListener('keydown',function(e){var t=e.target;if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&t&&t.id==='sntext'&&t.form)t.form.requestSubmit();});
document.addEventListener('submit',function(e){
  var f=e.target;if(!f||!f.dataset||f.dataset.form!=='qadd')return;e.preventDefault();
  var fd=new FormData(f),text=String(fd.get('text')||'').trim(),mod=String(fd.get('mod')||f.dataset.mod||''),unit=+(fd.get('unit')!==null?fd.get('unit'):f.dataset.unit)||0,m=M(mod);
  if(!text||!m)return;
  if(state.questions.length>=QS.MAX_Q){toast(_t("You have reached the limit of 500 questions."));return;}
  var q=QS.make(uid(),m.id,Math.min(unit,m.units),text,{file:String(fd.get('file')||''),page:+fd.get('page')||0,due:String(fd.get('due')||'')},Date.now());
  if(!q)return;
  state.questions.push(q);save();render();
  var inp=document.getElementById(f.dataset.focus||'qtext');if(inp)inp.focus();
  toast(_t("Question added."));
});
document.addEventListener('submit',function(e){
  var f=e.target;if(!f||!f.dataset||f.dataset.form!=='goaladd')return;e.preventDefault();
  var fd=new FormData(f),mod=String(fd.get('mod')||f.dataset.mod||''),unit=+(fd.get('unit')!==null?fd.get('unit'):f.dataset.unit)||0,m=M(mod),texts=OB.parseList(fd.get('text'));
  if(!m||!texts.length)return;
  var room=OB.MAX_O-state.goals.length;
  if(room<=0){toast(_t("You have reached the limit of 600 objectives."));return;}
  var now=Date.now(),n=0;
  texts.slice(0,room).forEach(function(t,i){var o=OB.make(uid(),m.id,Math.min(unit,m.units),t,now+i);if(o){state.goals.push(o);n++;}});
  if(!n)return;
  save();render();
  var inp=document.getElementById(f.dataset.focus||'gtext');if(inp)inp.focus();
  toast(n+_pl(n,' objective added',' objectives added'));
});
document.addEventListener('toggle',function(e){var t=e.target;if(t&&t.id==='ilmgr')ui.ilias.mgrOpen=t.open;},true);
document.addEventListener('input',function(e){
  var t=e.target;
  if(t.id==='note'){state.notes[t.dataset.k]=t.value;save();}
  else if(t.id==='utitle'){var p=t.dataset.k.split(':'),m=M(p[0]);if(m){m.titles[+p[1]-1]=t.value||(UL(m)+p[1]);save();}}
  else if(t.id==='nm'){state.name=t.value;save();}
  else if(t.id==='q'){ui.q=t.value;var r=route();$('#matlist').innerHTML=fileList(r.m);if(t.value.trim())indexFiles();}
  else if(t.id==='sq'){ui.sq=t.value;paintSearch();}
  else if(t.dataset.q==='goaltext'){var ig=state.goals.filter(function(o){return o.id===t.dataset.id;})[0];if(ig){var gt=t.value.replace(/\s+/g,' ').trim().slice(0,OB.MAX_TEXT);if(gt){ig.text=gt;ig.upd=Date.now();save();}}}
  else if(t.dataset.q==='sn'){var sn1=state.snotes.filter(function(n){return n.id===t.dataset.id;})[0];if(sn1){sn1.text=t.value.slice(0,SN.MAX_TEXT);sn1.upd=Date.now();save();}}
  else if(t.dataset.q==='text'||t.dataset.q==='answer'){var iq=state.questions.filter(function(q){return q.id===t.dataset.id;})[0];if(iq){if(t.dataset.q==='text')iq.text=t.value.replace(/\s*\n\s*/g,' ').slice(0,QS.MAX_TEXT);else iq.answer=t.value.slice(0,QS.MAX_ANSWER);iq.upd=Date.now();save();}}
  else if(t.dataset.sb){setPath(ui.setup,t.dataset.sb,t.type==='number'?t.value:t.value);if(/^mods\./.test(t.dataset.sb)){var sc=$('#setupcity');if(sc)sc.innerHTML=setupCityHTML();}}
  else if(t.dataset.dl){ui.dl[t.dataset.dl]=t.value;}
});
/* drag and drop */
document.addEventListener('dragover',function(e){var z=e.target.closest&&e.target.closest('[data-drop]');if(z){e.preventDefault();z.classList.add('over');}});
document.addEventListener('dragleave',function(e){var z=e.target.closest&&e.target.closest('[data-drop]');if(z)z.classList.remove('over');});
document.addEventListener('drop',function(e){var z=e.target.closest&&e.target.closest('[data-drop]');if(z){e.preventDefault();z.classList.remove('over');ui.preset=null;if(e.dataTransfer&&e.dataTransfer.files.length)addFiles(e.dataTransfer.files);}});

/* ================= account and sync ================= */
function api(method,path,body,keep){
  var o={method:method,credentials:'same-origin',headers:{}};
  if(keep)o.keepalive=true;
  if(body!==undefined){o.headers['Content-Type']='application/json';o.body=JSON.stringify(body);}
  return fetch(path,o).then(function(r){return r.json().catch(function(){return {};}).then(function(j){j.status=r.status;return j;});}).catch(function(){return {ok:false,status:0,offline:true};});
}
function codeStored(){try{return localStorage.getItem('booklyn:synccode')||'';}catch(e){return '';}}
function codeStore(c){try{if(c)localStorage.setItem('booklyn:synccode',c);else localStorage.removeItem('booklyn:synccode');}catch(e){}}
function setAccount(r){SYNC.kind=r.kind||'email';SYNC.me=r.kind==='code'?_t("Sync code"):r.kind==='passkey'?_t("Passkey"):(r.email||'');SYNC.uid=r.uid||'';SYNC.admin=!!r.admin;if(r.admin===undefined)adminCheck();}
/* Admin is decided by the server (ADMIN_EMAILS / ADMIN_UIDS in Cloudflare). Asking /api/me is the only way to learn it. */
function adminCheck(){api('GET','/api/me').then(function(m){var a=!!(m&&m.ok&&m.admin);if(a!==SYNC.admin){SYNC.admin=a;render();}});}
function isAdminNow(){return !!(SYNC.me&&SYNC.admin);}
function localDev(){var h=location.hostname;return h==='localhost'||h==='127.0.0.1'||h==='[::1]'||/\.localhost$/.test(h);}
function unlOn(){if(!isAdminNow())return false;try{return localStorage.getItem('booklyn:unl')==='1';}catch(e){return false;}}
function canPay(c){return unlOn()||state.coins>=c;}
function pay(c,why,mod){if(unlOn())return;state.coins-=c;PL.addLedger(state.ledger,-c,why||_t("Shop"),mod||'');}
function shopLabel(it){return {tree:_t("Tree"),lamp:_t("Street lamp"),garden:_t("Roof garden"),paint:_t("Paint job"),shield:_t("Shield"),pool:_t("Pool"),fountain:_t("Fountain"),flowers:_t("Flower beds"),fence:_t("Fence"),roofpool:_t("Roof pool"),helipad:_t("Helipad"),solar:_t("Solar panels"),statue:_t("Statue"),bench:_t("Bench"),dish:_t("Satellite dish"),tank:_t("Water tank")}[it]||_t("Shop");}
/* Testing tools: for admin accounts, or on a local development address. A ?dev=1 link on the public site does nothing. */
function devOn(){if(isAdminNow())return true;try{return localDev()&&localStorage.getItem('booklyn:dev')==='1';}catch(e){return false;}}
function syncRender(){
  acctPaint();xfPaint();
  if(route().name!=='settings'&&route().name!=='account'&&!SYNC.conflict)return;
  var ae=document.activeElement;if(ae&&(ae.id==='sycode'||ae.id==='pkname'))return;
  render();
}
function syncSchedule(){clearTimeout(SYNC.timer);SYNC.timer=setTimeout(function(){syncPush();},4000);}
function syncAdopt(remote,updatedAt){
  var s2=remote;
  if(!s2||typeof s2.schema!=='number'){SYNC.msg=_t("The cloud copy could not be read.");return false;}
  if(s2.schema>SCHEMA){SYNC.msg=_t("The cloud copy comes from a newer version of Booklyn. Reload this page to update.");return false;}
  try{if(state.sems.some(function(x){return !x.demo;}))localStorage.setItem(KEY+'.beforesync',JSON.stringify(state));}catch(e){}
  while(s2.schema<SCHEMA){var mg=MIGRATIONS[s2.schema];if(!mg){SYNC.msg=_t("The cloud copy could not be read.");return false;}s2=mg(s2);}
  try{s2=clean(s2);}catch(e){SYNC.msg=_t("The cloud copy looks damaged, so it was not used.");return false;}
  SYNC.adopting=true;state=s2;save();SYNC.adopting=false;
  SYNC.base=updatedAt;SYNC.dirty=false;SYNC.last=Date.now();SYNC.conflict=null;SYNC.msg='';syncMeta();
  render(true);return true;
}
/* Conflict: merge the cloud copy into this device instead of replacing one with the other.
   Same rules as "Restore from a backup > Merge" (see mergeStates), then the result is pushed on top of the cloud copy. */
function syncMerge(){
  var rc=SYNC.conflict;if(!rc||SYNC.pushing)return;
  var s2=rc.state;
  try{
    if(!s2||typeof s2.schema!=='number'||s2.schema>SCHEMA)throw new Error('schema');
    while(s2.schema<SCHEMA){var mg=MIGRATIONS[s2.schema];if(!mg)throw new Error('migrate');s2=mg(s2);}
    s2=clean(s2);
    var merged=clean(BK.mergeStates(state,s2).state);
    try{localStorage.setItem(KEY+'.beforesync',JSON.stringify(state));}catch(e){}
    SYNC.adopting=true;state=merged;save();SYNC.adopting=false;
  }catch(e){SYNC.adopting=false;toast(_t("The two copies could not be combined. Nothing was changed."));return;}
  SYNC.base=rc.updatedAt;SYNC.conflict=null;SYNC.dirty=true;SYNC.msg='';syncMeta();
  render(true);
  syncPush().then(function(){if(!SYNC.conflict)toast(_t("Both copies were combined."));render();});
}
async function syncPull(){
  if(!SYNC.me||readOnly)return;
  SYNC.busy=true;var r=await api('GET','/api/state');SYNC.busy=false;
  if(!r.ok){if(r.status===401){SYNC.me=null;SYNC.msg=_t("You were signed out. Sign in again to sync.");}else SYNC.msg=r.offline?_t("Offline. Your progress will sync when you are back online."):_t("Could not reach the cloud.");syncRender();return;}
  var hasLocal=state.sems.some(function(x){return !x.demo;});
  if(!r.state){if(hasLocal){SYNC.base=0;await syncPush();}else{SYNC.base=0;SYNC.dirty=false;syncMeta();}syncRender();return;}
  if(SYNC.base===r.updatedAt){if(SYNC.dirty&&hasLocal)await syncPush();else{SYNC.dirty=false;syncMeta();}syncRender();return;}
  if(!hasLocal||(SYNC.base&&!SYNC.dirty)){if(syncAdopt(r.state,r.updatedAt))toast(_t("Your progress was updated from the cloud."));syncRender();return;}
  SYNC.conflict={state:r.state,updatedAt:r.updatedAt};
  toast(_t("Your cloud copy and this device differ. Open Settings to choose."));syncRender();
}
async function syncPush(keep){
  if(!SYNC.me||SYNC.pushing||readOnly||SYNC.conflict)return;
  clearTimeout(SYNC.timer);SYNC.pushing=true;
  var r=await api('PUT','/api/state',{state:state,base:SYNC.base},keep);SYNC.pushing=false;
  if(r.ok){SYNC.base=r.updatedAt;SYNC.dirty=false;SYNC.last=Date.now();SYNC.msg='';syncMeta();}
  else if(r.status===409){await syncPull();return;}
  else if(r.status===401){SYNC.me=null;SYNC.msg=_t("You were signed out. Sign in again to sync.");}
  else SYNC.msg=r.offline?_t("Offline. Your progress will sync when you are back online."):_t("Could not sync just now.");
  syncRender();
}
async function syncInit(){
  if(readOnly)return;
  var tk=null;try{tk=new URL(location.href).searchParams.get('token');}catch(e){}
  if(tk){
    try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}
    var v=await api('POST','/api/auth/verify',{token:tk});
    if(v.ok){setAccount(v);toast(_t("Signed in as ")+v.email+'.');}
    else{SYNC.msg=_t("That sign-in link has expired or was already used. Ask for a new one in Settings.");toast(SYNC.msg);}
  }
  if(!SYNC.me){var m=await api('GET','/api/me');if(m.ok)setAccount(m);else if(m.status===404||m.status===405||m.status===501)SYNC.na=true;}
  if(!SYNC.me&&!SYNC.na&&codeStored()){var lg=await api('POST','/api/code/login',{code:codeStored()});if(lg.ok)setAccount({kind:'code',uid:lg.uid});}
  SYNC.checked=true;
  if(SYNC.me){if(SYNC.known&&SYNC.known!==SYNC.uid){SYNC.base=0;}SYNC.known=SYNC.uid;syncMeta();await syncPull();}
  syncRender();
}
async function codeEnter(code,isNew){
  SYNC.busy=true;SYNC.msg='';render();
  var r=isNew?await api('POST','/api/code/create',{}):await api('POST','/api/code/login',{code:code});
  SYNC.busy=false;
  if(!r.ok){SYNC.msg=r.status===429?_t("Too many tries. Wait a little and try again."):r.status===404||r.status===400?_t("That code was not found. Check it and try again."):r.status===404?'':(r.offline?_t("You are offline."):_t("Could not reach the server. Try again."));render();return;}
  var c=isNew?r.code:code;codeStore(c);setAccount({kind:'code',uid:r.uid});
  if(isNew)SYNC.newCode=c;
  if(SYNC.known&&SYNC.known!==SYNC.uid)SYNC.base=0;SYNC.known=SYNC.uid;syncMeta();
  await syncPull();render();
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')maybeNotify();if(document.visibilityState==='hidden'&&SYNC.me&&SYNC.dirty&&!SYNC.conflict)syncPush(true);});
window.addEventListener('online',function(){if(SYNC.me&&SYNC.dirty)syncPush();});
function accountCard(){
  var h=("<section class=\"card stack\" id=\"account\"><h3>"+_t("Account and sync")+"</h3>");
  if(SYNC.na)return h+("<p class=\"lede\">"+_t("Accounts are not available on this address. Your progress stays on this device.")+"</p></section>");
  if(!SYNC.checked)return h+("<p class=\"lede\">"+_t("Checking…")+"</p></section>");
  if(SYNC.conflict){
    var cs=SYNC.conflict.state||{},cn=(cs.sems||[]).length,ln=state.sems.length,cl=Object.keys(cs.lit||{}).length,dl=Object.keys(state.lit||{}).length;
    h+=("<div class=\"notice warn stack\"><p style=\"margin:0\"><strong>"+_t("Your cloud copy and this device differ.")+"</strong>"+_t(" The cloud copy has "))+cn+_pl(cn,' semester',' semesters')+_t(" and ")+cl+_pl(cl,' lit floor',' lit floors')+_t(" (saved ")+new Date(SYNC.conflict.updatedAt).toLocaleString(LOC(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+_t("). This device has ")+ln+_t(" and ")+dl+(_t(". Choose which one to keep. The other one is replaced, and a safety copy of this device stays in the browser.")+"</p>")
      +("<p style=\"margin:0\">"+_t("Or combine both: lights stay on, nothing is lost, and what exists in only one place is added.")+"</p>")+("<div class=\"row\"><button class=\"btn small\" data-a=\"symerge\">"+_t("Combine both")+"</button><button class=\"btn small ghost\" data-a=\"sycloud\">"+_t("Use the cloud copy")+"</button><button class=\"btn small ghost\" data-a=\"sydevice\">"+_t("Use this device")+"</button></div></div>");
  }
  if(SYNC.me){
    h+='<p class="lede">'+(SYNC.kind==='code'?(_t("Signed in with a ")+"<strong>"+_t("sync code")+"</strong>. "):SYNC.kind==='passkey'?(_t("Signed in with a ")+"<strong>"+_t("passkey")+"</strong>. "):(_t("Signed in as ")+"<strong>")+esc(SYNC.me)+'</strong>. ')+(SYNC.last?_t("Last synced: ")+new Date(SYNC.last).toLocaleString(LOC(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'. ':'')+(SYNC.dirty&&!SYNC.conflict?_t("Changes waiting to sync."):'')+'</p>'
     +(SYNC.newCode?("<div class=\"notice stack\"><p style=\"margin:0\"><strong>"+_t("Your sync code. Save it now.")+"</strong>"+_t(" It is the only way to open your progress on another device, and nobody can recover it for you.")+"</p><p style=\"margin:0;font:700 1.25rem ui-monospace,Consolas,monospace;letter-spacing:.06em;word-break:break-all\">")+esc(SYNC.newCode)+("</p><div class=\"row\"><button class=\"btn small\" data-a=\"sycopy\">"+_t("Copy code")+"</button><button class=\"btn small ghost\" data-a=\"sycodedl\">"+_t("Download as a file")+"</button><button class=\"btn small ghost\" data-a=\"sycodedone\">"+_t("I saved it")+"</button></div></div>"):'')
     +(SYNC.kind==='code'&&!SYNC.newCode&&codeStored()?(SYNC.showCode?'<p style="margin:0;font:700 1.1rem ui-monospace,Consolas,monospace;letter-spacing:.06em;word-break:break-all">'+esc(codeStored())+("</p><div class=\"row\"><button class=\"btn small ghost\" data-a=\"sycopy\">"+_t("Copy code")+"</button><button class=\"btn small ghost\" data-a=\"syhide\">"+_t("Hide")+"</button></div>"):("<div class=\"row\"><button class=\"btn small ghost\" data-a=\"syshow\">"+_t("Show my sync code")+"</button></div>")):'')
     +(SYNC.msg?'<p class="foot" role="status">'+esc(SYNC.msg)+'</p>':'')+pkSectionHTML()
     +'<label class="check"><input type="checkbox" data-c="aiopt" '+(state.aiOpt?'checked':'')+("><div><div class=\"t\">"+_t("Let an AI write extra questions")+"</div><div class=\"s\">"+_t("Short text excerpts of your files (a few pages at a time) are sent to Cloudflare Workers AI. It reads the excerpt, writes questions and checks them before you see them. Files are never sent whole or stored. Off by default. Without it, Booklyn only asks about clear definitions it finds in your files, and says so when there is not enough material.")+"</div></div></label>")
     +'<div class="row"><button class="btn small" data-a="sysync" '+(SYNC.pushing||SYNC.busy?'disabled':'')+(">"+_t("Sync now")+"</button>")+(ui.confirm==='logout'?'':("<button class=\"btn small ghost\" data-a=\"sylogout\">"+_t("Sign out")+"</button>"))+'</div>'
     +(ui.confirm==='logout'?signOutPanel():'')
     +'<div class="row">'+(ui.confirm==='acct'?("<button class=\"btn small danger\" data-a=\"sydel2\">"+_t("Yes, delete my cloud data")+"</button><button class=\"btn small ghost\" data-a=\"del0\">"+_t("Cancel")+"</button>"):("<button class=\"btn small ghost\" data-a=\"sydel1\">"+_t("Delete my cloud data…")+"</button>"))+'</div>';
  } else {
    h+=("<p class=\"lede\">"+_t("Optional. Keep your progress safe and use it on your phone and your computer. We recommend a passkey. No email and no password.")+"</p>")
     +(pkSupported()&&location.protocol!=='file:'?'<div class="stack"><p class="foot" style="margin:0"><strong>'+_t("Recommended: sign in with a passkey")+'</strong></p><div class="row"><button class="btn" data-a="pkin" '+(SYNC.busy?'disabled':'')+'>'+_t("Sign in with a passkey")+'</button><button class="btn ghost" data-a="pknew" '+(SYNC.busy?'disabled':'')+'>'+_t("Create an account with a passkey")+'</button></div><p class="foot" style="margin:0">'+_t("A passkey uses your fingerprint, face or device PIN. No password and no email. It works only on this address.")+'</p></div><h4 style="margin:8px 0 0">'+_t("Other way to sign in")+'</h4><p class="foot" style="margin:0">'+_t("A sync code works everywhere, but if you lose it nobody can recover your account. A passkey is safer and easier.")+'</p>':'<p class="foot">'+_t("This browser does not support passkeys. A passkey is the recommended way to sign in, so try a current browser on your phone or computer. The sync code below works everywhere.")+'</p>')
     +'<div class="row"><button class="btn small" data-a="sycodenew" '+(SYNC.busy?'disabled':'')+(">"+_t("Create my sync code")+"</button></div>")
     +("<div class=\"row\"><input type=\"text\" id=\"sycode\" placeholder=\"XXXXX-XXXXX-XXXXX-XXXXX\" autocomplete=\"off\" autocapitalize=\"characters\" style=\"flex:1 1 220px\" aria-label=\""+_t("Your sync code")+"\"><button class=\"btn small ghost\" data-a=\"sycodein\" ")+(SYNC.busy?'disabled':'')+(">"+_t("I already have a code")+"</button></div>")
     +(SYNC.msg?'<p class="foot" role="status">'+esc(SYNC.msg)+'</p>':'');
  }
  return h+("<p class=\"foot\">"+_t("Only your progress (semesters, modules, lights, coins, notes and deadlines) is stored in the cloud. Your files never leave this device. You can delete everything at any time.")+"</p></section>");
}
/* ================= passkeys (server: functions/api/passkey/*) ================= */
function pkSupported(){return !!(window.PublicKeyCredential&&navigator.credentials&&navigator.credentials.create);}
function pkB64ToBuf(s){s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;}
function pkBufToB64(buf){var u=new Uint8Array(buf),s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function pkFail(e,mode){
  var n=e&&e.name;
  if(n==='NotAllowedError'||n==='AbortError')return mode==='login'?_t("Passkey sign-in was cancelled, or no passkey for Booklyn was found on this device."):_t("The passkey was cancelled or is not available on this device.");
  if(n==='InvalidStateError')return _t("This device already has a passkey for this account.");
  return mode==='login'?_t("Could not sign in with a passkey. Try again or use another way."):_t("A passkey could not be created. Try again.");
}
function pkAfterSignIn(r){
  SYNC.pks=null;setAccount({kind:'passkey',uid:r.uid});
  if(SYNC.known&&SYNC.known!==SYNC.uid)SYNC.base=0;SYNC.known=SYNC.uid;syncMeta();
  return syncPull();
}
async function pkCreate(mode){
  if(SYNC.busy)return;
  var name=String((($('#pkname')||{}).value)||'').trim().slice(0,40);
  SYNC.busy=true;SYNC.msg='';render();
  try{
    var o=await api('POST','/api/passkey/options',{mode:mode,name:name});
    if(!o.ok)throw {server:o};
    var pk=o.publicKey;pk.challenge=pkB64ToBuf(pk.challenge);pk.user.id=pkB64ToBuf(pk.user.id);
    (pk.excludeCredentials||[]).forEach(function(c){c.id=pkB64ToBuf(c.id);});
    var cred=await navigator.credentials.create({publicKey:pk});
    if(!cred)throw {name:'NotAllowedError'};
    var r=await api('POST','/api/passkey/register',{name:name,credential:{id:cred.id,type:'public-key',response:{clientDataJSON:pkBufToB64(cred.response.clientDataJSON),attestationObject:pkBufToB64(cred.response.attestationObject)}}});
    if(!r.ok)throw {server:r};
    if(r.created){await pkAfterSignIn(r);toast(_t("Account created. You are signed in with a passkey."));}
    else{SYNC.pks=null;toast(_t("Passkey added."));}
  }catch(e){
    var sv=e&&e.server;
    SYNC.msg=sv?(sv.status===429?_t("Too many tries. Wait a little and try again."):sv.status===409&&sv.error==='max'?_t("You have reached the limit of 10 passkeys."):sv.offline?_t("You are offline."):sv.status===404||sv.status===405||sv.status===501||sv.status===500?_t("Passkeys are not set up on this site yet."):_t("A passkey could not be created. Try again.")):pkFail(e,'create');
  }
  SYNC.busy=false;render();
}
async function pkLogin(){
  if(SYNC.busy)return;
  SYNC.busy=true;SYNC.msg='';render();
  try{
    var o=await api('POST','/api/passkey/login-options',{});
    if(!o.ok)throw {server:o};
    var pk=o.publicKey;pk.challenge=pkB64ToBuf(pk.challenge);
    var cred=await navigator.credentials.get({publicKey:pk});
    if(!cred)throw {name:'NotAllowedError'};
    var r=await api('POST','/api/passkey/login',{credential:{id:cred.id,type:'public-key',response:{clientDataJSON:pkBufToB64(cred.response.clientDataJSON),authenticatorData:pkBufToB64(cred.response.authenticatorData),signature:pkBufToB64(cred.response.signature),userHandle:cred.response.userHandle?pkBufToB64(cred.response.userHandle):null}}});
    if(!r.ok)throw {server:r};
    await pkAfterSignIn(r);toast(_t("Signed in with a passkey."));
  }catch(e){
    var sv=e&&e.server;
    SYNC.msg=sv?(sv.status===429?_t("Too many tries. Wait a little and try again."):sv.offline?_t("You are offline."):sv.status===404&&sv.error==='unknown'?_t("This passkey is not registered here. Create an account first, or use your sync code."):sv.status===404||sv.status===405||sv.status===501||sv.status===500?_t("Passkeys are not set up on this site yet."):_t("Could not sign in with a passkey. Try again or use another way.")):pkFail(e,'login');
  }
  SYNC.busy=false;render();
}
function pkLoad(){
  if(SYNC.pks!==null&&SYNC.pks!==undefined)return;
  if(SYNC.pkBusy)return;SYNC.pkBusy=true;
  api('GET','/api/passkey').then(function(r){SYNC.pkBusy=false;SYNC.pks=r.ok?r.passkeys:[];if(route().name==='account'||route().name==='settings')render();});
}
function pkDate(t){return t?new Date(t).toLocaleDateString(LOC(),{day:'numeric',month:'short',year:'numeric'}):'';}
function pkSectionHTML(){
  if(!SYNC.me)return '';
  var h='<div class="stack"><h4 style="margin:4px 0">'+_t("Passkeys")+'</h4>';
  if(!pkSupported())return h+'<p class="foot" style="margin:0">'+_t("This browser does not support passkeys.")+'</p></div>';
  if(SYNC.pks===null||SYNC.pks===undefined){setTimeout(pkLoad,0);return h+'<p class="foot" style="margin:0">'+_t("Checking…")+'</p></div>';
  }
  if(SYNC.kind!=='passkey'&&!SYNC.pks.length)h+='<p class="foot" style="margin:0"><strong>'+_t("Recommended: add a passkey.")+'</strong> '+_t("It opens your account with your fingerprint, face or device PIN, and it cannot be lost like a code.")+'</p>';
  if(SYNC.kind==='passkey')h+='<p class="foot" style="margin:0">'+_t("Your account is opened only by passkeys. If you lose them all, nobody can recover it. Add a passkey on a second device.")+'</p>';
  if(SYNC.pks.length)h+='<ul class="list">'+SYNC.pks.map(function(p){
    var del=ui.pkDel===p.id;
    return '<li class="qrow"><div class="grow"><div class="t">'+esc(p.name||_t("Passkey"))+'</div><div class="s">'+esc(_t("Added ")+pkDate(p.created)+' · '+(p.last?_t("last used ")+pkDate(p.last):_t("never used")))+'</div>'
      +'<div class="row tight">'+(del?'<button class="btn small danger" data-a="pkdel2" data-id="'+esc(p.id)+'">'+_t("Yes, remove it")+'</button><button class="btn small ghost" data-a="pkkeep">'+_t("Cancel")+'</button>':'<button class="btn small ghost" data-a="pkdel" data-id="'+esc(p.id)+'">'+_t("Remove passkey")+'</button>')+'</div></div></li>';}).join('')+'</ul>';
  h+='<div class="row"><input type="text" id="pkname" maxlength="40" placeholder="'+esc(_t("e.g. My phone"))+'" style="flex:1 1 180px" aria-label="'+esc(_t("Name for this passkey (optional)"))+'"><button class="btn small" data-a="pkadd" '+(SYNC.busy?'disabled':'')+'>'+_t("Add a passkey on this device")+'</button></div></div>';
  return h;
}
function signOutPanel(){
  var off=(SYNC.busy||portBusy())?' disabled':'';
  return '<div class="notice warn stack" role="alert"><p style="margin:0"><strong>'+_t("Sign out of this device?")+'</strong></p>'
    +'<p style="margin:0">'+_t("Your progress is saved to the cloud first. Imported files exist only on this device.")+'</p>'
    +'<div class="stack"><button class="btn small danger" data-a="sylogout3"'+off+'>'+_t("Sign out and clear this device")+'</button><p class="foot" style="margin:0">'+_t("Removes your semesters, progress and imported files from this device. Sign in again to get your progress back. You will have to import your files again.")+(SYNC.kind==='code'?' '+_t("You need your sync code to sign in again."):'')+'</p></div>'
    +'<div class="stack"><button class="btn small ghost" data-a="sylogout2"'+off+'>'+_t("Sign out, keep data here")+'</button><p class="foot" style="margin:0">'+_t("Your data stays on this device without an account.")+(SYNC.kind==='code'?' '+_t("The sync code is forgotten on this device."):'')+'</p></div>'
    +'<div class="row"><button class="btn small ghost" data-a="del0">'+_t("Cancel")+'</button></div></div>';
}
function signedOutReset(){
  SYNC.me=null;SYNC.pks=null;SYNC.kind='';SYNC.uid='';SYNC.conflict=null;SYNC.msg='';SYNC.newCode='';SYNC.showCode=false;SYNC.link='';ui.confirm=null;
}
function signOutKeep(){
  var code=SYNC.kind==='code';
  api('POST','/api/auth/logout',{}).then(function(){if(code)codeStore('');signedOutReset();render();toast(_t("Signed out. Your progress stays on this device."));});
}
/* Sign out and leave the device empty. Nothing is deleted unless the cloud copy was saved first and the files were really deleted. */
async function signOutWipe(){
  if(SYNC.busy||portBusy()){toast(_t("Wait until the files finish adding or importing, then try again."));return;}
  if(SYNC.conflict){toast(_t("Your cloud copy and this device differ. Choose which one to keep first. Nothing was deleted."));return;}
  SYNC.busy=true;SYNC.msg=_t("Saving your progress to the cloud first…");render();
  for(var w=0;w<50&&SYNC.pushing;w++)await new Promise(function(r){setTimeout(r,100);});
  var t0=Date.now();
  await syncPush();
  var saved=SYNC.me&&!SYNC.conflict&&SYNC.last>=t0;
  if(!saved){SYNC.busy=false;SYNC.msg=_t("Your progress could not be saved to the cloud, so nothing was deleted and you are still signed in. Try again, or choose to keep the data here.");render();return;}
  var rr=await IM.removeFiles(fileStore,FILES.map(function(f){return f.id;}));
  if(!rr.ok){SYNC.busy=false;SYNC.msg=_t("Could not delete the files. ")+ST.explainStorageError(rr.error)+_t(" Nothing was changed.");render();return;}
  try{await api('POST','/api/auth/logout',{});}catch(e){}
  codeStore('');FILES=[];clearBanks();
  var th=state.theme;state=blank();state.theme=th;
  signedOutReset();SYNC.busy=false;SYNC.base=0;SYNC.known='';SYNC.last=0;SYNC.dirty=false;syncMeta();
  ui.setup=null;ui.failed=null;ui.restore=null;ui.sel={};ui.portDel=null;ui.portRes=null;study=null;
  save();go('#/');toast(_t("Signed out. This device is empty. Sign in again to get your progress back."));
}
function acctBtn(){
  if(SYNC.na)return '';
  var on=route().name==='account',signed=!!SYNC.me;
  return '<button type="button" class="acctbtn'+(on?' on':'')+(signed?' signed':'')+'"'+(on?' aria-current="page"':'')+' data-a="go" data-to="#/account"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICON.acct+'</svg><span>'+(signed||!SYNC.checked?_t("Account"):_t("Sign in"))+'</span></button>';
}
function acctPaint(){
  var els=document.querySelectorAll('.acctbtn');if(!els.length)return;
  var t=document.createElement('div');t.innerHTML=acctBtn();
  for(var i=0;i<els.length;i++){if(t.firstChild)els[i].outerHTML=t.firstChild.outerHTML;else els[i].remove();}
}
function vAccount(){
  return '<button class="back" data-a="go" data-to="#/">'+_t("← Campus")+'</button><header class="stack"><p class="eyebrow">'+_t("Account")+'</p><h1 tabindex="-1" id="h1">'+_t("Your account")+'</h1></header>'+accountCard()+foot();
}
/* ================= move files between your own devices (js/xfer.js) =================
   Direct device-to-device (WebRTC). The server only relays short-lived connection messages; no file is stored there. */
var wakeLock=null;
function xfWake(on){try{if(on&&navigator.wakeLock){navigator.wakeLock.request('screen').then(function(l){wakeLock=l;}).catch(function(){});}else if(!on&&wakeLock){wakeLock.release();wakeLock=null;}}catch(e){}}
function xfErr(code){return {signin:_t("You were signed out. Sign in again to sync."),unavailable:_t("Moving files is not available right now. Try again later."),offline:_t("You are offline."),connect:_t("Could not connect to the other device. Put both devices on the same Wi-Fi and try again."),dropped:_t("The connection dropped. Files that already arrived are kept."),peerleft:_t("The other device stopped. Files that already arrived are kept."),timeout:_t("Nothing happened for 5 minutes, so this was stopped."),cancelled:_t("Cancelled."),internal:_t("Something went wrong. Try again.")}[code]||_t("Something went wrong. Try again.");}
function xfStore(meta,blob){
  var f=new File([blob],meta.name,{type:meta.type||blob.type,lastModified:meta.mtime||Date.now()});
  return IM.ingest([f],{files:FILES,store:fileStore,hashOf:sha,skipDuplicates:true,isQuota:ST.isQuota,explain:ST.explainStorageError,
    build:function(ff,h){var rec=Object.assign({},meta);rec.hash=h||meta.hash;rec.size=blob.size;rec.dup=null;return rec;}
  }).then(function(r){return r.failed.length?{ok:false,err:r.failed[0].reason}:{ok:true};});
}
function xfStart(role){
  if(!SYNC.me||!window.RTCPeerConnection||!filesReady)return;
  if(ui.xfer&&ui.xfer.link)ui.xfer.link.cancel();
  var X={role:role,phase:'waiting',done:0,total:0,bytes:0,bytesDone:0,name:'',ask:null,result:null,err:'',n:0};
  ui.xfer=X;xfWake(true);
  X.link=XF.createLink({role:role,api:api,dev:XF.deviceId(),RTC:window.RTCPeerConnection,
    send:{files:function(){return FILES.slice();},blob:function(id){return dbBlob(id);}},
    recv:{sems:function(){return state.sems.map(function(x){return x.id;});},have:function(){return FILES.map(function(f){return f.hash;}).filter(Boolean);},
      hashOf:sha,store:xfStore,confirm:function(info){return new Promise(function(res){X.ask={n:info.n,bytes:info.bytes,res:res};X.n=info.n;xfPaint();});}},
    on:function(ev,d){
      if(ui.xfer!==X)return;
      if(ev==='status'){X.phase=d.phase;if(d.n)X.n=d.n;if(d.bytes)X.bytes=d.bytes;}
      else if(ev==='progress'){X.done=d.done;X.total=d.total;X.bytesDone=d.bytesDone;X.bytes=d.bytes||X.bytes;X.name=d.name||'';}
      else if(ev==='done'){X.phase='done';X.result=d;xfWake(false);if(d.got){render();}}
      else if(ev==='error'){X.phase='error';X.err=xfErr(d.code)+(d.code==='internal'&&d.detail?' ('+d.detail+')':'');xfWake(false);}
      xfPaint();
    }});
  render();
}
function xfPaint(){var el=document.getElementById('xfer');if(!el)return;var t=document.createElement('div');t.innerHTML=xferCard();if(t.firstChild)el.outerHTML=t.firstChild.outerHTML;}
function xferCard(){
  var h='<section class="card stack" id="xfer"><h3>'+_t("Move files between your devices")+'</h3>';
  if(!SYNC.me)return h+'<p class="lede">'+_t("Sign in with the same account on both devices first (Settings, Account). Then you can move files between them here.")+'</p><div class="row"><button class="btn ghost small" data-a="go" data-to="#/account">'+_t("Open Settings")+'</button></div></section>';
  if(!window.RTCPeerConnection)return h+'<p class="lede">'+_t("This browser cannot move files between devices.")+'</p></section>';
  var X=ui.xfer;
  if(!X){
    var bs='<button class="btn" data-a="xsend">'+_t("Send my files")+'</button>',br='<button class="btn'+(isMobileDevice()?'':' ghost')+'" data-a="xrecv">'+_t("Receive files")+'</button>';
    return h+'<p class="lede">'+_t("Files go straight from one device to the other and are never stored on a server. Both devices need the same account and Booklyn open.")+'</p><div class="row">'+(isMobileDevice()?br+bs.replace('class="btn"','class="btn ghost"'):bs+br)+'</div></section>';
  }
  var txt='',bar='',btn='<button class="btn ghost small" data-a="xcancel">'+_t("Cancel")+'</button>';
  if(X.phase==='waiting')txt=X.role==='recv'?_t("Now press “Send my files” on your other device."):_t("Now open Booklyn on your other device, go to the Port and press “Receive files”.");
  else if(X.phase==='connecting'||X.phase==='connected')txt=_t("Connecting…");
  else if(X.phase==='ask-wait')txt=_t("Waiting for the other device to accept ")+X.n+_pl(X.n,' file',' files')+' ('+size(X.bytes)+')…';
  else if(X.phase==='ask'&&X.ask){txt=_t("The other device wants to send you ")+X.ask.n+_pl(X.ask.n,' file',' files')+' ('+size(X.ask.bytes)+_t("). Receive them?");btn='<button class="btn small" data-a="xyes">'+_t("Receive")+'</button><button class="btn ghost small" data-a="xno">'+_t("No thanks")+'</button>';}
  else if(X.phase==='transfer'){txt=(X.role==='recv'?_t("Receiving "):_t("Sending "))+Math.min(X.done+1,Math.max(X.total,1))+_t(" of ")+X.total+(X.name?': '+esc(X.name):'');bar='<progress max="'+(X.bytes||1)+'" value="'+X.bytesDone+'" style="width:100%"></progress><p class="foot">'+size(X.bytesDone)+' / '+size(X.bytes)+_t(". Keep both screens open.")+'</p>';}
  else if(X.phase==='done'){var r=X.result||{},n=(r.got||r.sent||0);
    txt=r.none?_t("Nothing to move: the other device already has all your files."):r.declined?_t("The other device declined."):_t("Done. Files moved: ")+n+'.'+(r.failed?' '+_t("Could not be moved: ")+r.failed+'.':'')+(r.skipSem?' '+_t("Some files were left out because their semester is not on the other device yet. Sync your progress there first."):'');
    btn='<button class="btn small" data-a="xclose">'+_t("OK")+'</button>';}
  else if(X.phase==='error'){txt=X.err;btn='<button class="btn small" data-a="xclose">'+_t("OK")+'</button>';}
  return h+'<p class="lede" role="status" aria-live="polite">'+txt+'</p>'+bar+'<div class="row">'+btn+'</div></section>';
}
/* ================= files shared from Android (Share > Booklyn) =================
   The service worker stores the shared files in the cache "booklyn-share" and redirects here.
   They go through the normal addFiles() path (so they land in the Port to be sorted) and are removed from the
   cache only after that returned; if there is no semester yet they simply wait. */
var sharing=false;
async function takeShared(){
  if(sharing||!filesReady||busyAdd||!window.caches)return;
  sharing=true;
  try{
    var c=await caches.open('booklyn-share'),keys=await c.keys();
    if(!keys.length)return;
    var list=[],done=[];
    for(var i=0;i<keys.length;i++){
      var res=await c.match(keys[i]);if(!res)continue;
      var b=await res.blob(),nm='shared';
      try{nm=decodeURIComponent(res.headers.get('X-Name')||'shared');}catch(e){}
      list.push(new File([b],nm,{type:b.type||'application/octet-stream',lastModified:+res.headers.get('X-Mtime')||Date.now()}));
      done.push(keys[i]);
    }
    if(!list.length)return;
    var r=await addFiles(list,null,true);
    if(r)await Promise.all(done.map(function(k){return c.delete(k);}));
  }catch(e){}
  finally{sharing=false;}
}
try{var _sh=new URL(location.href);if(_sh.searchParams.has('shared')){_sh.searchParams.delete('shared');history.replaceState(null,'',_sh.pathname+(_sh.search||'')+_sh.hash);}}catch(e){}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')takeShared();});
/* Offline notice: the app keeps working, so say it plainly. */
function offlineBar(){
  var el=document.getElementById('offline');if(!el)return;
  var off=navigator.onLine===false;
  el.textContent=off?_t("You are offline. Everything saved on this device still works. AI questions and sync wait for the connection."):'';
  el.hidden=!off;
}
window.addEventListener('online',offlineBar);window.addEventListener('offline',offlineBar);
/* ================= boot ================= */
try{var _u=new URL(location.href);if(_u.searchParams.get('dev')==='1'||_u.searchParams.get('dev')==='0'){localStorage.setItem('booklyn:dev',_u.searchParams.get('dev'));_u.searchParams.delete('dev');history.replaceState(null,'',_u.pathname+(_u.search||'')+_u.hash);}}catch(e){}
var lastExpRender=0;
setInterval(function(){var els=document.querySelectorAll('.cd[data-until]');var exp=false;for(var i=0;i<els.length;i++){var u=+els[i].dataset.until,ms=u-Date.now();if(ms<=0){exp=true;continue;}els[i].textContent=fmtLeft(ms,!!els[i].dataset.compact);}if(exp&&location.hash.indexOf('/study')<0&&!document.hidden&&Date.now()-lastExpRender>5000){lastExpRender=Date.now();render();}},1000);
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}catch(e){}
try{window.postMessage({source:'booklyn-app',type:'ping'},location.origin);}catch(e){}
render(false);offlineBar();
try{syncInit();}catch(e){}
maybeNotify();
dbAll().then(function(all){FILES=all||[];filesReady=true;render(false);takeShared();}).catch(function(){filesOK=false;filesReady=true;render(false);});
})();

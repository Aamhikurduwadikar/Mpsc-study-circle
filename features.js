import { getApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth,onAuthStateChanged,signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore,collection,doc,getDoc,getDocs,addDoc,setDoc,deleteDoc,query,orderBy,limit,onSnapshot,serverTimestamp,where } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.86.0';
const app=getApp(),auth=getAuth(app),db=getFirestore(app),ADMIN='pramodraj9734@gmail.com';const supabase=createClient('https://vekfhinkqmdxiqbekhhs.supabase.co','sb_publishable_HSW-I_5nkI7QBJm8S8bvPQ_NyUpfvFZ',{accessToken:async()=>auth.currentUser?await auth.currentUser.getIdToken():null});
const $=id=>document.getElementById(id),isAdmin=()=>!!user&&String(user.email||'').toLowerCase()===ADMIN,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),dateLabel=t=>t?.toDate?t.toDate().toLocaleString('mr-IN'):'आत्ताच';
let user=null,stopAnn=null,stopFiles=null,mockClock=null,mockStartedAt=0;
function local(k,d){try{return JSON.parse(localStorage.getItem('mf_'+k))??d}catch{return d}}
function progress(){const study=local('study',{}),done=local('done',{}),pyqs=local('pyqs',{}),streak=local('streak',{days:0}),today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date()),weekMinutes=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return Number(study[new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(d)]||0)}).reduce((a,b)=>a+b,0);return {totalMinutes:Object.values(study).reduce((a,b)=>a+(Number(b)||0),0),todayMinutes:Number(study[today]||0),weekMinutes,topicsDone:Object.values(done).filter(Boolean).length,pyqCount:Object.values(pyqs).reduce((a,b)=>a+(Number(b)||0),0),streak:Number(streak.days)||0,updatedAt:serverTimestamp()}}
function renderProgress(p){$('myPerformance').innerHTML=[['आजचा अभ्यास',p.todayMinutes+' मि.'],['एकूण अभ्यास',p.totalMinutes+' मि.'],['या आठवड्यात',p.weekMinutes+' मि.'],['पूर्ण Topics',p.topicsDone],['Study Streak',p.streak+' 🔥']].map(x=>'<div class="rounded-xl bg-slate-50 dark:bg-slate-900 p-3"><div class="text-xs text-slate-500">'+x[0]+'</div><div class="text-lg font-extrabold mt-1">'+x[1]+'</div></div>').join('')}
async function sync(){if(!user)return;const p=progress();await setDoc(doc(db,'studentProgress',user.uid),{uid:user.uid,name:user.displayName||user.email?.split('@')[0]||'विद्यार्थी',...p},{merge:true});renderProgress(p);leaderboard()}
async function leaderboard(){try{const s=await getDocs(query(collection(db,'studentProgress'),limit(100))),rows=s.docs.map(d=>d.data()).sort((a,b)=>(b.totalMinutes||0)-(a.totalMinutes||0)).slice(0,20);$('leaderboard').innerHTML=rows.length?rows.map((x,i)=>'<div class="flex justify-between border-b border-slate-100 dark:border-slate-800 py-2"><span><b class="mr-2">'+(i+1)+'.</b>'+esc(x.name||'विद्यार्थी')+'</span><b>'+Math.floor((x.totalMinutes||0)/60)+' तास '+((x.totalMinutes||0)%60)+' मि.</b></div>').join(''):'अजून डेटा उपलब्ध नाही.'}catch(e){$('leaderboard').textContent='Leaderboard उपलब्ध नाही. Rules Publish तपासा.'}}
function announcements(){if(stopAnn)stopAnn();stopAnn=onSnapshot(query(collection(db,'announcements'),orderBy('createdAt','desc'),limit(30)),s=>{$('announcementList').innerHTML=s.size?s.docs.map(d=>{const x=d.data();return '<article class="rounded-xl border border-slate-200 dark:border-slate-700 p-4"><div class="flex justify-between gap-2"><b>'+esc(x.title)+'</b><span class="text-xs text-slate-500">'+esc(dateLabel(x.createdAt))+'</span></div><p class="text-sm whitespace-pre-wrap mt-2">'+esc(x.body)+'</p></article>'}).join(''):'सध्या नवीन सूचना नाहीत.'},e=>$('announcementList').textContent='सूचना लोड झाल्या नाहीत. Firestore Rules तपासा.')}
let resourceDocs=[];
function renderResources(){
 const term=($('resourceSearch')?.value||'').toLowerCase().trim(),subject=$('resourceFilter')?.value||'All';
 const docs=resourceDocs.filter(d=>{const x=d.data();const hay=[x.title,x.subject,x.exam,x.year,x.fileName].join(' ').toLowerCase();return (subject==='All'||x.subject===subject)&&hay.includes(term)});
 $('resourceList').innerHTML=docs.length?docs.map(d=>{const x=d.data();return '<article class="card p-4 flex flex-col gap-2"><div class="flex justify-between gap-2"><b class="leading-snug">'+esc(x.title||x.fileName||'PDF Notes')+'</b><span class="text-xs bg-orange-50 dark:bg-orange-950 text-orange-700 px-2 py-1 rounded shrink-0">'+esc(x.subject||'Other')+'</span></div><div class="flex flex-wrap gap-2 text-[11px] text-slate-500">'+(x.exam?'<span>'+esc(x.exam)+'</span>':'')+(x.year?'<span>• '+esc(x.year)+'</span>':'')+'</div><div class="text-xs text-slate-500">'+esc(dateLabel(x.createdAt))+'</div><div class="flex gap-3 items-center mt-auto pt-2"><a class="text-orange-600 font-bold text-sm" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">PDF उघडा / Download ↗</a>'+(isAdmin()?'<button data-resource-delete="'+d.id+'" class="text-red-600 text-xs font-bold">Delete</button>':'')+'</div></article>'}).join(''):'<div class="card p-4 text-sm text-slate-500">या फिल्टरमध्ये PDF सापडली नाही.</div>';
 $('resourceList').querySelectorAll('[data-resource-delete]').forEach(b=>b.onclick=async()=>{const d=resourceDocs.find(x=>x.id===b.dataset.resourceDelete);if(!d||!confirm('ही PDF कायमची delete करायची?'))return;try{if(d.data().storageProvider==='supabase'&&d.data().path){const {error}=await supabase.storage.from(d.data().bucket||'mpsc-uploads').remove([d.data().path]);if(error)throw error}await deleteDoc(doc(db,'studyResources',d.id))}catch(e){alert('PDF delete अयशस्वी: '+(e.code||e.message))}});
}
function resources(){if(stopFiles)stopFiles();stopFiles=onSnapshot(query(collection(db,'studyResources'),orderBy('createdAt','desc'),limit(300)),s=>{resourceDocs=s.docs;renderResources()},e=>$('resourceList').textContent='PDF Library उपलब्ध नाही. Storage/Firestore Rules तपासा.')}
async function adminData(){if(!isAdmin())return;try{const [students,blocked,msgs]=await Promise.all([getDocs(query(collection(db,'chatUsers'),orderBy('lastSeen','desc'),limit(100))),getDocs(collection(db,'blockedUsers')),getDocs(query(collection(db,'publicMessages'),orderBy('createdAt','desc'),limit(50)))]);const blockSet=new Set(blocked.docs.map(d=>d.id));$('adminManageStudents').innerHTML=students.docs.map(d=>{const x=d.data(),b=blockSet.has(d.id);return '<div class="flex justify-between items-center gap-2 border-b py-2"><span>'+esc(x.name||'विद्यार्थी')+'</span><button data-uid="'+esc(d.id)+'" data-block="'+(!b)+'" class="text-xs rounded-lg px-3 py-2 '+(b?'bg-emerald-100 text-emerald-700':'bg-red-100 text-red-700')+'">'+(b?'Unblock':'Block')+'</button></div>'}).join('')||'विद्यार्थी नाहीत.';$('adminManageStudents').querySelectorAll('[data-uid]').forEach(b=>b.onclick=async()=>{const uid=b.dataset.uid,block=b.dataset.block==='true';try{if(block)await setDoc(doc(db,'blockedUsers',uid),{uid,blocked:true,updatedAt:serverTimestamp(),by:user.uid});else await deleteDoc(doc(db,'blockedUsers',uid));await adminData()}catch(e){alert('बदल झाला नाही. Rules तपासा: '+e.message)}});$('adminModeration').innerHTML=msgs.docs.map(d=>{const x=d.data();return '<div class="flex justify-between gap-3 border-b py-2"><div><b>'+esc(x.name||'विद्यार्थी')+'</b><p class="text-xs text-slate-500">'+esc(x.text)+'</p></div><button data-msg="'+d.id+'" class="text-xs text-red-600 font-bold">Delete</button></div>'}).join('')||'संदेश नाहीत.';$('adminModeration').querySelectorAll('[data-msg]').forEach(b=>b.onclick=async()=>{if(confirm('हा संदेश delete करायचा?'))try{await deleteDoc(doc(db,'publicMessages',b.dataset.msg));b.parentElement.remove()}catch(e){alert('Delete झाले नाही. Firestore Rules Publish करा.')}})}catch(e){$('adminManageStudents').textContent='Admin data मिळाला नाही: '+e.message;$('adminModeration').textContent='Admin data मिळाला नाही.'}}
onAuthStateChanged(auth,async u=>{user=u;$('resourceAdminTools').classList.toggle('hidden',!u);$('resourceLoginNotice').classList.toggle('hidden',!!u);if(!u)return;try{const b=await getDoc(doc(db,'blockedUsers',u.uid));if(b.exists()){alert('या खात्याचा प्रवेश Admin ने बंद केला आहे.');await signOut(auth);return}}catch(e){console.warn('Account status check failed',e)}if(isAdmin())adminData();try{await sync()}catch(e){console.warn('Progress sync failed',e)}});
announcements();resources();leaderboard();$('resourceSearch')?.addEventListener('input',renderResources);$('resourceFilter')?.addEventListener('change',renderResources);
window.addEventListener('mpsc:localdata',()=>{if(user)sync().catch(e=>console.warn('Sync:',e))});
$('syncProgressBtn').onclick=()=>sync().then(()=>alert('Progress Sync झाला.')).catch(e=>alert('Sync अयशस्वी: '+e.message));
function guessSubject(path,fallback){const p=String(path||'').toLowerCase();if(/history|itihas|इतिहास/.test(p))return 'History';if(/geography|bhugol|भूगोल/.test(p))return 'Geography';if(/polity|constitution|sanvidhan|राज्यशास्त्र|संविधान/.test(p))return 'Polity';if(/economy|arth|अर्थशास्त्र/.test(p))return 'Economy';if(/science|vidnyan|विज्ञान/.test(p))return 'Science';if(/math|reasoning|ganit|गणित|बुद्धिमत्ता/.test(p))return 'Maths & Reasoning';if(/current| चालू घडामोडी|current-affairs/.test(p))return 'Current Affairs';if(/pyq|previous|question-paper|प्रश्नपत्रिका/.test(p))return 'PYQ';return fallback}
function safeFileName(n){return String(n||'document.pdf').normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g,'_').slice(-110)||'document.pdf'}
$('resourceFiles').addEventListener('change',()=>{$('resourceFileSelection').textContent=Array.from($('resourceFiles').files||[]).map(f=>f.name).join(' • ')||'अद्याप फाइल निवडलेली नाही.'});
$('resourceClearButton').onclick=()=>{$('resourceUploadForm').reset();$('resourceFileSelection').textContent='अद्याप फाइल निवडलेली नाही.';$('resourceUploadQueue').innerHTML='';$('resourceUploadStatus').textContent=''};
$('resourceUploadForm').onsubmit=async e=>{
 e.preventDefault();if(!user){alert('PDF अपलोड करण्यासाठी आधी Login करा.');return}
 const selected=Array.from($('resourceFiles').files||[]),status=$('resourceUploadStatus'),queue=$('resourceUploadQueue'),btn=$('resourceUploadButton');
 if(!selected.length){status.textContent='PDF किंवा ZIP फाईल निवडा.';return}
 btn.disabled=true;btn.textContent='तयारी सुरू आहे...';queue.innerHTML='';status.textContent='ZIP मधील PDF शोधत आहे...';
 try{
  let files=[];
  for(const f of selected){
   const ext=f.name.toLowerCase().split('.').pop();
   if(ext==='pdf')files.push({file:f,relativePath:f.name});
   else if(ext==='zip'){
    if(!window.JSZip)throw new Error('ZIP सुविधा लोड झाली नाही. पेज Refresh करून पुन्हा प्रयत्न करा.');
    const zip=await window.JSZip.loadAsync(f);
    const entries=Object.values(zip.files).filter(x=>!x.dir&&x.name.toLowerCase().endsWith('.pdf'));
    for(const entry of entries){const blob=await entry.async('blob');const pdf=new File([blob],entry.name.split('/').pop(),{type:'application/pdf'});files.push({file:pdf,relativePath:entry.name})}
   }else throw new Error(f.name+' ही PDF किंवा ZIP फाईल नाही.');
  }
  if(!files.length)throw new Error('निवडलेल्या फाइल्समध्ये PDF सापडली नाही.');
  if(files.length>50)throw new Error('एका Batch मध्ये जास्तीत जास्त 50 PDF अपलोड करता येतील. ZIP मध्ये '+files.length+' PDF आहेत.');
  const oversized=files.filter(x=>x.file.size>20*1024*1024);
  if(oversized.length)throw new Error('20 MB पेक्षा मोठ्या PDF: '+oversized.map(x=>x.file.name).join(', '));
  const totalBytes=files.reduce((n,x)=>n+x.file.size,0);
  queue.innerHTML=files.map((x,i)=>'<div id="resourceQueue_'+i+'" class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-xs"><span class="min-w-0 truncate">'+esc(x.file.name)+'</span><span class="shrink-0 text-slate-500">प्रतीक्षेत</span></div>').join('');
  const subjectFallback=$('resourceSubject').value,exam=$('resourceExam').value,year=$('resourceYear').value;
  let done=0,failed=0;
  for(let i=0;i<files.length;i++){
   const item=files[i],f=item.file,row=$('resourceQueue_'+i),label=row?.querySelector('span:last-child');
   if(label)label.textContent='अपलोड होत आहे...';
   try{
    const path=user.uid+'/'+Date.now()+'_'+Math.random().toString(36).slice(2,9)+'_'+safeFileName(f.name);
    const {error:uploadError}=await supabase.storage.from('mpsc-pdf-library').upload(path,f,{contentType:'application/pdf',cacheControl:'31536000',upsert:false});
    if(uploadError)throw uploadError;
    const {data:publicData}=supabase.storage.from('mpsc-pdf-library').getPublicUrl(path);
    const inferredYear=(item.relativePath.match(/20(1[8-9]|2[0-6])/ )||[])[0]||year;
    await addDoc(collection(db,'studyResources'),{title:f.name.replace(/\.pdf$/i,''),subject:guessSubject(item.relativePath,subjectFallback),exam,year:inferredYear||'',path,url:publicData.publicUrl,storageProvider:'supabase',bucket:'mpsc-pdf-library',fileName:f.name,size:f.size,uploadedBy:user.uid,uploaderName:user.displayName||user.email?.split('@')[0]||'विद्यार्थी',createdAt:serverTimestamp()});
    done++;if(label)label.textContent='✓ अपलोड पूर्ण';
   }catch(err){failed++;if(label)label.textContent='✕ '+(err.message||'Failed').slice(0,70);console.error('PDF upload failed',f.name,err)}
   status.textContent=(i+1)+' / '+files.length+' PDF प्रक्रिया पूर्ण • '+done+' यशस्वी • '+failed+' अयशस्वी';
  }
  status.textContent='पूर्ण! '+done+' PDF Library मध्ये जोडल्या.'+(failed?' '+failed+' फाइल्स अपलोड झाल्या नाहीत.':'');
  if(done===files.length){$('resourceUploadForm').reset();$('resourceFileSelection').textContent='अद्याप फाइल निवडलेली नाही.'}
 }catch(err){status.textContent='❌ '+(err.message||'Upload अयशस्वी');console.error(err)}
 finally{btn.disabled=false;btn.textContent='सर्व PDF अपलोड करा'}
};
$('announcementForm').onsubmit=async e=>{e.preventDefault();if(!isAdmin())return;try{await addDoc(collection(db,'announcements'),{title:$('announcementTitle').value.trim(),body:$('announcementBody').value.trim(),createdAt:serverTimestamp(),createdBy:user.uid});e.target.reset();$('announcementAdminStatus').textContent='सूचना प्रकाशित झाली.'}catch(err){$('announcementAdminStatus').textContent='Publish अयशस्वी: '+err.message}};
const Q=[
['भारतीय संविधान कधी अंमलात आले?',['15 ऑगस्ट 1947','26 जानेवारी 1950','26 नोव्हेंबर 1949','2 ऑक्टोबर 1950'],1],
['महाराष्ट्र राज्याची स्थापना कधी झाली?',['1 मे 1960','1 मे 1956','15 ऑगस्ट 1960','26 जानेवारी 1960'],0],
['मूलभूत कर्तव्ये कोणत्या भागात आहेत?',['भाग III','भाग IV','भाग IVA','भाग V'],2],
['गोदावरी नदीचा उगम कुठे होतो?',['महाबळेश्वर','त्र्यंबकेश्वर','भीमाशंकर','अमरकंटक'],1],
['भारताचे पहिले राष्ट्रपती कोण?',['डॉ. राजेंद्र प्रसाद','डॉ. राधाकृष्णन','जवाहरलाल नेहरू','सरदार पटेल'],0],
['पंचायतराजला घटनात्मक दर्जा कोणत्या दुरुस्तीने मिळाला?',['42 वी','44 वी','73 वी','74 वी'],2],
['RBI ची स्थापना कोणत्या वर्षी झाली?',['1935','1947','1950','1921'],0],
['सह्याद्री पर्वतरांगेला दुसरे नाव काय?',['अरवली','पश्चिम घाट','पूर्व घाट','विंध्य'],1],
['संविधान सभेचे अध्यक्ष कोण होते?',['डॉ. आंबेडकर','डॉ. राजेंद्र प्रसाद','बी. एन. राव','सच्चिदानंद सिन्हा'],1],
['लोकसभेचा सामान्य कार्यकाळ किती वर्षे?',['4','5','6','7'],1]
];
$('startMockTest').onclick=()=>{clearInterval(mockClock);mockStartedAt=Date.now();$('mockTimer').textContent='वेळ: 10:00';mockClock=setInterval(()=>{const left=Math.max(0,600-Math.floor((Date.now()-mockStartedAt)/1000));$('mockTimer').textContent='वेळ: '+String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');if(left===0){clearInterval(mockClock);$('mockTestForm').requestSubmit()}},1000);$('mockResult').classList.add('hidden');$('testStartPanel').classList.add('hidden');$('mockTestForm').classList.remove('hidden');$('mockQuestions').innerHTML=Q.map((q,i)=>'<fieldset class="rounded-xl border border-slate-200 dark:border-slate-700 p-4"><legend class="font-bold px-1">'+(i+1)+'. '+esc(q[0])+'</legend>'+q[1].map((o,j)=>'<label class="flex gap-2 items-center text-sm py-2"><input type="radio" required name="q'+i+'" value="'+j+'" class="accent-orange-600">'+esc(o)+'</label>').join('')+'</fieldset>').join('')};
$('mockTestForm').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target);clearInterval(mockClock);const correct=Q.filter((q,i)=>Number(fd.get('q'+i))===q[2]).length,wrong=Q.filter((q,i)=>fd.get('q'+i)!==null&&Number(fd.get('q'+i))!==q[2]).length,unanswered=Q.length-correct-wrong,score=Math.max(0,correct*2-wrong*.5);$('mockResult').classList.remove('hidden');$('mockResult').innerHTML='<h3 class="font-extrabold text-lg">निकाल: '+score+'/20</h3><p class="text-sm">योग्य उत्तरे: '+correct+'/10</p>';$('mockTestForm').classList.add('hidden');$('testStartPanel').classList.remove('hidden');if(user)try{await addDoc(collection(db,'testAttempts'),{uid:user.uid,score,maxScore:20,correct,total:10,createdAt:serverTimestamp()});testHistory()}catch(err){console.warn(err)}};
async function testHistory(){if(!user){$('testHistory').textContent='निकाल सेव्ह करण्यासाठी Login करा.';return}try{const s=await getDocs(query(collection(db,'testAttempts'),where('uid','==',user.uid),limit(100))),rows=s.docs.map(d=>d.data()).filter(x=>x.uid===user.uid).sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0));$('testHistory').innerHTML=rows.length?rows.map(x=>'<div class="flex justify-between border-b py-2"><span>'+esc(dateLabel(x.createdAt))+'</span><b>'+x.score+'/'+x.maxScore+'</b></div>').join(''):'अद्याप निकाल नाहीत.'}catch(e){$('testHistory').textContent='निकाल उपलब्ध नाहीत.'}}
$('tests').addEventListener('click',testHistory);
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(console.warn));
let promptEvent=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;$('installAppBtn').classList.remove('hidden')});$('installAppBtn').onclick=async()=>{if(!promptEvent)return;promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;$('installAppBtn').classList.add('hidden')};


// Premium realistic 3D visual layer — keeps the existing MPSC tools and Firebase flows intact.
(() => {
  if (document.getElementById('mpsc-realistic-3d')) return;
  const style = document.createElement('style');
  style.id = 'mpsc-realistic-3d';
  style.textContent = `
    :root { --mpsc-ink:#101d35; --mpsc-copper:#d97732; --mpsc-paper:#f2f4f7; }
    body { background:radial-gradient(ellipse at 12% 0%,rgba(218,226,238,.72),transparent 38%),linear-gradient(180deg,#f5f6f8 0%,#edf1f5 100%) !important; }
    header.sticky { background:rgba(13,25,45,.96)!important; color:#f8fafc!important; border-color:rgba(255,255,255,.1)!important; box-shadow:0 8px 28px rgba(7,18,36,.22); }
    header.sticky .text-slate-500, header.sticky .text-slate-400 { color:#b7c3d4!important; }
    header.sticky button:not(#loginOpenBtn), header.sticky a { border-color:rgba(255,255,255,.14); }
    main { perspective:1400px; }
    .card { position:relative; overflow:hidden; border:1px solid rgba(255,255,255,.88)!important; background:linear-gradient(145deg,rgba(255,255,255,.98),rgba(244,247,250,.96))!important; box-shadow:0 2px 4px rgba(16,29,53,.025),0 12px 28px rgba(16,29,53,.065),0 28px 55px rgba(16,29,53,.035)!important; transform:translateZ(0); transition:transform .28s cubic-bezier(.2,.75,.25,1),box-shadow .28s ease,border-color .28s ease; }
    .card:hover { transform:translateY(-4px) rotateX(.45deg); box-shadow:0 5px 10px rgba(16,29,53,.04),0 20px 38px rgba(16,29,53,.105),0 36px 65px rgba(16,29,53,.055)!important; border-color:rgba(217,119,50,.25)!important; }
    .dark body { background:radial-gradient(ellipse at 15% 0%,rgba(35,55,82,.55),transparent 42%),linear-gradient(180deg,#0b1423,#101b2d)!important; }
    .dark .card { background:linear-gradient(145deg,#17253a,#111c2d)!important; border-color:rgba(148,163,184,.15)!important; box-shadow:0 12px 30px rgba(0,0,0,.22),0 28px 55px rgba(0,0,0,.18)!important; }
    main > section:first-child { align-items:stretch; }
    main > section:first-child > div:first-child { isolation:isolate; min-height:250px; display:flex; align-items:center; background:linear-gradient(120deg,#101d35 0%,#172b49 55%,#263d59 100%)!important; box-shadow:0 18px 35px rgba(13,29,53,.2),0 35px 65px rgba(13,29,53,.12)!important; }
    main > section:first-child > div:first-child:before { content:"";position:absolute;z-index:-1;width:270px;height:270px;right:7%;top:-110px;border-radius:42% 58% 64% 36%;transform:rotate(28deg);background:linear-gradient(145deg,rgba(255,255,255,.16),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.2);box-shadow:inset 12px 12px 28px rgba(255,255,255,.08),18px 28px 45px rgba(0,0,0,.16); }
    main > section:first-child > div:first-child:after { content:"";position:absolute;z-index:-1;width:150px;height:150px;right:20%;bottom:-100px;border-radius:50%;background:linear-gradient(145deg,rgba(217,119,50,.5),rgba(217,119,50,.02));filter:blur(1px); }
    main > section:first-child > div:first-child .relative { z-index:1; }
    .navbtn { transition:transform .18s ease,background .18s ease,box-shadow .18s ease; }
    .navbtn:hover { transform:translateY(-2px); }
    button, a { -webkit-tap-highlight-color:transparent; }
    button:not(:disabled) { transition:filter .18s ease,transform .18s ease,box-shadow .18s ease; }
    button:not(:disabled):active { transform:translateY(1px) scale(.985); }
    input,select,textarea { box-shadow:inset 0 1px 2px rgba(16,29,53,.035); }
    .progress-ring { filter:drop-shadow(0 5px 8px rgba(217,119,50,.13)); }
    @media(max-width:767px) {
      main > section:first-child > div:first-child { min-height:225px; }
      .card:hover { transform:none; }
    }
    @media(prefers-reduced-motion:reduce) {
      *,*:before,*:after { scroll-behavior:auto!important; transition:none!important; animation:none!important; }
    }
  `;
  document.head.appendChild(style);
})();

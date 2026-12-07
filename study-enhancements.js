/* MPSC Study Circle — safe client-side study tools
   Mistake Book and Formula Bank use browser-local storage; no private data is sent to a server. */
(()=>{
 'use strict';
 const root=document.getElementById('practice-tools');
 if(!root)return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=()=>{try{return JSON.parse(localStorage.getItem('msc_mistakes')||'[]')}catch{return[]}};
 const save=x=>localStorage.setItem('msc_mistakes',JSON.stringify(x));
 const grid=root.querySelector('.grid');
 if(!grid)return;
 const mistakes=document.createElement('section');
 mistakes.className='card p-5 xl:col-span-2';
 mistakes.innerHTML=`
 <div class="flex flex-wrap justify-between items-center gap-3"><div><h3 class="font-bold text-lg">📕 Mistake Book</h3><p class="text-xs text-slate-500 mt-1">चुकीचे प्रश्न नोंदवा आणि Revision करताना पुन्हा सोडवा. नोंदी या डिव्हाइसवरच सेव्ह होतात.</p></div><div class="flex gap-2"><button id="msc-export-mistakes" class="text-xs rounded-lg border px-3 py-2">Backup ↓</button><button id="msc-clear-mistakes" class="text-xs rounded-lg border border-red-200 text-red-600 px-3 py-2">सर्व हटवा</button></div></div>
 <form id="msc-mistake-form" class="grid sm:grid-cols-2 gap-2 mt-4">
 <input id="msc-mistake-question" required maxlength="500" class="rounded-xl border bg-transparent p-3 text-sm sm:col-span-2" placeholder="प्रश्न / मुद्दा लिहा">
 <select id="msc-mistake-subject" class="rounded-xl border bg-transparent p-3 text-sm"><option>इतिहास</option><option>भूगोल</option><option>राज्यशास्त्र</option><option>अर्थव्यवस्था</option><option>विज्ञान</option><option>गणित</option><option>बुद्धिमत्ता</option><option>चालू घडामोडी</option><option>इतर</option></select>
 <input id="msc-mistake-answer" maxlength="500" class="rounded-xl border bg-transparent p-3 text-sm" placeholder="योग्य उत्तर / स्पष्टीकरण">
 <button class="sm:col-span-2 rounded-xl bg-orange-600 text-white p-3 text-sm font-bold">+ Mistake Book मध्ये जोडा</button></form>
 <div class="flex flex-wrap items-center gap-2 mt-4"><input id="msc-mistake-search" class="rounded-xl border bg-transparent p-2 text-sm flex-1 min-w-40" placeholder="नोंदी शोधा..."><span id="msc-mistake-count" class="text-xs text-slate-500"></span></div><div id="msc-mistake-list" class="grid sm:grid-cols-2 gap-2 mt-3"></div>`;
 const formulas=document.createElement('section');
 formulas.className='card p-5 xl:col-span-2';
 formulas.innerHTML=`
 <div class="flex flex-wrap items-center justify-between gap-3"><div><h3 class="font-bold text-lg">🧮 Formula Bank</h3><p class="text-xs text-slate-500 mt-1">गणित आणि बुद्धिमत्ता — झटपट Revision साठी निवडक सूत्रे.</p></div><input id="msc-formula-search" class="rounded-xl border bg-transparent p-2 text-sm" placeholder="सूत्र शोधा..."></div>
 <div id="msc-formula-categories" class="flex flex-wrap gap-2 mt-3"></div><div id="msc-formula-list" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-3"></div>`;
 grid.append(mistakes,formulas);
 const renderMistakes=()=>{
  const all=read(),term=(document.getElementById('msc-mistake-search').value||'').trim().toLowerCase();
  const shown=all.filter(x=>(x.question+' '+x.subject+' '+x.answer).toLowerCase().includes(term));
  document.getElementById('msc-mistake-count').textContent=all.length+' नोंदी';
  document.getElementById('msc-mistake-list').innerHTML=shown.length?shown.map(x=>`<article class="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div class="flex justify-between gap-2"><span class="text-[11px] rounded-full bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-200 px-2 py-1">${esc(x.subject)}</span><button data-del-mistake="${esc(x.id)}" class="text-xs text-red-600">हटवा</button></div><p class="font-semibold text-sm mt-2 whitespace-pre-wrap">${esc(x.question)}</p>${x.answer?`<details class="mt-2 text-sm"><summary class="cursor-pointer text-blue-600 font-semibold">योग्य उत्तर पाहा</summary><p class="mt-2 text-slate-600 dark:text-slate-300 whitespace-pre-wrap">${esc(x.answer)}</p></details>`:''}<p class="text-[10px] text-slate-400 mt-2">${new Date(x.createdAt).toLocaleDateString('mr-IN')}</p></article>`).join(''):'<p class="text-sm text-slate-500 sm:col-span-2">अजून नोंदी नाहीत. चुकीचा प्रश्न वरून जोडा.</p>';
  document.getElementById('msc-mistake-list').querySelectorAll('[data-del-mistake]').forEach(b=>b.onclick=()=>{save(read().filter(x=>x.id!==b.dataset.delMistake));renderMistakes()});
 };
 document.getElementById('msc-mistake-form').addEventListener('submit',e=>{
  e.preventDefault();const question=document.getElementById('msc-mistake-question').value.trim();if(!question)return;
  const all=read();all.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),question,subject:document.getElementById('msc-mistake-subject').value,answer:document.getElementById('msc-mistake-answer').value.trim(),createdAt:new Date().toISOString()});save(all);e.target.reset();renderMistakes();
 });
 document.getElementById('msc-mistake-search').addEventListener('input',renderMistakes);
 document.getElementById('msc-clear-mistakes').onclick=()=>{if(confirm('सर्व Mistake Book नोंदी हटवायच्या?')){save([]);renderMistakes()}};
 document.getElementById('msc-export-mistakes').onclick=()=>{const blob=new Blob([JSON.stringify(read(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mpsc-mistake-book-backup.json';a.click();URL.revokeObjectURL(url)};
 const data=[
 ['गणित','टक्केवारी','टक्केवारी = (भाग ÷ एकूण) × 100'],
 ['गणित','सरासरी','सरासरी = सर्व संख्यांची बेरीज ÷ संख्यांची संख्या'],
 ['गणित','नफा टक्केवारी','नफा % = (नफा ÷ खरेदी किंमत) × 100'],
 ['गणित','तोटा टक्केवारी','तोटा % = (तोटा ÷ खरेदी किंमत) × 100'],
 ['गणित','साधे व्याज','SI = (P × R × T) ÷ 100'],
 ['गणित','चक्रवाढ व्याज','रक्कम A = P(1 + R/100)^T; CI = A − P'],
 ['गणित','वेग','वेग = अंतर ÷ वेळ'],
 ['गणित','अंतर','अंतर = वेग × वेळ'],
 ['गणित','वेळ','वेळ = अंतर ÷ वेग'],
 ['गणित','काम आणि वेळ','एक दिवसाचे काम = 1 ÷ एकूण दिवस'],
 ['गणित','आयताचे क्षेत्रफळ','क्षेत्रफळ = लांबी × रुंदी'],
 ['गणित','त्रिकोणाचे क्षेत्रफळ','क्षेत्रफळ = ½ × पाया × उंची'],
 ['गणित','वर्तुळाचे क्षेत्रफळ','क्षेत्रफळ = πr²'],
 ['गणित','वर्तुळाचा परिघ','परिघ = 2πr'],
 ['गणित','घनफळ (घन)','घनफळ = बाजू³'],
 ['बुद्धिमत्ता','n वस्तूंच्या रेषीय मांडण्या','n!'],
 ['बुद्धिमत्ता','n मधून r निवडणे','nCr = n! ÷ [r!(n−r)!]'],
 ['बुद्धिमत्ता','n मधून r क्रमवारी','nPr = n! ÷ (n−r)!'],
 ['बुद्धिमत्ता','घड्याळातील कोन','कोन = |30H − 5.5M|°; लहान कोनासाठी 360° मधील पूरक घ्या'],
 ['बुद्धिमत्ता','लीप वर्ष','4 ने भाग जाणारे वर्ष; शतक वर्षासाठी 400 नेही भाग जाणे आवश्यक']
 ];
 let category='सर्व';
 const cats=['सर्व','गणित','बुद्धिमत्ता'];
 const catBox=document.getElementById('msc-formula-categories');
 catBox.innerHTML=cats.map(c=>`<button data-cat="${c}" class="rounded-full border px-3 py-1.5 text-xs font-semibold ${c==='सर्व'?'bg-orange-600 text-white border-orange-600':''}">${c}</button>`).join('');
 const renderFormulas=()=>{
  const term=(document.getElementById('msc-formula-search').value||'').toLowerCase().trim();
  const rows=data.filter(x=>(category==='सर्व'||x[0]===category)&&(x.join(' ').toLowerCase().includes(term)));
  document.getElementById('msc-formula-list').innerHTML=rows.map(x=>`<article class="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><span class="text-[10px] uppercase tracking-wide text-orange-600 font-bold">${x[0]}</span><h4 class="font-bold text-sm mt-1">${x[1]}</h4><p class="text-sm mt-2 text-slate-600 dark:text-slate-300">${x[2]}</p><button data-copy-formula="${esc(x[2])}" class="text-xs text-blue-600 mt-2">सूत्र Copy करा</button></article>`).join('')||'<p class="text-sm text-slate-500">सूत्र सापडले नाही.</p>';
  document.querySelectorAll('[data-copy-formula]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copyFormula);b.textContent='Copy झाले ✓'}catch{b.textContent=b.dataset.copyFormula}});
 };
 catBox.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{category=b.dataset.cat;catBox.querySelectorAll('button').forEach(x=>x.className='rounded-full border px-3 py-1.5 text-xs font-semibold');b.className='rounded-full border px-3 py-1.5 text-xs font-semibold bg-orange-600 text-white border-orange-600';renderFormulas()});
 document.getElementById('msc-formula-search').addEventListener('input',renderFormulas);
 renderMistakes();renderFormulas();
})();
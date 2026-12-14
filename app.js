(() => {
  'use strict';
  const STORAGE_KEY = 'skillswap-demo-v1';
  const CATEGORIES = ['Technology', 'Design', 'Language', 'Music', 'Academics', 'Wellness'];
  const PEOPLE = [
    {id:'asha',name:'Asha Mehta',role:'Learner · Design',initials:'AM'},
    {id:'rohan',name:'Rohan Shah',role:'Mentor · Technology',initials:'RS'},
    {id:'mira',name:'Mira Kapoor',role:'Mentor · Design',initials:'MK'},
    {id:'dev',name:'Dev Nair',role:'Learner · Music',initials:'DN'}
  ];
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const now = () => Date.now();
  const uid = prefix => `${prefix}-${Math.random().toString(36).slice(2,6).toUpperCase()}-${Date.now().toString(36).slice(-5).toUpperCase()}`;
  const dateAt = (days, hour, minute=0) => { const date=new Date(); date.setDate(date.getDate()+days); date.setHours(hour,minute,0,0); return date.toISOString(); };
  const initials = name => name.split(/\s+/).map(part=>part[0]).slice(0,2).join('').toUpperCase();
  const categoriesFor = value => value.toLowerCase().includes('design') ? 'design' : value.toLowerCase().includes('language') ? 'language' : value.toLowerCase().includes('music') ? 'music' : value.toLowerCase().includes('academic') ? 'academics' : value.toLowerCase().includes('tech') ? 'tech' : 'wellness';
  const seedState = () => {
    const offerSpecs = [
      ['Figma from first frame','mira','Design','Beginner',60,3,4.9],
      ['Python, without the panic','rohan','Technology','Beginner',60,4,4.8],
      ['Speak conversational Spanish','mira','Language','Intermediate',30,2,4.9],
      ['Guitar chords that actually stick','dev','Music','Beginner',60,3,4.7],
      ['Make your portfolio pop','mira','Design','Intermediate',60,4,5.0],
      ['Excel shortcuts for real life','rohan','Technology','Intermediate',30,2,4.6],
      ['Calculus, made visual','asha','Academics','Advanced',60,5,4.8],
      ['Write a better research paper','asha','Academics','Intermediate',30,2,4.7],
      ['Speak Marathi with confidence','dev','Language','Beginner',30,1,4.8],
      ['Procreate: sketch to story','mira','Design','Advanced',60,5,4.9],
      ['Build your first web page','rohan','Technology','Beginner',60,3,4.9],
      ['Piano basics, by ear','dev','Music','Intermediate',30,2,4.6]
    ];
    const offers = offerSpecs.map((s,i)=>({id:`offer-${i+1}`,title:s[0],mentorId:s[1],category:s[2],level:s[3],duration:s[4],cost:s[5],rating:s[6],ratingCount:[18,23,15,12,8,19,11,7,16,9,21,13][i],ratings:[],slots:[dateAt(1+(i%2),10+(i%5),0),dateAt(3+(i%3),13+(i%4),30),dateAt(6,15+(i%3),0)],createdAt:now()-i*60000}));
    return {version:1,users:Object.fromEntries(PEOPLE.map(p=>[p.id,{credits:10,ledger:[]} ])),offers,bookings:[]};
  };
  let state;
  try { state=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'); } catch { state=null; }
  if (!state || state.version!==1 || !state.users || !Array.isArray(state.offers) || !Array.isArray(state.bookings)) state=seedState();
  let currentMember=localStorage.getItem(`${STORAGE_KEY}:member`)||'asha';
  if (!PEOPLE.some(p=>p.id===currentMember)) currentMember='asha';
  let activeSessionFilter='all';
  let openOfferId=null;
  let toastTimer;

  function save(){
    // Wallet balances are always derived from the immutable starting grant plus ledger entries.
    for (const person of PEOPLE) {
      const account=state.users[person.id];
      if (!account) state.users[person.id]={credits:10,ledger:[]};
      state.users[person.id].credits=10+state.users[person.id].ledger.reduce((sum,item)=>sum+Number(item.amount||0),0);
    }
    try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
    catch { toast('Could not save this update. Please check browser storage settings.','error'); }
  }
  function person(id){return PEOPLE.find(p=>p.id===id)||PEOPLE[0];}
  function balance(id=currentMember){return state.users[id].credits;}
  function activeBookingsFor(id=currentMember){return state.bookings.filter(b=>b.learnerId===id&&b.status==='Booked');}
  function offer(id){return state.offers.find(o=>o.id===id);}
  function getRating(o){const added=Array.isArray(o.ratings)?o.ratings:[];const count=Number(o.ratingCount)||0;const base=Number(o.rating)||0;const total=count+added.length;return total?((base*count)+added.reduce((sum,r)=>sum+Number(r.value||0),0))/total:0;}
  function availableSlots(o){return o.slots.filter(slot=>new Date(slot).getTime()>now()&&!state.bookings.some(b=>b.offerId===o.id&&b.slot===slot&&b.status==='Booked'));}
  function formatDate(iso,opts={weekday:'short',month:'short',day:'numeric'}){return new Intl.DateTimeFormat(undefined,opts).format(new Date(iso));}
  function formatTime(iso){return new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(new Date(iso));}
  function formatDateTime(iso){return `${formatDate(iso,{weekday:'short',month:'short',day:'numeric'})} · ${formatTime(iso)}`;}
  function toneFor(id){return String(PEOPLE.findIndex(p=>p.id===id)+1);}
  function toast(message,type='success'){
    const region=$('#toastRegion'); region.replaceChildren(); const item=document.createElement('div'); item.className=`toast ${type==='error'?'error':''}`; item.innerHTML=`<span>${type==='error'?'!':'✓'}</span><div>${escapeHtml(message)}</div>`;region.append(item);clearTimeout(toastTimer);toastTimer=setTimeout(()=>item.remove(),4200);
  }
  function ledgerEntry(userId,type,amount,booking,description){
    state.users[userId].ledger.unshift({id:uid('TX'),type,amount,bookingId:booking.id,offerId:booking.offerId,description,date:new Date().toISOString()});
  }
  function renderPeople(){
    $('#memberSelect').innerHTML=PEOPLE.map(p=>`<option value="${p.id}">${escapeHtml(p.name)} · ${p.role.split(' · ')[0]}</option>`).join('');$('#memberSelect').value=currentMember;$('#memberAvatar').textContent=initials(person(currentMember).name).slice(0,1);
  }
  function renderSelects(){
    $('#categoryFilter').innerHTML='<option value="all">All categories</option>'+CATEGORIES.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    $('#offerCategory').innerHTML='<option value="">Choose a category</option>'+CATEGORIES.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  }
  function renderMarketplace(){
    const query=$('#searchInput').value.trim().toLowerCase(), category=$('#categoryFilter').value, level=$('#levelFilter').value, sort=$('#sortFilter').value;
    let offers=state.offers.filter(o=>(o.title.toLowerCase().includes(query)||person(o.mentorId).name.toLowerCase().includes(query))&&(category==='all'||o.category===category)&&(level==='all'||o.level===level));
    if(sort==='cost-asc')offers.sort((a,b)=>a.cost-b.cost||a.title.localeCompare(b.title));if(sort==='cost-desc')offers.sort((a,b)=>b.cost-a.cost||a.title.localeCompare(b.title));if(sort==='rating-desc')offers.sort((a,b)=>getRating(b)-getRating(a)||a.title.localeCompare(b.title));
    $('#offerTotal').textContent=offers.length;$('#marketCount').textContent=state.offers.length;$('#resultsLabel').textContent=`Showing ${offers.length} skill${offers.length===1?'':'s'}`;
    const filtered=query||category!=='all'||level!=='all'||sort!=='featured';$('#clearFilters').classList.toggle('show',filtered);
    $('#offerGrid').classList.toggle('hidden',!offers.length);$('#marketEmpty').classList.toggle('hidden',!!offers.length);
    $('#offerGrid').innerHTML=offers.map(o=>{
      const mentor=person(o.mentorId),open=availableSlots(o).length,isOwn=o.mentorId===currentMember;
      return `<article class="offer-card"><div class="offer-topline"><span class="category-chip" data-color="${categoriesFor(o.category)}">${escapeHtml(o.category.toUpperCase())}</span><span class="rating"><b>★</b>${getRating(o).toFixed(1)} <span>(${o.ratingCount+o.ratings.length})</span></span></div><h3 title="${escapeHtml(o.title)}">${escapeHtml(o.title)}</h3><div class="mentor-line"><span class="mentor-avatar" data-tone="${toneFor(mentor.id)}">${initials(mentor.name)}</span><span>with <strong>${escapeHtml(mentor.name)}</strong></span></div><div class="offer-meta"><span class="meta-left"><span class="duration">${o.duration} min</span><span class="level">${escapeHtml(o.level)}</span></span><span>${o.ratingCount+o.ratings.length} reviews</span></div><div class="offer-bottom"><span class="slot-count ${open===0?'full':open===1?'low':''}">${open===0?'● Fully booked':`◷ ${open} open slot${open===1?'':'s'}`}</span><span class="price">${o.cost}<small>cr</small></span></div>${isOwn?'<span class="own-label">YOUR OFFER</span>':''}<button class="book-button" data-book="${o.id}" ${open===0?'disabled':''}>${isOwn?'Your offer':open===0?'Fully booked':'Choose a time'} <span>${open===0?'—':isOwn?'!':'↗'}</span></button></article>`;
    }).join('');
  }
  function renderWallet(){
    const account=state.users[currentMember], ledger=account.ledger, earned=ledger.filter(x=>x.amount>0&&x.type==='earning').reduce((s,x)=>s+x.amount,0),spent=-ledger.filter(x=>x.amount<0).reduce((s,x)=>s+x.amount,0);
    $('#sidebarBalance').textContent=balance();$('#walletBalance').textContent=balance();$('#earnedTotal').textContent=earned;$('#spentTotal').textContent=spent;
    $('#completedCount').textContent=state.bookings.filter(b=>b.status==='Completed'&&(b.learnerId===currentMember||offer(b.offerId)?.mentorId===currentMember)).length;
    $('#activeCount').innerHTML=`${activeBookingsFor().length}<span>/3</span>`;
    $('#walletSummary').textContent=ledger.length?'Every credit is tracked, down to the session.':'Your starting balance is ready to put to work.';
    const filter=$('#ledgerFilter').value;const filtered=ledger.filter(item=>filter==='all'||item.type===filter);$('#ledgerEmpty').classList.toggle('hidden',filtered.length>0);
    $('#ledgerBody').innerHTML=filtered.map(item=>{const o=offer(item.offerId);const symbol=item.amount>0?'+':item.amount<0?'−':'';const kind=item.type==='earning'?'earning':item.type==='refund'?'refund':'booking';return `<tr><td><span class="ledger-type ${kind}"><i>${item.type==='booking'?'↗':item.type==='refund'?'↩':'✳'}</i>${escapeHtml(item.description)}</span></td><td>${escapeHtml(o?.title||'Session')}</td><td>${formatDate(item.date,{month:'short',day:'numeric',year:'numeric'})}</td><td class="${item.amount<0?'amount-negative':''}">${symbol}${Math.abs(item.amount)} cr</td></tr>`;}).join('');
  }
  function sessionData(id=currentMember){
    return state.bookings.filter(b=>b.learnerId===id).map(b=>({...b,offer:offer(b.offerId)})).filter(b=>b.offer).sort((a,b)=>new Date(a.slot)-new Date(b.slot));
  }
  function renderSessions(){
    const all=sessionData(),visible=activeSessionFilter==='all'?all:all.filter(b=>b.status===activeSessionFilter);
    $('#sessionCount').textContent=all.filter(b=>b.status==='Booked').length;$('#allSessionTab').textContent=all.length;$('#upcomingTab').textContent=all.filter(b=>b.status==='Booked').length;
    $('#sessionList').classList.toggle('hidden',!visible.length);$('#sessionsEmpty').classList.toggle('hidden',all.length>0||activeSessionFilter!=='all');
    $('#sessionList').innerHTML=visible.map(b=>{
      const o=b.offer,mentor=person(o.mentorId),d=new Date(b.slot),rating=b.rating||0;
      const controls=b.status==='Booked'?`<button class="mini-button danger" data-cancel="${b.id}">Cancel</button>`:b.status==='Completed'?(rating?`<span class="rating-display" aria-label="Rated ${rating} out of 5">${'★'.repeat(rating)}${'☆'.repeat(5-rating)}</span>`:`<span class="rating-control" aria-label="Rate this session">${[1,2,3,4,5].map(n=>`<button class="star-button" data-rate="${b.id}" data-value="${n}" aria-label="Rate ${n} out of 5">☆</button>`).join('')}</span>`):'';
      return `<article class="session-card"><div class="session-main"><div class="session-date-block"><b>${d.getDate()}</b><span>${formatDate(b.slot,{month:'short'}).toUpperCase()}</span></div><div class="session-info"><h3>${escapeHtml(o.title)}</h3><p>Mentor · ${escapeHtml(mentor.name)} <span>· ${o.duration} min</span></p><div class="session-id">${escapeHtml(b.id)} · ${b.credits} credits</div></div></div><div class="session-when"><b>${formatDate(b.slot,{weekday:'long',month:'short',day:'numeric'})}</b>${formatTime(b.slot)}</div><div class="session-actions"><span class="status-pill ${b.status.toLowerCase()}">${b.status}</span>${controls}</div></article>`;
    }).join('');
    $$('.session-tab').forEach(el=>el.classList.toggle('active',el.dataset.sessionFilter===activeSessionFilter));
  }
  function renderMentor(){
    const offers=state.offers.filter(o=>o.mentorId===currentMember), bookings=state.bookings.filter(b=>offer(b.offerId)?.mentorId===currentMember).map(b=>({...b,offer:offer(b.offerId)})).sort((a,b)=>new Date(a.slot)-new Date(b.slot));
    const account=state.users[currentMember];const earned=account.ledger.filter(x=>x.type==='earning').reduce((s,x)=>s+x.amount,0);
    $('#mentorOfferCount').textContent=offers.length;$('#mentorBookingCount').textContent=bookings.filter(b=>b.status==='Booked').length;$('#mentorEarned').textContent=earned;
    $('#queueCount').textContent=`${bookings.filter(b=>b.status==='Booked').length} booked`;$('#mentorBookingList').classList.toggle('hidden',!bookings.length);$('#mentorEmpty').classList.toggle('hidden',bookings.length>0);
    $('#mentorBookingList').innerHTML=bookings.map(b=>{const d=new Date(b.slot);return `<article class="mentor-booking-card"><div class="session-date-block"><b>${d.getDate()}</b><span>${formatDate(b.slot,{month:'short'}).toUpperCase()}</span></div><div class="mentor-booking-copy"><strong>${escapeHtml(b.offer.title)}</strong><small>${formatTime(b.slot)} · Learner ${escapeHtml(person(b.learnerId).name)} · ${b.credits} credits</small></div><span class="status-pill ${b.status.toLowerCase()}">${b.status}</span>${b.status==='Booked'?`<button class="mini-button" data-complete="${b.id}">Mark complete</button>`:''}</article>`;}).join('');
    $('#myOfferList').classList.toggle('hidden',offers.length===0);$('#myOffersEmpty').classList.toggle('hidden',offers.length>0);$('#myOfferList').innerHTML=offers.map(o=>`<div class="my-offer-row"><div><strong>${escapeHtml(o.title)}</strong><small>${escapeHtml(o.category)} · ${o.duration} min · ${o.level}</small></div><span>${availableSlots(o).length} open · ${o.cost} cr</span></div>`).join('');
    // Give offer creators a valid real-time slot, defaulted to tomorrow at noon.
    const slotInput=$('#offerSlot');if(!slotInput.value){const t=new Date(now()+24*60*60*1000);t.setSeconds(0,0);t.setMinutes(0);t.setHours(12);slotInput.value=toLocalInput(t);}
    const min=new Date(now()+5*60*1000);slotInput.min=toLocalInput(min);const max=new Date(now()+7*24*60*60*1000);slotInput.max=toLocalInput(max);
  }
  function toLocalInput(date){const local=new Date(date.getTime()-date.getTimezoneOffset()*60000);return local.toISOString().slice(0,16);}
  function renderAll(){renderPeople();renderMarketplace();renderWallet();renderSessions();renderMentor();}
  function showView(name){
    const valid=['marketplace','wallet','sessions','mentor'].includes(name)?name:'marketplace';$$('.view').forEach(v=>v.classList.toggle('active',v.id===`view-${valid}`));$$('.nav-item').forEach(v=>v.classList.toggle('active',v.dataset.nav===valid));window.scrollTo({top:document.querySelector('.app-shell').offsetTop-8,behavior:'smooth'});
  }
  function openBooking(offerId){
    const o=offer(offerId);if(!o)return;openOfferId=offerId;$('#dialogMessage').textContent='';$('#dialogTitle').textContent=o.title;$('#dialogSub').textContent=`${o.duration} minutes with ${person(o.mentorId).name} · ${o.cost} credits`;
    const slots=availableSlots(o);$('#dialogSlots').innerHTML=slots.length?slots.map(slot=>`<button class="slot-option" data-slot="${escapeHtml(slot)}"><span><strong>${formatDateTime(slot)}</strong><small>${o.duration} minute session</small></span><span>Book ↗</span></button>`).join(''):'<div class="empty-inline">No upcoming slots available. Check back soon.</div>';
    if(typeof $('#bookingDialog').showModal==='function')$('#bookingDialog').showModal();else toast('Your browser does not support the booking dialog.','error');
  }
  function bookingError(message){$('#dialogMessage').textContent=message;toast(message,'error');}
  function book(offerId,slot){
    const o=offer(offerId);if(!o){bookingError('This offer is no longer available.');return false;}
    const learnerId=currentMember, start=new Date(slot).getTime(), end=start+o.duration*60000;
    if(o.mentorId===learnerId){bookingError('You cannot book your own offer. Switch to another member to book it.');return false;}
    if(balance(learnerId)<o.cost){bookingError(`Not enough credits. You have ${balance(learnerId)}; this session costs ${o.cost}.`);return false;}
    if(start<=now()||!o.slots.includes(slot)||state.bookings.some(b=>b.offerId===o.id&&b.slot===slot&&b.status==='Booked')){bookingError('That slot is unavailable. Choose another open time.');return false;}
    const active=activeBookingsFor(learnerId);if(active.length>=3){bookingError('Booking limit reached. You can have up to 3 active sessions.');return false;}
    if(active.some(b=>{const other=offer(b.offerId),a=new Date(b.slot).getTime(),z=a+other.duration*60000;return start<z&&a<end;})){bookingError('This session overlaps another active booking. Choose a different time.');return false;}
    const booking={id:uid('SS'),offerId:o.id,learnerId,slot,credits:o.cost,status:'Booked',createdAt:new Date().toISOString(),rating:null};state.bookings.push(booking);ledgerEntry(learnerId,'booking',-o.cost,booking,`Booked · ${o.title}`);save();renderAll();$('#bookingDialog').close();toast(`Booked! Your booking ID is ${booking.id}.`);showView('sessions');return true;
  }
  function cancel(bookingId){
    const b=state.bookings.find(x=>x.id===bookingId);if(!b||b.status!=='Booked'){toast('Only booked sessions can be cancelled.','error');return;}
    const hours=(new Date(b.slot).getTime()-now())/3600000;const refund=hours>=2?b.credits:Math.floor(b.credits/2);b.status='Cancelled';b.cancelledAt=new Date().toISOString();b.refund=refund;
    ledgerEntry(b.learnerId,'refund',refund,b,`Cancellation refund · ${offer(b.offerId).title}`);
    save();renderAll();toast(refund===b.credits?`Cancelled. ${refund} credits refunded; the slot is open again.`:`Cancelled. ${refund} credit${refund===1?'':'s'} refunded (50%, rounded down); the slot is open again.`);
  }
  function complete(bookingId){
    const b=state.bookings.find(x=>x.id===bookingId);if(!b||b.status!=='Booked'){toast('Only booked sessions can be completed.','error');return;}
    if(offer(b.offerId).mentorId!==currentMember){toast('Only the offer mentor can complete this session.','error');return;}
    if(new Date(b.slot).getTime()>now()){toast('This session has not started yet. You can mark it complete after the start time.','error');return;}
    b.status='Completed';b.completedAt=new Date().toISOString();ledgerEntry(offer(b.offerId).mentorId,'earning',b.credits,b,`Session earned · ${offer(b.offerId).title}`);save();renderAll();toast(`${b.credits} credits added to your wallet. Session completed.`);
  }
  function rate(bookingId,value){
    const b=state.bookings.find(x=>x.id===bookingId);const rating=Number(value);
    if(!b||b.learnerId!==currentMember||b.status!=='Completed'||b.rating){toast('Only completed sessions can be rated, once each.','error');return;}
    if(!Number.isInteger(rating)||rating<1||rating>5){toast('Choose a rating from 1 to 5 stars.','error');return;}
    b.rating=rating;const o=offer(b.offerId);o.ratings.push({bookingId:b.id,value:rating,date:new Date().toISOString()});save();renderAll();toast('Thanks for sharing your rating. The offer score is updated.');
  }
  function createOffer(event){
    event.preventDefault();const form=event.currentTarget, data=new FormData(form);const title=String(data.get('title')||'').trim(),category=String(data.get('category')||''),level=String(data.get('level')||''),duration=Number(data.get('duration')),cost=Number(data.get('cost')),input=String(data.get('slot')||''),slotDate=new Date(input);
    const message=$('#formMessage');message.className='form-message';message.textContent='';
    const fail=text=>{message.classList.add('error');message.textContent=text;toast(text,'error');};
    if(!title){fail('Add a skill title before publishing.');return;}
    if(!CATEGORIES.includes(category)){fail('Choose a category for your skill.');return;}
    if(!['Beginner','Intermediate','Advanced'].includes(level)){fail('Choose a valid skill level.');return;}
    if(![30,60].includes(duration)){fail('Choose a session duration of 30 or 60 minutes.');return;}
    if(!Number.isInteger(cost)||cost<1||cost>5){fail('Credit cost must be between 1 and 5.');return;}
    if(!input||Number.isNaN(slotDate.getTime())){fail('Add at least one valid time slot.');return;}
    const delta=slotDate.getTime()-now();if(delta<5*60000||delta>7*24*60*60000){fail('Choose a slot at least 5 minutes from now and within the next 7 days.');return;}
    const newOffer={id:uid('offer'),title,mentorId:currentMember,category,level,duration,cost,rating:0,ratingCount:0,ratings:[],slots:[slotDate.toISOString()],createdAt:new Date().toISOString()};state.offers.unshift(newOffer);save();form.reset();$('#offerDuration').value='60';$('#offerCost').value='3';message.classList.add('success');message.textContent='Your offer is live. Nice one!';renderAll();toast('Offer published and available in the marketplace.');
  }
  function exportLedger(){
    const rows=[['Type','Description','Session','Date','Amount (credits)'],...state.users[currentMember].ledger.map(x=>[x.type,x.description,offer(x.offerId)?.title||'',new Date(x.date).toLocaleString(),x.amount])];
    const csv=rows.map(row=>row.map(cell=>`"${String(cell).replace(/"/g,'""')}"`).join(',')).join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`skillswap-${currentMember}-ledger.csv`;link.click();URL.revokeObjectURL(url);toast('Ledger exported as CSV.');
  }
  function resetDemo(){
    if(!window.confirm('Reset the SkillSwap demo? This clears saved bookings, offers, ratings and ledger activity and restores every member to 10 credits.'))return;
    state=seedState();currentMember='asha';localStorage.setItem(`${STORAGE_KEY}:member`,currentMember);save();$('#searchInput').value='';$('#categoryFilter').value='all';$('#levelFilter').value='all';$('#sortFilter').value='featured';$('#ledgerFilter').value='all';activeSessionFilter='all';renderAll();showView('marketplace');toast('Demo reset. Every member starts with 10 credits.');
  }
  document.addEventListener('click',event=>{
    const nav=event.target.closest('[data-nav]');if(nav){showView(nav.dataset.nav);return;}
    const bookButton=event.target.closest('[data-book]');if(bookButton){if(bookButton.disabled)return;const o=offer(bookButton.dataset.book);if(o?.mentorId===currentMember){toast('You cannot book your own offer. Switch to another member to book it.','error');return;}openBooking(bookButton.dataset.book);return;}
    const slotButton=event.target.closest('[data-slot]');if(slotButton&&openOfferId){book(openOfferId,slotButton.dataset.slot);return;}
    const cancelButton=event.target.closest('[data-cancel]');if(cancelButton){cancel(cancelButton.dataset.cancel);return;}
    const completeButton=event.target.closest('[data-complete]');if(completeButton){complete(completeButton.dataset.complete);return;}
    const rateButton=event.target.closest('[data-rate]');if(rateButton){rate(rateButton.dataset.rate,rateButton.dataset.value);return;}
    const sessionTab=event.target.closest('[data-session-filter]');if(sessionTab){activeSessionFilter=sessionTab.dataset.sessionFilter;renderSessions();return;}
  });
  $('#memberSelect').addEventListener('change',event=>{currentMember=event.target.value;localStorage.setItem(`${STORAGE_KEY}:member`,currentMember);renderAll();toast(`Switched to ${person(currentMember).name}.`);});
  $('#searchInput').addEventListener('input',renderMarketplace);$('#categoryFilter').addEventListener('change',renderMarketplace);$('#levelFilter').addEventListener('change',renderMarketplace);$('#sortFilter').addEventListener('change',renderMarketplace);
  $('#clearFilters').addEventListener('click',()=>{clearFilters();});$('#emptyClear').addEventListener('click',()=>{clearFilters();});
  function clearFilters(){$('#searchInput').value='';$('#categoryFilter').value='all';$('#levelFilter').value='all';$('#sortFilter').value='featured';renderMarketplace();}
  $('#ledgerFilter').addEventListener('change',renderWallet);$('#exportLedger').addEventListener('click',exportLedger);$('#offerForm').addEventListener('submit',createOffer);
  $('#memberAvatar').addEventListener('click',()=>showView('wallet'));
  $('#resetDemo').addEventListener('click',resetDemo);
  document.addEventListener('keydown',event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();showView('marketplace');$('#searchInput').focus();}});
  renderSelects();renderAll();
})();

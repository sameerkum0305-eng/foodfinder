const $ = id => document.getElementById(id);
// Real places. Prices are estimates for one inexpensive item, not a whole meal.
// Check the linked menu and hours before visiting.

let campus = '';
let food = '';
let budget = 15;
let diet = '';
let selected = null;
let results = [];
let history = [];
let busy = false;
let aiReady = false;
let aiNotice = false;
// Check whether the optional local AI server is available.
fetch("/api/status").then(r => r.json()).then(data => {
  aiReady = data.enabled === true;
  if (aiReady) addMessage("AI mode is on. Your messages are sent to the AI service to help answer them. Please don’t share private information.");
}).catch(() => {});
function addMessage(text, who = 'bot') {
  history.push({role: who === 'user' ? 'user' : 'assistant', content: text});
  const div = document.createElement('div');
  div.className = 'bubble ' + who;
  div.textContent = text;
  $('messages').appendChild(div);
  div.scrollIntoView({block:'end'});
}
function showChips(options) {
  $('chips').replaceChildren();
  options.forEach(label => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => handleUser(label);
    $('chips').appendChild(button);
  });
}

function mapLink(query) {
 return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
}
function campusName() {
 if (campus === 'LI') return 'NYIT Old Westbury New York';
 return 'NYIT 1855 Broadway New York';
}
function addCard(r) {
 const card = document.createElement('div');
 card.className = 'card';
 card.innerHTML = `<strong>${r.name}</strong><div class="meta">${r.area} · ~$${r.price.toFixed(2)} · Hours: check Maps</div><div class="item">${r.item} · ${r.address}</div><span class="tag">${r.diet}</span>`;
 const link = document.createElement('a');
 link.className = 'directions'; link.textContent = 'Directions';
 link.href = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(campusName()) + '&destination=' + encodeURIComponent(r.name+' '+r.address);
 link.target = '_blank'; link.rel = 'noopener noreferrer';
 const details = document.createElement('button'); details.textContent = 'Tell me more';
 details.onclick = function() { selected = r; handleUser('Tell me more about '+r.name); };
 const actions = document.createElement('div'); actions.className = 'card-actions';
 const save = document.createElement('button'); save.textContent = 'Save';
 const key = 'foodfinder-saved-' + r.name;
 try { if (localStorage.getItem(key)) save.textContent = 'Saved'; } catch {}
 save.onclick = () => { const saved = save.textContent === 'Saved'; save.textContent = saved ? 'Save' : 'Saved'; try { if (saved) localStorage.removeItem(key); else localStorage.setItem(key, 'yes'); } catch {} };
 actions.append(link,save); card.append(actions); details.className='details'; card.append(details);
 if (r.menu) { const menu = document.createElement('a'); menu.href=r.menu; menu.textContent='Menu'; menu.target='_blank'; menu.rel='noopener noreferrer'; menu.className='menu'; card.append(menu); }
 $('messages').appendChild(card); card.scrollIntoView({block:'end'});
}
function chips() { showChips(['Cheaper','Closer','Open late','Any food','Any diet','Change campus','Start over']); }
function showResults() {
 results = []; selected = null;
 for (const r of restaurants) {
  if (r.campus === campus && r.price <= budget && r.food.includes(food) && r.diet.includes(diet)) results.push(r);
 }
 if (results.length === 0) {
  addMessage("Oof, I don't have a verified match in my small list. Want to change your budget or try another food?");
  showMap(food+' '+diet+' food');
 } else {
  addMessage('Good news! Here are '+results.length+' real spots to check out. Prices are approximate and may change.');
  for (const r of results) addCard(r);
  selected = results[0];
  addMessage('Want something cheaper, closer, or more details about a spot?');
 }
 chips();
}
function showMap(query) {
 const a = document.createElement('a'); a.className='directions'; a.target='_blank'; a.rel='noopener noreferrer'; a.href=mapLink(query+' near '+campusName()); a.textContent='Check more options on Google Maps'; $('messages').appendChild(a);
}
// Match several everyday ways of saying the same thing.
function says(q, phrases) {
 for (const phrase of phrases) {
  if ((' ' + q + ' ').includes(' ' + phrase + ' ')) return true;
 }
 return false;
}
// AI mode answers naturally using the previous conversation and our restaurant list.
async function handleUser(text) {
 text = text.trim(); if (!text || busy) return;
 addMessage(text, 'user'); $('text').value = '';
 if (/^(start over|reset|restart)$/i.test(text)) { localReply(text); return; }
 if (!aiReady) { localReply(text); return; }
 busy = true;
 $('text').setAttribute('aria-busy', 'true');
 const typing = document.createElement('div');
 typing.className = 'bubble bot'; typing.textContent = 'Thinking…';
 $('messages').appendChild(typing); typing.scrollIntoView({block:'end'});
 try {
  const response = await fetch('/api/chat', {
   method: 'POST', headers: {'Content-Type':'application/json'},
   body: JSON.stringify({history: history.slice(-20), campus, food, budget, diet,
    selected: selected ? selected.name : '', results: results.map(r => r.name)}),
   signal: AbortSignal.timeout(25000)
  });
  if (!response.ok) throw new Error('AI unavailable');
  const answer = await response.json();
  if (typeof answer.reply !== 'string' || !answer.reply.trim()) throw new Error('No reply');
  if (['LI','NYC',''].includes(answer.campus)) campus = answer.campus;
  if (typeof answer.food === 'string') food = answer.food;
  if (typeof answer.diet === 'string') diet = answer.diet;
  if (typeof answer.budget === 'number' && answer.budget >= 0) budget = answer.budget;
  const matches = restaurants.filter(r => r.campus === campus && Array.isArray(answer.cards) && answer.cards.includes(r.name));
  if (matches.length) results = matches;
  else results = results.filter(r => r.campus === campus);
  selected = restaurants.find(r => r.campus === campus && r.name === answer.selected) || matches[0] || (selected && selected.campus === campus ? selected : null);
  typing.remove(); addMessage(answer.reply);
  for (const r of matches) addCard(r);
  if (campus && typeof answer.map === 'string' && answer.map.trim()) showMap(answer.map);
  if (!campus) showChips(['NYIT Long Island','NYIT NYC']);
  else if (Array.isArray(answer.chips) && answer.chips.length) showChips(answer.chips.filter(x => typeof x === 'string').slice(0, 5));
  else chips();
 } catch {
  typing.remove();
  if (!aiNotice) { addMessage('AI mode is unavailable right now. I’ll use my built-in food search instead.'); aiNotice = true; }
  localReply(text);
 } finally { busy = false; $('text').removeAttribute('aria-busy'); }
}
function localReply(text) {
 let q = text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$. ]/g, ' ').replace(/ +/g, ' ').trim();
 // Common slang, word numbers and natural follow-up phrases.
 const replacements = {
  'on a tight budget':'cheap', 'short on cash':'cheap', 'wont break the bank':'cheap',
  'a bit less':'cheaper', 'less pricey':'cheaper', 'too pricey':'too expensive',
  'what else':'anything else', 'other suggestions':'more options', 'another one':'another',
  'how long to get there':'distance', 'on foot':'walk', 'walking distance':'walk',
  'whereabouts':'where', 'when do they shut':'hours', 'when does it shut':'hours',
  'still serving':'still open', 'what time do they close':'hours', 'food options there':'menu',
  'what can i get there':'menu', 'what do they have':'menu', 'what are the prices':'price',
  'how pricey':'price', 'how much is that':'price', 'switch schools':'change campus',
  'five':'5', 'ten':'10', 'fifteen':'15', 'twenty':'20', 'twenty five':'25', 'dollar':'dollars',
  'veggie':'vegetarian', 'plant based':'vegan', 'no meat':'vegetarian', 'foodtruck':'food truck',
  'anything to eat':'any food', 'surprise me':'any food'
 };
 for (const phrase in replacements) {
  q = (' ' + q + ' ').replaceAll(' ' + phrase + ' ', ' ' + replacements[phrase] + ' ').trim();
 }
 if (says(q, ['start over','reset','restart'])) {
  campus=''; food=''; diet=''; budget=15; selected=null; results=[]; history=[]; $('messages').replaceChildren(); welcome(); return;
 }
 if (says(q,['change campus','switch campus'])) { campus=''; selected=null; results=[]; askCampus(); return; }
 if (says(q,['long island','li','old westbury','nyc','new york city','manhattan'])) {
  campus = says(q,['long island','li','old westbury']) ? 'LI' : 'NYC';
  food=''; diet=''; budget=15; selected=null; results=[];
  addMessage('Nice! What sounds good today? Tell me your craving or budget.');
  showChips(['Pizza','Bagels','Under $5','Under $10','Food trucks','Any food']); return;
 }
 if (!campus) { askCampus(); return; }
 if (says(q,['thank you','thanks','thank u'])) { addMessage('Anytime! Enjoy your food and good luck with class!'); return; }
 // Remember a restaurant mentioned by name or by its position in the results.
 for (const r of restaurants) {
  const name = r.name.toLowerCase().replace(/[’']/g,'');
  if (r.campus===campus && (q.includes(name) || says(q,[name.split(' ')[0]]))) selected=r;
 }
 if (says(q,['first one','first option']) && results[0]) selected=results[0];
 if (says(q,['second one','second option']) && results[1]) selected=results[1];
 if (says(q,['third one','third option']) && results[2]) selected=results[2];
 // Explicit budgets and food changes take priority over general price words.
 const amount = q.match(/(?:\$\s*|under\s+|budget\s+|only have\s+|less than\s+|at most\s+|up to\s+)(\d+(?:\.\d+)?)/) || q.match(/(\d+(?:\.\d+)?)\s*(?:bucks|dollars)/);
 if (!amount && says(q,['cheaper','cheapest','too expensive','less expensive','lower price','save money','im broke','affordable','cheap'])) {
  const choices = restaurants.filter(r => r.campus===campus && r.food.includes(food) && r.diet.includes(diet) && r.price<=budget).sort((a,b)=>a.price-b.price);
  if (choices.length) {
   const best=choices[0];
   if (selected && best.price>=selected.price && !says(q,['cheapest'])) { addMessage('That is already one of my cheapest matches. Want to try a different type of food?'); }
   else { selected=best; addMessage('Student budget to the rescue! Here is my lowest-priced matching item.'); addCard(best); }
  } else { addMessage('I have no cheaper match in my list. Try another food?'); showMap('cheap '+food+' '+diet); }
  return;
 }
 if (says(q,['anything else','something else','another','other options','more options','other places','different restaurant'])) {
  const next=results.find(r=>r!==selected);
  if (next) { selected=next; addMessage('How about this one instead?'); addCard(next); }
  else { addMessage('I have no other matching spot in my small list. Want to explore more?'); showMap(food+' '+diet+' restaurants'); }
  return;
 }
 if (!amount && says(q,['closer','closest','nearer','nearby','how far','distance','walk','walking','get there','directions','where','address','located'])) {
  if (selected && !says(q,['closer','closest','nearer','nearby'])) { addMessage(selected.name+' is at '+selected.address+'. Use Directions to check the current travel time.'); addCard(selected); }
  else { addMessage('Let’s save some travel time! Maps can show nearby options and current distances.'); showMap(food+' '+diet+' restaurants'); } return;
 }
 if (!amount && says(q,['open','hours','close','closing','late night','late','still open'])) {
  addMessage('I don’t have live opening hours, so check Maps before heading out!');
  showMap(says(q,['open late','late night','open now']) ? food+' '+diet+' restaurants '+q : selected ? selected.name+' '+selected.address : food+' restaurants'); return;
 }
 if (!amount && says(q,['menu','serve','sell','food do they have','how much','cost','price','tell me more','more about','first one','second one','third one','first option','second option','third option'])) {
  if (selected) { addMessage(selected.name+' has '+selected.item+' for about $'+selected.price.toFixed(2)+'. Check its menu for more items and current prices.'); addCard(selected); }
  else addMessage('Which restaurant do you mean? Ask me for food options first.'); return;
 }
 let understood=false;
 if (amount) { budget=Number(amount[1]); understood=true; }
 if (says(q,['not feeling','dont want','no pizza','not pizza','any food','anything','all food'])) { food=''; understood=true; }
 else {
  const foods=[['pizza','pizza','slice'],['bagels','bagel','bagels'],['sandwiches','sandwich','sandwiches','sub'],['burger','burger','burgers','hamburger'],['food truck','food truck','food trucks','food cart','street food'],['tacos','taco','tacos'],['breakfast','breakfast'],['deli','deli'],['hot dog','hot dog'],['chicken','chicken'],['rice','rice'],['gyro','gyro'],['falafel','falafel'],['sushi','sushi'],['coffee','coffee'],['salad','salad']];
  for (const group of foods) { if (says(q,group)) { food=group[0]; understood=true; break; } }
 }
 if (says(q,['any diet','none','no dietary restrictions','no restrictions'])) { diet=''; understood=true; }
 else for (const d of ['vegetarian','vegan','halal','kosher']) { if (says(q,[d])) { diet=d; understood=true; break; } }
 if (understood) showResults();
 else if (says(q,['hi','hello','hey'])) addMessage('Hey! What are you craving?');
 else addMessage('Hmm, I’m not quite sure. Are you asking about price, location, menu, or a different kind of food?');
}
function askCampus() { addMessage('First things first: are you at NYIT Long Island or NYC?'); showChips(['NYIT Long Island','NYIT NYC']); }
function welcome() { addMessage('Hey! Welcome to FoodFinder 🍕 Let’s find something tasty without breaking the bank.'); askCampus(); }
document.querySelector('form').onsubmit = e => { e.preventDefault(); handleUser($('text').value); };
$('contrast').onclick = () => { const on = document.body.classList.toggle('high'); $('contrast').setAttribute('aria-pressed',String(on)); };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec;
function closeVoice() {
  $('voice').hidden = true;
  if (rec) { try { rec.abort(); } catch {} }
  $('mic').focus();
}
$('cancel-voice').onclick = closeVoice;
$('send-voice').onclick = () => {
  const words = $('transcript').value.trim();
  if (!words) { $('voice-status').textContent = 'Say or type your request'; return; }
  closeVoice(); handleUser(words);
};
$('mic').onclick = () => {
  $('voice').hidden = false;
  $('transcript').value = '';
  $('voice-status').textContent = 'Listening...';
  $('cancel-voice').focus();
  if (!SR) { $('voice-status').textContent = 'Voice unavailable — type below'; return; }
  rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true;
  rec.onresult = e => { $('transcript').value = Array.from(e.results).map(r => r[0].transcript).join(''); };
  rec.onend = () => { if (!$('voice').hidden && $('voice-status').textContent === 'Listening...') $('voice-status').textContent = 'Review your request'; };
  rec.onerror = () => { if (!$('voice').hidden) $('voice-status').textContent = 'Try typing your request'; };
  try { rec.start(); } catch { $('voice-status').textContent = 'Try typing your request'; }
};
$('voice').addEventListener('keydown', e => { if (e.key === 'Escape') closeVoice(); });
welcome();

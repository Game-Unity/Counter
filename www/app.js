
const euroValue=new Intl.NumberFormat('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
const euro={format:value=>`${euroValue.format(value)} €`};
const groups=[['Notes',[500,200,100,50,20,10,5]],['Coins',[2,1,.5,.2,.1,.05,.02,.01]]];
const rollSizes={200:25,100:25,50:40,20:40,10:40,5:50,2:50,1:50};
const root=document.getElementById('rows'),overlay=document.getElementById('overlay'),entry=document.getElementById('entry'),hint=document.getElementById('hint');
const items=[];let activeAccount='till',selected=null,mode='count',preferredMode='count';
function label(cents){return `${new Intl.NumberFormat('en-GB',{minimumFractionDigits:cents<100?2:0,maximumFractionDigits:2}).format(cents/100)} €`}
for(const [heading,values] of groups){for(const value of values){const cents=Math.round(value*100);const item={cents,coin:heading==='Coins',loose:0,rolls:0,kind:'count',activeMode:'count'};const row=document.createElement('div');row.className='money-row'+(item.coin?' coins':'');row.dataset.cents=cents;row.innerHTML=`<button type="button" class="denom" aria-label="Edit ${label(cents)}">${item.coin?'<svg class="coin-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm7 3.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/><path d="M20 9h2v10a2 2 0 0 1-2 2H6v-3" stroke="currentColor" stroke-width="2" fill="none"/></svg>'}<span>${label(cents)}</span></button><button type="button" class="minus" aria-label="One ${label(cents)} less">−</button><button type="button" class="edit-value" aria-label="Enter ${label(cents)}">0</button><button type="button" class="plus" aria-label="One ${label(cents)} more">+</button><div class="row-total">0.00 €</div>`;row.querySelector('.denom').addEventListener('click',()=>openEditor(item));row.querySelector('.edit-value').addEventListener('click',()=>openEditor(item));row.querySelector('.plus').addEventListener('click',()=>step(item,1));row.querySelector('.minus').addEventListener('click',()=>step(item,-1));item.row=row;item.accounts={till:{loose:0,rolls:0,kind:'count',activeMode:'count'},skim:{loose:0,rolls:0,kind:'count',activeMode:'count'}};items.push(item);root.append(row)}}
function account(item){return item.accounts[activeAccount]}
function changeAccount(next){if(next===activeAccount)return;activeAccount=next;selected=null;if(next!=='total')for(const item of items)Object.assign(item,account(item));render()}
function step(item,delta){
 if(item.activeMode==='rolls'&&item.coin){
  if(item.rolls+delta<0)return;
  item.rolls+=delta;item.loose=0;item.kind='rolls';
 }else{
  if(item.loose+delta*item.cents<0)return;
  item.loose+=delta*item.cents;item.rolls=0;
  item.kind=item.activeMode==='amount'?'amount':'count';
 }
 Object.assign(account(item),{loose:item.loose,rolls:item.rolls,kind:item.kind,activeMode:item.activeMode});render();
}
function accountValue(item,key){const a=item.accounts[key];return a.loose+a.rolls*(rollSizes[item.cents]||0)*item.cents}
const summaryRows={};
items.at(-1).row.classList.add('last-denomination');
for(const [key,name] of [['till','Counter 1'],['skim','Counter 2']]){
 const row=document.createElement('div');row.className='summary-account-row';
 const title=document.createElement('span');title.className='account-name';title.textContent=name;
 const amount=document.createElement('span');amount.className='account-amount';
 row.append(title,amount);root.append(row);summaryRows[key]=amount;
}
function render(){
 const combined=activeAccount==='total';let total=0;
 root.classList.toggle('combined-view',combined);
 for(const item of items){
  if(combined)continue;
  const row=item.row,field=row.querySelector('.edit-value');
  const value=item.loose+item.rolls*(rollSizes[item.cents]||0)*item.cents;total+=value;
  const valueText=item.activeMode==='rolls'?String(item.rolls):item.activeMode==='amount'?(item.loose/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}):String(item.loose/item.cents);
  const unit=item.activeMode==='rolls'?'rolls':item.activeMode==='amount'?'€':'pcs';
  field.innerHTML=`<span>${valueText}</span><span class="unit">${unit}</span>`;
  field.title=field.textContent.replace(/\s+/g,' ');
  row.querySelector('.row-total').textContent=euro.format(value/100);
  row.querySelector('.minus').disabled=item.activeMode==='rolls'?item.rolls===0:item.loose===0;
  const description=item.activeMode==='rolls'?'roll':item.activeMode==='amount'?'amount':'coin or note';
  row.querySelector('.plus').setAttribute('aria-label',`One more ${description} for ${label(item.cents)}`);
  row.querySelector('.minus').setAttribute('aria-label',`One fewer ${description} for ${label(item.cents)}`);
 }
 const tillSum=items.reduce((sum,item)=>sum+accountValue(item,'till'),0);
 const skimSum=items.reduce((sum,item)=>sum+accountValue(item,'skim'),0);
 summaryRows.till.textContent=euro.format(tillSum/100);
 summaryRows.skim.textContent=euro.format(skimSum/100);
 document.getElementById('total').textContent=euro.format((combined?tillSum+skimSum:total)/100);
 document.querySelectorAll('.account-tab').forEach(button=>{const active=button.dataset.account===activeAccount;button.classList.toggle('active',active);button.setAttribute('aria-current',active?'true':'false')});
}
function syncEditorViewport(){const view=window.visualViewport;if(!view)return;overlay.style.bottom=`${Math.max(0,window.innerHeight-view.height-view.offsetTop)}px`;overlay.querySelector('.sheet').style.maxHeight=`${Math.max(200,view.height-12)}px`}
function openEditor(item){selected=item;mode=item.activeMode;document.getElementById('edit-title').textContent=label(item.cents);overlay.hidden=false;document.body.style.overflow='hidden';showMode();syncEditorViewport();requestAnimationFrame(()=>{entry.focus({preventScroll:true});entry.select()})}
function chooseMode(key){if(key===mode)return;mode=key;showMode(true);entry.focus({preventScroll:true})}
function showMode(clear=false){
 const modes=document.getElementById('modes');modes.replaceChildren();
 for(const [key,name] of [['count','Quantity'],['amount','Amount'],...(selected.coin?[['rolls','Rolls']]:[])]){
  const btn=document.createElement('button');btn.type='button';btn.className='mode'+(mode===key?' active':'');btn.textContent=name;btn.addEventListener('click',()=>chooseMode(key));modes.append(btn);
 }
 entry.value=clear?'':mode==='rolls'?selected.rolls||'':mode==='count'&&selected.loose?selected.loose/selected.cents:mode==='amount'&&selected.loose?(selected.loose/100).toFixed(2):'';
 entry.inputMode=mode==='amount'?'decimal':'numeric';entry.placeholder=mode==='amount'?'0.00':'0';
 hint.classList.remove('error');hint.textContent=mode==='rolls'?`One roll: ${rollSizes[selected.cents]} coins = ${euro.format(rollSizes[selected.cents]*selected.cents/100)}.`:mode==='amount'?'Enter the amount for this denomination.':'Enter the quantity for this denomination.';
}
function save(){const raw=entry.value.trim().replace(/\s/g,'');let n;if(raw==='')n=0;else if(mode==='amount'&&/^\d+(?:[,.]\d{1,2})?$/.test(raw))n=Math.round(Number(raw.replace(',','.'))*100);else if(mode!=='amount'&&/^\d+$/.test(raw))n=Number(raw);else n=NaN;if(!Number.isSafeInteger(n)||n<0||(mode==='amount'&&n%selected.cents!==0)){hint.textContent='Please enter a valid value matching this denomination.';hint.classList.add('error');return}selected.loose=mode==='rolls'?0:mode==='count'?n*selected.cents:n;selected.rolls=mode==='rolls'?n:0;selected.kind=mode;selected.activeMode=mode;Object.assign(account(selected),{loose:selected.loose,rolls:selected.rolls,kind:selected.kind,activeMode:selected.activeMode});
 for(const item of items){
  if(item===selected||(mode==='rolls'&&!item.coin))continue;
  const empty=account(item);
  if(empty.loose!==0||empty.rolls!==0)continue;
  empty.kind=mode;empty.activeMode=mode;
  item.kind=mode;item.activeMode=mode;
 }
 preferredMode=mode;closeEditor();render()}
function closeEditor(){entry.blur();overlay.hidden=true;overlay.style.bottom='';document.body.style.overflow='';selected=null}
window.visualViewport?.addEventListener('resize',()=>{if(!overlay.hidden)syncEditorViewport()});
window.visualViewport?.addEventListener('scroll',()=>{if(!overlay.hidden)syncEditorViewport()});
entry.addEventListener('input',()=>{
 const original=entry.value;
 let cleaned;
 if(mode==='amount'){
  const numeric=original.replace(/[^\d,.]/g,'').replace(',','.');
  const separator=numeric.indexOf('.');
  cleaned=separator<0?numeric:numeric.slice(0,separator+1)+numeric.slice(separator+1).replace(/\./g,'').slice(0,2);
  if(cleaned.startsWith('.'))cleaned='0'+cleaned;
 }else cleaned=original.replace(/\D/g,'');
 if(cleaned.length>12)cleaned=cleaned.slice(0,12);
 if(entry.value!==cleaned)entry.value=cleaned;
 hint.classList.remove('error');
});
document.getElementById('cancel-edit').addEventListener('click',closeEditor);document.getElementById('save-edit').addEventListener('click',save);overlay.addEventListener('click',e=>{if(e.target===overlay)closeEditor()});document.addEventListener('keydown',e=>{if(!overlay.hidden&&e.key==='Escape')closeEditor();else if(!overlay.hidden&&e.key==='Enter')save()});document.querySelectorAll('.account-tab').forEach(button=>button.addEventListener('click',()=>changeAccount(button.dataset.account)));document.getElementById('reset').addEventListener('click',()=>{for(const item of items){for(const a of Object.values(item.accounts))Object.assign(a,{loose:0,rolls:0,kind:'count',activeMode:'count'});Object.assign(item,account(item))}preferredMode='count';render()});render();

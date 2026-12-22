'use strict';
let data = [], currentDay = 0, activeView = 'schedule', toastTimer;
const $=id=>document.getElementById(id);
const dayTabs=[...document.querySelectorAll('[data-day]')];
const navButtons=[...document.querySelectorAll('.nav-btn')];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderDay(index,focus=false){
 if(!data.length||index<0||index>=data.length)return;
 currentDay=index;const [date,weekday,title,rows]=data[index];
 dayTabs.forEach((el,i)=>{el.setAttribute('aria-selected',String(i===index));el.tabIndex=i===index?0:-1});
 $('day-panel').setAttribute('aria-labelledby','tab-'+index);
 $('day-kicker').textContent=date+' · '+weekday;$('day-title').textContent=title;$('day-count').textContent=rows.length+' 项安排';
 $('event-list').innerHTML=rows.map(([time,name,detail])=>'<div class="event"><time>'+esc(time)+'</time><h4>'+esc(name)+'</h4><p>'+esc(detail)+'</p></div>').join('');
 $('dining-note').hidden=index!==1;
 $('prev-day').disabled=index===0;$('next-day').disabled=index===data.length-1;
 if(focus)dayTabs[index].focus({preventScroll:true});
}
function showTab(view,scroll=true){
 if(!['schedule','guide','contacts'].includes(view))return;
 activeView=view;document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==view);
 navButtons.forEach(btn=>{const selected=btn.dataset.view===view;btn.classList.toggle('active',selected);if(selected)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')});
 if(scroll)$('main').scrollIntoView({behavior:'smooth',block:'start'});
}
dayTabs.forEach((el,i)=>{el.addEventListener('click',()=>renderDay(i));el.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%4;else if(e.key==='ArrowLeft')n=(i+3)%4;else if(e.key==='Home')n=0;else if(e.key==='End')n=3;else return;e.preventDefault();renderDay(n,true)})});
navButtons.forEach(btn=>btn.addEventListener('click',()=>showTab(btn.dataset.view)));
$('prev-day').addEventListener('click',()=>{renderDay(currentDay-1);dayTabs[currentDay].scrollIntoView({behavior:'smooth',block:'center'})});
$('next-day').addEventListener('click',()=>{renderDay(currentDay+1);dayTabs[currentDay].scrollIntoView({behavior:'smooth',block:'center'})});
function toast(msg){clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').classList.add('visible');toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2400)}
document.addEventListener('click',async e=>{const btn=e.target.closest('[data-copy]');if(!btn)return;try{await navigator.clipboard.writeText(btn.dataset.copy);toast('已复制')}catch{const box=document.createElement('textarea');box.value=btn.dataset.copy;box.style.position='fixed';box.style.opacity='0';document.body.append(box);box.select();let ok=document.execCommand('copy');box.remove();toast(ok?'已复制':'请长按正文复制')}});
fetch('./assets/schedule.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(rows=>{data=rows;renderDay(0)}).catch(()=>{$('event-list').innerHTML='<p class="notice">日程加载失败，请刷新页面后重试。</p>'});

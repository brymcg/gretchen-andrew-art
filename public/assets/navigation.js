/* One lightweight shared dropdown: desktop sections, mobile Menu+. */
(() => {
 const shell=document.getElementById('menuShell');
 const panel=document.getElementById('megaBackdrop');
 if(!shell||!panel)return;
 const header=document.querySelector('.site-header');
 const summary=shell.querySelector('summary');
 const triggers=[...header.querySelectorAll('[data-menu-trigger]')];
 const columns=[...panel.querySelectorAll('[data-menu-section]')];
 let opener=summary,section=null;
 const visible=node=>node.getClientRects().length>0;
 const position=()=>{
  const top=header.getBoundingClientRect().bottom;
  panel.style.top=top+'px';
  panel.querySelector('.mega').style.maxHeight='calc(100dvh - '+top+'px)';
 };
 const sync=()=>{
  document.body.classList.toggle('locked',shell.open);
  summary.setAttribute('aria-expanded',String(shell.open));
  triggers.forEach(t=>t.setAttribute('aria-expanded',String(shell.open&&section===t.dataset.menuTrigger)));
  columns.forEach(c=>c.classList.toggle('active',shell.open&&c.dataset.menuSection===section));
  panel.querySelector('.mega-top p').textContent=section?'Explore · '+section[0].toUpperCase()+section.slice(1):'Explore';
  if(shell.open)position();
 };
 const close=(restore=false)=>{
  shell.open=false;section=null;sync();
  if(restore&&visible(opener))opener.focus();
 };
 const open=(trigger)=>{
  opener=trigger;section=trigger.dataset.menuTrigger||null;shell.open=true;sync();
 };
 triggers.forEach(trigger=>{
  trigger.addEventListener('click',()=>{
   if(shell.open&&section===trigger.dataset.menuTrigger)close();else open(trigger);
  });
  trigger.addEventListener('keydown',event=>{
   if(event.key==='ArrowDown'){
    event.preventDefault();open(trigger);
    panel.querySelector('[data-menu-section="'+section+'"] a')?.focus();
   }
  });
 });
 summary.addEventListener('click',()=>{opener=summary;section=null;});
 shell.addEventListener('toggle',sync);
 document.getElementById('closeMenu').addEventListener('click',()=>close(true));
 panel.addEventListener('click',event=>{if(event.target===panel)close(true);});
 panel.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>close()));
 header.querySelector('.studio-utility')?.addEventListener('click',()=>close());
 document.addEventListener('keydown',event=>{
  if(!shell.open)return;
  if(event.key==='Escape'){event.preventDefault();close(true);}
  if(event.key==='Tab'){
   const nodes=[...header.querySelectorAll('button,a,summary,input')].filter(visible);
   const first=nodes[0],last=nodes.at(-1);
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
 });
 const mobile=matchMedia('(max-width:950px)');
 mobile.addEventListener('change',()=>close());
 window.addEventListener('resize',()=>{if(shell.open)position();});
 sync();
})();

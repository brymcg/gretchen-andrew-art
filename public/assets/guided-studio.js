(()=>{
const video=document.querySelector('#guided-film');if(!video)return;
const gate=document.querySelector('#studio-entry'),form=document.querySelector('#studio-admission'),story=document.querySelector('#guided-story'),controls=document.querySelector('#guided-controls'),pause=document.querySelector('#studio-pause'),sound=document.querySelector('#studio-sound'),progress=document.querySelector('#visit-progress'),status=document.querySelector('#studio-player-status');
const skipEmail=document.querySelector('#studio-skip-email'),prev=document.querySelector('#studio-prev'),next=document.querySelector('#studio-next'),finale=document.querySelector('#studio-finale'),back=document.querySelector('#studio-back');
let scenes=[],sceneIndex=0,elapsed=0,last=0,active=false,paused=false,loading=false,muted=true,advanceAfter=0;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)video.pause();else video.play().catch(()=>{});
const sequenceReady=fetch('/assets/studio-scenes.json').then(r=>{if(!r.ok)throw Error('visit');return r.json()});
const ready=Promise.all([sequenceReady,fetch('/assets/signup-config.json').then(r=>{if(!r.ok)throw Error('config');return r.json()})]);
// Attach a rejection handler immediately; errors are presented when admission is attempted.
ready.catch(()=>{});
function beginVisit(sequence){scenes=sequence;gate.hidden=true;story.hidden=false;controls.hidden=false;active=true;paused=false;sceneIndex=0;displayScene();pause.focus();}
skipEmail?.addEventListener('click',async()=>{
 const button=form.querySelector('button[type=submit]'),message=document.querySelector('#studio-admission-status');skipEmail.disabled=true;button.disabled=true;message.textContent='Opening the studio…';
 try{beginVisit(await sequenceReady)}catch(error){message.textContent='The studio could not load. Please try again.'}
 finally{skipEmail.disabled=false;button.disabled=false}
});
function goTo(i){if(!scenes.length)return;if(i>=scenes.length){finish();return}sceneIndex=Math.max(0,i);if(!active){active=true;finale.hidden=true;story.hidden=false;controls.hidden=false}paused=false;pause.textContent='Pause visit';displayScene()}
function updateNav(){prev.disabled=sceneIndex===0;next.innerHTML=sceneIndex===scenes.length-1?'Finish <span aria-hidden="true">→</span>':'Next <span aria-hidden="true">→</span>';next.setAttribute('aria-label',sceneIndex===scenes.length-1?'Finish the visit':'Next chapter');status.textContent='Chapter '+(sceneIndex+1)+' of '+scenes.length}
function displayScene(){
 const s=scenes[sceneIndex];elapsed=0;last=0;loading=true;status.textContent='';
 document.querySelector('#scene-title').textContent=s.title;document.querySelector('#scene-heading').textContent=s.heading;
 // The rich copy is curated local content generated from the original studio chapters.
 document.querySelector('#scene-copy').innerHTML=s.html;story.scrollTop=0;updateNav();progress.value=sceneIndex/scenes.length;
 advanceAfter=Math.max(s.duration/(s.rate||1),(s.text.split(/\s+/).length+s.heading.split(/\s+/).length)/2.5+8,22);
 video.loop=false;video.src=s.src;video.poster=s.poster;video.playbackRate=s.rate||1;video.muted=muted;video.load();
 video.play().catch(e=>{if(e&&e.name==='AbortError')return;paused=true;pause.textContent='Resume visit';status.textContent='Press Resume visit to continue.'});
}
function finish(){active=false;video.pause();story.hidden=true;controls.hidden=true;finale.hidden=false;finale.focus();}
prev.addEventListener('click',()=>goTo(sceneIndex-1));next.addEventListener('click',()=>goTo(sceneIndex+1));back.addEventListener('click',()=>{goTo(scenes.length-1);prev.focus()});
document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;if(active&&e.key==='ArrowRight'){e.preventDefault();goTo(sceneIndex+1)}else if(active&&e.key==='ArrowLeft'&&sceneIndex>0){e.preventDefault();goTo(sceneIndex-1)}else if(!active&&!finale.hidden&&e.key==='ArrowLeft'){e.preventDefault();goTo(scenes.length-1)}});
video.addEventListener('playing',()=>{loading=false});
video.addEventListener('waiting',()=>{if(active)loading=true});
video.addEventListener('ended',()=>{loading=false});
video.addEventListener('error',()=>{if(active){paused=true;loading=false;pause.textContent='Retry film';status.textContent='This film could not load. Please retry to continue the visit.'}});
form.addEventListener('submit',async event=>{
 event.preventDefault();if(!form.reportValidity())return;
 const button=form.querySelector('button'),message=document.querySelector('#studio-admission-status');button.disabled=true;button.setAttribute('aria-busy','true');message.textContent='Opening the studio…';
 if(skipEmail)skipEmail.disabled=true;
 try{
  const [sequence,c]=await ready;scenes=sequence;
  const data={fields:[{objectTypeId:'0-1',name:'email',value:form.elements.email.value.trim()}],context:{pageUri:location.href.split('#')[0],pageName:'Guided studio visit — Gretchen Andrew'},legalConsentOptions:{consent:{consentToProcess:true,text:'By entering, I agree that Gretchen Andrew may store and process my email address to manage access to the guided studio visit.',communications:[{value:false,subscriptionTypeId:c.subscriptionTypeId,text:c.consentText}]}}};
  const response=await fetch('https://api.hsforms.com/submissions/v3/integration/submit/'+c.portalId+'/'+c.formId,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('admission');
  form.reset();beginVisit(sequence);
 }catch(error){message.textContent='We couldn’t confirm your entry. Please check your email and try again.'}
 finally{button.disabled=false;button.removeAttribute('aria-busy');if(skipEmail)skipEmail.disabled=false}
});
pause.addEventListener('click',()=>{
 if(video.error){video.load();paused=false;video.play().catch(()=>{paused=true});pause.textContent='Pause visit';return}
 paused=!paused;pause.textContent=paused?'Resume visit':'Pause visit';last=0;
 if(paused)video.pause();else if(!video.ended)video.play().catch(()=>{paused=true;pause.textContent='Resume visit'});
});
sound.addEventListener('click',()=>{muted=!muted;video.muted=muted;sound.textContent=muted?'Sound off':'Sound on';sound.setAttribute('aria-pressed',String(!muted))});
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden&&active&&!paused){paused=true;video.pause();pause.textContent='Resume visit'}});
function tick(now){
 if(active&&!paused&&!document.hidden&&!loading){if(last)elapsed+=Math.min((now-last)/1000,.25);last=now;progress.value=(sceneIndex+Math.min(elapsed/advanceAfter,1))/scenes.length;
  if(elapsed>=advanceAfter){sceneIndex++;if(sceneIndex>=scenes.length)finish();else displayScene()}
 }else last=0;
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();

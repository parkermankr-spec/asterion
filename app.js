const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const bgm=$('#bgm');bgm.volume=.38;bgm.loop=true;bgm.autoplay=true;bgm.preload='auto';
let playing=false,wantMusic=true,musicPending=false,musicBlocked=false,musicHold=false;
function syncAudio(){
 playing=!bgm.paused&&!bgm.ended;
 $('#sound span').textContent=playing?'ON':wantMusic&&!musicHold?(musicBlocked?'AUTO':'…'):'OFF';
 $('#sound').setAttribute('aria-label',playing?'음악 끄기':wantMusic?'음악 자동 재생 대기 중, 화면을 터치하면 재생':'음악 켜기');
 $('#sound').setAttribute('aria-pressed',String(playing));
}
function startAudio(){
 if(!wantMusic||musicHold||document.hidden||!bgm.paused||musicPending)return;
 musicPending=true;
 let result;try{result=bgm.play()}catch(e){musicPending=false;musicBlocked=true;syncAudio();return}
 Promise.resolve(result).then(()=>{musicBlocked=false;if(!wantMusic||musicHold)bgm.pause()}).catch(()=>{musicBlocked=true}).finally(()=>{musicPending=false;syncAudio()});
}
function audio(on){
 wantMusic=on;bgm.autoplay=on&&!musicHold;
 if(on){musicBlocked=false;startAudio()}else bgm.pause();
 syncAudio();
}
$('#sound').onclick=()=>audio(bgm.paused&&!musicPending);
function autoGesture(e){
 if(e.target.closest?.('#sound, [data-pv], video'))return;
 if(wantMusic&&!musicHold&&bgm.paused)startAudio();
}
['pointerdown','touchend','click','keydown'].forEach(e=>document.addEventListener(e,autoGesture,{capture:true,passive:true}));
bgm.addEventListener('play',syncAudio);bgm.addEventListener('pause',syncAudio);bgm.addEventListener('ended',syncAudio);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wantMusic)startAudio()});
addEventListener('pageshow',()=>{if(wantMusic)startAudio()});
syncAudio();startAudio();
function enter(on){audio(on);$('#intro').classList.add('gone');setTimeout(()=>$('#intro').remove(),800);document.body.style.overflow=''}
document.body.style.overflow='hidden';$('#enter').onclick=()=>enter(true);$('#silent').onclick=()=>enter(false);
const modal=$('#modal'),body=$('#modalBody');let resume=false;
function openModal(){modal.showModal();document.body.style.overflow='hidden'}
function cleanup(){musicHold=false;if(resume){bgm.autoplay=wantMusic;if(wantMusic)startAudio();resume=false}syncAudio();body.replaceChildren();document.body.style.overflow=''}
modal.addEventListener('close',cleanup);modal.querySelector('.close').onclick=()=>modal.close();modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
function showPerson(p){body.innerHTML='<div class="profile-modal"><img alt=""><div class="bio"><p class="eyebrow">ACADEMY REGISTRY</p><h2></h2><p class="meta"></p><p class="rank"></p><p class="quote"></p><p class="description"></p></div></div>';body.querySelector('img').src=p.image;body.querySelector('img').alt=p.name;body.querySelector('h2').textContent=p.name;body.querySelector('.meta').textContent=p.meta;body.querySelector('.rank').textContent=p.rank;body.querySelector('.quote').textContent=p.quote;body.querySelector('.description').textContent=p.desc;openModal()}
function renderPeople(filter){$('#peopleGrid').replaceChildren();PEOPLE.filter(p=>filter==='all'||(filter==='fresh'&&p.meta.includes('1학년'))||(filter==='senior'&&/[23]학년/.test(p.meta))||(filter==='prof'&&p.meta.includes('교수'))).forEach(p=>{const b=document.createElement('button');b.className='person';const img=document.createElement('img');img.src=p.image;img.alt=p.name;img.loading='lazy';const meta=document.createElement('div');meta.className='person-meta';const strong=document.createElement('strong');strong.textContent=p.name;const small=document.createElement('small');small.textContent=p.meta;const span=document.createElement('span');span.textContent='프로필 열람';meta.append(strong,small,span);b.append(img,meta);b.onclick=()=>showPerson(p);$('#peopleGrid').append(b)})}
renderPeople('all');$$('#filters button').forEach(b=>b.onclick=()=>{$$('#filters button').forEach(x=>x.classList.toggle('active',x===b));renderPeople(b.dataset.filter)});
function month(n){$$('#months button').forEach(x=>x.classList.toggle('active',x.dataset.month===n));const s=$('#schedule');s.replaceChildren();const lines=SCHEDULE[n]||['방학 · 개인 연구, 자유훈련 및 휴식'];lines.forEach(line=>{const m=line.match(/^(\d+\/\d+(?:[~～-]\d+)?)[\s　]+(.*)/);const row=document.createElement('div');const date=document.createElement('b');date.textContent=m?m[1]:n+'월';const content=document.createElement('span');content.textContent=m?m[2]:line;row.append(date,content);s.append(row)})}
for(let i=3;i<=12;i++){const b=document.createElement('button');b.textContent=i+'월';b.dataset.month=String(i);b.onclick=()=>month(String(i));$('#months').append(b)}[1,2].forEach(i=>{const b=document.createElement('button');b.textContent=i+'월';b.dataset.month=String(i);b.onclick=()=>month(String(i));$('#months').append(b)});month('3');
const facilities=[['중앙본관','공통 강의실, 교수실, 행정실이 모여 있는 학교의 중심.'],['서편 대련장','무기고와 실내 대련장에서 검술과 무기술을 연습한다.'],['동편 실습장','방호 결계가 설치된 마법 실습장과 연구실.'],['대도서관','수많은 교재와 연구 기록을 보관하며 북쪽 회랑으로 기숙사와 연결된다.'],['기숙사','신입생 개인실과 벽난로, 체스판이 놓인 공용 라운지.'],['야외 훈련장','남문 너머의 숲과 교육용 미궁. 지정 인솔자와 실습한다.']];
function facility(i){$$('#facilityButtons button').forEach((b,k)=>b.classList.toggle('active',k===i));$('#campusDetail').innerHTML='<p class="eyebrow">CAMPUS GUIDE</p><h3></h3><p></p>';$('#campusDetail h3').textContent=facilities[i][0];$('#campusDetail p:last-child').textContent=facilities[i][1]}
facilities.forEach((f,i)=>{const b=document.createElement('button');b.textContent=f[0];b.onclick=()=>facility(i);$('#facilityButtons').append(b)});facility(0);
const gallery=[['event-06','빗속의 반쪽 우산'],['event-07','패배 뒤의 약속'],['event-09','은꼬리의 첫걸음']];$$('[data-gallery]').forEach(b=>b.onclick=()=>{const [img,title]=gallery[Number(b.dataset.gallery)];body.innerHTML='<div class="gallery-modal"><img alt=""><h3></h3></div>';body.querySelector('img').src=''+img+'.webp';body.querySelector('img').alt=title;body.querySelector('h3').textContent=title;openModal()});
$$('[data-pv]').forEach(b=>b.onclick=()=>{resume=wantMusic;musicHold=true;bgm.autoplay=false;bgm.pause();syncAudio();body.innerHTML='<div class="video-wrap"><p class="eyebrow">ASTERION · MAIN PV</p><h3>제국의 봄 · Motion PV</h3><video controls playsinline autoplay poster="entrance-01.webp" src="pv-v2.mp4"></video></div>';openModal()});
let record='';$('#admissionForm').onsubmit=e=>{e.preventDefault();const name=$('#name').value.trim();if(!name)return;const dept=new FormData(e.target).get('dept');record='이름: '+name+'\n희망 학부: '+dept;$('#greeting').textContent=name+' 님, '+dept+' 입학 기록을 작성했습니다. 이제 아스테리온에서 당신의 이야기를 시작하세요.';$('#admissionForm').hidden=true;$('#registered').hidden=false};$('#reset').onclick=()=>{$('#registered').hidden=true;$('#admissionForm').hidden=false;record=''};$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(record);$('#copy').textContent='복사 완료'}catch{$('#copy').textContent='복사가 제한되었습니다. 이름과 학부를 직접 입력하세요.'}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!reduce){const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');obs.unobserve(e.target)}}),{threshold:.07});$$('.section .heading,.feature,.departments,.world-grid,.campus,.gallery').forEach(el=>{el.classList.add('reveal');obs.observe(el)});const c=$('#spark'),ctx=c.getContext('2d');let w,h,pts=[];function resize(){w=c.width=innerWidth;h=c.height=innerHeight;pts=Array.from({length:35},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.6+.5,v:Math.random()*.35+.1,a:Math.random()*.55+.15}))}resize();addEventListener('resize',resize);function frame(){ctx.clearRect(0,0,w,h);if(!document.hidden)pts.forEach(p=>{p.y-=p.v;p.x+=.1;if(p.y<0)p.y=h;if(p.x>w)p.x=0;ctx.fillStyle='rgba(230,202,134,'+p.a+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()});requestAnimationFrame(frame)}frame()}

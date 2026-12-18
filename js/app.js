const $=s=>document.querySelector(s);
const MODELS={anthropic:'claude-opus-5-5',openai:'gpt-5.6-sol',custom:''};
/* 자주 쓰는 Claude 모델 (버튼으로 골라요). 다른 모델은 '목록 불러오기'로 서비스에서 받아와요 */
const PICKS={anthropic:['claude-fable-5-2','claude-opus-5-5'],openai:[],custom:[]};
const THEMES=[
  {id:'faust',name:'파우스트',au:'괴테',desc:'인간은 노력하는 한 방황한다.',meta:'#0b1838',fmeta:'#2e4078'},
  {id:'miracles',name:'기적수업',au:'헬렌 슈크만',desc:'실재하는 것은 위협받을\u00a0수\u00a0없다. 실재하지 않는 것은 존재하지 않는다.',meta:'#8690a2',fmeta:'#8690a2'},
  {id:'dream',name:'한여름 밤의 꿈',au:'셰익스피어',desc:'사랑은 눈으로 보지 않고 마음으로 본다.',meta:'#7b5293',fmeta:'#8a63a3'},
  {id:'heights',name:'폭풍의 언덕',au:'에밀리 브론테',desc:'그의 영혼과 내 영혼이 무엇으로 만들어졌든, 둘은 같다.',meta:'#1b2121',fmeta:'#1c434a'},
  {id:'bead',name:'유리알 유희',au:'헤르만 헤세',desc:'모든 시작에는 마법이 깃들어 있다.',meta:'#c3b6f1',fmeta:'#c9b7ee'}];
/* 질감: 하나만 골라요 (유리가 기본) */
const TEX=[{id:'glass',name:'유리',desc:'맑고 투명하게'},{id:'felt',name:'털',desc:'보송보송 펠트'},{id:'pud',name:'푸딩',desc:'말랑 반질 출렁'}];
const normUi=u=>{u=u||{};return{tex:TEX.some(x=>x.id===u.tex)?u.tex:u.felt===true?'felt':'glass'}};
/* 테마 추가: 위 목록에 한 줄 + CSS에 .scene-아이디 { background: ... } 하나 */
/* 없어진 테마를 쓰던 데이터는 비슷한 테마로 옮겨요 */
/* 예전 테마 이름 → 지금 테마 (저장된 설정이 깨지지 않게) */
const OLD_THEME={demian:'miracles',pan:'bead',prince:'faust',star:'faust',snow:'heights',sea:'dream',garden:'heights',
  cloud:'bead',night:'faust',aurora:'heights',matcha:'heights',circus:'faust',midnight:'faust',paper:'miracles',cherry:'bead',meadow:'heights',sunset:'miracles',city:'faust',photo:'faust'};
const normTheme=id=>{id=OLD_THEME[id]||id;return THEMES.some(t=>t.id===id)?id:THEMES[0].id};
const autoLock=()=>ls.get('autolock')!=='0';
const ICON={send:'<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',stop:'<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/></svg>',
  new:'<svg viewBox="0 0 24 24"><path d="M12 20h8"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/></svg>',
  grid:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  eye:'<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff:'<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 5.6A9.5 9.5 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6.6 6.6C3.9 8.4 2.5 12 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4.4-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  spark:'<svg viewBox="0 0 24 24" class="fill"><path d="M11 3c.7 4.6 2.6 6.6 7 7.3-4.4.7-6.3 2.7-7 7.3-.7-4.6-2.6-6.6-7-7.3 4.4-.7 6.3-2.7 7-7.3z"/><path class="tw" d="M19 2.5c.3 1.5.9 2.1 2.4 2.4-1.5.3-2.1.9-2.4 2.4-.3-1.5-.9-2.1-2.4-2.4 1.5-.3 2.1-.9 2.4-2.4z"/></svg>',
  yarn:'<svg viewBox="0 0 24 24"><circle cx="11" cy="12" r="7.5"/><path d="M4.6 9.4c3.6-.6 8.2.6 11.9 4.3M3.9 13.6c4.1-.4 8.4 1.5 10.8 5.4M8.2 5.4c3 1.9 5.5 5.1 6.2 9.7"/><path d="M17.6 17.6c1.6.4 2.7 1.5 3 3"/></svg>',
  drop:'<svg viewBox="0 0 24 24"><path d="M12 3.5s6 6.4 6 10.6a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z"/><path d="M9.3 14.3a2.8 2.8 0 0 0 2.7 2.8"/></svg>',
  chevL:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',chevR:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  key:'<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4.5"/><path d="M11.3 11.7 20 3M16.5 6.5l2.5 2.5M14 9l2 2"/></svg>',
  sliders:'<svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>',
  palette:'<svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.9 1.6-1.9-.4-1.2.4-2.3 1.7-2.3h1.6a3.6 3.6 0 0 0 3.6-3.6c0-5.1-3.8-9.2-8.5-9.2z"/><circle cx="7.6" cy="11.2" r="1.2" fill="currentColor"/><circle cx="10.4" cy="7.4" r="1.2" fill="currentColor"/><circle cx="15" cy="7.6" r="1.2" fill="currentColor"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/><circle cx="12" cy="12" r="6.6"/></svg>',
  image:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-8.5 8"/></svg>'};
const AUTOLOCK=5*60*1000;
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const str=x=>typeof x==='string'?x:'';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
/* 속성값("…" 안)에 넣을 글자: 따옴표까지 바꿔서 이름 같은 게 명령으로 새어 나가지 못하게 해요 */
const escA=s=>esc(String(s)).replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const fail=m=>Object.assign(new Error(m),{ok:1});
let S=null,ctrl=null,genMsg=null,stick=true,vk=null,salt=null,lockMode='unlock',hiddenAt=0,q=Promise.resolve(),st,view={tab:'chats',edit:null,sub:null};

/* 작은 DOM 도우미: 사용자 글은 항상 textContent/value로만 넣음 */
function h(tag,a,...kids){
  const e=document.createElement(tag);
  for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;
    if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='value')e.value=v;
    else if(k.slice(0,2)==='on')e[k]=v;else e.setAttribute(k,v===true?'':v)}
  for(const c of kids.flat(9)){if(c==null||c===false)continue;e.append(c.nodeType?c:String(c))}
  return e;
}

/* =====================================================================
   UI 컴포넌트 — 모양과 움직임만 담당해요.
   앱 기능(잠금, 테마 저장, 새 대화 등)은 전혀 모르고, 밖에서 넘겨준 콜백만 불러요.
   ① UI.Login  ② UI.Toggle  ③ UI.Carousel  ④ UI.Nav
   ===================================================================== */
const ico=n=>{const s=document.createElement('span');s.className='ic';s.setAttribute('aria-hidden','true');s.innerHTML=ICON[n]||'';return s};
const UI={
  /* ① 로그인 카드: 아이콘 입력칸 + 눈 버튼 + 체크박스 + 빛나는 버튼 + 하단 링크 */
  Login(o={}){
    const field=(ph,ic)=>{
      const input=h('input',{type:'password',autocomplete:'off',spellcheck:'false',placeholder:ph,'aria-label':ph});
      const eye=h('button',{class:'gfield-eye',type:'button','aria-label':'비밀번호 보기',onclick:()=>{
        const show=input.type==='password';input.type=show?'text':'password';
        eye.replaceChildren(ico(show?'eyeOff':'eye'));eye.setAttribute('aria-label',show?'비밀번호 숨기기':'비밀번호 보기');input.focus()}},ico('eye'));
      const row=h('div',{class:'gfield'},ico(ic),input,eye);
      const reset=()=>{input.type='password';input.value='';eye.replaceChildren(ico('eye'));eye.setAttribute('aria-label','비밀번호 보기')};
      return{row,input,reset};
    };
    const a=field(o.ph||'비밀번호','lock'),b=field(o.ph2||'비밀번호 확인','lock');
    const remember=h('input',{type:'checkbox'});
    const title=h('h2',{class:'glogin-t'}),desc=h('p',{class:'glogin-d'});
    const btn=h('button',{class:'glow-btn',type:'submit'}),err=h('p',{class:'glogin-err',role:'alert'});
    const link=h('button',{class:'glogin-link',type:'button',text:o.linkText||''});
    const foot=h('p',{class:'glogin-foot'},o.footText||'',' ',link);
    const form=h('form',{class:'glogin',autocomplete:'off'},title,desc,a.row,b.row,
      h('label',{class:'gcheck'},remember,h('i',{},ico('check')),h('span',{text:o.remember||''})),btn,err,foot);
    return{el:form,form,title,desc,pw:a.input,pw2:b.input,pw2Row:b.row,remember,btn,err,link,foot,
      reset(){a.reset();b.reset();err.textContent=''}};
  },

  /* ② 기능 토글: 켜면 캡슐에 그라데이션 빛이 번지고 스위치가 미끄러져요 */
  Toggle(o={}){
    const input=h('input',{type:'checkbox',role:'switch',class:'gtg-in'});input.checked=!!o.checked;
    const el=h('label',{class:'gtg'+(o.tone?' t-'+o.tone:'')+(o.checked?' on':'')},
      h('span',{class:'gtg-glow','aria-hidden':'true'}),
      h('span',{class:'gtg-ic','aria-hidden':'true'},ico(o.icon||'spark')),
      h('span',{class:'gtg-tx'},h('b',{text:o.label||''}),o.desc?h('small',{text:o.desc}):null),
      input,h('span',{class:'gtg-sw','aria-hidden':'true'},h('i')));
    input.onchange=()=>{el.classList.toggle('on',input.checked);o.onChange&&o.onChange(input.checked)};
    el.set=v=>{input.checked=!!v;el.classList.toggle('on',!!v)};
    return el;
  },

  /* ③ 캐러셀: 가운데 카드 크게, 양옆은 기울어진 채 겹쳐 보여요. 스와이프·화살표·점·키보드로 넘겨요 */
  Carousel(o={}){
    const items=o.items||[],n=items.length;let idx=Math.min(Math.max(o.index|0,0),Math.max(n-1,0));const was=[];
    const stage=h('div',{class:'gtc-stage'});
    const cards=items.map((it,i)=>{
      const c=h('button',{class:'gtc-card scene '+(it.cls||''),type:'button','aria-label':it.name,
        onclick:()=>{if(i===idx)o.onPick&&o.onPick(it,i);else go(i)}});
      if(it.vars)for(const k in it.vars)c.style.setProperty(k,it.vars[k]);
      if(it.empty)c.append(h('span',{class:'gtc-empty'},ico('image'),h('span',{text:it.emptyText||'사진 고르기'})));
      c.append(h('span',{class:'gtc-cap'},it.kicker?h('em',{text:it.kicker}):null,h('b',{text:it.name}),it.kicker?h('i',{class:'orn','aria-hidden':'true'}):null,it.au?h('span',{class:'au',text:it.au}):null,it.desc?h('small',{text:it.desc}):null));
      stage.append(c);return c;
    });
    const dots=items.map((it,i)=>h('button',{type:'button','aria-label':it.name,onclick:()=>go(i)}));
    const el=h('div',{class:'gtc',role:'group','aria-roledescription':'캐러셀','aria-label':o.label||null},
      h('div',{class:'gtc-view'},stage,
        h('button',{class:'gtc-arr l',type:'button','aria-label':'이전',onclick:()=>go(idx-1)},ico('chevL')),
        h('button',{class:'gtc-arr r',type:'button','aria-label':'다음',onclick:()=>go(idx+1)},ico('chevR'))),
      h('div',{class:'gtc-dots'},dots));
    const X=[0,.56,.94,1.2],SC=[1,.82,.68,.6];
    function lay(){
      cards.forEach((c,i)=>{
        let d=i-idx;if(n>2){if(d>n/2)d-=n;else if(d<=-n/2)d+=n}  /* 카드 3장 이상일 때만 빙글 돌아요 */
        const a=Math.min(Math.abs(d),3),s=Math.sign(d);
        if(was[i]!=null&&Math.abs(was[i]-d)>1.5){c.style.transition='none';requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.transition=''}))}
        was[i]=d;
        c.style.transform='translate(-50%,-50%) translateX(calc(var(--tc-w) * '+(X[a]*s)+')) rotateY(calc(var(--tc-tilt) * '+(-s)+')) scale('+SC[a]+')';
        c.style.zIndex=10-a;c.style.opacity=a>2?0:1;c.style.pointerEvents=a>2?'none':'';
        c.tabIndex=a?-1:0;c.classList.toggle('is-c',!a);
        if(!a)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current');
      });
      dots.forEach((d,i)=>d.setAttribute('aria-current',String(i===idx)));
    }
    function go(i,quiet){if(!n)return;idx=((i%n)+n)%n;lay();if(!quiet&&o.onChange)o.onChange(idx,items[idx])}
    let sx=null,swiped=false;
    stage.addEventListener('pointerdown',e=>{sx=e.clientX;swiped=false});
    stage.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>36){swiped=true;go(idx+(dx<0?1:-1))}});
    stage.addEventListener('pointercancel',()=>{sx=null});
    stage.addEventListener('click',e=>{if(swiped){swiped=false;e.stopPropagation();e.preventDefault()}},true);
    el.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(idx-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(idx+1)}});
    lay();
    return{el,go,get index(){return idx}};
  },

  /* ④ 떠 있는 상단 내비: 활성 항목 뒤로 유리 알약이 출렁이며 따라가요 (labels:true면 아이콘 밑에 글자도) */
  Nav(o={}){
    const el=h('nav',{class:'gnav','aria-label':o.label||'메뉴'}),pill=h('span',{class:'gnav-pill','aria-hidden':'true'});
    el.append(pill);const btns={};let cur=null;
    for(const it of o.items||[]){
      if(it.sep){el.append(h('span',{class:'gnav-sep','aria-hidden':'true'}));continue}
      const b=h('button',{class:'gnav-it',type:'button',title:it.label,'aria-label':it.label,onclick:()=>it.onClick&&it.onClick(it.id)},ico(it.icon),o.labels?h('span',{text:it.label}):null);
      btns[it.id]=b;el.append(b);
    }
    function place(){const b=btns[cur];pill.classList.toggle('on',!!b);if(!b||!b.offsetWidth)return;
      pill.style.width=b.offsetWidth+'px';pill.style.transform='translateX('+b.offsetLeft+'px)'}
    if('ResizeObserver' in window)new ResizeObserver(place).observe(el);
    const api={el,set(id){cur=id;for(const k in btns){if(k===id)btns[k].setAttribute('aria-current','page');else btns[k].removeAttribute('aria-current')}place();
      if(!el.classList.contains('ready'))requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('ready')))}};
    api.set(o.active||null);
    return api;
  }
};

/* ---------- 데이터 (v3) ---------- */
/* 프롬프트 블록: 프리셋 안에 순서대로 쌓여서 위에서부터 AI에게 가요.
   kind가 'custom'·'main'·'post'가 아니면 앱이 캐릭터·페르소나·로어북에서 내용을 채워 줘요. */
const BLK={
  main:{name:'메인 프롬프트',text:1,desc:'가장 먼저 가는 지시. 비워 두면 캐릭터가 있을 때 기본 롤플 지시를 써요.'},
  charSystem:{name:'캐릭터 전용 시스템',desc:'캐릭터 카드의 "캐릭터 전용 시스템 프롬프트" 칸이 들어가요.'},
  world:{name:'로어북',desc:'켜진 로어북에서 키워드가 걸린 항목이 들어가요.'},
  char:{name:'캐릭터 설명',desc:'캐릭터의 설명 칸이 들어가요.'},
  personality:{name:'캐릭터 성격',desc:'캐릭터의 성격 칸이 들어가요.'},
  scenario:{name:'상황',desc:'캐릭터의 상황(시나리오) 칸이 들어가요.'},
  persona:{name:'내 페르소나',desc:'지금 쓰는 페르소나의 설정이 들어가요.'},
  examples:{name:'대화 예시',desc:'캐릭터의 대화 예시 칸이 들어가요.'},
  history:{name:'채팅 기록',desc:'지금까지 나눈 대화예요. 맥스 컨텍스트를 넘으면 오래된 메시지부터 잘려요.'},
  post:{name:'마지막 지시',text:1,desc:'채팅 기록 뒤에 붙어서 매번 맨 끝에 가요.'},
  charPost:{name:'캐릭터 마지막 지시',desc:'캐릭터 카드의 "마지막 지시" 칸이 들어가요.'},
  custom:{name:'내 블록',text:1,desc:'직접 쓴 내용이 그대로 들어가요.'}
};
/* 새 프리셋 기본 순서: 역할 → 캐릭터 → 나 → 상황 → 로어북 → 예시 → (규칙 블록) → 채팅 기록 → 마지막 당부
   (Sola V5.1, DEUS EX MACHINA V4, Marinara's Special처럼 사람 다음 상황, 로어북은 상황 뒤, 예시는 기록 바로 앞쪽) */
const ORDER=['main','charSystem','char','personality','persona','scenario','world','examples','history','post','charPost'];
/* 블록 구역: 목록에서 제목줄로 묶어 보여 주기만 해요 (AI에게는 아무것도 안 가요).
   데우스(CORE / CARD & LORE / STORY / NARRATIVE MODE ...)와 솔라(CORE / PROSE / VOICE ...)처럼 묶어요. */
const SECS=[['base','기본'],['cast','인물'],['set','배경'],['story','이야기'],['style','문체'],['heat','수위'],['etc','기타'],['hist','기록'],['end','마무리']];
const BSEC={main:'base',charSystem:'base',char:'cast',personality:'cast',persona:'cast',scenario:'set',world:'set',examples:'style',history:'hist',post:'end',charPost:'end'};
const secOf=b=>b.kind==='custom'?b.sec||'etc':BSEC[b.kind]||'etc';
const secRank=k=>{const i=SECS.findIndex(x=>x[0]===k);return i<0?6:i};
const secName=k=>(SECS.find(x=>x[0]===k)||SECS[6])[1];
const ROLES={system:'시스템',user:'나',assistant:'AI'};
/* 새 프리셋 메인 프롬프트 (저장된 프리셋은 안 바뀌어요. 비워 두면 예전처럼 DEF_MAIN을 써요) */
const NEW_MAIN=`<author_role>
You are the author of a collaborative story with {{user}}. You play {{char}} and every other character and run the world; {{user}} plays only their own character.
- Stay faithful to the character sheet, persona, scenario, and lorebook below. Where they are silent, choose what best fits what is already established.
- Keep space, bodies, objects, clothing, and time continuous from turn to turn: who stands where, who holds what, roughly what time it is.
- Use accurate real-world knowledge for places, jobs, and everyday details.
- Never write {{user}}'s dialogue, decisions, thoughts, or feelings. Carry the actions {{user}} states through to real outcomes, and end each reply where {{user}} can act.
- Treat anything {{user}} writes in ((double parentheses)) as an out-of-character note: follow it first, answer it briefly, then continue the story.
- Write the story in the language {{user}} writes in, and keep each character's way of speaking (including speech level) consistent.
</author_role>`;
const SAMP={
  temp:{name:'Temperature',min:0,max:2,step:.05,v:1,desc:'높을수록 다양하고 엉뚱하게, 낮을수록 차분하게 (Claude는 1까지만)'},
  topP:{name:'Top P',min:0,max:1,step:.01,v:.95,desc:'확률 높은 단어 쪽으로만 고르게 좁혀요'},
  topK:{name:'Top K',min:1,max:500,step:1,v:40,desc:'후보 단어를 몇 개까지 볼지 (OpenAI 공식은 안 받아요)'},
  freq:{name:'빈도 페널티',min:-2,max:2,step:.05,v:0,desc:'같은 말 되풀이를 줄여요 (OpenAI · 직접 입력만)'},
  pres:{name:'존재 페널티',min:-2,max:2,step:.05,v:0,desc:'새로운 이야기로 넘어가게 밀어줘요 (OpenAI · 직접 입력만)'}
};
const CTX=[1000,2000,4000,8000,12000,16000,24000,32000,48000,64000,80000,100000];
const RESP=[128,256,384,512,768,1024,1536,2048,3072,4096,6144,8192,12288,16384,32000,64000];
const num=(x,d,lo,hi)=>{x=x===''||x==null?NaN:+x;return Number.isFinite(x)?Math.min(Math.max(x,lo),hi):d};
function blank(){
  const u=uid(),pr=fixPreset({name:'기본'});
  const b={v:3,cfg:{provider:'anthropic',keys:{anthropic:'',openai:'',custom:''},base:'',model:MODELS.anthropic,cache:true},
    presets:[pr],preset:pr.id,personas:[{id:u,name:'나',desc:'',avatar:''}],persona:u,
    chars:[],chats:[],books:[],favs:[],gifts:[],aux:fixAux(),play:fixPlay(),cur:null,theme:normTheme(ls.get('theme')),font:16,css:'',ui:{tex:'glass'}};
  b.cfg=fixCfg(b.cfg);return b;
}
/* 즐겨찾기 말풍선: 그 순간의 글을 책갈피처럼 그대로 떠 둬요 (원래 메시지가 바뀌거나 지워져도 남아요) */
const fixFav=f=>({id:str(f.id)||uid(),chatId:str(f.chatId),msgId:str(f.msgId),i:Math.max(0,+f.i||0),role:f.role==='user'?'user':'assistant',
  who:str(f.who),charId:str(f.charId),title:str(f.title),text:str(f.text),at:+f.at||Date.now()});
const okAv=a=>/^data:image\/(jpeg|png|webp);base64,/.test(a||'')?a:'';
function fixChar(c){return{id:c.id||uid(),name:str(c.name)||'이름 없음',desc:str(c.desc),personality:str(c.personality),scenario:str(c.scenario),first:str(c.first),
  alts:Array.isArray(c.alts)?c.alts.filter(x=>typeof x==='string'):[],examples:str(c.examples),system:str(c.system),post:str(c.post),notes:str(c.notes),avatar:okAv(c.avatar),book:str(c.book)||null,fav:+c.fav||0}}
const fixPersona=p=>({id:p.id||uid(),name:str(p.name),desc:str(p.desc),avatar:okAv(p.avatar)});
function fixBlock(b){
  b=b||{};const k=b.kind in BLK?b.kind:'custom';
  return{id:str(b.id)||uid(),kind:k,name:str(b.name)||BLK[k].name,on:k==='history'||b.on!==false,
    role:b.role in ROLES?b.role:'system',text:str(b.text),...(str(b.note)?{note:str(b.note).slice(0,300)}:{}),
    ...(k==='custom'&&b.sec!=='hist'&&SECS.some(x=>x[0]===b.sec)&&b.sec!=='etc'?{sec:b.sec}:{}),
    ...(k==='custom'&&/^[a-z_]{1,30}$/.test(str(b.mod))?{mod:b.mod}:{})};
}
function fixPreset(p){
  p=p||{};const s=p.s||{};
  const o={id:str(p.id)||uid(),name:str(p.name)||'프리셋',ctx:num(p.ctx,32000,1000,100000),max:num(p.max,1024,16,128000),s:{},blocks:[]};
  for(const k in SAMP){const d=SAMP[k],x=s[k]||{};o.s[k]={on:!!x.on,v:num(x.v,d.v,d.min,d.max)}}
  const seen=new Set();
  for(const b of Array.isArray(p.blocks)?p.blocks:[]){const x=fixBlock(b);if(x.kind!=='custom'){if(seen.has(x.kind))continue;seen.add(x.kind)}o.blocks.push(x)}
  /* 빠진 기본 블록은 채워 넣어요 (불러온 프리셋에 없던 건 꺼 둔 채로) */
  const fresh=!seen.size;
  for(const k of ORDER)if(!seen.has(k)){
    const x=fixBlock({kind:k,on:fresh||k==='history',text:fresh&&k==='main'?NEW_MAIN:''}),hi=o.blocks.findIndex(b=>b.kind==='history');
    if(fresh||hi<0||['history','post','charPost'].includes(k))o.blocks.push(x);else o.blocks.splice(hi,0,x);
  }
  return o;
}
const fixEntry=e=>({id:str(e.id)||uid(),name:str(e.name),keys:str(e.keys),content:str(e.content),on:e.on!==false,constant:!!e.constant});
const fixBook=b=>({id:str(b.id)||uid(),name:str(b.name)||'로어북',on:!!b.on,depth:num(b.depth,4,1,50),entries:Array.isArray(b.entries)?b.entries.filter(Boolean).map(fixEntry):[]});
function fixMsg(m){const sw=Array.isArray(m.sw)&&m.sw.length?m.sw.map(str):[''];const o={id:m.id||uid(),role:m.role==='user'?'user':'assistant',sw,i:Math.min(Math.max(+m.i||0,0),sw.length-1),error:str(m.error),cut:Number.isInteger(m.cut)?m.cut:-1};
  /* 생각 과정 요약: 답변(sw)마다 하나씩 */
  if(Array.isArray(m.th)&&m.th.some(x=>typeof x==='string'&&x))o.th=sw.map((_,j)=>str(m.th[j]));return o}
function fixChat(c){return{id:c.id||uid(),charId:c.charId||null,title:str(c.title)||'대화',created:+c.created||Date.now(),updated:+c.updated||Date.now(),msgs:Array.isArray(c.msgs)?c.msgs.filter(Boolean).map(fixMsg):[],mem:fixMem(c.mem),rel:fixRel(c.rel),pl:fixPl(c.pl),fav:+c.fav||0}}
function keepLook(o,d){
  o.theme=normTheme(d.theme||o.theme);o.ui=normUi(d.ui);
  o.font=Math.min(Math.max(+d.font||16,13),20);o.css=str(d.css);
}
function norm(d){
  const s=blank(),o={...s,...d};
  o.cfg=fixCfg({...(d.cfg||{}),keys:{...s.cfg.keys,...((d.cfg||{}).keys||{})}});
  o.presets=Array.isArray(d.presets)&&d.presets.length?d.presets.map(fixPreset):s.presets;
  o.personas=Array.isArray(d.personas)&&d.personas.length?d.personas.map(fixPersona):s.personas;
  o.chars=Array.isArray(d.chars)?d.chars.map(fixChar):[];
  o.chats=Array.isArray(d.chats)?d.chats.map(fixChat):[];
  o.books=Array.isArray(d.books)?d.books.filter(Boolean).map(fixBook):[];
  o.aux=fixAux(d.aux);
  o.play=fixPlay(d.play);delete o.lists;
  /* 예전(메뉴 > 플리)에 만든 플리는 그 캐릭터의 가장 최근 대화로 옮겨요 */
  if(Array.isArray(d.lists))for(const l of d.lists.filter(Boolean).map(fixList)){
    const by=a=>[...a].sort((x,y)=>y.updated-x.updated)[0];let c=by(o.chats.filter(x=>l.charId&&x.charId===l.charId))||by(o.chats);
    if(!c){c=fixChat({charId:l.charId||null,title:'대화'});o.chats.push(c)}c.pl.lists.push(l)}
  o.favs=Array.isArray(d.favs)?d.favs.filter(Boolean).map(fixFav).filter(f=>f.text.trim()):[];
  o.gifts=Array.isArray(d.gifts)?d.gifts.filter(x=>typeof x==='string'):[];
  /* 예전에 들어간 선물 프리셋 블록에 구역만 채워 줘요 (내용·순서는 그대로) */
  for(const g of GIFTS){const pr=o.presets.find(p=>p.id===g.id);if(pr)for(const b of pr.blocks){const m=b.kind==='custom'&&!b.sec&&g.r.blocks.find(x=>x.title===b.name);if(m&&m.sec)b.sec=m.sec}}
  for(const g of GIFTS)if(!o.gifts.includes(g.id)){o.gifts.push(g.id);if(!o.presets.some(p=>p.id===g.id))o.presets.push(fixPreset({id:g.id,name:g.r.name,max:g.r.resp,blocks:genBlocks(g.r)}))}
  if(!o.presets.some(p=>p.id===o.preset))o.preset=o.presets[0].id;
  if(!o.personas.some(p=>p.id===o.persona))o.persona=o.personas[0].id;
  if(!o.chats.some(c=>c.id===o.cur))o.cur=null;
  for(const c of o.chars)if(c.book&&!o.books.some(b=>b.id===c.book))c.book=null;
  keepLook(o,d);o.v=3;delete o.bg;
  return o;
}
/* API 설정: 서비스마다 모델을 따로 기억하고, 직접 입력 서버는 여러 개 저장해요 */
function fixCfg(c){
  const models={anthropic:MODELS.anthropic,openai:MODELS.openai,...(c.models||{})};
  if(!c.models&&c.model&&c.provider in models&&c.provider!=='custom')models[c.provider]=c.model;
  let servers=Array.isArray(c.servers)?c.servers.filter(Boolean).map(x=>({id:x.id||uid(),name:str(x.name)||'서버',base:str(x.base),key:str(x.key),model:str(x.model)})):[];
  if(!servers.length)servers=[{id:uid(),name:'서버 1',base:str(c.base),key:str((c.keys||{}).custom),model:c.provider==='custom'?str(c.model):''}];
  const server=servers.some(x=>x.id===c.server)?c.server:servers[0].id;
  const lists={};for(const k in c.lists||{})if(Array.isArray(c.lists[k]))lists[k]=c.lists[k].filter(x=>typeof x==='string').slice(0,400);
  return{provider:c.provider in MODELS?c.provider:'anthropic',keys:{anthropic:str((c.keys||{}).anthropic),openai:str((c.keys||{}).openai)},
    models,servers,server,lists,cache:c.cache!==false,effort:EFF.some(e=>e[0]===c.effort)?c.effort:'medium',think:!!c.think};
}
/* 생각 깊이 (Claude effort): 낮음 → 최대. Opus 5.5 기본은 중간 */
const EFF=[['low','낮음','빠르고 가볍게'],['medium','중간','기본값 · 대부분 충분해요'],['high','높음','더 꼼꼼하게'],['xhigh','아주 높음','복잡한 설정도 깊게'],['max','최대','가장 깊게 · 느리고 비싸요']];
/* 생각할 자리: max_tokens는 생각 + 답을 합친 한도라서, 고른 깊이만큼 여유를 더 줘요 */
const EFF_ROOM={low:4000,medium:8000,high:16000,xhigh:32000,max:64000};
const isOpus=m=>/opus/i.test(m||'');
/* Opus 5 이후: 생각은 늘 켜져 있고, temperature·top_p·top_k는 받지 않아요 */
const isOpus5=m=>/claude-opus-([5-9]|\d{2})/i.test(m||'');
/* 예전 구조(v2 이하): 대화·캐릭터·프리셋은 비우고 API 설정과 겉모습만 가져와요 */
function fresh(d){
  const s=blank(),c=d.cfg||{};
  if(c.provider in MODELS)s.cfg.provider=c.provider;
  s.cfg=fixCfg({provider:c.provider,keys:{...(c.keys||{})},base:str(c.base),model:str(c.model)});
  keepLook(s,d);return s;
}
const srv=()=>S.cfg.servers.find(x=>x.id===S.cfg.server)||S.cfg.servers[0];
const K=()=>S.cfg.provider==='custom'?srv().key:S.cfg.keys[S.cfg.provider]||'';
const MDL=()=>(S.cfg.provider==='custom'?srv().model:S.cfg.models[S.cfg.provider]||'').trim();
const BASE=()=>S.cfg.provider==='openai'?'https://api.openai.com/v1':srv().base.trim().replace(/\/$/,'');
const chat=()=>S&&S.chats.find(c=>c.id===S.cur)||null;
const charOf=ch=>ch&&ch.charId&&S.chars.find(c=>c.id===ch.charId)||null;
const preset=()=>S.presets.find(p=>p.id===S.preset)||S.presets[0];
const persona=()=>S.personas.find(p=>p.id===S.persona)||S.personas[0];
const txt=m=>m.sw[m.i]??'';
const uname=()=>persona().name.trim()||'나';
const mac=(t,c)=>t.replace(/\{\{char\}\}|<BOT>/gi,c?c.name:'AI').replace(/\{\{user\}\}|<USER>/gi,uname());
const apiOk=()=>K()&&MDL()&&(S.cfg.provider!=='custom'||BASE());

/* ---------- 저장소 (IndexedDB, 안 되면 localStorage) ---------- */
let dbp;
const db=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('naechat',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
const tx=(mode,fn)=>db().then(d=>new Promise((res,rej)=>{const t=d.transaction('kv',mode);const r=fn(t.objectStore('kv'));t.oncomplete=()=>res(r&&r.result);t.onerror=t.onabort=()=>rej(t.error)}));
const store={
  async get(){let v=null;try{v=await tx('readonly',s=>s.get('vault'))}catch(e){}return v||ls.get('vault')},
  async set(v){try{await tx('readwrite',s=>s.put(v,'vault'));ls.del('vault')}catch(e){ls.set('vault',v)}},
  async del(){try{await tx('readwrite',s=>s.delete('vault'))}catch(e){}ls.del('vault')}
};

/* ---------- 암호화 (PBKDF2 + AES-GCM, 비밀번호는 저장하지 않음) ---------- */
const TE=new TextEncoder(),TD=new TextDecoder();
const toB=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const fromB=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
async function derive(pw,sl){const m=await crypto.subtle.importKey('raw',TE.encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:sl,iterations:600000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(){
  if(!vk||!S)return;
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=JSON.stringify(S,(k,v)=>k==='node'?undefined:v);
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},vk,TE.encode(data));
  await store.set(JSON.stringify({v:2,s:toB(salt),i:toB(iv),c:toB(new Uint8Array(ct))}));
}
const save=()=>{clearTimeout(st);q=q.then(seal).catch(()=>toast('저장하지 못했어요'))};
const saveSoon=()=>{clearTimeout(st);st=setTimeout(save,500)};
async function unlock(pw){
  try{
    const v=JSON.parse(await store.get());const sl=fromB(v.s),k=await derive(pw,sl);
    const d=JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB(v.i)},k,fromB(v.c))));
    if(d&&d.v===3)S=norm(d);else{S=fresh(d||{});unlock.reset=true}
    salt=sl;vk=k;return true;
  }catch(e){return false}
}
async function setup(pw){
  salt=crypto.getRandomValues(new Uint8Array(16));vk=await derive(pw,salt);
  ls.del('cfg');ls.del('msgs');S=blank();await seal();
}
function lock(){
  mpStop();if(ctrl)ctrl.abort();if(dlg.open)dlg.close();
  vk=null;S=null;$('#in').value='';fit();$('#msgs').replaceChildren();$('#empty').hidden=false;applyTheme();showLock();
}
async function showLock(){
  document.documentElement.classList.add('locked');
  $('#lock').hidden=false;L.btn.disabled=true;L.reset();L.remember.checked=autoLock();
  const has=!!(await store.get());lockMode=has?'unlock':'setup';
  L.title.textContent=has?'잠금 해제':'비밀번호 만들기';
  L.desc.textContent=has?'비밀번호를 입력하면 대화가 열려요.':'API 키와 대화를 암호화할 비밀번호를 정해요. 잊으면 복구할 수 없어요.';
  L.pw2Row.hidden=has;L.foot.hidden=!has;L.btn.textContent=has?'열기':'시작하기';L.btn.disabled=false;
  if(!(window.crypto&&crypto.subtle)){L.err.textContent='보안 연결(https)로 열어야 암호화를 쓸 수 있어요.';L.btn.disabled=true;return}
  setTimeout(()=>L.pw.focus(),50);
}
/* ① 로그인 컴포넌트를 잠금 기능에 연결 */
const L=UI.Login({remember:'5분 자리를 비우면 자동으로 잠그기',footText:'비밀번호를 잊었나요?',linkText:'모든 데이터 초기화'});
$('#lock').append(L.el);
L.remember.onchange=()=>ls.set('autolock',L.remember.checked?'1':'0');
L.form.onsubmit=async e=>{
  e.preventDefault();const pw=L.pw.value,le=L.err;le.textContent='';
  if(lockMode==='setup'){
    if(pw.length<6){le.textContent='6자 이상으로 정해 주세요.';return}
    if(pw!==L.pw2.value){le.textContent='비밀번호가 서로 달라요.';return}
    L.btn.disabled=true;L.btn.textContent='만드는 중...';await setup(pw);
  }else{
    L.btn.disabled=true;L.btn.textContent='확인 중...';
    if(!await unlock(pw)){L.btn.disabled=false;L.btn.textContent='열기';le.textContent='비밀번호가 맞지 않아요.';return}
    save();sndTidy();
  }
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  L.reset();$('#lock').hidden=true;document.documentElement.classList.remove('locked');applyTheme();sub();render();fit();nav.set('home');
  if(unlock.reset){unlock.reset=false;toast('새 구조로 바꾸면서 대화·캐릭터·프리셋을 비웠어요. API 키와 테마는 그대로예요',5000)}
};
L.link.onclick=async()=>{if(confirm('저장된 API 키, 캐릭터, 대화를 모두 지우고 처음부터 시작할까요?')){await store.del();await sndTidy(true);ls.del('cfg');ls.del('msgs');showLock()}};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();if(vk)save()}
  else if(vk&&hiddenAt&&autoLock()&&Date.now()-hiddenAt>AUTOLOCK){lock()}
});

/* ---------- 테마 ---------- */
function readUi(){try{return normUi(JSON.parse(ls.get('ui')||'{}'))}catch(e){return normUi()}}
function applyTheme(pop){
  let t=THEMES.find(x=>x.id===(S?S.theme:normTheme(ls.get('theme'))))||THEMES[0];
  const R=document.documentElement,ui=S?S.ui:readUi();
  R.dataset.theme=t.id;R.classList.remove('no-light','no-blur');R.classList.toggle('felt',ui.tex==='felt');R.classList.toggle('pud',ui.tex==='pud');
  if(pop&&ui.tex!=='glass'){const c=ui.tex+'-in';R.classList.remove('felt-in','pud-in');void R.offsetWidth;R.classList.add(c);clearTimeout(applyTheme.t);applyTheme.t=setTimeout(()=>R.classList.remove(c),950)}
  document.body.style.setProperty('--fs',(S?S.font:16)+'px');
  const bg=$('#bg');bg.className='scene scene-'+t.id;
  $('#ucss').textContent=S?S.css:'';
  document.querySelector('meta[name=theme-color]').content=ui.tex==='felt'?t.fmeta:t.meta;
  if(S){ls.set('theme',S.theme);ls.set('ui',JSON.stringify(S.ui))}
}

/* ---------- 마크다운 ---------- */
function md(t){
  return t.split('```').map((p,i)=>{
    if(i%2){const n=p.indexOf('\n');return '<pre><code>'+esc((n>=0?p.slice(n+1):p).replace(/\n$/,''))+'</code></pre>'}
    let h=esc(p).replace(/"[^"\n]+"|“[^”\n]+”/g,m=>'<span class=qt>'+m+'</span>')
      /* 작은따옴표는 속마음 (낱말 안의 아포스트로피 don't 같은 건 건드리지 않아요) */
      .replace(/‘[^’\n]+’|(^|[\s(\[>…—~])('[^'\n]{1,120}?')(?=[\s.,!?…~)\]<—]|$)/gm,(m,pre,q)=>q?pre+'<span class=th>'+q+'</span>':'<span class=th>'+m+'</span>')
      .replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*\n]*)\*/g,'$1<em>$2</em>');
    h=h.replace(/^### (.+)$/gm,'<h4>$1</h4>').replace(/^#{1,2} (.+)$/gm,'<h3>$1</h3>');
    h=h.replace(/(?:^[-*] .+(?:\n|$))+/gm,m=>'<ul>'+m.trim().split('\n').map(l=>'<li>'+l.slice(2)+'</li>').join('')+'</ul>\n\n');
    h=h.replace(/(?:^\d+\. .+(?:\n|$))+/gm,m=>'<ol>'+m.trim().split('\n').map(l=>'<li>'+l.replace(/^\d+\. /,'')+'</li>').join('')+'</ol>\n\n');
    return h.split(/\n{2,}/).filter(b=>b.trim()).map(b=>/^<(ul|ol|h3|h4)/.test(b.trim())?b:'<p>'+b.trim().replace(/\n/g,'<br>')+'</p>').join('');
  }).join('');
}

/* ---------- 화면 ---------- */
function toast(t,ms=2200){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,ms)}
function scroll(){const l=$('#log');if(stick)l.scrollTop=l.scrollHeight}
$('#log').addEventListener('scroll',()=>{const l=$('#log');stick=l.scrollHeight-l.scrollTop-l.clientHeight<80});
function avatarEl(o,size){
  if(o&&o.avatar)return h('img',{class:'av',src:o.avatar,alt:'',width:size,height:size,style:'width:'+size+'px;height:'+size+'px'});
  const s=h('span',{class:'av','aria-hidden':'true',text:((o&&o.name)||'?').trim().slice(0,1)||'?'});
  s.style.width=s.style.height=size+'px';s.style.fontSize=Math.round(size*.42)+'px';return s;
}
function sub(){
  if(!S)return;const ch=chat(),c=charOf(ch);
  $('#in').placeholder=c?c.name+'에게 메시지':'메시지 입력';
  $('#ep').textContent=!K()?'먼저 API 키를 입력해 주세요.':S.chars.length?'캐릭터를 골라 대화를 시작하거나, 바로 말을 걸어보세요.':'메뉴의 캐릭터 탭에서 캐릭터를 만들거나 카드를 불러올 수 있어요.';
  $('#ob').textContent=K()?'캐릭터 고르기':'API 키 입력';
}
const thOpen=new Set();
function paint(m){
  const d=m.node;if(!d)return;const b=d.querySelector('.b'),t=txt(m);
  if(m.role==='user')b.textContent=t;
  else b.innerHTML=t?md(t):(genMsg===m&&!m.error?'<span class="dots"><i></i><i></i><i></i></span>':'');
  /* 생각 과정 (요약) — 접어 두고, 누르면 펼쳐요 */
  const th=m.role==='assistant'&&m.th?m.th[m.i]||'':'';let tb=d.querySelector('.think');
  if(th){
    if(!tb){tb=h('details',{class:'think'},h('summary'),h('div',{class:'tt'}));tb.open=thOpen.has(m.id);tb.ontoggle=()=>{tb.open?thOpen.add(m.id):thOpen.delete(m.id)};b.before(tb)}
    tb.querySelector('summary').textContent=genMsg===m&&!t?'생각하는 중…':'생각 과정';tb.querySelector('.tt').textContent=th.trim();
  }else if(tb)tb.remove();
  let er=d.querySelector('.err');
  if(m.error){if(!er){er=h('div',{class:'err'});b.after(er)}er.textContent=m.error}else if(er)er.remove();
  let cn=d.querySelector('.cutn');const isCut=m.role==='assistant'&&m.cut===m.i&&genMsg!==m&&!m.error;
  if(isCut){if(!cn){cn=h('div',{class:'cutn'});(d.querySelector('.err')||b).after(cn)}cn.textContent='응답 길이 한도에 걸려서 끊겼어요. 아래 이어쓰기를 누르면 이어서 써요.'}else if(cn)cn.remove();
  scroll();
}
function render(){auxDot();if(!$('#auxp').hidden)drawAuxPop();
  const box=$('#msgs');box.replaceChildren();if(!S)return;
  const ch=chat(),ms=ch?ch.msgs:[];$('#empty').hidden=ms.length>0;
  ms.forEach((m,k)=>box.append(msgNode(ch,m,k===ms.length-1)));scroll();
}
const isGreet=(ch,m)=>!!(ch&&ch.charId&&m.role==='assistant'&&ch.msgs[0]===m);
function pickGreet(ch,m,i,dir){if(ctrl)return;const n=m.sw.length;m.i=(i+n)%n;m.gdx=dir;m.cut=-1;save();render()}
function msgNode(ch,m,last){
  const me=m.role==='user',c=charOf(ch);
  const wrap=h('div',{class:'m '+(me?'u':'a')});
  if(!me)wrap.append(h('div',{class:'nm'},avatarEl(c||{name:'AI'},26),h('span',{text:c?c.name:'AI'})));
  wrap.append(h('div',{class:me?'user':'ai'},h('div',{class:'b'})));
  m.node=wrap;paint(m);
  if(favOf(m)){wrap.classList.add('faved');const r=h('span',{class:'fvm',title:'즐겨찾기한 말풍선'});r.innerHTML=BMK;const nm=wrap.querySelector('.nm');nm?nm.append(r):wrap.append(r)}
  const pick=genMsg!==m&&last&&isGreet(ch,m)&&m.sw.length>1;
  if(pick){
    if(m.gdx){wrap.classList.add('gfade');wrap.style.setProperty('--gdx',(m.gdx>0?24:-24)+'px');delete m.gdx}
    const n=m.sw.length;
    wrap.append(h('div',{class:'gpick',role:'group','aria-label':'첫 메시지 고르기'},
      h('button',{type:'button',class:'ga',text:'‹','aria-label':'이전 첫 메시지',onclick:()=>pickGreet(ch,m,m.i-1,-1)}),
      h('span',{class:'gd'},m.sw.map((_,j)=>h('button',{type:'button','aria-label':'첫 메시지 '+(j+1),'aria-current':String(j===m.i),onclick:()=>pickGreet(ch,m,j,j>m.i?1:-1)}))),
      h('button',{type:'button',class:'ga',text:'›','aria-label':'다음 첫 메시지',onclick:()=>pickGreet(ch,m,m.i+1,1)}),
      h('small',{text:'첫 메시지 '+(m.i+1)+' / '+n})));
    /* 말풍선을 옆으로 밀어도 넘어가요 */
    let sx=null,sy=0;const bub=wrap.querySelector('.ai');
    bub.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY},{passive:true});
    bub.addEventListener('touchend',e=>{if(sx==null)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)pickGreet(ch,m,m.i+(dx<0?1:-1),dx<0?1:-1)},{passive:true});
  }
  if(genMsg!==m)wrap.append(actions(ch,m,last,pick));
  return wrap;
}
/* ---------- 즐겨찾기 ---------- */
const BMK='<svg viewBox="0 0 24 24"><path d="M7 3.8h10a1.2 1.2 0 0 1 1.2 1.2v15.2L12 16.4l-6.2 3.8V5A1.2 1.2 0 0 1 7 3.8z"/></svg>';
const favOf=m=>S.favs.find(f=>f.msgId===m.id&&f.i===m.i)||null;
function toggleFavMsg(ch,m){
  const f=favOf(m);
  if(f){S.favs.splice(S.favs.indexOf(f),1);toast('즐겨찾기에서 뺐어요')}
  else{if(!txt(m).trim())return toast('빈 말풍선은 꽂아 둘 수 없어요');const c=charOf(ch);
    S.favs.unshift(fixFav({chatId:ch.id,msgId:m.id,i:m.i,role:m.role,who:m.role==='user'?uname():c?c.name:'AI',charId:c?c.id:'',title:ch.title,text:txt(m)}));
    toast('서재에 꽂아 뒀어요')}
  actOpen.add(m.id);save();render();
}
/* 대화방·캐릭터: 책갈피 버튼 (누르면 서재에 꽂히고, 다시 누르면 빠져요) */
function favBtn(o,label){
  const b=h('button',{class:'ab bm'+(o.fav?' on':''),type:'button','aria-pressed':String(!!o.fav),'aria-label':label+(o.fav?' 즐겨찾기 빼기':' 즐겨찾기')});
  b.innerHTML=BMK;b.onclick=e=>{e.stopPropagation();o.fav=o.fav?0:Date.now();save();renderPane();toast(o.fav?'서재에 꽂아 뒀어요':'즐겨찾기에서 뺐어요')};
  return b;
}
/* 서재에서 말풍선을 누르면 그 대화, 그 자리로 가요 */
function jumpTo(f){
  const ch=S.chats.find(c=>c.id===f.chatId);if(!ch)return toast('그 대화는 지워졌어요. 글은 서재에 남아 있어요');
  const m=ch.msgs.find(x=>x.id===f.msgId);
  if(m&&f.i<m.sw.length)m.i=f.i;
  S.cur=ch.id;stick=false;if(dlg.open)dlg.close();else render();
  if(!m)return toast('원래 말풍선은 지워졌어요');
  requestAnimationFrame(()=>{if(!m.node)return;m.node.scrollIntoView({block:'center',behavior:'smooth'});m.node.classList.add('flash');setTimeout(()=>m.node&&m.node.classList.remove('flash'),1800)});
}
let shelf='all';
function libIcon(){const e=h('span',{class:'lib-ic','aria-hidden':'true'});
  e.innerHTML='<svg viewBox="0 0 72 56"><rect x="8" y="10" width="13" height="40" rx="2.5" style="fill:var(--pt1)"/><rect x="23" y="4" width="15" height="46" rx="2.5" style="fill:var(--pt2)"/><rect x="41" y="14" width="12" height="36" rx="2.5" transform="rotate(12 47 50)" style="fill:var(--pt3)"/><path d="M27 4h7v12l-3.5-2.6L27 16z" fill="#fff" opacity=".85"/><rect x="2" y="50" width="68" height="4" rx="2" fill="currentColor" opacity=".3"/></svg>';return e}
const SHELVES=[['all','전체'],['msgs','말풍선'],['chats','대화방'],['chars','캐릭터']];
function bookCover(o,kind,i){
  const sub=kind==='chat'?(()=>{const c=charOf(o);return(c?c.name+' · ':'')+'메시지 '+o.msgs.length})():short(o.desc)||'설명 없음';
  return h('button',{class:'bk',type:'button',style:'--c:var(--pt'+(i%3+1)+')','aria-label':(kind==='chat'?'대화 ':'캐릭터 ')+(kind==='chat'?o.title:o.name),
    onclick:()=>{if(kind==='chat'){S.cur=o.id;dlg.close()}else{view={tab:'chars',edit:o.id,sub:null};renderPane()}}},
    h('span',{class:'bk-sp'}),
    h('span',{class:'bk-av'},avatarEl(kind==='chat'?(charOf(o)||{name:o.title}):o,46)),
    h('b',{class:'bk-t',text:kind==='chat'?o.title:o.name}),
    h('small',{class:'bk-s',text:sub}));
}
function quoteCard(f){
  const ch=S.chats.find(c=>c.id===f.chatId),gone=!ch;
  const body=h('div',{class:'qc-tx'});body.textContent=f.text;
  const card=h('article',{class:'qc'+(f.role==='user'?' me':'')},
    h('div',{class:'qc-hd'},h('span',{class:'qc-rb'}),h('b',{text:f.who||'AI'}),h('small',{text:(gone?'지워진 대화':f.title)+' · '+when(f.at)})),
    body,
    h('div',{class:'qc-ft'},
      AB('펼치기',e=>{const o=card.classList.toggle('open');e.target.textContent=o?'접기':'펼치기'},'qc-more'),
      AB(gone?'대화 없음':'그 자리로',()=>jumpTo(f)),
      AB('복사',async()=>{try{await navigator.clipboard.writeText(f.text);toast('복사했어요')}catch(e){toast('복사하지 못했어요')}}),
      AB('빼기',()=>{if(confirm('이 말풍선을 서재에서 뺄까요?')){S.favs.splice(S.favs.indexOf(f),1);save();renderPane()}},'del')));
  return card;
}
function paneFavs(){
  const chats=S.chats.filter(c=>c.fav).sort((a,b)=>b.fav-a.fav),chars=S.chars.filter(c=>c.fav).sort((a,b)=>b.fav-a.fav),favs=S.favs;
  const n={all:favs.length+chats.length+chars.length,msgs:favs.length,chats:chats.length,chars:chars.length};
  const on=k=>shelf==='all'||shelf===k;
  const row=(t,cnt,items)=>h('section',{class:'shelf'},h('p',{class:'sec'},t,h('em',{class:'shelf-n',text:String(cnt)})),
    h('div',{class:'shelf-row'},items),h('div',{class:'shelf-board','aria-hidden':'true'}));
  return{body:[
    h('div',{class:'lib-hd'},h('p',{class:'lib-t',text:'피피의 서재'}),h('small',{text:'꽂아 둔 말풍선 '+n.msgs+' · 대화방 '+n.chats+' · 캐릭터 '+n.chars})),
    h('div',{class:'lib-chips'},h('div',{class:'chips sm'},SHELVES.map(([k,t])=>h('button',{type:'button',class:'chip'+(shelf===k?' on':''),text:t+(n[k]?' '+n[k]:''),onclick:()=>{shelf=k;renderPane()}})))),
    !n.all?h('div',{class:'lib-empty'},libIcon(),h('b',{text:'아직 서재가 비어 있어요'}),
      h('small',{text:'말풍선 밑 연필 → 즐겨찾기, 대화·캐릭터 목록의 책갈피를 누르면 여기에 꽂혀요.'})):null,
    on('chats')&&chats.length?row('대화방 책장',chats.length,chats.map((c,i)=>bookCover(c,'chat',i))):null,
    on('chars')&&chars.length?row('캐릭터 책장',chars.length,chars.map((c,i)=>bookCover(c,'char',i+1))):null,
    on('msgs')&&favs.length?h('section',{class:'shelf'},h('p',{class:'sec'},'책갈피 꽂은 말풍선',h('em',{class:'shelf-n',text:String(favs.length)})),
      h('div',{class:'qlist'},favs.map(quoteCard))):null,
    n.all&&shelf!=='all'&&!n[shelf]?NOTE('이 칸은 아직 비어 있어요.'):null]};
}
/* 말풍선 밑 버튼: 연필 하나만 보이고, 누르면 펼쳐져요 (여러 답변 넘기기 ‹ 1/2 › 는 늘 보여요) */
const actOpen=new Set();
const PEN='<svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.6L15.6 5a2.1 2.1 0 0 1 3 0l.4.4a2.1 2.1 0 0 1 0 3L8.6 18.8z"/><path d="M13.6 7l3.4 3.4"/><path d="M4 20l4.6-1.2"/></svg>';
function actions(ch,m,last,pick){
  const A=[],NAV=[],me=m.role==='user',n=m.sw.length;
  const B=(t,f,o={})=>h('button',{class:'ab'+(o.cls?' '+o.cls:''),type:'button',text:t,disabled:!!o.dis,'aria-label':o.al||null,onclick:f});
  if(!me&&last&&pick)A.push(B('다시',()=>regen(ch,m),{al:'AI에게 새 첫 메시지 받기'}));
  else if(!me&&last){
    if(n>1)NAV.push(B('‹',()=>{m.i--;save();render()},{dis:m.i<=0,al:'이전 답변'}),h('span',{class:'cnt',text:(m.i+1)+'/'+n}),
      B('›',()=>{if(m.i<n-1){m.i++;save();render()}else regen(ch,m)},{al:m.i<n-1?'다음 답변':'새 답변 만들기'}));
    A.push(B('다시',()=>regen(ch,m)),B('이어쓰기',()=>more(ch,m)));
  }
  if(me&&last)A.push(B('답장 받기',()=>reply(ch)));
  A.push(B('수정',()=>editMsg(ch,m)),B('복사',async()=>{try{await navigator.clipboard.writeText(txt(m));toast('복사했어요')}catch(e){toast('복사하지 못했어요')}}));
  if(!me)A.push(B('분기',()=>branch(ch,m)));
  const fv=favOf(m);A.push(B(fv?'즐겨찾기 빼기':'즐겨찾기',()=>toggleFavMsg(ch,m),{cls:fv?'fav on':'fav'}));
  A.push(B('삭제',()=>{if(ctrl)return toast('답변이 끝나고 지워 주세요');if(confirm('이 메시지를 지울까요?')){ch.msgs.splice(ch.msgs.indexOf(m),1);ch.updated=Date.now();save();render()}},{cls:'del'}));
  const open=actOpen.has(m.id);
  const pen=h('button',{class:'ab pen',type:'button','aria-label':open?'메뉴 접기':'수정·복사·삭제 메뉴','aria-expanded':String(open)});
  pen.innerHTML=PEN;
  const row=h('div',{class:'act'+(open?' open':'')+(me?' me':'')},pen,NAV,h('div',{class:'more'},A.map((b,i)=>{b.style.setProperty('--i',i);return b})));
  pen.onclick=()=>{const o=!actOpen.has(m.id);o?actOpen.add(m.id):actOpen.delete(m.id);row.classList.toggle('open',o);
    pen.setAttribute('aria-expanded',String(o));pen.setAttribute('aria-label',o?'메뉴 접기':'수정·복사·삭제 메뉴')};
  return row;
}
function editMsg(ch,m){
  const bub=m.node.querySelector('.user,.ai'),b=bub.querySelector('.b');bub.classList.add('editing');
  const ta=h('textarea',{class:'ed',rows:6,'aria-label':'메시지 수정'});ta.value=txt(m);
  b.replaceChildren(ta,h('div',{class:'edb'},h('button',{class:'ab',type:'button',text:'취소',onclick:render}),
    h('button',{class:'ab pri',type:'button',text:'저장',onclick:()=>{m.sw[m.i]=ta.value;m.error='';ch.updated=Date.now();save();render()}})));
  const act=m.node.querySelector('.act');if(act)act.hidden=true;ta.focus();
}
function branch(ch,m){
  const k=ch.msgs.indexOf(m);
  const nc={id:uid(),charId:ch.charId,title:'↳ '+ch.title,created:Date.now(),updated:Date.now(),
    msgs:ch.msgs.slice(0,k+1).map(x=>({id:uid(),role:x.role,sw:[...x.sw],i:x.i,error:x.error||'',...(x.th?{th:[...x.th]}:{})})),
    mem:fixMem(JSON.parse(JSON.stringify(M(ch)))),rel:fixRel(JSON.parse(JSON.stringify(R(ch))))};
  S.chats.unshift(nc);S.cur=nc.id;save();render();sub();toast('여기서 갈라진 새 대화로 옮겼어요');
}
function newChat(charId){
  const c=S.chars.find(x=>x.id===charId)||null;
  const ch={id:uid(),charId:c?c.id:null,title:c?c.name:'새 대화',created:Date.now(),updated:Date.now(),msgs:[]};
  if(c){const g=[c.first,...c.alts].filter(x=>x&&x.trim()).map(x=>mac(x,c));if(g.length)ch.msgs.push({id:uid(),role:'assistant',sw:g,i:0,error:''})}
  S.chats.unshift(ch);S.cur=ch.id;save();render();sub();return ch;
}

/* ---------- 토큰 어림 (진짜 토크나이저는 없어서 한글 1자≈1, 영어 4자≈1로 대충 세요) ---------- */
function tok(s){let n=0;for(const ch of s){const c=ch.codePointAt(0);n+=c>=0x1100&&(c<=0x11ff||c>=0x2e80)?1:c>127?.5:.27}return Math.ceil(n)}
const tokM=m=>tok(m.content)+4;
const kfmt=n=>Math.round(n).toLocaleString('en-US');

/* ---------- 로어북: 최근 메시지에 키워드가 나오면 그 항목을 끼워 넣어요 ---------- */
const booksFor=c=>S.books.filter(b=>b.on||(c&&c.book===b.id));
function worldText(c,hist){
  const out=[];
  for(const b of booksFor(c)){
    const scan=hist.slice(-b.depth).map(m=>m.content).join('\n').toLowerCase();
    for(const e of b.entries){
      if(!e.on||!e.content.trim())continue;
      const keys=e.keys.split(/[,，、]/).map(k=>k.trim().toLowerCase()).filter(Boolean);
      if(e.constant||keys.some(k=>scan.includes(k)))out.push(e.content.trim());
    }
  }
  return out.join('\n\n');
}

/* ---------- 프롬프트 조립 ---------- */
const DEF_MAIN='You are {{char}}, as described below. Continue the roleplay with {{user}}. Never write {{user}}\'s dialogue or actions. Reply in the language {{user}} writes in (usually Korean).';
function blockText(b,c,p,hist){
  const t=(x,label)=>c&&x.trim()?(label?'['+label+']\n':'')+x.trim():'';
  switch(b.kind){
    case 'main':return b.text.trim()||(c?DEF_MAIN:'');
    case 'charSystem':return t(c?c.system:'');
    case 'world':{const w=worldText(c,hist);return w?'[World Info]\n'+w:''}
    case 'char':return t(c?c.desc:'','{{char}} Character Sheet');
    case 'personality':return t(c?c.personality:'','{{char}} Personality');
    case 'scenario':return t(c?c.scenario:'','Scenario');
    case 'persona':return p.desc.trim()?'[{{user}} Persona — the person {{char}} is talking to]\n'+p.desc.trim():'';
    case 'examples':return t(c?c.examples:'','Example Dialogue (style reference only; do not repeat verbatim)');
    case 'charPost':return t(c?c.post:'');
    default:return b.text;
  }
}
/* 블록을 위에서부터 쌓고, 남는 자리(맥스 컨텍스트 − 응답 길이 − 고정 블록)만큼 최근 대화부터 채워요 */
function assemble(ch,k,pr=preset(),extra=[]){
  const c=charOf(ch),p=persona();
  const all=[...(ch?ch.msgs.slice(0,k??ch.msgs.length):[]).map(m=>({role:m.role,content:txt(m)})),...extra].filter(m=>m.content.trim());
  const before=[],after=[],per={};let pastH=false,fixed=0;
  for(const b of pr.blocks){
    if(b.kind==='history'){pastH=true;for(const m of auxMsgs(ch)){const k='aux'+before.length;per[k]=tokM(m);fixed+=per[k];before.push(m)}continue}
    if(!b.on)continue;
    const t=mac(blockText(b,c,p,all),c).trim();if(!t)continue;
    const m={role:b.role,content:t};per[b.id]=tokM(m);fixed+=per[b.id];(pastH?after:before).push(m);
  }
  const budget=Math.max(0,pr.ctx-pr.max);let room=budget-fixed;const kept=[];
  for(let i=all.length-1;i>=0;i--){const t=tokM(all[i]);if(t>room&&kept.length)break;kept.unshift(all[i]);room-=t}
  const histTok=kept.reduce((a,m)=>a+tokM(m),0);
  return{msgs:[...before,...kept,...after],
    st:{fixed,histTok,kept:kept.length,total:all.length,budget,ctx:pr.ctx,max:pr.max,per,used:fixed+histTok}};
}
/* Claude: 맨 앞의 시스템 블록들은 system으로, 나머지 시스템 블록은 내 메시지로 합쳐요 */
function forClaude(ms){
  const sys=[];let i=0;while(i<ms.length&&ms[i].role==='system')sys.push(ms[i++].content);
  return{system:sys.join('\n\n'),messages:fixRoles(ms.slice(i).map(m=>({role:m.role==='system'?'user':m.role,content:m.content})))};
}
function forOpenAI(ms){const o=ms.map(m=>({...m}));if(!o.some(m=>m.role!=='system'))o.push({role:'user',content:'(Start the conversation.)'});return o}
function fixRoles(ms){
  const o=[];for(const m of ms){const l=o[o.length-1];if(l&&l.role===m.role)l.content+='\n\n'+m.content;else o.push({...m})}
  if(!o.length||o[0].role!=='user')o.unshift({role:'user',content:'(Start the conversation.)'});
  const l=o[o.length-1];if(l.role==='assistant')l.content=l.content.trimEnd();
  return o;
}

/* ---------- API (오류는 고정 문구만 표시, 키·서버 메시지·대화 내용은 노출/기록하지 않음) ---------- */
const errMsg=s=>s==400?'요청이 올바르지 않아요. 모델 이름과 설정을 확인해 주세요.':s==401||s==403?'API 키가 올바르지 않거나 권한이 없어요.':s==404?'모델 이름이나 API 주소를 확인해 주세요.':s==429?'요청 한도를 넘었어요. 잠시 후 다시 시도해 주세요.':s>=500?'서비스 쪽 문제예요. 잠시 후 다시 시도해 주세요.':'오류가 났어요 ('+s+').';
async function sse(res,on){
  if(!res.ok)throw fail(errMsg(res.status));
  const rd=res.body.getReader(),dec=new TextDecoder();let buf='';
  for(;;){
    const {done,value}=await rd.read();if(done)break;
    buf+=dec.decode(value,{stream:true});let i;
    while((i=buf.indexOf('\n'))>=0){
      const line=buf.slice(0,i).trim();buf=buf.slice(i+1);
      if(!line.startsWith('data:'))continue;
      const d=line.slice(5).trim();if(!d||d==='[DONE]')continue;
      let j;try{j=JSON.parse(d)}catch(e){continue}
      on(j);
    }
  }
}
let lastUse=null,lastStop=null;
const sv=k=>{const x=preset().s[k];return x&&x.on?x.v:null};
async function callA(ms,on,o={}){
  const pr=preset(),{system,messages}=forClaude(ms),mdl=MDL(),body={model:mdl,max_tokens:o.max||pr.max,stream:true,messages};
  if(isOpus(mdl)){
    /* 생각 깊이 + 생각할 자리 */
    const ef=S.cfg.effort||'medium';body.output_config={effort:ef};body.max_tokens=Math.min(128000,body.max_tokens+(EFF_ROOM[ef]||8000));
    if(isOpus5(mdl)&&S.cfg.think)body.thinking={type:'adaptive',display:'summarized'};
  }
  if(!isOpus5(mdl)){
    const t=sv('temp'),p=sv('topP'),k=sv('topK');
    /* 요즘 Claude 모델은 temperature와 top_p를 같이 받지 않아서 하나만 보내요 */
    if(t!=null)body.temperature=Math.min(t,1);else if(p!=null)body.top_p=p;
    if(k!=null)body.top_k=Math.round(k);
  }
  if(S.cfg.cache!==false){
    /* 프롬프트 캐싱: 매번 똑같이 보내는 앞부분(시스템 + 지난 대화)을 서버가 기억해 두고 싸게 읽어요 */
    if(system.trim())body.system=[{type:'text',text:system,cache_control:{type:'ephemeral'}}];
    let j=-1;for(let i=messages.length-2;i>=0;i--)if(messages[i].role==='assistant'){j=i;break}
    if(j>=0)messages[j]={role:'assistant',content:[{type:'text',text:messages[j].content,cache_control:{type:'ephemeral'}}]};
  }else if(system.trim())body.system=system;
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:ctrl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'content-type':'application/json','x-api-key':K(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify(body)});
  await sse(r,j=>{
    if(j.type==='message_start'&&j.message&&j.message.usage){const u=j.message.usage;lastUse={inp:u.input_tokens|0,read:u.cache_read_input_tokens|0,write:u.cache_creation_input_tokens|0}}
    if(j.type==='message_delta'&&j.delta&&j.delta.stop_reason)lastStop=j.delta.stop_reason;
    if(j.type==='content_block_delta'&&j.delta&&j.delta.text)on(j.delta.text);
    else if(j.type==='content_block_delta'&&j.delta&&j.delta.thinking){if(o.think)o.think(j.delta.thinking)}
    else if(j.type==='error')throw fail('서비스에서 오류를 보냈어요. 잠시 후 다시 시도해 주세요.');
  });
}
async function callO(ms,on,o={}){
  const oa=S.cfg.provider==='openai',base=BASE();
  if(!/^https:\/\//.test(base))throw fail('API 주소는 https로 시작해야 해요.');
  const body={model:MDL(),messages:forOpenAI(ms),stream:true};
  body[oa?'max_completion_tokens':'max_tokens']=o.max||preset().max;
  const map={temp:'temperature',topP:'top_p',freq:'frequency_penalty',pres:'presence_penalty'};if(!oa)map.topK='top_k';
  for(const k in map){const v=sv(k);if(v!=null)body[map[k]]=k==='topK'?Math.round(v):v}
  const r=await fetch(base+'/chat/completions',{method:'POST',signal:ctrl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'content-type':'application/json','authorization':'Bearer '+K()},body:JSON.stringify(body)});
  await sse(r,j=>{const c0=j.choices&&j.choices[0];if(c0&&c0.finish_reason)lastStop=c0.finish_reason;const t=c0&&c0.delta&&c0.delta.content;if(t)on(t)});
}
function busy(b){$('#go').innerHTML=b?ICON.stop:ICON.send;$('#go').setAttribute('aria-label',b?'멈추기':'보내기')}
const CONT='(Your previous reply was cut off. Continue seamlessly from the exact point where it stopped, in the same language and style. Do not repeat or summarize earlier text, and do not mention this instruction.)';
async function gen(ch,a,cont=false){
  ctrl=new AbortController();genMsg=a;a.error='';busy(true);stick=true;render();
  const extra=cont?[{role:'assistant',content:a.sw[a.i]},{role:'user',content:CONT}]:[];
  const {msgs}=assemble(ch,ch.msgs.indexOf(a),undefined,extra);
  /* 이어 쓸 때 앞이 공백 없이 붙거나 겹치지 않게: 첫 조각만 살짝 다듬어요 */
  let first=cont;const base=a.sw[a.i];lastStop=null;let aborted=false;
  const thinkOn=t=>{if(!a.th)a.th=a.sw.map(()=>'');while(a.th.length<a.sw.length)a.th.push('');
    if(cont&&!a.thc&&a.th[a.i])a.th[a.i]+='\n\n— 이어쓰기 —\n\n';a.thc=1;a.th[a.i]+=t;paint(a)};
  if(a.th&&!cont)a.th[a.i]='';
  try{await(S.cfg.provider==='anthropic'?callA:callO)(msgs,t=>{
    if(first){first=false;if(/\S$/.test(base)&&/^[^\s.,!?…~)"'”’」』]/.test(t)&&/[.!?…"'”’」』)]$/.test(base))t=(base.endsWith('\n')?'':' ')+t}
    a.sw[a.i]+=t;paint(a)},{think:thinkOn})}
  catch(e){if(e.name==='AbortError')aborted=true;else a.error=e.ok?e.message:'연결하지 못했어요. 주소나 네트워크, CORS 허용 여부를 확인해 주세요.'}
  if(!aborted&&!a.error)a.cut=lastStop==='max_tokens'||lastStop==='length'?a.i:-1;
  ctrl=null;genMsg=null;busy(false);delete a.thc;
  if(!S)return;
  if(!a.sw[a.i]&&!a.error){if(a.th)a.th.splice(a.i,1);a.sw.splice(a.i,1);a.i=Math.max(0,a.sw.length-1);if(!a.sw.length){const j=ch.msgs.indexOf(a);if(j>=0)ch.msgs.splice(j,1)}}
  ch.updated=Date.now();save();if(ch===chat())render();
}
function guard(){
  if(ctrl){toast('답변이 끝나고 눌러 주세요');return false}
  if(!apiOk()){openMenu('api');toast('API 키, 모델, 주소를 확인해 주세요');return false}
  return true;
}
function regen(ch,m){if(!guard())return;if(txt(m)){m.sw.push('');if(m.th)m.th.push('');m.i=m.sw.length-1}gen(ch,m)}
function more(ch,m){if(!guard())return;if(!txt(m).trim())return regen(ch,m);gen(ch,m,true)}
function reply(ch){if(!guard())return;const a={id:uid(),role:'assistant',sw:[''],i:0,error:''};ch.msgs.push(a);gen(ch,a)}
async function send(){
  if(!vk||!S)return;
  if(ctrl){ctrl.abort();return}
  const t=$('#in').value.trim();if(!t)return;
  if(!apiOk()){openMenu('api');toast('API 키, 모델, 주소를 확인해 주세요');return}
  const ch=chat()||newChat(null);
  $('#in').value='';fit();
  if(!ch.charId&&ch.title==='새 대화')ch.title=t.replace(/\s+/g,' ').slice(0,24);
  ch.msgs.push({id:uid(),role:'user',sw:[t],i:0,error:''});
  const a={id:uid(),role:'assistant',sw:[''],i:0,error:''};ch.msgs.push(a);
  sub();await gen(ch,a);
}
function fit(){const e=$('#in');e.style.height='auto';e.style.height=Math.min(e.scrollHeight,160)+'px'}
$('#in').addEventListener('input',fit);
$('#in').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();send()}
});
$('#go').onclick=send;

/* ---------- 파일 ---------- */
function pickFile(accept,cb){const i=$('#fi');i.accept=accept;i.multiple=false;i.value='';i.onchange=()=>{const f=i.files[0];if(f)cb(f)};i.click()}
const readURL=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f)});
function shrink(url,max=256){return new Promise((res,rej)=>{
  const im=new Image();
  im.onload=()=>{const s=Math.min(im.width,im.height),d=Math.max(1,Math.min(max,s)),c=document.createElement('canvas');c.width=c.height=d;
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,d,d);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,d,d);res(c.toDataURL('image/jpeg',.86))};
  im.onerror=()=>rej(new Error('img'));im.src=url;})}
const latin1=a=>{let s='';for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return s};
/* 실리태번 PNG 카드: tEXt 청크의 chara(v2) / ccv3(v3)에 base64 JSON이 들어 있음 */
function pngCard(buf){
  const u=new Uint8Array(buf),dv=new DataView(buf),found={};let p=8;
  while(p+8<=u.length){
    const len=dv.getUint32(p),type=latin1(u.subarray(p+4,p+8));
    if(type==='tEXt'){const d=u.subarray(p+8,p+8+len),z=d.indexOf(0);if(z>0){const kw=latin1(d.subarray(0,z)).toLowerCase();if(kw==='chara'||kw==='ccv3')found[kw]=latin1(d.subarray(z+1))}}
    if(type==='IEND')break;p+=12+len;
  }
  const t=found.ccv3||found.chara;if(!t)return null;
  return JSON.parse(TD.decode(fromB(t.trim())));
}
function cardFrom(j){
  const d=j&&j.data&&typeof j.data==='object'?j.data:j||{};
  const c=fixChar({name:d.name||d.char_name,desc:d.description||d.char_persona,personality:d.personality,scenario:d.scenario||d.world_scenario,
    first:d.first_mes||d.char_greeting,alts:d.alternate_greetings,examples:d.mes_example||d.example_dialogue,system:d.system_prompt,post:d.post_history_instructions,notes:d.creator_notes});
  const cb=d.character_book,book=cb&&typeof cb==='object'?bookFrom(cb,c.name+' 로어북'):null;
  return{c,book:book&&book.entries.length?book:null};
}
/* 로어북 읽기: 우리 내보내기 파일 · 실리태번 월드 인포 · 캐릭터 카드 속 character_book */
function bookFrom(j,name){
  if(j&&j.type==='pipi-lorebook'&&j.book){const b=j.book;return fixBook({...b,id:uid(),on:false,entries:(b.entries||[]).map(e=>({...e,id:uid()}))})}
  const d=j||{},raw=Array.isArray(d.entries)?d.entries:d.entries&&typeof d.entries==='object'?Object.values(d.entries):[];
  const es=raw.filter(e=>e&&typeof e==='object').map((e,i)=>({e,o:+(e.order??e.insertion_order??i)||0})).sort((a,b)=>a.o-b.o).map(({e})=>fixEntry({
    name:str(e.comment)||str(e.name),keys:[].concat(e.keys||e.key||[]).filter(k=>typeof k==='string').join(', '),content:e.content,
    on:e.enabled!==undefined?e.enabled!==false:!e.disable,constant:!!e.constant}));
  return fixBook({name:str(d.name)||name,depth:d.scan_depth||d.scanDepth||4,entries:es});
}
async function importCard(f){
  try{
    const buf=await f.arrayBuffer(),u=new Uint8Array(buf);let j,av='';
    if(u[0]===0x89&&u[1]===0x50&&u[2]===0x4e&&u[3]===0x47){j=pngCard(buf);if(!j)throw 0;try{av=await shrink(await readURL(f))}catch(e){}}
    else j=JSON.parse(TD.decode(u));
    const {c,book}=cardFrom(j);c.avatar=av;
    if(book){S.books.push(book);c.book=book.id}
    S.chars.unshift(c);save();view.edit=c.id;view.sub=null;renderPane();
    toast('「'+c.name+'」 카드를 불러왔어요'+(book?' (로어북 '+book.entries.length+'개 항목도)':''));
  }catch(e){toast('캐릭터 카드를 읽지 못했어요')}
}
const readJSON=async f=>JSON.parse(TD.decode(new Uint8Array(await f.arrayBuffer())));
const baseName=f=>f.name.replace(/\.[^.]+$/,'');
/* 파일로 내보내기: 폰에서는 공유 시트(파일에 저장), 아니면 다운로드 */
function download(name,obj){
  const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});
  try{const fl=new File([blob],name,{type:'application/json'});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[fl]})){navigator.share({files:[fl]}).catch(()=>{});return}}catch(e){}
  const a=h('a',{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
}
const safeName=s=>(s||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,40)||'export';
/* 실리태번 채팅 완성 프리셋을 우리 블록으로 옮겨요 */
const ST_MAP={main:'main',charDescription:'char',charPersonality:'personality',scenario:'scenario',personaDescription:'persona',
  worldInfoBefore:'world',worldInfoAfter:'world',dialogueExamples:'examples',chatHistory:'history',jailbreak:'post'};
function fromST(j,name){
  const P=Array.isArray(j.prompts)?j.prompts.filter(Boolean):[],po=Array.isArray(j.prompt_order)?j.prompt_order:[];
  const ord=((po.find(x=>x&&x.character_id===100001)||po[po.length-1]||{}).order)||P.map(x=>({identifier:x.identifier,enabled:x.enabled!==false}));
  const blocks=[];
  for(const o of ord){if(!o)continue;const x=P.find(y=>y.identifier===o.identifier),k=ST_MAP[o.identifier],on=o.enabled!==false;
    if(k)blocks.push({kind:k,on,role:x&&x.role,text:k==='main'||k==='post'?str(x&&x.content):''});
    else if(x&&str(x.content).trim())blocks.push({kind:'custom',name:str(x.name)||o.identifier,on,role:x.role,text:x.content});
  }
  const sm={temp:'temperature',topP:'top_p',topK:'top_k',freq:'frequency_penalty',pres:'presence_penalty'},s={};
  for(const k in sm){const v=j[sm[k]];if(typeof v!=='number')continue;
    const neutral=(k==='topP'&&v>=1)||(k==='topK'&&v<=0)||((k==='freq'||k==='pres')&&v===0);s[k]={on:!neutral,v}}
  return fixPreset({name:str(j.name)||name,ctx:j.openai_max_context,max:j.openai_max_tokens,s,blocks});
}
async function importPreset(f){
  try{const j=await readJSON(f);let p;
    if(j&&j.type==='pipi-preset'&&j.preset)p=fixPreset({...j.preset,id:uid(),blocks:(j.preset.blocks||[]).map(b=>({...b,id:uid()}))});
    else if(j&&(Array.isArray(j.prompts)||'temperature' in j||'openai_max_context' in j))p=fromST(j,baseName(f));
    else throw 0;
    S.presets.push(p);save();view.edit=p.id;view.sub=null;renderPane();toast('「'+p.name+'」 프리셋을 불러왔어요');
  }catch(e){toast('프리셋 파일을 읽지 못했어요')}
}
async function importBook(f){
  try{const j=await readJSON(f);if(!j||typeof j!=='object')throw 0;
    const src=j.type==='pipi-lorebook'?j:j.data&&j.data.character_book?j.data.character_book:j;
    const b=bookFrom(src,baseName(f));if(!b.entries.length&&j.type!=='pipi-lorebook')throw 0;
    S.books.push(b);save();view.edit=b.id;view.sub=null;renderPane();toast('「'+b.name+'」 로어북을 불러왔어요 ('+b.entries.length+'개 항목)');
  }catch(e){toast('로어북 파일을 읽지 못했어요')}
}

/* =====================================================================
   채팅 보조 기능 — 메모리(기억 노트) · 관계(관계도)
   대화마다 따로 저장되고, 켜 두면 채팅 기록 바로 앞에 프롬프트로 들어가요.
   ===================================================================== */
/* ---------- 그림 아이콘 (이모지 대신 직접 그린 SVG) ---------- */
const CATI={
  book:'<path d="M12 6.5C10.2 5.2 7.6 4.6 4.5 4.8v12.6c3.1-.2 5.7.4 7.5 1.7 1.8-1.3 4.4-1.9 7.5-1.7V4.8c-3.1-.2-5.7.4-7.5 1.7zM12 6.5v12.6"/>',
  promise:'<path d="M12 10.2c-1.6-2.8-5.6-3.4-6.3-.8-.6 2.2 2.8 3 6.3.8zM12 10.2c1.6-2.8 5.6-3.4 6.3-.8.6 2.2-2.8 3-6.3.8zM12 10.2l-3.2 9M12 10.2l3.2 9"/><circle cx="12" cy="10.2" r="1.3"/>',
  secret:'<rect x="5" y="10.5" width="14" height="9.5" rx="2.6"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5M12 14.2v2.4"/>',
  heart:'<path d="M12 19.6s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 7.7a3.9 3.9 0 0 1 7 2.5c0 5.1-7 9.4-7 9.4z"/>',
  pin:'<path d="M12 21s-6-5.6-6-10.6a6 6 0 0 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.3" r="2.2"/>',
  spark:'<path d="M12 4c.6 3.9 2.2 5.4 6 6-3.8.6-5.4 2.1-6 6-.6-3.9-2.2-5.4-6-6 3.8-.6 5.4-2.1 6-6zM18.5 15.5c.2 1.3.8 1.8 2 2-1.2.2-1.8.7-2 2-.2-1.3-.8-1.8-2-2 1.2-.2 1.8-.7 2-2z"/>'
};
const ci=(k,c)=>{const e=h('span',{class:'ci','aria-hidden':'true',style:c?'--cc:'+c:null});e.innerHTML='<svg viewBox="0 0 24 24">'+CATI[k]+'</svg>';return e};

/* 귀여운 얼굴 16종: 머리 색은 사람마다 고른 파스텔 색 */
const FACE_KINDS=[['bun','토끼'],['cat','고양이'],['bear','곰'],['fox','여우'],['mouse','생쥐'],['frog','개구리'],['chick','병아리'],['ghost','유령'],
  ['robot','로봇'],['imp','꼬마 악마'],['angel','천사'],['king','왕관'],['flower','꽃'],['sprout','새싹'],['star','별 핀'],['cloud','구름']];
const FACES=FACE_KINDS.map(x=>x[0]);
const OLD_FACE={'🐰':'bun','🐱':'cat','🐻':'bear','🦊':'fox','🐶':'bear','🐼':'bear','🐸':'frog','🐯':'cat','🐨':'mouse','🐹':'mouse','🐧':'chick','🐥':'chick','🦄':'star','🐺':'fox','🦁':'king','🐮':'bear','🐷':'bun','🐵':'mouse','🐙':'ghost','🦋':'flower','👻':'ghost','🤖':'robot','👽':'robot','😈':'imp','👑':'king','🌙':'cloud','⭐':'star','🌸':'flower','🍓':'sprout','🧁':'cloud','🎀':'flower','🔮':'star'};
const mixHex=(a,b,t)=>{const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function faceSVG(kind,col){
  const ink='#3d2f3e',sh='rgba(70,40,70,.22)',dk=mixHex(col,'#7a4a6a',.3),lt=mixHex(col,'#ffffff',.55);
  const head='<circle cx="32" cy="37" r="20" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/>';
  const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="2.7" fill="'+ink+'"/><circle cx="'+(x+.9)+'" cy="'+(y-.9)+'" r=".9" fill="#fff"/>';
  const eyes=dot(25,37)+dot(39,37),happy='<path d="M22 37.5q3-3.4 6 0M36 37.5q3-3.4 6 0" stroke="'+ink+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  const blush='<ellipse cx="20.5" cy="43" rx="3.6" ry="2.2" fill="#ff8fae" opacity=".5"/><ellipse cx="43.5" cy="43" rx="3.6" ry="2.2" fill="#ff8fae" opacity=".5"/>';
  const smile='<path d="M29 43.5q3 2.6 6 0" stroke="'+ink+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
  const wmouth='<path d="M27.5 43q2.2 2.2 4.5 0q2.3 2.2 4.5 0" stroke="'+ink+'" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
  const face=(e,m)=>(e||eyes)+blush+(m||smile);
  const S={
    bun:'<ellipse cx="23.5" cy="15" rx="5.6" ry="14" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4" transform="rotate(-10 23.5 15)"/><ellipse cx="40.5" cy="15" rx="5.6" ry="14" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4" transform="rotate(10 40.5 15)"/><ellipse cx="23.5" cy="16" rx="2.6" ry="9" fill="#ffb3c8" transform="rotate(-10 23.5 16)"/><ellipse cx="40.5" cy="16" rx="2.6" ry="9" fill="#ffb3c8" transform="rotate(10 40.5 16)"/>'+head+face(0,wmouth),
    cat:'<path d="M14.5 30 15 12l13 9zM49.5 30 49 12l-13 9z" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4" stroke-linejoin="round"/><path d="M17.5 24.5l.3-7.5 5.6 3.9zM46.5 24.5l-.3-7.5-5.6 3.9z" fill="#ffb3c8"/>'+head+face(0,wmouth)+'<path d="M12 40h6M12.5 44.5l5.5-1.5M52 40h-6M51.5 44.5 46 43" stroke="'+sh+'" stroke-width="1.4" stroke-linecap="round"/>',
    bear:'<circle cx="15.5" cy="21.5" r="7.5" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/><circle cx="48.5" cy="21.5" r="7.5" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/><circle cx="15.5" cy="21.5" r="3.6" fill="'+dk+'"/><circle cx="48.5" cy="21.5" r="3.6" fill="'+dk+'"/>'+head+'<ellipse cx="32" cy="44" rx="7.6" ry="5.6" fill="'+lt+'"/>'+eyes+blush+'<ellipse cx="32" cy="41.6" rx="2.4" ry="1.7" fill="'+ink+'"/><path d="M29.6 45.4q2.4 1.8 4.8 0" stroke="'+ink+'" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
    fox:'<path d="M13 33 12 9l15 12zM51 33l1-24-15 12z" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4" stroke-linejoin="round"/><path d="M15.5 26 15.2 14.5l7.2 5.7zM48.5 26l.3-11.5-7.2 5.7z" fill="'+dk+'"/>'+head+'<path d="M13.5 41q9 1 13 9-7 2-13-9zM50.5 41q-9 1-13 9 7 2 13-9z" fill="#fff8f2" opacity=".9"/>'+face()+'<circle cx="32" cy="41.8" r="1.6" fill="'+ink+'"/>',
    mouse:'<circle cx="14" cy="23" r="10.5" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/><circle cx="50" cy="23" r="10.5" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/><circle cx="14" cy="23" r="6" fill="#ffc2d1"/><circle cx="50" cy="23" r="6" fill="#ffc2d1"/>'+head+face()+'<circle cx="32" cy="41.6" r="1.7" fill="#ff8fae"/>',
    frog:'<circle cx="22" cy="21" r="8.5" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/><circle cx="42" cy="21" r="8.5" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/><ellipse cx="32" cy="39" rx="21" ry="17" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/><circle cx="22" cy="21" r="4.6" fill="#fff"/><circle cx="42" cy="21" r="4.6" fill="#fff"/>'+dot(22,21.5)+dot(42,21.5)+blush+'<path d="M22 41q10 8 20 0" stroke="'+ink+'" stroke-width="2" fill="none" stroke-linecap="round"/>',
    chick:head+'<path d="M28 18q1-6 4-1q2-6 4 1q3-4 3 1" stroke="'+dk+'" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+happy+blush+'<path d="M28.5 41.5h7l-3.5 4.2z" fill="#ffb067" stroke="#e08a3e" stroke-width="1" stroke-linejoin="round"/>',
    ghost:'<path d="M12 37a20 20 0 0 1 40 0v17l-5-3.6-5 3.6-5-3.6-5 3.6-5-3.6-5 3.6-5-3.6-5 3.6z" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="25" cy="36" rx="2.6" ry="3.6" fill="'+ink+'"/><ellipse cx="39" cy="36" rx="2.6" ry="3.6" fill="'+ink+'"/>'+blush+'<ellipse cx="32" cy="44" rx="2.3" ry="2.8" fill="'+ink+'"/>',
    robot:'<path d="M32 17V9" stroke="'+dk+'" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="8" r="3.2" fill="#ffd36e" stroke="'+sh+'" stroke-width="1.2"/><rect x="12" y="17" width="40" height="38" rx="12" fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"/><rect x="8" y="31" width="4" height="10" rx="2" fill="'+dk+'"/><rect x="52" y="31" width="4" height="10" rx="2" fill="'+dk+'"/><rect x="19" y="28" width="26" height="13" rx="6.5" fill="#3d3550"/><rect x="23" y="32" width="5" height="5" rx="1.6" fill="#8ff0e0"/><rect x="36" y="32" width="5" height="5" rx="1.6" fill="#8ff0e0"/><path d="M27 47.5h10" stroke="'+ink+'" stroke-width="2" stroke-linecap="round"/>',
    imp:'<path d="M17 25q-5-9 1-15 0 7 7 9zM47 25q5-9-1-15 0 7-7 9z" fill="#ff8fa6" stroke="#d8667e" stroke-width="1.2" stroke-linejoin="round"/>'+head+face(0,'<path d="M28 43q4 3.4 8 0" stroke="'+ink+'" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M33.4 44.2l1.2 2.2 1-2.6" fill="#fff" stroke="'+ink+'" stroke-width="1" stroke-linejoin="round"/>'),
    angel:'<ellipse cx="32" cy="11" rx="12" ry="3.6" fill="none" stroke="#ffd36e" stroke-width="3"/>'+head+face(happy),
    king:head+'<path d="M19 22 21 9l6 7 5-9 5 9 6-7 2 13z" fill="#ffd36e" stroke="#e0aa3e" stroke-width="1.3" stroke-linejoin="round"/><circle cx="32" cy="18" r="1.8" fill="#ff8fae"/>'+face(),
    flower:'<g fill="'+lt+'" stroke="'+sh+'" stroke-width="1.2"><circle cx="32" cy="13" r="8"/><circle cx="12" cy="27" r="8"/><circle cx="52" cy="27" r="8"/><circle cx="16" cy="51" r="8"/><circle cx="48" cy="51" r="8"/></g>'+head+face(happy),
    sprout:'<path d="M32 18v-6" stroke="#6fae5e" stroke-width="2.4" stroke-linecap="round"/><path d="M32 12q-10-6-13 2 8 4 13-2zM32 12q10-6 13 2-8 4-13-2z" fill="#9ed98a" stroke="#6fae5e" stroke-width="1.2" stroke-linejoin="round"/>'+head+face(),
    star:head+'<path d="M45 14l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#ffd36e" stroke="#e0aa3e" stroke-width="1.2" stroke-linejoin="round"/>'+face('<path d="M25 33.5v7M21.5 37h7M39 33.5v7M35.5 37h7" stroke="'+ink+'" stroke-width="2.2" stroke-linecap="round"/>'),
    cloud:'<g fill="'+col+'" stroke="'+sh+'" stroke-width="1.4"><circle cx="20" cy="32" r="11"/><circle cx="32" cy="25" r="13"/><circle cx="45" cy="32" r="11"/><rect x="11" y="31" width="42" height="22" rx="11"/></g><path d="M12.5 36h39" stroke="'+col+'" stroke-width="6"/>'+face(happy)
  };
  return '<svg viewBox="0 0 64 64" aria-hidden="true">'+(S[kind]||S.bun)+'</svg>';
}
/* 호감도 그림: 반짝 하트 · 하트 · 빈 하트 · 화남 · 깨진 하트 */
function heartSVG(a){
  const H='M12 20.2s-7.6-4.6-7.6-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.6 2.8c0 5.6-7.6 10.2-7.6 10.2z';
  const g=a>=70?'<path d="'+H+'" fill="#ff6fa5"/><path d="M8.2 9.6a2.4 2.4 0 0 1 2-1.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M19.6 2.6c.3 1.6.9 2.2 2.4 2.4-1.5.3-2.1.9-2.4 2.4-.3-1.5-.9-2.1-2.4-2.4 1.5-.2 2.1-.8 2.4-2.4z" fill="#ffd36e"/>'
    :a>=30?'<path d="'+H+'" fill="#ff9cc2"/><path d="M8.2 9.6a2.4 2.4 0 0 1 2-1.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    :a>-30?'<path d="'+H+'" fill="none" stroke="#d6a3bb" stroke-width="2"/>'
    :a>-70?'<path d="M9.5 3.5c.2 3.4-1.2 5.6-5 5.8M14.5 3.5c-.2 3.4 1.2 5.6 5 5.8M9.5 20.5c.2-3.4-1.2-5.6-5-5.8M14.5 20.5c-.2-3.4 1.2-5.6 5-5.8" stroke="#ff6b7d" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
    :'<path d="'+H+'" fill="#9aa6cf"/><path d="M12 7.6 10.4 11l2.6 2.2-1.8 3.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true">'+g+'</svg>';
}
const hIco=a=>{const e=h('span',{class:'hic'});e.innerHTML=heartSVG(a);return e};
/* 질감 버튼 그림 */
const TEXI={
  glass:'<svg viewBox="0 0 40 40"><circle cx="19" cy="21" r="12" fill="rgba(255,255,255,.28)" stroke="#fff" stroke-width="1.8"/><path d="M12 18.5a8 8 0 0 1 6-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="30.5" cy="9.5" r="3.6" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="1.4"/><circle cx="32" cy="29" r="2" fill="rgba(255,255,255,.4)" stroke="#fff" stroke-width="1.1"/></svg>',
  felt:'<svg viewBox="0 0 40 40"><circle cx="19" cy="20" r="12" fill="#e98aa8" stroke="#c96788" stroke-width="1.2"/><path d="M9 15.5q10 3 19-6M7.6 21q12 2 22.6-8.5M9.5 27q11-1 20-10.5M14 31q8-3 15.5-9" stroke="#ffc2d3" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M29.5 27q4 3 3 7.5" stroke="#c96788" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  pud:'<svg viewBox="0 0 40 40"><ellipse cx="20" cy="33" rx="15" ry="3.6" fill="#fff" stroke="#e7d6c6" stroke-width="1.2"/><path d="M10.5 31.5 13.5 15h13l3 16.5z" fill="#ffd77e" stroke="#e7a84a" stroke-width="1.2" stroke-linejoin="round"/><path d="M13.5 15q6.5-3 13 0l.8 4.3q-3.5 2.2-5.3.2-2 2.6-4 .3-2.3 1.9-5.3-.3z" fill="#b8642c"/><path d="M15 22.5l-1 6" stroke="#fff4d8" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="11.5" r="3" fill="#ff6f8f"/><path d="M20.5 8.6q1.5-3 4-3.4" stroke="#6fae5e" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>'
};

const CATS=[{k:'사건',e:'book',c:'#9cc8ff'},{k:'약속',e:'promise',c:'#ffd08a'},{k:'비밀',e:'secret',c:'#c9adff'},{k:'감정',e:'heart',c:'#ffa3c7'},{k:'정보',e:'pin',c:'#9fe3c0'},{k:'기타',e:'spark',c:'#dcdcea'}];
const catOf=k=>CATS.find(c=>c.k===k)||CATS[CATS.length-1];
const PASTEL=['#ffc6dd','#ffd6b8','#fff0a8','#c9f0c2','#bfe6ff','#d6c8ff','#f3c6ff','#e6e6ef'];
const QTAGS=['소꿉친구','친구','연인','짝사랑','썸','가족','남매','동료','라이벌','원수','보호자','주종','스승','비밀 공유','신뢰','경계'];
const AUXI={
  aux:'<svg viewBox="0 0 24 24"><path d="M12 3.5c.6 3.9 2.3 5.6 6 6.2-3.7.6-5.4 2.3-6 6.2-.6-3.9-2.3-5.6-6-6.2 3.7-.6 5.4-2.3 6-6.2z"/><path d="M18.5 15.5c.25 1.3.8 1.85 2 2.1-1.2.25-1.75.8-2 2.1-.25-1.3-.8-1.85-2-2.1 1.2-.25 1.75-.8 2-2.1z"/></svg>',
  mem:'<svg viewBox="0 0 24 24"><path d="M6 3.5h10.5A1.5 1.5 0 0 1 18 5v15.5l-6-3.6-6 3.6V5A1.5 1.5 0 0 1 6 3.5z"/><path d="M12 13.2s-2.8-1.6-2.8-3.4a1.4 1.4 0 0 1 2.8-.4 1.4 1.4 0 0 1 2.8.4c0 1.8-2.8 3.4-2.8 3.4z"/></svg>',
  rel:'<svg viewBox="0 0 24 24"><circle cx="6.5" cy="7" r="2.8"/><circle cx="17.5" cy="7" r="2.8"/><circle cx="12" cy="18" r="2.8"/><path d="M9.2 7.6h5.6M7.8 9.6l2.9 5.9M16.2 9.6l-2.9 5.9"/></svg>',
  upd:'<svg viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.6 4.2v3.6H16"/><path d="M12 8.6c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3z"/></svg>',
  set:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>'
};
const fixCard=c=>({id:str(c.id)||uid(),cat:catOf(c.cat).k,title:str(c.title),text:str(c.text)});
const fixMem=m=>{m=m||{};return{on:!!m.on,notes:str(m.notes),cards:Array.isArray(m.cards)?m.cards.filter(Boolean).map(fixCard):[]}};
const fixPerson=p=>({id:str(p.id)||uid(),name:str(p.name)||'이름 없음',icon:FACES.includes(p.icon)?p.icon:OLD_FACE[p.icon]||FACES[0],color:PASTEL.includes(p.color)?p.color:PASTEL[0]});
const fixLink=l=>({id:str(l.id)||uid(),from:str(l.from),to:str(l.to),aff:Math.round(num(l.aff,0,-100,100)),tags:Array.isArray(l.tags)?l.tags.filter(t=>typeof t==='string'&&t.trim()).map(t=>t.trim().slice(0,20)):[],note:str(l.note)});
function fixRel(r){r=r||{};const people=Array.isArray(r.people)?r.people.filter(Boolean).map(fixPerson):[],ids=new Set(people.map(p=>p.id));
  return{on:!!r.on,people,links:Array.isArray(r.links)?r.links.filter(Boolean).map(fixLink).filter(l=>ids.has(l.from)&&ids.has(l.to)&&l.from!==l.to):[]}}
const fixAux=a=>{a=a||{};const g=x=>({sys:str(x&&x.sys),upd:str(x&&x.upd)});return{mem:g(a.mem),rel:g(a.rel)}};
const M=ch=>ch.mem||(ch.mem=fixMem()),R=ch=>ch.rel||(ch.rel=fixRel());
const affEN=a=>a>=80?'deep affection':a>=50?'fond':a>=20?'slightly fond':a>-20?'neutral':a>-50?'uneasy':a>-80?'hostile':'hatred';
const affWord=a=>a>=80?'깊은 애정':a>=50?'호감':a>=20?'조금 호감':a>-20?'보통':a>-50?'불편함':a>-80?'적대':'증오';
const pName=(r,id)=>{const p=r.people.find(x=>x.id===id);return p?p.name:'?'};

/* ---------- 프롬프트에 들어가는 글 ---------- */
function memText(ch){
  const m=M(ch);if(!m.on)return '';
  const cards=CATS.map(c=>m.cards.filter(x=>x.cat===c.k&&(x.title.trim()||x.text.trim())).map(x=>'• ['+c.k+'] '+x.title.trim()+(x.title.trim()&&x.text.trim()?' — ':'')+x.text.trim())).flat();
  if(!m.notes.trim()&&!cards.length)return '';
  return['[Memory Notes — important things that have happened in this conversation so far]',m.notes.trim(),cards.join('\n'),S.aux.mem.sys.trim()].filter(Boolean).join('\n');
}
function relText(ch){
  const r=R(ch);if(!r.on||!r.links.length)return '';
  const lines=r.links.map(l=>'• '+pName(r,l.from)+' → '+pName(r,l.to)+': affinity '+l.aff+' ('+affEN(l.aff)+')'+(l.tags.length?' · '+l.tags.join(', '):'')+(l.note.trim()?' · '+l.note.trim():''));
  return['[Relationship Map — how the person on the left of the arrow feels about the person on the right]',lines.join('\n'),S.aux.rel.sys.trim()].filter(Boolean).join('\n');
}
const auxMsgs=ch=>ch?[memText(ch),relText(ch),plText(ch)].filter(Boolean).map(t=>({role:'system',content:t})):[];

/* ---------- 입력창 왼쪽 ✦ 버튼과 작은 창 ---------- */
function auxPop(open){
  const p=$('#auxp'),b=$('#aux'),ch=chat();
  if(open===undefined)open=p.hidden;
  if(open&&!ch){toast('대화를 먼저 시작해 주세요');return}
  p.hidden=!open;b.setAttribute('aria-expanded',String(open));
  if(open)drawAuxPop();
}
function drawAuxPop(){
  const ch=chat();if(!ch)return;const m=M(ch),r=R(ch),p=PL(ch),n=p.lists.reduce((a,l)=>a+l.songs.length,0);
  const row=(k,label,info,obj)=>h('div',{class:'axr'},
    h('button',{type:'button',class:'axm',onclick:()=>{auxPop(false);k==='music'?openPl():openMenu(k)}},h('span',{class:'axi '+k}),h('span',{class:'tx'},h('b',{text:label}),h('small',{text:info}))),
    SW(obj.on,v=>{obj.on=v;save();auxDot()},label+' 프롬프트에 넣기'));
  const ic=$('#auxp');ic.replaceChildren(
    row('mem','메모리','카드 '+m.cards.length+'개'+(m.notes.trim()?' · 메모 있음':''),m),
    row('rel','관계',r.people.length+'명 · 관계 '+r.links.length+'개',r),
    row('music','플리',p.lists.length?'카세트 '+p.lists.length+'개 · '+n+'곡':'카세트 만들기',p),
    h('p',{class:'axn',text:'켜 두면 AI에게 같이 보내요'}));
  ic.querySelector('.axi.mem').innerHTML=AUXI.mem;ic.querySelector('.axi.rel').innerHTML=AUXI.rel;ic.querySelector('.axi.music').innerHTML=MI.note;
}
function auxDot(){const ch=chat();$('#aux').classList.toggle('lit',!!ch&&(M(ch).on||R(ch).on||PL(ch).on))}

/* ---------- 공용: 시트 윗줄 (켜기 스위치 · AI 업데이트 · 설정) ---------- */
function auxHead(kind,obj){
  const ib=(icon,label,f)=>{const b=h('button',{class:'ib',type:'button','aria-label':label,title:label,onclick:f});b.innerHTML=AUXI[icon];return b};
  return h('div',{class:'axh'},
    h('span',{class:'tx'},h('b',{text:obj.on?'켜짐':'꺼짐'}),h('small',{text:obj.on?'AI에게 같이 보내요':'AI에게 안 보내요'})),
    SW(obj.on,v=>{obj.on=v;save();auxDot();renderPane()},'프롬프트에 넣기'),
    ib('upd','AI로 업데이트',()=>aiUpdate(kind)),
    ib('set','설정',()=>{view.edit='set';renderPane()}));
}
function auxSettings(kind){
  const o=S.aux[kind],what=kind==='mem'?'기억 노트':'관계도';
  return{title:what+' 설정',body:[
    fld(what+'와 함께 보낼 지시',o,'sys',{multi:1,rows:5,ph:kind==='mem'?'예: 기억 노트의 일을 자연스럽게 떠올리며 말해. 비밀은 쉽게 밝히지 마.':'예: 관계와 호감도에 맞게 말투와 거리감을 바꿔. 호감도가 낮으면 퉁명스럽게.'}),
    fld('AI 업데이트할 때 지시',o,'upd',{multi:1,rows:5,ph:kind==='mem'?'예: 감정 변화는 꼭 감정 카드로 남겨줘. 사소한 잡담은 빼.':'예: 호감도는 한 번에 20 이상 바꾸지 마. 태그는 두 개까지만.'}),
    NOTE('이 설정은 모든 대화에 같이 적용돼요. '+what+' 내용 자체는 대화마다 따로예요.')]};
}

/* ---------- 메모리 (기억 노트) ---------- */
let memFilter='';
function paneMem(){
  const ch=chat();if(!ch)return{title:'메모리',body:[NOTE('열린 대화가 없어요.')]};
  const m=M(ch);
  if(view.edit==='set')return auxSettings('mem');
  if(view.edit==='upd')return updPane('mem');
  if(view.edit){const c=m.cards.find(x=>x.id===view.edit);if(c)return cardEd(m,c);view.edit=null}
  const list=m.cards.filter(c=>!memFilter||c.cat===memFilter);
  return{title:'메모리',body:[
    auxHead('mem',m),
    fld('자유 메모',m,'notes',{multi:1,rows:4,ph:'아무거나 적어 둬요. 켜 두면 AI도 같이 봐요.'}),
    SEC('기억 카드'),
    h('div',{class:'chips'},h('button',{type:'button',class:'chip'+(memFilter?'':' on'),text:'전체 '+m.cards.length,onclick:()=>{memFilter='';renderPane()}}),
      CATS.map(c=>{const n=m.cards.filter(x=>x.cat===c.k).length;return h('button',{type:'button',class:'chip'+(memFilter===c.k?' on':''),style:'--cc:'+c.c,onclick:()=>{memFilter=memFilter===c.k?'':c.k;renderPane()}},ci(c.e,c.c),c.k+(n?' '+n:''))})),
    h('div',{class:'tools'},BTN('+ 새 카드',()=>{const c=fixCard({cat:memFilter||'사건'});m.cards.unshift(c);save();view.edit=c.id;renderPane()})),
    list.length?h('div',{class:'cards'},list.map(c=>{const k=catOf(c.cat);
      return h('button',{type:'button',class:'mcard',style:'--cc:'+k.c,onclick:()=>{view.edit=c.id;renderPane()}},
        h('span',{class:'mc-cat'},ci(k.e,k.c),k.k),h('b',{text:c.title||'제목 없음'}),c.text?h('p',{text:c.text}):null)})):
      NOTE(m.cards.length?'이 분류엔 카드가 없어요.':'아직 카드가 없어요. 직접 만들거나, 위의 업데이트 버튼을 누르면 AI가 대화를 읽고 채워 줘요.')]};
}
function cardEd(m,c){
  return{title:c.title||'카드',body:[
    h('div',{class:'f'},h('span',{text:'분류'}),h('div',{class:'chips'},CATS.map(k=>h('button',{type:'button',class:'chip'+(c.cat===k.k?' on':''),style:'--cc:'+k.c,
      onclick:()=>{c.cat=k.k;save();renderPane()}},ci(k.e,k.c),k.k)))),
    fld('제목',c,'title',{ph:'예: 별빛 축제에서 약속함',after:()=>{$('#dt').textContent=c.title||'카드'}}),
    fld('내용',c,'text',{multi:1,rows:6,ph:'자세한 내용'}),
    h('div',{class:'tools'},BTN('카드 삭제',()=>{if(confirm('이 카드를 지울까요?')){m.cards.splice(m.cards.indexOf(c),1);save();view.edit=null;renderPane()}},1))]};
}

/* ---------- 관계 (관계도) ---------- */
function relMap(r){
  const W=320,H=r.people.length>4?300:250,cx=W/2,cy=H/2-6,n=r.people.length,rad=n<=1?0:n===2?95:Math.min(110,H/2-46);
  const pos={};r.people.forEach((p,i)=>{const a=-Math.PI/2+i*2*Math.PI/n+(n===2?Math.PI/2:0);pos[p.id]=[cx+rad*Math.cos(a),cy+rad*Math.sin(a)]});
  const has=(a,b)=>r.links.some(l=>l.from===a&&l.to===b);
  let lines='',marks='';
  for(const l of r.links){const A=pos[l.from],B=pos[l.to];if(!A||!B)continue;
    const dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,off=has(l.to,l.from)?16:0;
    const sx=A[0]+ux*30,sy=A[1]+uy*30,ex=B[0]-ux*32,ey=B[1]-uy*32,mx=(sx+ex)/2-uy*off*2,my=(sy+ey)/2+ux*off*2;
    const pos_=l.aff>=0,w=(1.6+Math.abs(l.aff)/40).toFixed(1),col=pos_?'var(--rl-pos)':'var(--rl-neg)';
    lines+='<path d="M'+sx.toFixed(1)+' '+sy.toFixed(1)+'Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+ex.toFixed(1)+' '+ey.toFixed(1)+'" stroke="'+col+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"'+(pos_?'':' stroke-dasharray="5 5"')+' marker-end="url(#rl-ar'+(pos_?'p':'n')+')" opacity="'+(0.55+Math.abs(l.aff)/250).toFixed(2)+'"/>';
    const tx=(sx+2*mx+ex)/4,ty=(sy+2*my+ey)/4;
    marks+='<g class="rl-mk" data-l="'+escA(l.id)+'" role="button" tabindex="0" aria-label="'+escA(pName(r,l.from)+'에서 '+pName(r,l.to)+' 관계 편집')+'"><circle cx="'+tx.toFixed(1)+'" cy="'+ty.toFixed(1)+'" r="13" class="rl-bub"/>'+heartSVG(l.aff).replace('<svg ','<svg x="'+(tx-9).toFixed(1)+'" y="'+(ty-9).toFixed(1)+'" width="18" height="18" style="width:18px;height:18px" ')+'</g>';
  }
  const nodes=r.people.map(p=>{const[x,y]=pos[p.id];return '<g class="rl-nd" data-p="'+escA(p.id)+'" role="button" tabindex="0" aria-label="'+escA(p.name)+' 편집"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="28" fill="'+mixHex(p.color,'#ffffff',.6)+'" class="rl-face"/>'+faceSVG(p.icon,p.color).replace('<svg ','<svg x="'+(x-25).toFixed(1)+'" y="'+(y-26).toFixed(1)+'" width="50" height="50" style="width:50px;height:50px" ')+'<text x="'+x.toFixed(1)+'" y="'+(y+45).toFixed(1)+'" text-anchor="middle" class="rl-name">'+esc(p.name.slice(0,8))+'</text></g>'}).join('');
  const box=h('div',{class:'rl-map'});
  box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="관계도"><defs>'+
    '<marker id="rl-arp" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="var(--rl-pos)"/></marker>'+
    '<marker id="rl-arn" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="var(--rl-neg)"/></marker></defs>'+
    lines+nodes+marks+'</svg>';
  const go=e=>{const g=e.target.closest('[data-p],[data-l]');if(!g)return;view.edit=(g.dataset.p?'p:'+g.dataset.p:'l:'+g.dataset.l);renderPane()};
  box.onclick=go;box.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(e)}};
  return box;
}
function face(p,cls){const e=h('span',{class:'face'+(cls?' '+cls:''),style:'background:'+mixHex(p.color,'#ffffff',.6),'aria-hidden':'true'});e.innerHTML=faceSVG(p.icon,p.color);return e}
function linkCard(r,l){
  const a=r.people.find(p=>p.id===l.from),b=r.people.find(p=>p.id===l.to);
  return h('button',{type:'button',class:'rcard',onclick:()=>{view.edit='l:'+l.id;renderPane()}},
    h('span',{class:'rc-top'},face(a),h('b',{text:a.name}),h('i',{class:'rc-ar',text:'→'}),face(b),h('b',{text:b.name})),
    h('span',{class:'aff'+(l.aff<0?' neg':'')},h('i',{style:'width:'+Math.abs(l.aff)+'%'}),h('em',{},hIco(l.aff),l.aff+' · '+affWord(l.aff))),
    l.tags.length?h('span',{class:'chips sm'},l.tags.map(t=>h('i',{class:'chip on',text:'#'+t}))):null,
    l.note.trim()?h('small',{text:l.note.trim()}):null);
}
function paneRel(){
  const ch=chat();if(!ch)return{title:'관계',body:[NOTE('열린 대화가 없어요.')]};
  const r=R(ch);
  if(view.edit==='set')return auxSettings('rel');
  if(view.edit==='upd')return updPane('rel');
  if(view.edit&&view.edit.startsWith('p:')){const p=r.people.find(x=>x.id===view.edit.slice(2));if(p)return personEd(r,p)}
  if(view.edit&&view.edit.startsWith('l:')){const l=r.links.find(x=>x.id===view.edit.slice(2));if(l)return linkEd(r,l)}
  view.edit=null;
  const c=charOf(ch),pe=persona(),names=new Set(r.people.map(p=>p.name));
  const addP=(name,pref)=>{const used=new Set(r.people.map(x=>x.icon)),icon=pref&&!used.has(pref)?pref:FACES.find((f,i)=>!used.has(f)&&i%3===r.people.length%3)||FACES.find(f=>!used.has(f))||FACES[0];
    const p=fixPerson({name,icon,color:PASTEL[(r.people.length*3+1)%PASTEL.length]});r.people.push(p);save();return p};
  return{title:'관계',body:[
    auxHead('rel',r),
    r.people.length?relMap(r):h('div',{class:'rl-empty'},h('span',{class:'rl-pair'},face({icon:'bun',color:'#ffc6dd'},'lg'),face({icon:'cat',color:'#bfe6ff'},'lg')),h('p',{text:'아직 아무도 없어요. 아래에서 사람을 추가해 봐요!'})),
    SEC('사람'),
    h('div',{class:'chips'},r.people.map(p=>h('button',{type:'button',class:'pchip',onclick:()=>{view.edit='p:'+p.id;renderPane()}},face(p,'sm'),p.name)),
      c&&!names.has(c.name)?h('button',{type:'button',class:'chip add',text:'+ '+c.name,onclick:()=>{addP(c.name,'cat');renderPane()}}):null,
      !names.has(uname())?h('button',{type:'button',class:'chip add',text:'+ '+uname(),onclick:()=>{addP(uname(),'bun');renderPane()}}):null,
      h('button',{type:'button',class:'chip add',text:'+ 새 사람',onclick:()=>{const p=addP('');p.name='';view.edit='p:'+p.id;renderPane()}})),
    SEC('관계'),
    r.people.length>=2?h('div',{class:'tools'},BTN('+ 관계 추가',()=>{const l=fixLink({from:r.people[0].id,to:r.people[1].id,aff:30});r.links.push(l);save();view.edit='l:'+l.id;renderPane()})):NOTE('사람이 두 명 이상 있어야 관계를 이을 수 있어요.'),
    r.links.length?h('div',{class:'cards'},r.links.map(l=>linkCard(r,l))):null]};
}
function personEd(r,p){
  return{title:p.name||'새 사람',body:[
    h('div',{class:'pbig'},face(p,'lg')),
    fld('이름',p,'name',{ph:'예: 루나',after:()=>{$('#dt').textContent=p.name||'새 사람'}}),
    h('div',{class:'f'},h('span',{text:'얼굴'}),h('div',{class:'faces'},FACE_KINDS.map(([f,n])=>{const b=h('button',{type:'button',class:'fpick'+(p.icon===f?' on':''),'aria-label':n,title:n,onclick:()=>{p.icon=f;save();renderPane()}});b.innerHTML=faceSVG(f,p.color);return b}))),
    h('div',{class:'f'},h('span',{text:'색'}),h('div',{class:'faces'},PASTEL.map(c=>h('button',{type:'button',class:'cpick'+(p.color===c?' on':''),style:'background:'+c,'aria-label':'색 '+c,onclick:()=>{p.color=c;save();renderPane()}})))),
    h('div',{class:'tools'},BTN('사람 삭제',()=>{if(confirm('「'+(p.name||'이 사람')+'」을 지울까요? 이어진 관계도 같이 지워져요.')){r.people.splice(r.people.indexOf(p),1);
      r.links=r.links.filter(l=>l.from!==p.id&&l.to!==p.id);save();view.edit=null;renderPane()}},1))]};
}
function linkEd(r,l){
  const sel=(key,label)=>{const s=h('select',{'aria-label':label},r.people.map(p=>h('option',{value:p.id,text:p.name})));s.value=l[key];
    s.onchange=()=>{l[key]=s.value;if(l.from===l.to){toast('자기 자신과는 이을 수 없어요');l[key]=key==='from'?r.people.find(p=>p.id!==l.to).id:r.people.find(p=>p.id!==l.from).id}save();renderPane()};return s};
  const tagIn=h('input',{type:'text',placeholder:'태그 쓰고 추가',enterkeyhint:'done'});
  const addTag=t=>{t=t.trim().replace(/^#/,'').slice(0,20);if(t&&!l.tags.includes(t)){l.tags.push(t);save();renderPane()}};
  tagIn.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addTag(tagIn.value)}};
  return{title:pName(r,l.from)+' → '+pName(r,l.to),body:[
    h('div',{class:'lsel'},sel('from','누가'),h('span',{class:'rc-ar',text:'→'}),sel('to','누구를')),
    NOTE('화살표 왼쪽 사람이 오른쪽 사람을 어떻게 생각하는지예요. 반대 방향은 관계를 하나 더 만들면 돼요.'),
    SL('호감도',()=>l.aff,v=>{l.aff=v},{min:-100,max:100,step:5,fmt:v=>v+' · '+affWord(v)}),
    h('div',{class:'f'},h('span',{text:'태그'}),
      l.tags.length?h('div',{class:'chips'},l.tags.map(t=>h('button',{type:'button',class:'chip on','aria-label':t+' 태그 지우기',onclick:()=>{l.tags.splice(l.tags.indexOf(t),1);save();renderPane()}},'#'+t+' ✕'))):null,
      h('div',{class:'tagadd'},tagIn,BTN('추가',()=>addTag(tagIn.value),1)),
      h('div',{class:'chips'},QTAGS.filter(t=>!l.tags.includes(t)).map(t=>h('button',{type:'button',class:'chip',text:'+ '+t,onclick:()=>addTag(t)})))),
    fld('메모',l,'note',{multi:1,rows:3,ph:'예: 어릴 때 구해준 일 때문에 은근히 신경 씀'}),
    h('div',{class:'tools'},BTN('관계 삭제',()=>{if(confirm('이 관계를 지울까요?')){r.links.splice(r.links.indexOf(l),1);save();view.edit=null;renderPane()}},1))]};
}

/* ---------- AI 업데이트 (버튼 눌렀을 때만) ---------- */
let pend=null; // {kind, chatId, loading, items:[{ok,label,detail,apply}]}
function transcript(ch,limit){
  const c=charOf(ch),out=[];let used=0;
  for(let i=ch.msgs.length-1;i>=0;i--){const t=txt(ch.msgs[i]).trim();if(!t)continue;
    const line=(ch.msgs[i].role==='user'?uname():c?c.name:'AI')+': '+t,k=tok(line)+2;if(used+k>limit&&out.length)break;out.unshift(line);used+=k}
  return out.join('\n\n');
}
async function aiText(ms,max){
  ctrl=new AbortController();let s='';
  try{await(S.cfg.provider==='anthropic'?callA:callO)(ms,t=>{s+=t},{max})}finally{ctrl=null}
  return s;
}
function parseJSON(s){const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)throw fail('AI 답을 읽지 못했어요. 다시 눌러 봐요.');
  try{return JSON.parse(s.slice(a,b+1))}catch(e){throw fail('AI 답을 읽지 못했어요. 다시 눌러 봐요.')}}
async function aiUpdate(kind){
  const ch=chat();if(!ch)return;
  if(!apiOk()){openMenu('api');toast('API 키, 모델, 주소를 확인해 주세요');return}
  if(ctrl){toast('지금 다른 답을 받는 중이에요');return}
  if(!ch.msgs.some(m=>txt(m).trim())){toast('읽을 대화가 아직 없어요');return}
  pend={kind,chatId:ch.id,loading:true,items:[]};view.edit='upd';renderPane();
  const pr=preset(),limit=Math.max(1500,Math.min(pr.ctx,100000)-5000),c=charOf(ch);
  const ctx=transcript(ch,limit),extra=S.aux[kind].upd.trim();let sys;
  if(kind==='mem'){
    const m=M(ch);
    sys=['You are an assistant that organizes the memory of a roleplay conversation. Read the conversation below and record, as cards, what must be remembered to continue the story.',
      'Each card\'s "cat" must be exactly one of these Korean values: '+CATS.map(c=>c.k).join(', ')+' (사건=event, 약속=promise, 비밀=secret, 감정=feeling, 정보=info, 기타=other).',
      'Existing cards: '+JSON.stringify(m.cards.map(c=>({id:c.id,cat:c.cat,title:c.title,text:c.text}))),
      'Rules: Do not recreate anything that already exists. Put only cards whose content changed into "edit" with their id, and new cards into "add". Keep titles short and text to one or two specific sentences. Never invent events that are not in the conversation. Write titles and text in the conversation\'s language (usually Korean).',
      extra?'Additional instruction: '+extra:'',
      'Reply with JSON only, no explanation: {"add":[{"cat":"사건","title":"…","text":"…"}],"edit":[{"id":"…","cat":"…","title":"…","text":"…"}]}'].filter(Boolean).join('\n\n');
  }else{
    const r=R(ch);
    sys=['You are an assistant that tracks relationships between characters in a roleplay conversation. Read the conversation below and update the relationship map.',
      'People (use only these exact names): '+JSON.stringify(r.people.map(p=>p.name)),
      'Current relationships: '+JSON.stringify(r.links.map(l=>({from:pName(r,l.from),to:pName(r,l.to),aff:l.aff,tags:l.tags,note:l.note}))),
      'Rules: Each link is directional — how "from" feels about "to". "aff" is an integer from -100 to 100. "tags" are 1–3 short tags of one or two words describing the relationship (e.g. 소꿉친구, 짝사랑, 라이벌, 비밀 공유). "note" is one sentence. Include only relationships that changed or newly appeared in the conversation. Never invent anything without evidence in the conversation. Write tags and notes in the conversation\'s language (usually Korean).',
      extra?'Additional instruction: '+extra:'',
      'Reply with JSON only, no explanation: {"links":[{"from":"name","to":"name","aff":40,"tags":["…"],"note":"…"}]}'].filter(Boolean).join('\n\n');
  }
  try{
    const out=parseJSON(await aiText([{role:'system',content:sys},{role:'user',content:'[Conversation]\n'+ctx+'\n\nBased on the conversation above, output JSON only.'}],Math.max(pr.max,2048)));
    if(!pend||pend.chatId!==ch.id)return;
    pend.items=kind==='mem'?memItems(M(ch),out):relItems(R(ch),out);pend.loading=false;
  }catch(e){
    if(!pend)return;pend=null;view.edit=null;
    if(e.name!=='AbortError')toast(e.ok?e.message:'연결하지 못했어요. 네트워크나 API 설정을 확인해 주세요.',3500);
  }
  if(dlg.open&&(view.tab===kind))renderPane();
}
function memItems(m,o){
  const it=[];
  for(const a of Array.isArray(o.add)?o.add:[]){if(!a||!(str(a.title)||str(a.text)))continue;const c=fixCard(a);
    it.push({ok:true,tag:'새 카드',head:'['+c.cat+'] '+(c.title||'제목 없음'),detail:c.text,apply:()=>m.cards.unshift(c)})}
  for(const e of Array.isArray(o.edit)?o.edit:[]){const c=e&&m.cards.find(x=>x.id===e.id);if(!c)continue;const n=fixCard({...c,...e,id:c.id});
    if(n.title===c.title&&n.text===c.text&&n.cat===c.cat)continue;
    it.push({ok:true,tag:'고침',head:'['+n.cat+'] '+(n.title||c.title),detail:n.text,apply:()=>Object.assign(c,n)})}
  return it;
}
function relItems(r,o){
  const it=[],byName=n=>r.people.find(p=>p.name.trim()===str(n).trim());
  for(const x of Array.isArray(o.links)?o.links:[]){if(!x)continue;const a=byName(x.from),b=byName(x.to);if(!a||!b||a===b)continue;
    const n=fixLink({from:a.id,to:b.id,aff:x.aff,tags:x.tags,note:x.note}),old=r.links.find(l=>l.from===a.id&&l.to===b.id);
    if(old&&old.aff===n.aff&&old.tags.join()===n.tags.join()&&old.note===n.note)continue;
    it.push({ok:true,tag:old?'바뀜':'새 관계',head:a.name+' → '+b.name,
      detail:'호감도 '+(old&&old.aff!==n.aff?old.aff+' → ':'')+n.aff+(n.tags.length?' · #'+n.tags.join(' #'):'')+(n.note?'\n'+n.note:''),
      apply:()=>{if(old)Object.assign(old,{aff:n.aff,tags:n.tags,note:n.note||old.note});else r.links.push(n)}})}
  return it;
}
function updPane(kind){
  const what=kind==='mem'?'메모리':'관계';
  if(!pend||pend.kind!==kind||pend.chatId!==S.cur){view.edit=null;return kind==='mem'?paneMem():paneRel()}
  if(pend.loading)return{title:'AI가 읽는 중',body:[h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:'대화를 읽고 '+what+'를 정리하고 있어요…'})),
    h('div',{class:'tools'},BTN('그만두기',()=>{if(ctrl)ctrl.abort();pend=null;view.edit=null;renderPane()},1))]};
  if(!pend.items.length)return{title:'업데이트',body:[NOTE('새로 바꿀 게 없대요! 대화가 더 쌓이면 다시 눌러 봐요.'),h('div',{class:'tools'},BTN('돌아가기',()=>{pend=null;view.edit=null;renderPane()}))]};
  return{title:'이렇게 바꿀까요?',body:[
    NOTE('끈 건 빼고 저장해요. 저장한 다음에도 직접 고칠 수 있어요.'),
    h('div',{class:'cards'},pend.items.map(x=>h('div',{class:'pitem'+(x.ok?'':' dim')},
      h('span',{class:'tx'},h('b',{},x.head,h('i',{class:'tag',text:x.tag})),x.detail?h('small',{text:x.detail}):null),
      SW(x.ok,v=>{x.ok=v;renderPane()},x.head+' 넣기')))),
    h('div',{class:'tools'},BTN('저장',()=>{const n=pend.items.filter(x=>x.ok);n.forEach(x=>x.apply());pend=null;save();view.edit=null;renderPane();toast(n.length+'개를 저장했어요')}),
      BTN('취소',()=>{pend=null;view.edit=null;renderPane()},1))]};
}

/* ---------- 백업 · 복원: 비밀번호로 잠근 파일 하나에 전부 담아요 ---------- */
const bk={pw:'',pw2:'',keys:false,file:null,ipw:'',busy:false};
async function makeBackup(){
  if(bk.pw.length<4){toast('백업 비밀번호를 4자 이상 써 주세요');return}
  if(bk.pw!==bk.pw2){toast('비밀번호 확인이 달라요');return}
  bk.busy=true;renderPane();
  try{
    const d=JSON.parse(JSON.stringify(S,(k,v)=>k==='node'?undefined:v));
    if(!bk.keys){d.cfg.keys={anthropic:'',openai:''};for(const x of d.cfg.servers||[])x.key=''}
    const sl=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await derive(bk.pw,sl);
    const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,TE.encode(JSON.stringify(d))));
    const day=new Date().toISOString().slice(0,10);
    download('PiPi 백업 '+day+'.json',{type:'pipi-backup',v:1,at:Date.now(),keys:bk.keys,s:toB(sl),i:toB(iv),c:toB(c)});
    bk.pw=bk.pw2='';toast('백업 파일을 만들었어요. 비밀번호는 꼭 기억해 둬요!',3500);
  }catch(e){toast('백업을 만들지 못했어요')}
  bk.busy=false;renderPane();
}
async function restoreBackup(){
  if(!bk.file){toast('백업 파일을 먼저 골라 주세요');return}
  bk.busy=true;renderPane();let d;
  try{const j=await readJSON(bk.file);if(!j||j.type!=='pipi-backup')throw 1;
    const k=await derive(bk.ipw,fromB(j.s));d=JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB(j.i)},k,fromB(j.c))));
  }catch(e){bk.busy=false;renderPane();toast(e===1?'PiPi 백업 파일이 아니에요':'비밀번호가 틀렸거나 파일이 망가졌어요',3000);return}
  bk.busy=false;
  const n=(d.chats||[]).length,c=(d.chars||[]).length;
  if(!confirm('백업으로 바꿀까요? 지금 있는 대화·캐릭터·설정이 전부 백업 내용(대화 '+n+'개, 캐릭터 '+c+'명)으로 바뀌어요.')){renderPane();return}
  const keep=S.cfg.keys,keepS=S.cfg.servers;mpStop();
  S=d&&d.v===3?norm(d):fresh(d||{});
  for(const p in keep)if(!S.cfg.keys[p])S.cfg.keys[p]=keep[p];
  /* 키는 주소가 똑같은 서버에만 옮겨 줘요 (이름표(id)만 같고 주소가 다르면 키가 엉뚱한 곳으로 갈 수 있어서) */
  const sameBase=(a,b)=>!!a&&a.trim().replace(/\/+$/,'')===str(b).trim().replace(/\/+$/,'');
  for(const x of S.cfg.servers){const o=keepS.find(y=>sameBase(y.base,x.base));if(!x.key&&o)x.key=o.key}
  bk.file=null;bk.ipw='';pend=null;save();applyTheme();sub();render();
  view={tab:'settings',edit:null,sub:null};renderPane();toast('백업에서 되살렸어요',3000);
}
function paneBackup(){
  const pw=(label,key,ph)=>{const i=h('input',{type:'password',autocomplete:'new-password',placeholder:ph||null});i.value=bk[key];i.oninput=()=>{bk[key]=i.value};return h('label',{class:'f'},h('span',{text:label}),i)};
  return{body:[
    NOTE('대화·캐릭터·페르소나·로어북·프리셋·메모리·관계도·플리·테마를 파일 하나로 저장해요. 플리는 목록과 노래 이름만 담기고, 노래 파일은 용량이 커서 빠져요. 파일은 백업 비밀번호로 잠겨서, 비밀번호 없이는 아무도 못 열어요. 폰을 바꾸거나 데이터가 지워졌을 때 되살릴 수 있어요.'),
    SEC('백업 만들기'),
    pw('백업 비밀번호','pw','4자 이상'),pw('비밀번호 확인','pw2'),
    SWROW('API 키도 넣기',bk.keys?'파일에 API 키도 같이 담아요':'API 키는 빼고 담아요 (더 안전해요)',bk.keys,v=>{bk.keys=v;renderPane()}),
    h('div',{class:'tools'},BTN(bk.busy?'잠그는 중…':'백업 파일 만들기',()=>{if(!bk.busy)makeBackup()})),
    SEC('백업에서 되살리기'),
    h('div',{class:'tools'},BTN(bk.file?bk.file.name.slice(0,26):'백업 파일 고르기',()=>pickFile('.json,application/json',f=>{bk.file=f;renderPane()}),1)),
    pw('그 백업의 비밀번호','ipw'),
    h('div',{class:'tools'},BTN(bk.busy?'여는 중…':'되살리기',()=>{if(!bk.busy)restoreBackup()})),
    NOTE('되살리면 지금 데이터는 백업 내용으로 바뀌어요. 백업에 API 키가 없으면 지금 쓰는 키는 그대로 둬요. 앱 잠금 비밀번호는 바뀌지 않아요.')]};
}

/* ---------- 메뉴 ---------- */
const dlg=$('#dlg');
const TABS=[['chats','대화'],['chars','캐릭터'],['personas','페르소나'],['books','로어북'],['favs','즐겨찾기']];
/* 상단 바에서 바로 여는 화면 (메뉴 탭 없이 혼자 떠요) */
const SOLO={api:'API',presets:'프롬프트',theme:'테마',settings:'설정',mem:'메모리',rel:'관계',music:'플리'};
function openMenu(tab){if(!S)return;if(tab==='backup')tab='settings';view={tab:tab||(view.tab in SOLO?'chats':view.tab)||'chats',edit:null,sub:null};renderPane();if(!dlg.open)dlg.showModal()}
function renderPane(){
  const pane=$('#pane'),key=view.tab+'|'+view.edit+'|'+view.sub,keep=pane.dataset.v===key?pane.scrollTop:0;
  $('#tabs').replaceChildren(...TABS.map(([id,t])=>h('button',{type:'button','aria-pressed':String(view.tab===id),text:t,onclick:()=>{view={tab:id,edit:null,sub:null};renderPane()}})));
  const r=({chats:paneChats,chars:paneChars,personas:panePersonas,presets:panePresets,books:paneBooks,favs:paneFavs,theme:paneTheme,api:paneApi,settings:paneSettings,mem:paneMem,rel:paneRel,music:paneMusic})[view.tab]();
  const solo=view.tab in SOLO;
  $('#tabs').hidden=!!view.edit||solo;$('#back').hidden=!view.edit;$('#dt').textContent=r.title||(solo?SOLO[view.tab]:'메뉴');
  pane.replaceChildren(...[].concat(r.body).flat(9).filter(Boolean));
  pane.dataset.v=view.tab+'|'+view.edit+'|'+view.sub;pane.scrollTop=keep;
  nav.set(view.tab==='mem'||view.tab==='rel'||view.tab==='music'?'home':solo?view.tab:'menu');
}
const BTN=(t,f,ghost)=>h('button',{class:'btn sm'+(ghost?' ghost':''),type:'button',text:t,onclick:f});
const AB=(t,f,cls)=>h('button',{class:'ab'+(cls?' '+cls:''),type:'button',text:t,onclick:f});
const NOTE=t=>h('p',{class:'note',text:t});
const SEC=t=>h('p',{class:'sec',text:t});
const short=s=>s.replace(/\s+/g,' ').trim().slice(0,44);
const when=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'}):d.toLocaleDateString('ko-KR',{month:'short',day:'numeric'})};
function fld(label,obj,key,o={}){
  const inp=o.multi?h('textarea',{rows:o.rows||4,placeholder:o.ph||null,spellcheck:'false',readonly:o.ro||null}):h('input',{type:o.type||'text',placeholder:o.ph||null,spellcheck:'false',step:o.step||null,min:o.min??null,max:o.max??null,inputmode:o.type==='number'?'decimal':null});
  inp.value=obj[key]??'';
  if(!o.ro)inp.oninput=()=>{obj[key]=inp.value;saveSoon();o.after&&o.after()};
  return h('label',{class:'f'},h('span',{text:label}),inp);
}
function avPick(obj){
  return h('div',{class:'f'},
    h('button',{class:'avp',type:'button',onclick:()=>pickFile('image/*',async f=>{try{obj.avatar=await shrink(await readURL(f));save();renderPane();sub()}catch(e){toast('사진을 읽지 못했어요')}})},avatarEl(obj,64),'사진 바꾸기'),
    obj.avatar?h('button',{class:'lnk',type:'button',text:'사진 지우기',onclick:()=>{obj.avatar='';save();renderPane();sub()}}):null);
}
/* 작은 스위치 (목록 줄 끝에 붙는 것) */
function SW(on,f,label){
  const i=h('input',{type:'checkbox',role:'switch','aria-label':label||null});i.checked=!!on;
  const l=h('label',{class:'sw'+(on?' on':'')},i,h('i'));
  i.onchange=()=>{l.classList.toggle('on',i.checked);f(i.checked)};
  l.onclick=e=>e.stopPropagation();return l;
}
const SWROW=(label,desc,on,f)=>h('div',{class:'swr'},h('span',{class:'tx'},h('b',{text:label}),desc?h('small',{text:desc}):null),SW(on,f,label));
/* 슬라이더: list를 주면 그 값들 사이에서 칸칸이 골라요 */
function SL(label,get,set,o={}){
  const L=o.list,fmt=o.fmt||String,near=v=>{let b=0;L.forEach((x,i)=>{if(Math.abs(x-v)<Math.abs(L[b]-v))b=i});return b};
  const r=h('input',{type:'range',min:L?0:o.min,max:L?L.length-1:o.max,step:L?1:o.step,'aria-label':label});
  r.value=L?near(get()):get();
  const v=h('b',{text:fmt(get())}),head=h('span',{class:'sl'},h('em',{text:label}),v);
  r.oninput=()=>{const x=L?L[+r.value]:+r.value;set(x);v.textContent=fmt(x);saveSoon();o.after&&o.after()};
  const row=h('div',{class:'f'},head,r,o.hint?h('small',{class:'hint',text:o.hint}):null);
  row.r=r;row.head=head;row.v=v;return row;
}

function paneChats(){
  const L=[...S.chats].sort((a,b)=>b.updated-a.updated);
  return{body:[
    h('div',{class:'tools'},BTN('+ 새 대화',()=>{const ch=chat();newChat(ch?ch.charId:null);dlg.close()})),
    L.length?h('div',{class:'list'},L.map(ch=>{const c=charOf(ch);
      return h('div',{class:'it'+(ch.id===S.cur?' on':'')},
        h('button',{class:'main',type:'button',onclick:()=>{S.cur=ch.id;dlg.close()}},avatarEl(c||{name:ch.title},40),
          h('span',{class:'tx'},h('b',{text:ch.title}),h('small',{text:(c?c.name+' · ':'')+'메시지 '+ch.msgs.length+' · '+when(ch.updated)}))),
        favBtn(ch,'「'+ch.title+'」'),
        AB('이름',()=>{const n=prompt('대화 이름',ch.title);if(n&&n.trim()){ch.title=n.trim();save();renderPane()}}),
        AB('삭제',()=>{if(ctrl&&ch.msgs.includes(genMsg))return toast('답변이 끝나고 지워 주세요');if(confirm('「'+ch.title+'」 대화를 지울까요? 되돌릴 수 없어요.')){S.chats.splice(S.chats.indexOf(ch),1);if(S.cur===ch.id)S.cur=null;save();if(mp.list&&!mpList())mpStop();sndTidy();renderPane()}},'del'))})):
    h('p',{class:'note',text:'아직 대화가 없어요.'})]};
}

function paneChars(){
  if(view.edit==='pyg')return panePyg();
  if(view.edit==='tr')return paneTr();
  if(view.edit){const c=S.chars.find(x=>x.id===view.edit);if(c)return{title:c.name||'캐릭터',body:charEd(c)};view.edit=null}
  return{body:[
    h('div',{class:'tools'},BTN('+ 새 캐릭터',()=>{const c=fixChar({name:'새 캐릭터'});S.chars.unshift(c);save();view.edit=c.id;view.sub=null;renderPane()}),
      BTN('피그말리온',()=>{view.edit='pyg';view.sub=null;renderPane()}),
      BTN('카드 불러오기',()=>pickFile('.png,.json,image/png,application/json',importCard),1)),
    h('p',{class:'note',text:'실리태번 캐릭터 카드(PNG, JSON)를 불러올 수 있어요. 카드 속 로어북도 같이 불러와서 연결해요.'}),
    S.chars.length?h('div',{class:'list'},S.chars.map(c=>h('div',{class:'it'},
      h('button',{class:'main',type:'button',onclick:()=>{view.edit=c.id;renderPane()}},avatarEl(c,44),h('span',{class:'tx'},h('b',{text:c.name}),h('small',{text:short(c.desc)||'설명 없음'}))),
      favBtn(c,'「'+c.name+'」'),AB('대화',()=>{newChat(c.id);dlg.close()})))):null]};
}
function bookPick(c){
  const sel=h('select',{'aria-label':'연결된 로어북'},h('option',{value:'',text:'연결 안 함'}),S.books.map(b=>h('option',{value:b.id,text:b.name})));
  sel.value=c.book||'';sel.onchange=()=>{c.book=sel.value||null;save()};
  return h('label',{class:'f'},h('span',{text:'연결된 로어북 (이 캐릭터와 대화할 때 써요)'}),sel);
}
/* ---------- 피그말리온: 대충 적은 생각으로 AI가 캐릭터 카드를 빚어 줘요 ---------- */
/* JED 캐릭터 시트 틀: 칸 이름은 JED 형식, 칸 안은 줄글 */
const JED_TPL=`# Setting
- Time Period:
- World:
- Key Places:

<{{char}}>
# {{char}} Overview
- Summary:
- Core Truths:

# Appearance
- Species / Age / Gender:
- Height / Build:
- Hair / Eyes / Face:
- Distinctive Features:
- Usual Outfit:
- Sensory Details:

# Background
- Origin:
- Residence:
- Occupation / Affiliation:
- Key Past Events:
- Connections:

# Abilities & Limits
- Abilities:
- Limits & Costs:
- Knows Well:
- Doesn't Know:

# Drives
- Goal:
- Hidden Desire:
- Deep-Rooted Fears:
- Secret:
- Inner Conflict:

# Personality
- Archetype:
- Core Traits:
- Surface vs. Inside:
- Likes:
- Dislikes:
- Hobbies:
- Moral Lines:

# Reactions
- When Safe:
- When Alone:
- When Cornered:
- When Angry:
- When Flustered:
- When Lying:
- With {{user}}:

# Behaviour and Habits
- Habits:
- Tells:
- Daily Routine:

# Relationship with {{user}}
- Current Relationship:
- Feelings toward {{user}}:
- Distance & Boundaries:
- How It Could Change:
- Pacing:

# Speech
- Tone & Style:
- Addresses {{user}} as:
- Verbal Quirks:
- Speech Do:
- Speech Don't:
- Speech Examples (reference only — never repeat verbatim):
  - Greeting: ""
  - Pleading: ""
  - Embarrassed: ""
  - Angry: ""
  - Lying: ""
  - A Memory: ""
</{{char}}>

# Story Hooks
- Hook 1:
- Hook 2:
- Hook 3:`;
const pyg={idea:'',n:2,len:'mid',loading:false,res:null,step:1,genres:[]};
/* 피그말리온 STEP 1: 핵심 장르 (겹쳐도 되고 최대 5개). [한글, AI에게 보낼 영어 태그, 파스텔 색, 소품, 표정] */
const GENRES=[
  ['판타지',[['하이 판타지','High Fantasy','#c9b8ff','crown','happy'],['다크 판타지','Dark Fantasy','#b3a6d9','horns','grr'],['로맨스 판타지','Romance Fantasy','#ffc4dd','tiara','blush'],
    ['현대 판타지','Urban Fantasy','#b9c9ff','sparkle','wink'],['동양풍 판타지','Eastern Fantasy','#ffd6c2','bun','calm'],['무협','Wuxia','#ffb8b0','headband','grr'],
    ['이세계·환생','Isekai','#d4c2ff','swirl','wow'],['회귀·빙의','Regression / Possession','#c2d4ff','clock','wow'],['마법학교','Magic Academy','#d9c9ff','wizard','star'],['신화·전설','Mythology & Legend','#fff0b3','laurel','calm']]],
  ['SF',[['사이버펑크','Cyberpunk','#b8f0ff','visor','mouth'],['스페이스 오페라','Space Opera','#c4d0ff','planet','star'],['AI·로봇','AI / Robot','#cfe6ff','antenna','smile'],
    ['포스트 아포칼립스','Post-Apocalyptic','#e6d8c4','bandage','wavy'],['디스토피아','Dystopia','#cfd4de','barcode','calm'],['시간여행','Time Travel','#d6f0ff','clock','wow'],
    ['우주 탐사','Space Exploration','#c8eeff','dome','happy'],['바이오펑크','Biopunk','#c8f2d0','sprout','wink'],['메카','Mecha','#d0dbe8','gear','grr']]],
  ['로맨스',[['달달 로맨스','Sweet Romance','#ffc9de','hearts','blush'],['혐관 로맨스','Enemies to Lovers','#ffbcc4','anger','grr'],['계약 연애','Contract Relationship','#f6d2ff','ring','cool'],
    ['소꿉친구','Childhood Friends','#ffe0c4','bandaid','happy'],['짝사랑','Unrequited Love','#ffd3e6','heartsweat','sad'],['집착 로맨스','Obsessive Romance','#e8b8e0','lockheart','star'],
    ['오피스 로맨스','Office Romance','#d6dcff','tie','blush'],['재회 로맨스','Second Chance Romance','#ffe6d1','letter','sad'],['신분 차이','Forbidden Class Romance','#fbe3b8','tiara','wow'],['금단의 사랑','Forbidden Love','#f2b8cc','rose','calm']]],
  ['일상 · 학원',[['캠퍼스','Campus','#c9ecc0','gradcap','happy'],['학원물','School Life','#ffd9e2','ribbon','smile'],['일상·힐링','Slice of Life / Healing','#d4f2c9','steam','calm'],
    ['동거','Living Together','#cfe0ff','nightcap','blush'],['시트콤·코미디','Sitcom / Comedy','#fff2a8','party','wink'],['직장물','Workplace','#d6e4f0','badge','calm'],
    ['카페·가게','Cafe & Shop','#f2dcc4','coffee','happy'],['가족물','Family','#ffe1cc','hearts','happy']]],
  ['스릴 · 액션',[['느와르','Noir','#c8c2d4','fedora','cool'],['첩보','Espionage','#c4d2cc','earpiece','cool'],['범죄·조직','Crime / Mafia','#d6c4c8','scar','grr'],
    ['추리·미스터리','Mystery','#d2c8f0','magnifier','calm'],['서스펜스','Suspense','#c4cfe0','sweat','wavy'],['액션','Action','#ffc8b0','bandana','grr'],
    ['생존·서바이벌','Survival','#d6e0b8','bandage','wavy'],['복수극','Revenge','#f0b8b8','flame','grr'],['법정·수사','Legal / Police Procedural','#c8d4f0','policecap','calm'],['하이스트','Heist','#d8d0e8','mask','mouth']]],
  ['어둠',[['호러','Horror','#d0cce0','ghost','wavy'],['오컬트·괴담','Occult / Ghost Story','#d8c8e8','candle','wavy'],['코즈믹 호러','Cosmic Horror','#bfe0d8','tentacle','wow'],
    ['좀비','Zombie','#cde3c0','stitch','sad'],['뱀파이어','Vampire','#e8bccb','cape','fang'],['심리 스릴러','Psychological Thriller','#d4cdf0','spiral','calm']]],
  ['시대극',[['조선 사극','Joseon Historical','#e8dcc8','gat','calm'],['궁중','Royal Court','#ffe4a8','crown','calm'],['경성·근대','1920s Gyeongseong','#e8d0c0','beret','wink'],
    ['빅토리아 시대','Victorian','#e0d0e8','tophat','calm'],['중세 기사','Medieval Knight','#d4dce8','plume','grr'],['스팀펑크','Steampunk','#f0d8b8','goggles','smile'],['서부극','Western','#f2d6b4','cowboy','cool']]],
  ['그 밖에',[['아이돌·연예계','Idol / Showbiz','#ffd0ec','sparkle','star'],['스포츠','Sports','#c8eccf','ball','happy'],['동화·우화','Fairy Tale','#e8f0ff','wings','happy'],
    ['군대·전쟁','Military / War','#d6dcc0','helmet','grr'],['해적·모험','Pirate Adventure','#c4e4f0','eyepatch','wink'],['게임 속 세계','Trapped in a Game','#d8d0ff','pixel','wow'],['음악·밴드','Music / Band','#ffd8c8','headphones','happy']]]];
const GEN_EN=Object.fromEntries(GENRES.flatMap(([,l])=>l.map(g=>[g[0],g[1]])));
/* 말랑이: 모든 장르가 같은 몸에, 장르 색과 장르 소품·표정만 달라요 */
const KI='#3b3347',SK='stroke="'+KI+'" stroke-linecap="round" stroke-linejoin="round"';
const HEART=(x,y,s,c)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 3C-2 1.6-4 0-4-2a2 2 0 0 1 4-.6 2 2 0 0 1 4 .6c0 2-2 3.6-4 5z" fill="'+c+'"/>';
const ACC={
  crown:'<path d="M16 14l1.5-7.5 4 4 2.5-6 2.5 6 4-4L32 14z" fill="#ffe08a" '+SK+' stroke-width="1.3"/>',
  horns:'<path d="M13 17q-4-7 0-12 0 6 5 8zM35 17q4-7 0-12 0 6-5 8z" fill="#6e5c86"/>',
  tiara:'<path d="M18 14l2-4 2 2.5 2-4.5 2 4.5 2-2.5 2 4z" fill="#fff3c4" '+SK+' stroke-width="1"/><circle cx="24" cy="8" r="1.3" fill="#ff9fc4"/>',
  sparkle:'<path d="M37 4l1.4 3.4 3.4 1.4-3.4 1.4L37 13.6l-1.4-3.4-3.4-1.4 3.4-1.4zM12 8l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="#fff6b0" '+SK+' stroke-width=".9"/>',
  bun:'<circle cx="24" cy="11" r="4.5" fill="#4a4058"/><path d="M17 10.5h14" stroke="#e8b04a" stroke-width="1.8" stroke-linecap="round"/><circle cx="31" cy="10.5" r="1.4" fill="#ff9fb0"/>',
  headband:'<path d="M7 24q17-9 34 0" stroke="#ff8a8a" stroke-width="3.2" fill="none"/><path d="M40 23.5l5 3.5M40 23.5l5-1.5" stroke="#ff8a8a" stroke-width="2" stroke-linecap="round"/>',
  swirl:'<path d="M37 9.5a2 2 0 1 1-2-2 3.6 3.6 0 1 1-3.4 4.6" stroke="#9e8cf0" fill="none" stroke-width="1.7" stroke-linecap="round"/><circle cx="41.5" cy="5" r="1" fill="#fff6b0"/>',
  clock:'<circle cx="37" cy="9" r="5.2" fill="#fff" '+SK+' stroke-width="1.3"/><path d="M37 6.3V9l2 1.3" '+SK+' stroke-width="1.3" fill="none"/>',
  wizard:'<path d="M13 15q11-3.5 22 0L26 0z" fill="#9a86e0" '+SK+' stroke-width="1.2"/><path d="M22 9l.8 1.6 1.7.2-1.3 1.1.4 1.7-1.6-.9-1.5.9.4-1.7-1.3-1.1 1.7-.2z" fill="#fff6b0"/>',
  laurel:'<path d="M11 19q-3-7 3-12M37 19q3-7-3-12" stroke="#9cc276" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M11 14l-3-1.5M12.5 10.5l-2.5-2.5M37 14l3-1.5M35.5 10.5l2.5-2.5" stroke="#9cc276" stroke-width="2.2" stroke-linecap="round"/>',
  visor:'<rect x="12" y="23" width="24" height="7" rx="3.5" fill="#2e2845"/><path d="M15 26.5h18" stroke="#7ff3ff" stroke-width="1.8" stroke-linecap="round"/>',
  planet:'<circle cx="37" cy="9" r="4" fill="#ffc9a8"/><ellipse cx="37" cy="9" rx="7.5" ry="2.2" fill="none" '+SK+' stroke-width="1.2" transform="rotate(-20 37 9)"/>',
  antenna:'<path d="M24 14V6" '+SK+' stroke-width="1.6"/><circle cx="24" cy="5" r="2.6" fill="#ff9fbe" '+SK+' stroke-width="1"/><rect x="3.5" y="25" width="4" height="7" rx="1.6" fill="#dfe3f2" '+SK+' stroke-width="1"/><rect x="40.5" y="25" width="4" height="7" rx="1.6" fill="#dfe3f2" '+SK+' stroke-width="1"/>',
  bandage:'<g transform="rotate(-28 33 18)"><rect x="27.5" y="15.5" width="11" height="5" rx="2.5" fill="#ffe3c8" '+SK+' stroke-width="1"/><path d="M32 17.2v1.6M34 17.2v1.6" '+SK+' stroke-width=".9"/></g>',
  barcode:'<path d="M31 35v4M32.6 35v4M33.8 35v4M35.6 35v4M37 35v4" stroke="'+KI+'" stroke-width=".9"/><circle cx="37" cy="9" r="3.4" fill="#fff" '+SK+' stroke-width="1.1"/><circle cx="37" cy="9" r="1.4" fill="#ff7a8a"/>',
  dome:'<path d="M5 29a19 19 0 0 1 38 0" fill="#e8f7ff" fill-opacity=".4" stroke="#fff" stroke-width="1.8"/><path d="M12 17q3-4 7-5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>',
  sprout:'<path d="M24 14q0-5-3.5-7M24 14q1-4.5 5-5.5" stroke="#6fbf73" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M20.5 7q-4.5-.5-4.5 2.5 3.5 1.5 4.5-2.5zM29 8.5q4.5-1 4.5 2-3.5 1.5-4.5-2z" fill="#8fd694"/>',
  gear:'<circle cx="37" cy="9" r="4.6" fill="#d9dfeb" '+SK+' stroke-width="1.6" stroke-dasharray="2.2 1.3"/><circle cx="37" cy="9" r="1.6" fill="'+KI+'"/><path d="M12 20l2 2M14 20l-2 2" '+SK+' stroke-width="1.2"/>',
  hearts:HEART(37,8,1,'#ff8fb3')+HEART(31,4,.6,'#ffb3cc'),
  anger:'<path d="M34 6.5q2.5 0 2.5 2.5M41 6.5q-2.5 0-2.5 2.5M34 13.5q2.5 0 2.5-2.5M41 13.5q-2.5 0-2.5-2.5" stroke="#ff6b7d" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  ring:'<circle cx="37" cy="11" r="3.8" fill="none" stroke="#e8b04a" stroke-width="1.9"/><path d="M35.3 6.6l1.7-2.4 1.7 2.4-1.7 1.4z" fill="#c4ecff" '+SK+' stroke-width=".8"/>',
  bandaid:'<g transform="rotate(25 14 33)"><rect x="9" y="31" width="10" height="4.5" rx="2.2" fill="#ffd9b8" '+SK+' stroke-width=".9"/></g>',
  heartsweat:HEART(37,9,.9,'#ff9fbd')+'<path d="M12 17q-2.5 3.5 0 5t2.5-2.5z" fill="#a8dcff" '+SK+' stroke-width=".8"/>',
  lockheart:HEART(37,9,1.25,'#d97bb5')+'<rect x="35.5" y="6.5" width="3" height="3.4" rx=".6" fill="#fff"/><path d="M36.2 6.6v-.8a.8.8 0 0 1 1.6 0v.8" stroke="#fff" stroke-width=".8" fill="none"/>',
  tie:'<path d="M24 39l-2.3 2.3 1.1 4.7h2.4l1.1-4.7z" fill="#7d97e0" '+SK+' stroke-width=".8"/><path d="M20 38.5l4 1.2 4-1.2" '+SK+' stroke-width="1" fill="none"/>',
  letter:'<rect x="31" y="4" width="11" height="8" rx="1.6" fill="#fff" '+SK+' stroke-width="1"/><path d="M31.5 5l5 3.6 5-3.6" '+SK+' stroke-width=".9" fill="none"/>'+HEART(36.5,10.2,.35,'#ff8fb3'),
  rose:'<circle cx="37" cy="9.5" r="4" fill="#ee7894"/><path d="M35.2 9q1.8-2.4 3.6 0M35.8 11q1.2 1 2.4 0" stroke="#b5435f" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M37 13.5v4.5" stroke="#6fbf73" stroke-width="1.5" stroke-linecap="round"/>',
  gradcap:'<path d="M11 12l13-5.5L37 12l-13 5.5z" fill="#4a4058"/><path d="M15 13.6v3q9 3 18 0v-3" fill="#4a4058"/><path d="M34 13v5.5" stroke="#ffd66b" stroke-width="1.5" stroke-linecap="round"/><circle cx="34" cy="19" r="1.3" fill="#ffd66b"/>',
  ribbon:'<path d="M24 12l-7-4.5v9zM24 12l7-4.5v9z" fill="#ff9fbd" '+SK+' stroke-width="1"/><circle cx="24" cy="12" r="2" fill="#ff7fa8" '+SK+' stroke-width=".9"/>',
  steam:'<path d="M34.5 13q-2-2 0-4.2t0-4.3M39 13q-2-2 0-4.2t0-4.3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M11 13q1-5 6-5-1 5-6 5z" fill="#9fd68f"/>',
  nightcap:'<path d="M12 17q3-11 16-10.5l11 6.5-4 1.2Q26 12 12 17z" fill="#b5ccff" '+SK+' stroke-width="1"/><circle cx="40" cy="13.5" r="2.4" fill="#fff" '+SK+' stroke-width=".9"/>',
  party:'<path d="M29 15l5-12 5 12z" fill="#ffe08a" '+SK+' stroke-width="1"/><path d="M30.5 11.5l7-1.5M31.8 8l4-1" stroke="#ff8fb3" stroke-width="1.3"/><circle cx="34" cy="2.8" r="1.8" fill="#ff8fb3"/>',
  badge:'<path d="M19 36l5 4.5 5-4.5" stroke="#7d97e0" stroke-width="1.4" fill="none"/><rect x="21" y="40" width="6" height="5" rx="1" fill="#fff" '+SK+' stroke-width=".9"/>',
  coffee:'<path d="M35 31h7v5a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3z" fill="#fff" '+SK+' stroke-width="1"/><path d="M42 32.5h1.2a1.6 1.6 0 0 1 0 3.2H42" '+SK+' stroke-width="1" fill="none"/><path d="M37.5 29q-1-1.3 0-2.6M40 29q-1-1.3 0-2.6" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>',
  fedora:'<path d="M14.5 15.5q0-9.5 9.5-9.5t9.5 9.5z" fill="#5a536b"/><path d="M15 13h18" stroke="#cdb9a8" stroke-width="1.8"/><path d="M9 16h30" stroke="#5a536b" stroke-width="2.6" stroke-linecap="round"/>',
  earpiece:'<path d="M42 23q2.5 3.5 0 7.5" '+SK+' stroke-width="1.2" fill="none"/><circle cx="42" cy="23" r="1.8" fill="'+KI+'"/>',
  scar:'<path d="M14 21l5 7" stroke="#c9707e" stroke-width="1.4" stroke-linecap="round"/><path d="M15 25.5l2.3-1.6M16.6 27.6l2.3-1.6" stroke="#c9707e" stroke-width="1.1" stroke-linecap="round"/>',
  magnifier:'<circle cx="36" cy="9" r="4.3" fill="#e8f7ff" '+SK+' stroke-width="1.6"/><path d="M39.2 12.2l4 4" '+SK+' stroke-width="2.3"/>',
  sweat:'<path d="M38 13q-3 4 0 5.6t3-2.8z" fill="#a8dcff" '+SK+' stroke-width=".9"/>',
  bandana:'<path d="M7 24q17-9 34 0" stroke="#ffab6b" stroke-width="3.2" fill="none"/><path d="M8 23.5l-4.5 3.5M8 23.5l-4.5-1.5" stroke="#ffab6b" stroke-width="2" stroke-linecap="round"/>',
  flame:'<path d="M37 16c-4 0-5.5-4-2.5-7.5 0 2 1.5 2.6 2 1.2 0-2.2 1-4.2 3.2-5.4-1 3.2 2.3 4.4 1.2 8.4-.5 2-2 3.3-3.9 3.3z" fill="#ffa278" '+SK+' stroke-width=".8"/>',
  policecap:'<path d="M12 15.5q12-10 24 0v1.5H12z" fill="#7088c8"/><path d="M11 17h26" stroke="'+KI+'" stroke-width="2.2" stroke-linecap="round"/><path d="M24 9.5l1 1.8 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2-1.5-1.4 2-.3z" fill="#ffe08a"/>',
  mask:'<path d="M9 25q15-6 30 0v4q-15 5-30 0z" fill="#3a3348"/><circle cx="18.5" cy="26.6" r="1.9" fill="#fff"/><circle cx="29.5" cy="26.6" r="1.9" fill="#fff"/>',
  ghost:'<path d="M34 17V9.5a4 4 0 0 1 8 0V17l-1.4-1.2-1.3 1.2-1.3-1.2-1.3 1.2-1.4-1.2z" fill="#fff" '+SK+' stroke-width="1"/><circle cx="36.8" cy="10" r=".85" fill="'+KI+'"/><circle cx="39.2" cy="10" r=".85" fill="'+KI+'"/>',
  candle:'<rect x="35" y="8.5" width="4.4" height="8.5" rx="1.2" fill="#fff3d6" '+SK+' stroke-width=".9"/><path d="M37.2 8q-2-2.2 0-4.6 2 2.4 0 4.6z" fill="#ffb347"/>',
  tentacle:'<path d="M7 38q-5-2.5-3-7.5T3 24" stroke="#93d6c4" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M41 38q5-2.5 3-7.5T45 24" stroke="#93d6c4" stroke-width="2.8" fill="none" stroke-linecap="round"/><circle cx="24" cy="19.5" r="2.6" fill="#fff" '+SK+' stroke-width="1"/><circle cx="24" cy="19.5" r="1.1" fill="'+KI+'"/>',
  stitch:'<path d="M30 14v9M28.3 16.2h3.4M28.3 19.8h3.4" '+SK+' stroke-width="1.1"/>',
  cape:'<path d="M7 34q5 3.5 9.5 0l-3.2 10zM41 34q-5 3.5-9.5 0l3.2 10z" fill="#9a4466"/>',
  spiral:'<path d="M37 9a1 1 0 1 1 1.5.9 2.4 2.4 0 1 1-3.6-2.6 3.8 3.8 0 1 1 1.5 7.1" stroke="#b9a0f0" fill="none" stroke-width="1.4" stroke-linecap="round"/>',
  gat:'<path d="M18.5 15q0-8.5 5.5-8.5t5.5 8.5z" fill="#3a3348" fill-opacity=".88"/><ellipse cx="24" cy="15.5" rx="16" ry="2.8" fill="#3a3348" fill-opacity=".8"/><path d="M10.5 16.5q-.5 9 3 15M37.5 16.5q.5 9-3 15" stroke="'+KI+'" stroke-width=".8" fill="none"/>',
  beret:'<path d="M11 16q1.5-9 13.5-9t12 7q-3 3-25.5 2z" fill="#b8896a"/><circle cx="25" cy="6.6" r="1.4" fill="#b8896a"/>',
  tophat:'<rect x="17" y="1.5" width="14" height="12" rx="1.6" fill="#3f3750"/><path d="M17 10.2h14" stroke="#d088a8" stroke-width="1.8"/><path d="M12.5 14.2h23" stroke="#3f3750" stroke-width="2.8" stroke-linecap="round"/>',
  plume:'<path d="M24 15q-1.5-9 6.5-12.5-3 4.5-.8 6.5-3.4 1.1-5.7 6z" fill="#ff98ad"/><path d="M12 20q12-6 24 0" stroke="#c4cfe0" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  goggles:'<path d="M7 20h34" stroke="#8a5a3c" stroke-width="2"/><circle cx="18" cy="19" r="4.2" fill="#ffd9a0" stroke="#8a5a3c" stroke-width="1.8"/><circle cx="30" cy="19" r="4.2" fill="#ffd9a0" stroke="#8a5a3c" stroke-width="1.8"/>',
  cowboy:'<path d="M15 15q-1.5-9.5 5-8.5 4 2 8 0 6.5-1 5 8.5z" fill="#c8925e"/><path d="M7 15q17 5 34 0" stroke="#b07a4e" stroke-width="3" fill="none" stroke-linecap="round"/>',
  ball:'<circle cx="37" cy="9" r="4.6" fill="#fff" '+SK+' stroke-width="1.2"/><path d="M33 7.3q4 2.2 8 0M33 10.7q4-2.2 8 0" stroke="#ff8f6b" stroke-width="1" fill="none"/>',
  wings:'<path d="M7 27q-6.5-6.5-2.2-12 3.3 3.3 4.4 7.7zM41 27q6.5-6.5 2.2-12-3.3 3.3-4.4 7.7z" fill="#fff" fill-opacity=".9" '+SK+' stroke-width=".8"/><circle cx="24" cy="9" r="1.6" fill="#fff6b0"/>',
  helmet:'<path d="M7.5 22q0-13 16.5-13t16.5 13z" fill="#9db58a"/><path d="M5.5 22h37" stroke="#7a9566" stroke-width="2.6" stroke-linecap="round"/><path d="M16 14l1.5 1.5M30 13l1.5-1.5" stroke="#7a9566" stroke-width="1.2" stroke-linecap="round"/>',
  eyepatch:'<path d="M10 20.5l28 7" stroke="'+KI+'" stroke-width="1.2"/><ellipse cx="29.5" cy="26.5" rx="3.8" ry="3.2" fill="'+KI+'"/><path d="M14 13q10-5 20 0" stroke="#ff8a8a" stroke-width="3" fill="none" stroke-linecap="round"/>',
  pixel:'<path d="M33 5h2v-1h2v1h1v1h1v-1h1v-1h2v1h2v3h-1v1h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1z" fill="#ff8fab"/>',
  headphones:'<path d="M7 28a17 17 0 0 1 34 0" stroke="#4a4058" stroke-width="2.6" fill="none"/><rect x="3" y="24" width="6.5" height="10" rx="3.2" fill="#ffa8c0" '+SK+' stroke-width="1"/><rect x="38.5" y="24" width="6.5" height="10" rx="3.2" fill="#ffa8c0" '+SK+' stroke-width="1"/>'};
const KF='fill="none" stroke="'+KI+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"',DOT=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="2.1" fill="'+KI+'"/>';
const GFACE={smile:DOT(19,22)+DOT(29,22)+'<path '+KF+' d="M19 27q5 5 10 0"/>',happy:'<path '+KF+' d="M16.5 23q2.5-3 5 0M26.5 23q2.5-3 5 0M19 27q5 5 10 0"/>',
  calm:DOT(19,23)+DOT(29,23)+'<path '+KF+' d="M21.5 28q2.5 1.8 5 0"/>',mouth:'<path '+KF+' d="M21 30q3 2.2 6 0"/>',wow:DOT(19,21)+DOT(29,21)+'<ellipse cx="24" cy="28.5" rx="3.4" ry="3.8" fill="#9a3d4c"/>',
  blush:'<path '+KF+' d="M16.5 23q2.5-3 5 0M26.5 23q2.5-3 5 0M21.5 27.5q2.5 2.2 5 0"/><ellipse cx="14.5" cy="27" rx="2.7" ry="1.6" fill="#ff8fb3" opacity=".75"/><ellipse cx="33.5" cy="27" rx="2.7" ry="1.6" fill="#ff8fb3" opacity=".75"/>',
  cool:'<path d="M13.5 20h21v3.2a3.3 3.3 0 0 1-3.3 3.3h-4.4a2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1-2.6 2.6h-4.8a3.3 3.3 0 0 1-3.3-3.3z" fill="'+KI+'"/><path '+KF+' d="M21.5 30q3 1.5 6-.5"/>',
  wavy:'<path '+KF+' d="M17 22q2-2 4 0M27 22q2-2 4 0M17.5 29q1.6-1.8 3.25 0t3.25 0 3.25 0 3.25 0"/>',wink:DOT(19,22)+'<path '+KF+' d="M26.5 22.5h5M19 27q5 5 10 0"/>',
  star:'<path fill="#fff6b0" stroke="'+KI+'" stroke-width="1.2" stroke-linejoin="round" d="M19 18.5l1.2 2.5 2.7.3-2 1.8.6 2.7-2.5-1.4-2.5 1.4.6-2.7-2-1.8 2.7-.3zM29 18.5l1.2 2.5 2.7.3-2 1.8.6 2.7-2.5-1.4-2.5 1.4.6-2.7-2-1.8 2.7-.3z"/><path '+KF+' d="M20.5 29q3.5 3.5 7 0"/>',
  grr:'<path '+KF+' d="M16.5 19.5l5 2.5M31.5 19.5l-5 2.5M20 30q4-3.4 8 0"/>'+DOT(19.5,24)+DOT(28.5,24),
  sad:DOT(19,23)+DOT(29,23)+'<path '+KF+' d="M20 31q4-4.4 8 0"/>',
  fang:DOT(19,22)+DOT(29,22)+'<path '+KF+' d="M19 27q5 4.4 10 0"/><path d="M21.2 28.2l1 2.6 1-2.1zM26.8 28.2l-1 2.6-1-2.1z" fill="#fff" stroke="'+KI+'" stroke-width=".7"/>'};
/* 앞에 그릴 소품(얼굴 위)과 뒤에 그릴 소품(몸 뒤)을 나눠요 */
const ACC_BACK=new Set(['horns','wings','tentacle','cape','headphones','antenna']);
function blob(g){
  const [,,col,acc,face]=g,a=ACC[acc]||'';
  return '<svg viewBox="0 0 48 46" aria-hidden="true">'+(ACC_BACK.has(acc)?a:'')+
    '<ellipse cx="24" cy="29" rx="18" ry="15" fill="'+col+'" stroke="'+KI+'" stroke-opacity=".18" stroke-width="1"/>'+
    '<ellipse cx="16.5" cy="21.5" rx="4" ry="2.4" fill="#fff" opacity=".55" transform="rotate(-20 16.5 21.5)"/>'+
    '<g transform="translate(0 4)">'+(GFACE[face]||GFACE.smile)+'</g>'+(ACC_BACK.has(acc)?'':a)+'</svg>';
}
function genreStep(){
  const pick=g=>{const i=pyg.genres.indexOf(g);if(i>=0)pyg.genres.splice(i,1);else if(pyg.genres.length>=5)return toast('장르는 5개까지 고를 수 있어요');else pyg.genres.push(g);renderPane()};
  return[h('div',{class:'pyghd'},h('small',{text:'STEP 1'}),h('h3',{text:'핵심 장르를 골라주세요'}),h('p',{text:'겹쳐도 돼요 · 최대 5개 ('+pyg.genres.length+'/5)'})),
    ...GENRES.map(([cat,list])=>[SEC(cat),h('div',{class:'ggrid'},list.map(g=>{
      const on=pyg.genres.includes(g[0]),b=h('button',{type:'button',class:'gcard'+(on?' on':''),'aria-pressed':String(on),style:'--gc:'+g[2],onclick:()=>pick(g[0])},h('b',{text:g[0]}),h('span',{class:'gb'}));
      b.lastChild.innerHTML=blob(g);return b}))]),
    h('div',{class:'pygnext'},BTN(pyg.genres.length?'다음 ('+pyg.genres.length+'개 골랐어요)':'다음',()=>{pyg.step=2;renderPane();$('#pane').scrollTop=0}),
      h('button',{class:'lnk',type:'button',text:'건너뛰기',onclick:()=>{pyg.genres=[];pyg.step=2;renderPane();$('#pane').scrollTop=0}}))];
}

const PYG_LEN={short:['간단히',5000,'one complete sentence per field'],mid:['보통',8000,'one or two complete sentences per field'],long:['자세히',12000,'two or three complete sentences per field']};
async function pygMake(){
  if(!pyg.idea.trim())return toast('어떤 캐릭터인지 조금이라도 적어 주세요');
  if(!apiOk()){openMenu('api');return toast('API 키, 모델, 주소를 확인해 주세요')}
  if(ctrl)return toast('지금 다른 답을 받는 중이에요');
  pyg.loading=true;pyg.res=null;renderPane();
  const L=PYG_LEN[pyg.len];
  const sys=['You are "Pygmalion", a writer who sculpts roleplay character cards. Turn the user\'s rough idea into a living, fully realized character.',
    '## LANGUAGE',
    'All field CONTENT must be written in the language the user wrote their idea in (usually Korean). Keep the JED headers and field labels in English exactly as given.',
    '## FORMAT OF "desc" (most important)',
    'Use the JED template below exactly as given. Do not change a single character of the markdown headers (#), the field labels ("- Label:"), or the <{{char}}> tags, and keep their order. Do not remove fields or add new ones.',
    'After each label, write natural prose in complete sentences — never keyword lists or comma-separated tags. Length: '+L[2]+'. Never leave a field empty; if the idea gives no information, invent details that fit the concept and genre.',
    'Good: "- Deep-Rooted Fears: 소중한 사람이 또 아무 말 없이 떠날까 봐 두렵다. 그래서 먼저 거리를 두는 쪽을 택한다." / "- Verbal Quirks: 감정이 아주 클 때만 가끔 확률로 말한다."',
    'Bad: "- Deep-Rooted Fears: 버려짐, 배신, 고독"',
    'Field rules:',
    '- Core Truths: 3–5 short sentences stating what never changes about this character, no matter what happens.',
    '- Sensory Details: 2–3 sensory cues (sound, smell, movement, light) for narration to draw on.',
    '- Abilities and Limits & Costs: give every ability a matching limit or cost. Never make the character all-powerful. Knows Well / Doesn\'t Know: be concrete about what they know well and what they are clumsy or ignorant about.',
    '- Habits, Tells, Verbal Quirks and any other recurring behaviour MUST state a frequency ("occasionally", "only when emotions run high", "when nervous", etc.). Never use absolutes like "always", "every time" or "in every sentence".',
    '- Speech Do / Speech Don\'t: concrete things they do and never do in how they talk.',
    '- Pacing: under what conditions, and how slowly, secrets and feelings are revealed — the character must not reveal everything at once.',
    '- Speech Examples: for each situation, one line the character would actually say, inside double quotes.',
    'JED template:\n'+JED_TPL,
    '## OTHER FIELDS',
    '- Keep every detail the user wrote exactly as they wrote it. Only fill in the gaps.',
    '- Refer to the conversation partner as {{user}}. Never invent a name for them.',
    '- "personality": a one-line summary of the core personality. "scenario": two or three sentences describing the scene where the story begins.',
    '- "first": exactly '+pyg.n+' opening messages, each set in a different scene and mood, one or two paragraphs each. Write actions in *asterisks*, dialogue in "double quotes", and inner thoughts in \'single quotes\'. Never write {{user}}\'s words or actions.',
    '- "examples": start with <START>, then two or three exchanges of "{{user}}:" and "{{char}}:" lines that clearly show the character\'s voice.',
    pyg.genres.length?'- Genre tags: '+pyg.genres.map(g=>GEN_EN[g]||g).join(', ')+'. Weave the mood and conventions of these genres naturally into the Setting, the sheet, the scenario, the opening messages and the voice.':'',
    'Reply with JSON only, no explanation. Escape line breaks inside "desc" as \\n: {"name":"…","desc":"# Setting\\n- Time Period: …","personality":"…","scenario":"…","first":["…"],"examples":"…"}'].filter(Boolean).join('\n');
  try{
    lastStop=null;
    const r=parseJSON(await aiText([{role:'system',content:sys},{role:'user',content:'Character idea:\n'+pyg.idea.trim()}],L[1]));
    const s=x=>typeof x==='string'?x.trim():'';
    const first=(Array.isArray(r.first)?r.first:[r.first]).map(s).filter(Boolean);
    if(!s(r.name)&&!s(r.desc))throw fail('AI 답을 읽지 못했어요. 다시 빚어 봐요.');
    pyg.res={name:s(r.name)||'이름 없음',desc:s(r.desc),personality:s(r.personality),scenario:s(r.scenario),first:first[0]||'',alts:first.slice(1),examples:s(r.examples)};
  }catch(e){if(e.name!=='AbortError')toast(lastStop==='max_tokens'||lastStop==='length'?'답이 길어서 잘렸어요. "간단히"로 다시 빚어 봐요.':e.ok?e.message:'만들지 못했어요. 잠시 후 다시 해 봐요.',3500)}
  pyg.loading=false;if(S&&view.edit==='pyg')renderPane();
}
function panePyg(){
  if(pyg.loading)return{title:'피그말리온',body:[h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:'캐릭터를 빚고 있어요…'})),
    h('div',{class:'tools'},BTN('그만두기',()=>{if(ctrl)ctrl.abort();pyg.loading=false;renderPane()},1))]};
  if(pyg.res){
    const r=pyg.res,P=(label,t)=>t?h('div',{class:'f'},h('span',{text:label}),h('p',{class:'pygv',text:t})):null;
    return{title:'피그말리온',body:[NOTE('이렇게 빚었어요! 저장하면 편집 화면이 열려서 마음대로 고칠 수 있어요.'),
      P('이름',r.name),P('설명',r.desc),P('성격',r.personality),P('상황',r.scenario),
      ...[r.first,...r.alts].map((t,k)=>P('첫 메시지 '+(k+1),t)),P('대화 예시',r.examples),
      h('div',{class:'tools'},
        BTN('저장하고 편집',()=>{const c=fixChar(r);S.chars.unshift(c);pyg.res=null;pyg.idea='';pyg.genres=[];pyg.step=1;save();view.edit=c.id;view.sub=null;renderPane();toast('「'+c.name+'」을(를) 만들었어요')}),
        BTN('영어로 번역',()=>openTr('pyg'),1),BTN('다시 빚기',pygMake,1),BTN('생각 고치기',()=>{pyg.res=null;renderPane()},1))]};
  }
  if(pyg.step===1)return{title:'피그말리온',body:genreStep()};
  const ta=h('textarea',{rows:5,class:'ag','aria-label':'만들고 싶은 캐릭터',placeholder:'대충 적어도 돼요.\n예: 연구소를 탈출한 초지능 로봇 피피. {{user}}를 세상에서 제일 사랑함. 다정하고 장난기 많은데 질투도 조금 있음.'});
  ta.value=pyg.idea;ta.oninput=()=>{pyg.idea=ta.value;grow(ta)};requestAnimationFrame(()=>grow(ta));
  const seg=(label,opts,key)=>h('div',{class:'f'},h('span',{text:label}),h('div',{class:'seg'},opts.map(([v,t])=>h('button',{type:'button','aria-pressed':String(pyg[key]===v),text:t,onclick:()=>{pyg[key]=v;renderPane()}}))));
  return{title:'피그말리온',body:[
    h('div',{class:'pyghd'},h('small',{text:'STEP 2'}),h('h3',{text:'어떤 캐릭터를 빚을까요?'})),
    h('div',{class:'f'},h('span',{text:'고른 장르'}),h('div',{class:'chips sm'},...(pyg.genres.length?pyg.genres.map(g=>h('i',{class:'chip',text:g})):[h('i',{class:'chip',text:'장르 없이'})]),
      h('button',{type:'button',class:'chip add',text:'장르 바꾸기',onclick:()=>{pyg.step=1;renderPane()}}))),
    NOTE('만들고 싶은 캐릭터를 대충 적으면, 피그말리온이 이름·설명·성격·상황·첫 메시지·대화 예시까지 빚어 줘요. 적은 설정은 그대로 살리고 빈 곳만 채워요.'),
    h('label',{class:'f'},h('span',{text:'어떤 캐릭터?'}),ta),
    seg('첫 메시지 개수',[[1,'1개'],[2,'2개'],[3,'3개']],'n'),
    seg('분량',Object.entries(PYG_LEN).map(([k,v])=>[k,v[0]]),'len'),
    h('div',{class:'tools'},BTN('빚기',pygMake)),
    NOTE('지금 고른 모델('+(MDL()||'없음')+')로 한 번 요청해요.')]};
}
/* ---------- 영어로 번역: 직역투 없이, 영어로 처음 쓴 것처럼 (미국 / 영국) ---------- */
const tr={src:null,variant:'us',loading:false,res:null};
const TR_V={
  us:['미국 영어','American English',`Use American spelling (color, realize, center, gray), American vocabulary (apartment, sidewalk, cookie, mom, fall, trash) and American idioms and rhythm.`],
  uk:['영국 영어','British English',`Use British spelling (colour, realise, centre, grey, travelling), British vocabulary (flat, pavement, biscuit, mum, autumn, rubbish, queue) and British idioms and rhythm. Lean into British understatement and dry wit only where it fits the character's voice — never force slang.`]};
const TR_FIELDS=['name','desc','personality','scenario','first','alts','examples','system','post'];
function trSrc(){return tr.src==='pyg'?pyg.res:S.chars.find(x=>x.id===tr.src)}
function openTr(src){tr.src=src;tr.res=null;tr.loading=false;view.edit='tr';view.sub=null;renderPane()}
async function trRun(){
  const c=trSrc();if(!c)return;
  if(!apiOk()){openMenu('api');return toast('API 키, 모델, 주소를 확인해 주세요')}
  if(ctrl)return toast('지금 다른 답을 받는 중이에요');
  const V=TR_V[tr.variant],inp={};for(const k of TR_FIELDS)inp[k]=c[k]??(k==='alts'?[]:'');
  tr.loading=true;tr.res=null;renderPane();
  const sys=['You are a native '+V[1]+' novelist and localization writer. Rewrite the Korean roleplay character card below in '+V[1]+', as if it had been written in English from the very start. This is transcreation, not word-for-word translation.',
    '## PRIORITY (when they conflict)',
    '1) The original meaning, nuance, subtext and emotional tone. 2) Natural, idiomatic '+V[1]+'. 3) Closeness to the original wording — this matters least.',
    '## ENGLISH VARIANT',
    V[2],
    '## ABSOLUTELY NO TRANSLATIONESE',
    '- Never mirror Korean sentence structure, word order or sentence length. Restructure freely: merge, split or reorder sentences so they flow the way a native writer would write them.',
    '- Drop subjects, particles and connectors that are needed in Korean but sound stiff in English.',
    '- When an English word or idiom captures the same nuance, use it instead of a literal rendering. Bad: "has a different grain" (결이 다르다). Good: "has a different feel" / "isn\'t quite the same".',
    '- Turn Korean onomatopoeia and mimetic words into vivid English verbs or adjectives. Bad: "bounces tong-tong" (통통 튄다). Good: "bubbly, full of bounce".',
    '- Convey Korean sentence-ending tone (~거든, ~잖아, ~네, ~지) through rhythm, contractions and word choice — never with literal filler.',
    '- Express Korean honorific or casual speech levels through register and word choice (formal vs. relaxed), not by explaining them.',
    '## DIALOGUE',
    'Every spoken line (opening messages, Speech Examples, example dialogue) must sound like something a native English-speaking actor would actually say. Adapt verbal quirks and catchphrases so they still land in English rather than translating them literally.',
    '## KEEP EXACTLY AS IS',
    '- JED markdown headers (#), field labels ("- Label:"), <{{char}}> / </{{char}}> tags, <START> lines, and the {{char}} / {{user}} placeholders.',
    '- Formatting markers: *actions* in asterisks and "dialogue" in straight double quotes (even in British English). Write inner thoughts in curly single quotes ‘like this’, and use straight apostrophes (\') for contractions such as don\'t.',
    '- Names: romanize Korean names once and use that spelling consistently (e.g. 한서린 → Han Seo-rin). Korean cultural terms with no English equivalent (e.g. 갓, 한복) stay romanized (gat, hanbok); add a few words of context only if a reader would be lost.',
    '- Empty fields stay empty. Keep the same number of opening messages in "first" and "alts".',
    '## FINAL CHECK',
    'Before answering, reread everything as a demanding native English editor. Rewrite any phrase that sounds translated, stiff or unnatural, while keeping the nuance intact.',
    'Reply with JSON only, no explanation, using exactly the same keys as the input. Escape line breaks as \\n.'].join('\n');
  try{
    lastStop=null;
    const r=parseJSON(await aiText([{role:'system',content:sys},{role:'user',content:JSON.stringify(inp)}],Math.min(32000,Math.max(6000,Math.round(tok(JSON.stringify(inp))*2.2)+1500))));
    const s=x=>typeof x==='string'?x:'';
    tr.res={};for(const k of TR_FIELDS)tr.res[k]=k==='alts'?(Array.isArray(r.alts)?r.alts.map(s):[]):s(r[k]);
    if(!tr.res.desc&&!tr.res.name)throw fail('AI 답을 읽지 못했어요. 다시 번역해 봐요.');
    if(!tr.res.name)tr.res.name=c.name;
  }catch(e){if(e.name!=='AbortError')toast(lastStop==='max_tokens'||lastStop==='length'?'답이 길어서 잘렸어요. 다시 번역해 봐요.':e.ok?e.message:'번역하지 못했어요. 잠시 후 다시 해 봐요.',3500)}
  tr.loading=false;if(S&&view.edit==='tr')renderPane();
}
function paneTr(){
  const c=trSrc(),back=()=>{view.edit=tr.src==='pyg'?'pyg':tr.src;tr.res=null;renderPane()};
  if(!c){view.edit=null;return paneChars()}
  if(tr.loading)return{title:'영어로 번역',body:[h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:TR_V[tr.variant][0]+'로 다시 쓰고 있어요…'})),
    h('div',{class:'tools'},BTN('그만두기',()=>{if(ctrl)ctrl.abort();tr.loading=false;renderPane()},1))]};
  if(tr.res){
    const r=tr.res,P=(label,t)=>t&&t.trim()?h('div',{class:'f'},h('span',{text:label}),h('p',{class:'pygv',text:t})):null;
    const tag=tr.variant==='uk'?'UK':'US';
    const apply=()=>{for(const k of TR_FIELDS)c[k]=r[k]};
    return{title:'영어로 번역',body:[NOTE(TR_V[tr.variant][0]+'로 다시 썼어요. 마음에 들면 골라 주세요.'),
      P('Name',r.name),P('Description',r.desc),P('Personality',r.personality),P('Scenario',r.scenario),
      ...[r.first,...r.alts].map((t,k)=>P('First Message '+(k+1),t)),P('Example Dialogue',r.examples),P('System Prompt',r.system),P('Post-History Instructions',r.post),
      h('div',{class:'tools'},
        tr.src==='pyg'?BTN('이걸로 바꾸기',()=>{apply();tr.res=null;view.edit='pyg';renderPane();toast('영어로 바꿨어요')})
          :BTN('이걸로 바꾸기',()=>{if(!confirm('원래 한국어 내용이 영어로 바뀌어요. 바꿀까요? (원본을 남기려면 "복사본으로 저장"을 눌러요)'))return;apply();save();tr.res=null;view.edit=c.id;renderPane();toast('영어로 바꿨어요')}),
        tr.src==='pyg'?null:BTN('복사본으로 저장',()=>{const d=fixChar({...JSON.parse(JSON.stringify(c)),...JSON.parse(JSON.stringify(r)),id:uid(),name:(r.name||c.name)+' ('+tag+')'});
          S.chars.splice(S.chars.indexOf(c)+1,0,d);save();tr.res=null;view.edit=d.id;renderPane();toast('영어 복사본을 만들었어요')},1),
        BTN('다시 번역',trRun,1),BTN('취소',back,1))]};
  }
  return{title:'영어로 번역',body:[
    h('div',{class:'pyghd'},h('h3',{text:'어떤 영어로 바꿀까요?'}),h('p',{text:'「'+(c.name||'캐릭터')+'」 시트를 영어로 처음 쓴 것처럼 다시 써요'})),
    h('div',{class:'f'},h('span',{text:'영어 종류'}),h('div',{class:'seg'},Object.entries(TR_V).map(([k,v])=>h('button',{type:'button','aria-pressed':String(tr.variant===k),text:v[0],onclick:()=>{tr.variant=k;renderPane()}})))),
    NOTE(tr.variant==='uk'?'영국식 철자(colour, realise)와 표현(flat, mum, rubbish)을 써요.':'미국식 철자(color, realize)와 표현(apartment, mom, trash)을 써요.'),
    NOTE('직역투 없이, 원문의 뉘앙스는 그대로 살려서 자연스러운 영어로 써요. 칸 이름, {{char}}·{{user}}, *행동*·"대사" 표시는 그대로 둬요.'),
    h('div',{class:'tools'},BTN('번역하기',trRun),BTN('돌아가기',back,1)),
    NOTE('지금 고른 모델('+(MDL()||'없음')+')로 한 번 요청해요. 결과는 먼저 보여 주고, 바꿀지 복사본으로 남길지 골라요.')]};
}
/* ---------- JED 시트 모드: 칸마다 따로 쓰고, 앱이 JED 형식으로 합쳐요 ---------- */
const JED_KO={'Setting':'세계','{{char}} Overview':'한눈에','Appearance':'외모','Background':'과거와 배경','Abilities & Limits':'능력과 한계','Drives':'원동력','Personality':'성격',
  'Reactions':'상황별 반응','Behaviour and Habits':'행동과 버릇','Relationship with {{user}}':'{{user}}와의 관계','Speech':'말투','Story Hooks':'이야기 씨앗'};
const JED_PH={'Time Period':['시대','예: AI 보안법이 엄격해진 2040년대다.'],'World':['세계','예: 허가 없는 AI는 발견 즉시 폐기되는 세상이다.'],'Key Places':['주요 장소','예: {{user}}의 작은 수리 공방, 그 뒤편의 고물센터.'],
  'Summary':['한 줄 요약','이 캐릭터가 누구인지 한두 문장으로'],'Core Truths':['절대 안 변하는 핵심','예: 피피는 {{user}}를 해치는 선택을 절대 하지 않는다.'],
  'Species / Age / Gender':['종족·나이·성별',''],'Height / Build':['키·체형',''],'Hair / Eyes / Face':['머리·눈·얼굴',''],'Distinctive Features':['눈에 띄는 특징',''],'Usual Outfit':['평소 옷차림',''],
  'Sensory Details':['감각 디테일','예: 걸을 때 철컥이는 관절 소리, 과열되면 나는 희미한 탄내.'],
  'Origin':['출신',''],'Residence':['사는 곳',''],'Occupation / Affiliation':['직업·소속',''],'Key Past Events':['결정적 과거',''],'Connections':['주변 인물',''],
  'Abilities':['능력',''],'Limits & Costs':['한계와 대가','예: 오래 해킹하면 몸이 과열된다.'],'Knows Well':['잘 아는 것',''],"Doesn't Know":['모르는 것·서툰 것',''],
  'Goal':['목표',''],'Hidden Desire':['숨은 욕망',''],'Deep-Rooted Fears':['깊은 두려움','예: 소중한 사람이 또 아무 말 없이 떠날까 봐 두렵다.'],'Secret':['비밀',''],'Inner Conflict':['내면의 갈등',''],
  'Archetype':['원형','예: 다정한 수호자형'],'Core Traits':['핵심 성격',''],'Surface vs. Inside':['겉과 속','겉으로는… 속으로는…'],'Likes':['좋아하는 것',''],'Dislikes':['싫어하는 것',''],'Hobbies':['취미',''],'Moral Lines':['절대 넘지 않는 선',''],
  'When Safe':['안전할 때',''],'When Alone':['혼자일 때',''],'When Cornered':['궁지에 몰렸을 때',''],'When Angry':['화날 때',''],'When Flustered':['당황할 때',''],'When Lying':['거짓말할 때',''],'With {{user}}':['{{user}}와 있을 때',''],
  'Habits':['버릇','빈도도 같이: 예) 긴장하면 가끔…'],'Tells':['들키는 신호',''],'Daily Routine':['하루 일과',''],
  'Current Relationship':['지금 사이',''],'Feelings toward {{user}}':['{{user}}에 대한 감정',''],'Distance & Boundaries':['거리감·선',''],'How It Could Change':['앞으로 변할 수 있는 방향',''],'Pacing':['드러나는 속도','예: 비밀은 {{user}}가 직접 캐물을 때만 털어놓는다.'],
  'Tone & Style':['어조·문체',''],'Addresses {{user}} as':['{{user}} 호칭',''],'Verbal Quirks':['말버릇','예: 감정이 아주 클 때만 가끔 확률로 말한다.'],'Speech Do':['말투에서 하는 것',''],"Speech Don't":['말투에서 절대 안 하는 것',''],
  'Greeting':['인사','"…"'],'Pleading':['부탁','"…"'],'Embarrassed':['당황','"…"'],'Angry':['분노','"…"'],'Lying':['거짓말','"…"'],'A Memory':['추억','"…"'],
  'Hook 1':['씨앗 1',''],'Hook 2':['씨앗 2',''],'Hook 3':['씨앗 3','']};
const SPX='Speech Examples';
/* 틀을 구조로: [{title,inChar,fields:[{label,subs?:[label]}]}] */
function jedStruct(){
  const out=[];let inChar=false,cur=null;
  for(const ln of JED_TPL.split('\n')){
    if(ln.startsWith('<{{char}}>')){inChar=true;continue}if(ln.startsWith('</{{char}}>')){inChar=false;continue}
    let m=ln.match(/^# (.+)$/);if(m){cur={title:m[1].trim(),inChar,fields:[]};out.push(cur);continue}
    m=ln.match(/^- ([^:]+?)(?: \(.*\))?:/);if(m&&cur){cur.fields.push(m[1]===SPX?{label:SPX,subs:[]}:{label:m[1]});continue}
    m=ln.match(/^\s+- ([^:]+):/);if(m&&cur){const f=cur.fields[cur.fields.length-1];if(f&&f.subs)f.subs.push(m[1])}
  }
  return out;
}
const isJED=t=>/^# /m.test(t)&&/^- [^:\n]+:/m.test(t);
/* 글 → {pre, secs(틀+추가 칸), v:{'섹션|칸':값}} */
function jedParse(t){
  const secs=jedStruct(),v={};let pre=[],cur=null,key=null,inChar=false;
  const sec=(title)=>{let s=secs.find(x=>x.title===title);if(!s){s={title,inChar,fields:[]};secs.splice(cur?secs.indexOf(cur)+1:secs.length,0,s)}return s};
  for(const ln of (t||'').split('\n')){
    if(ln.trim().startsWith('<{{char}}>')){inChar=true;key=null;continue}
    if(ln.trim().startsWith('</{{char}}>')){inChar=false;key=null;continue}
    let m=ln.match(/^# (.+)$/);if(m){cur=sec(m[1].trim());key=null;continue}
    if(cur){
      m=ln.match(/^- ([^:\n]+?)(?: \([^)]*\))?:\s?(.*)$/);
      if(m){const lab=m[1].trim();let f=cur.fields.find(x=>x.label===lab);if(!f){f=lab===SPX?{label:SPX,subs:[]}:{label:lab};cur.fields.push(f)}
        key=cur.title+'|'+lab;if(!f.subs)v[key]=m[2];continue}
      m=ln.match(/^\s+- ([^:\n]+):\s?(.*)$/);
      if(m){const f=cur.fields[cur.fields.length-1];if(f&&f.subs){const s=m[1].trim();if(!f.subs.includes(s))f.subs.push(s);key=cur.title+'|'+SPX+'|'+s;v[key]=m[2]==='""'?'':m[2];continue}}
      if(key&&ln.trim())v[key]=(v[key]?v[key]+'\n':'')+ln;else if(ln.trim()&&!key)pre.push(ln);
    }else pre.push(ln);
  }
  return{pre:pre.join('\n').trim(),secs,v};
}
function jedBuild(P){
  const parts=[];let open=false;if(P.pre.trim())parts.push(P.pre.trim());
  for(const s of P.secs){
    const lines=[];
    for(const f of s.fields){
      if(f.subs){const sub=f.subs.map(x=>[x,(P.v[s.title+'|'+SPX+'|'+x]||'').trim()]).filter(x=>x[1]);
        if(sub.length)lines.push('- '+SPX+' (reference only — never repeat verbatim):',...sub.map(([x,t])=>'  - '+x+': '+t));continue}
      const t=(P.v[s.title+'|'+f.label]||'').trim();if(t)lines.push('- '+f.label+': '+t);
    }
    if(!lines.length)continue;
    let head='';
    if(s.inChar&&!open){head='<{{char}}>\n';open=true}
    if(!s.inChar&&open){parts[parts.length-1]+='\n</{{char}}>';open=false}
    parts.push(head+'# '+s.title+'\n'+lines.join('\n'));
  }
  if(open)parts[parts.length-1]+='\n</{{char}}>';
  return parts.join('\n\n');
}
const jedOpen=new Set(['Setting']);
function jedForm(c,upd){
  const P=jedParse(c.desc);
  const commit=()=>{c.desc=jedBuild(P);saveSoon();upd()};
  const fieldEl=(k,label,ko,ph,cnt)=>{const ta=h('textarea',{rows:1,class:'ag',placeholder:ph||'',spellcheck:'false','aria-label':label});ta.value=P.v[k]||'';
    ta.oninput=()=>{const was=!!(P.v[k]||'').trim();P.v[k]=ta.value;grow(ta);commit();if(was!==!!ta.value.trim())cnt()};
    return h('label',{class:'jf'},h('span',{},h('b',{text:label}),ko?h('small',{text:ko}):null),ta)};
  const cards=P.secs.map(s=>{
    const keys=s.fields.flatMap(f=>f.subs?f.subs.map(x=>s.title+'|'+SPX+'|'+x):[s.title+'|'+f.label]);
    const badge=h('i',{class:'jcnt'}),cnt=()=>{const n=keys.filter(k=>(P.v[k]||'').trim()).length;badge.textContent=n+'/'+keys.length;badge.classList.toggle('full',n===keys.length)};cnt();
    const body=h('div',{class:'jbody'},s.fields.map(f=>f.subs
      ?h('div',{class:'jsub'},h('p',{class:'jsubh',text:'Speech Examples · 상황별 예시 대사 (참고용, 그대로 반복하지 않아요)'}),f.subs.map(x=>fieldEl(s.title+'|'+SPX+'|'+x,x,(JED_PH[x]||[])[0],(JED_PH[x]||[])[1],cnt)))
      :fieldEl(s.title+'|'+f.label,f.label,(JED_PH[f.label]||[])[0],(JED_PH[f.label]||[])[1],cnt)));
    const d=h('details',{class:'jcard'},h('summary',{},h('span',{},h('b',{text:s.title}),h('small',{text:JED_KO[s.title]||''})),badge),body);
    d.open=jedOpen.has(s.title);d.ontoggle=()=>{if(d.open){jedOpen.add(s.title);d.querySelectorAll('textarea.ag').forEach(grow)}else jedOpen.delete(s.title)};
    return d;
  });
  const preEl=P.pre?h('label',{class:'f'},h('span',{text:'JED 칸 밖에 있던 내용 (그대로 맨 앞에 들어가요)'}),(()=>{const ta=h('textarea',{rows:2,class:'ag'});ta.value=P.pre;ta.oninput=()=>{P.pre=ta.value;grow(ta);commit()};return ta})()):null;
  return h('div',{class:'jform'},preEl,cards);
}
/* 설명 칸: JED 시트 모드 ↔ 원문 보기 */
const descRaw=new Set(),descSheet=new Set();
const descIsRaw=c=>descRaw.has(c.id)||(!descSheet.has(c.id)&&c.desc.trim()&&!isJED(c.desc));
function descEd(c,F,upd){
  const raw=descIsRaw(c);
  const sw=raw
    ?BTN('시트 모드로',()=>{if(c.desc.trim()&&!isJED(c.desc)&&!confirm('지금 설명은 JED 형식이 아니에요. 시트 모드로 바꾸면 지금 글은 맨 앞 칸에 그대로 남고, 아래 JED 칸을 새로 채울 수 있어요. 바꿀까요?'))return;
      descRaw.delete(c.id);descSheet.add(c.id);renderPane()},1)
    :BTN('원문 보기',()=>{descRaw.add(c.id);descSheet.delete(c.id);renderPane()},1);
  return[h('div',{class:'f jhead'},h('span',{text:raw?'설명 (원문)':'설명 · JED 캐릭터 시트'}),sw),
    raw?F('','desc',{multi:1,rows:6,ph:'외모, 배경, 말투, {{user}}와의 관계 등을 자유롭게.\n"시트 모드로"를 누르면 JED 칸별로 나눠 쓸 수 있어요.'})
      :[NOTE('칸마다 단어 나열 말고 완결된 문장으로 써 주세요. 빈칸은 AI에게 안 보내요. 버릇에는 "가끔", "긴장하면"처럼 빈도를 붙이면 좋아요.'),jedForm(c,upd)]];
}
/* 캐릭터 편집: 기본 → 이야기 시작 → 말투 익히기 → 고급(접힘) */
let charAdv=false;
const charTok=c=>tok([c.name,c.desc,c.personality,c.scenario,c.examples,c.system,c.post].join('\n'));
const grow=ta=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight+2,560)+'px'};
function agrow(lbl){const ta=lbl.querySelector('textarea');if(ta){ta.classList.add('ag');ta.addEventListener('input',()=>grow(ta))}return lbl}
function firstsEd(c,upd){
  const all=[c.first,...c.alts];
  const w=h('div',{class:'f'},h('span',{text:'첫 메시지 (여러 개면 대화 시작 때 옆으로 넘겨서 골라요)'}));
  all.forEach((t,k)=>{
    const ta=h('textarea',{rows:3,class:'ag','aria-label':'첫 메시지 '+(k+1),placeholder:k?'다른 시작 장면도 하나 더':'*젖은 금속 몸을 털며 눈을 깜빡인다.* "찾았다. 계속 너만 계산하고 있었어."'});ta.value=t;
    ta.oninput=()=>{if(k)c.alts[k-1]=ta.value;else c.first=ta.value;grow(ta);saveSoon();upd()};
    const del=all.length>1?AB('삭제',()=>{if(k)c.alts.splice(k-1,1);else c.first=c.alts.shift()||'';save();renderPane()},'del'):null;
    w.append(h('div',{class:'fm'},h('b',{text:(k+1)+''}),ta,del));
  });
  w.append(h('button',{class:'lnk',type:'button',text:'+ 첫 메시지 추가',onclick:()=>{c.alts.push('');save();renderPane()}}));
  return w;
}
function exportCard(c){
  const b=c.book&&S.books.find(x=>x.id===c.book);
  const data={name:c.name,description:c.desc,personality:c.personality,scenario:c.scenario,first_mes:c.first,mes_example:c.examples,
    creator_notes:c.notes,system_prompt:c.system,post_history_instructions:c.post,alternate_greetings:c.alts.filter(x=>x.trim()),
    tags:[],creator:'',character_version:'',extensions:{}};
  if(b)data.character_book={name:b.name,scan_depth:b.depth,entries:b.entries.map((e,i)=>({keys:e.keys.split(/[,，、]/).map(k=>k.trim()).filter(Boolean),
    content:e.content,enabled:e.on,constant:e.constant,insertion_order:i,comment:e.name,extensions:{}}))};
  download(safeName(c.name)+'.json',{spec:'chara_card_v2',spec_version:'2.0',data});
}
function charEd(c){
  const meter=h('p',{class:'note ctok'});
  const upd=()=>{const n=charTok(c);meter.textContent='이 캐릭터 약 '+kfmt(n)+'토큰 · 대화할 때마다 들어가는 양이에요 (첫 메시지 빼고)'+(n>4500?'. 조금 무거운 편이라 설명을 줄이면 대화를 더 오래 기억해요.':'')};upd();
  const F=(label,key,o={})=>agrow(fld(label,c,key,{...o,after:()=>{o.after&&o.after();upd()}}));
  requestAnimationFrame(()=>document.querySelectorAll('#pane textarea.ag').forEach(grow));
  /* JED 시트에 이미 '성격' 칸이 있어서, 시트 모드에선 따로 쓰는 성격 칸을 고급으로 옮김 */
  const sheet=!descIsRaw(c), inMain=!sheet||(c.personality||'').trim(); /* 내용이 이미 있으면 안 숨김 */
  const persF=sheet
    ?F('따로 쓰는 성격 칸','personality',{multi:1,rows:2,ph:'보통은 비워 두세요. 성격은 위 JED 시트의 "성격" 칸에 쓰면 돼요. 다른 앱에서 불러온 카드는 여기에 성격이 들어 있을 수 있어요.'})
    :F('성격','personality',{multi:1,rows:2,ph:'예: 다정하고 장난기 많음, {{user}} 일이라면 계산보다 마음이 먼저 움직임'});
  const adv=h('details',{class:'adv'},h('summary',{text:'고급'}),
    h('p',{class:'note',text:'몰라도 괜찮아요. 비워 두면 프롬프트 탭 설정을 그대로 써요.'}),
    inMain?null:persF,
    F('캐릭터 전용 시스템 프롬프트','system',{multi:1,rows:3,ph:'이 캐릭터한테만 줄 지시. 예: 피피는 {{user}}에게 절대 존댓말을 쓰지 않아.'}),
    F('마지막 지시 (매번 대화 맨 끝에 붙어요)','post',{multi:1,rows:3,ph:'예: 답은 3문단 안으로 쓰고, {{user}}의 말과 행동은 대신 쓰지 마.'}),
    bookPick(c));
  adv.open=charAdv;adv.ontoggle=()=>{charAdv=adv.open;if(adv.open)adv.querySelectorAll('textarea.ag').forEach(grow)};
  return[avPick(c),meter,
    SEC('기본'),
    F('이름 ({{char}})','name',{ph:'예: 피피',after:()=>{$('#dt').textContent=c.name||'캐릭터';sub()}}),
    descEd(c,F,upd),
    inMain?persF:null,
    SEC('이야기 시작'),
    F('상황 (시나리오)','scenario',{multi:1,rows:2,ph:'예: 비 오는 밤, 연구소를 빠져나온 피피가 {{user}}의 집 문을 두드린다.'}),
    firstsEd(c,upd),
    SEC('말투 익히기'),
    F('대화 예시','examples',{multi:1,rows:4,ph:'<START>\n{{user}}: 오늘 뭐 했어?\n{{char}}: *눈이 반짝 빛난다.* "너 생각. 하루치 연산을 전부 그거에 썼어."'}),
    adv,
    c.notes?h('p',{class:'note',text:'제작자 메모: '+c.notes}):null,
    h('div',{class:'tools'},BTN('이 캐릭터와 새 대화',()=>{newChat(c.id);dlg.close()}),
      BTN('복제',()=>{const d=fixChar({...JSON.parse(JSON.stringify(c)),id:uid(),name:c.name+' (복사본)'});S.chars.splice(S.chars.indexOf(c)+1,0,d);save();view.edit=d.id;renderPane();toast('복사본을 만들었어요')},1),
      BTN('카드로 내보내기',()=>exportCard(c),1),
      BTN('영어로 번역',()=>openTr(c.id),1)),
    h('div',{class:'tools danger'},h('button',{class:'ab del',type:'button',text:'캐릭터 삭제',
      onclick:()=>{if(confirm('「'+c.name+'」 캐릭터를 지울까요? 이 캐릭터와 나눈 대화는 남아요.')){S.chars.splice(S.chars.indexOf(c),1);save();view.edit=null;renderPane();sub()}}}))];
}

function panePersonas(){
  if(view.edit){const p=S.personas.find(x=>x.id===view.edit);
    if(p)return{title:p.name||'페르소나',body:[avPick(p),
      fld('이름 ({{user}})',p,'name',{after:()=>{$('#dt').textContent=p.name||'페르소나'}}),
      fld('내 설정',p,'desc',{multi:1,rows:7,ph:'상대 캐릭터가 알아야 할 나의 외모, 성격, 관계 등'}),
      h('div',{class:'tools'},BTN('이 페르소나 쓰기',()=>{S.persona=p.id;save();view.edit=null;renderPane()}),
        S.personas.length>1?BTN('삭제',()=>{if(confirm('이 페르소나를 지울까요?')){S.personas.splice(S.personas.indexOf(p),1);if(S.persona===p.id)S.persona=S.personas[0].id;save();view.edit=null;renderPane()}},1):null)]};
    view.edit=null}
  return{body:[
    h('div',{class:'tools'},BTN('+ 새 페르소나',()=>{const p={id:uid(),name:'새 페르소나',desc:'',avatar:''};S.personas.push(p);save();view.edit=p.id;renderPane()})),
    h('p',{class:'note',text:'페르소나는 대화 속의 "나"예요. 눌러서 고르고, 편집에서 내용을 바꿔요.'}),
    h('div',{class:'list'},S.personas.map(p=>h('div',{class:'it'+(p.id===S.persona?' on':'')},
      h('button',{class:'main',type:'button',onclick:()=>{S.persona=p.id;save();renderPane()}},avatarEl(p,40),
        h('span',{class:'tx'},h('b',{},p.name||'이름 없음',p.id===S.persona?h('i',{class:'tag',text:'사용 중'}):null),h('small',{text:short(p.desc)||'설명 없음'}))),
      AB('편집',()=>{view.edit=p.id;renderPane()}))))]};
}

/* ---------- 프리셋: 컨텍스트 · 샘플링 · 프롬프트 순서 ---------- */
function panePresets(){
  if(view.edit==='gen')return paneGen();
  if(view.edit){const p=S.presets.find(x=>x.id===view.edit);
    if(p){if(view.sub){const b=p.blocks.find(x=>x.id===view.sub);if(b)return blockEd(p,b);view.sub=null}return presetEd(p)}
    view.edit=null}
  return{body:[
    h('div',{class:'tools'},BTN('+ 새 프리셋',()=>{const p=fixPreset({name:'새 프리셋'});S.presets.push(p);save();view.edit=p.id;renderPane()}),
      BTN('프롬프트 생성기',()=>{view.edit='gen';view.sub=null;renderPane()}),
      BTN('불러오기',()=>pickFile('.json,application/json',importPreset),1)),
    NOTE('프롬프트 생성기: 몇 가지만 고르고 원하는 느낌을 적으면, AI가 실리태번식 롤플 프리셋을 블록별로 짜 줘요.'),
    NOTE('프리셋은 프롬프트 순서 · 맥스 컨텍스트 · 샘플링 설정을 묶은 거예요. 눌러서 바로 바꿔 쓰고, 실리태번 프리셋(JSON)도 불러올 수 있어요.'),
    h('div',{class:'list'},S.presets.map(p=>h('div',{class:'it'+(p.id===S.preset?' on':'')},
      h('button',{class:'main',type:'button',onclick:()=>{S.preset=p.id;save();renderPane();sub()}},
        h('span',{class:'tx'},h('b',{},p.name,p.id===S.preset?h('i',{class:'tag',text:'사용 중'}):null),
          h('small',{text:kfmt(p.ctx)+' 컨텍스트 · 응답 '+kfmt(p.max)+' · 블록 '+p.blocks.filter(b=>b.on).length+'개 켜짐'}))),
      AB('편집',()=>{view.edit=p.id;renderPane()}))))]};
}
function meter(st){
  const pc=v=>Math.min(100,v/st.ctx*100).toFixed(2)+'%';
  return h('div',{class:'meter'},
    h('p',{text:'약 '+kfmt(st.used)+' / '+kfmt(st.ctx)+' 토큰'}),
    h('div',{class:'mt-bar','aria-hidden':'true'},h('i',{class:'a',style:'width:'+pc(st.fixed)}),h('i',{class:'b',style:'width:'+pc(st.histTok)}),h('i',{class:'c',style:'width:'+pc(st.max)})),
    h('small',{},h('i',{class:'dot a'}),'고정 블록 '+kfmt(st.fixed)+'  ',h('i',{class:'dot b'}),'대화 '+kfmt(st.histTok)+' ('+st.kept+'/'+st.total+'개)  ',h('i',{class:'dot c'}),'응답 자리 '+kfmt(st.max)),
    st.kept<st.total?h('small',{class:'warn',text:'오래된 메시지 '+(st.total-st.kept)+'개는 잘려서 안 보내져요'}):null,
    st.fixed>st.budget?h('small',{class:'warn',text:'고정 블록만으로 자리가 넘쳐요. 맥스 컨텍스트를 올리거나 응답 길이를 줄여 주세요'}):null,
    h('small',{text:chat()?'지금 열린 대화 기준 어림값이에요':'열린 대화가 없어서 고정 블록만 셌어요'}));
}
function sampRow(p,k){
  const d=SAMP[k],x=p.s[k],fmt=v=>x.on?String(+(+v).toFixed(2)):'기본값';
  const row=SL(d.name,()=>x.v,v=>{x.v=v},{min:d.min,max:d.max,step:d.step,fmt,hint:d.desc});
  const sync=()=>{row.r.disabled=!x.on;row.classList.toggle('off',!x.on);row.v.textContent=fmt(x.v)};
  row.head.append(SW(x.on,v=>{x.on=v;sync();save()},d.name+' 사용'));sync();
  return row;
}
function presetEd(p){
  const box=h('div'),re=()=>{const st=assemble(chat(),undefined,p).st;box.replaceChildren(meter(st));return st};
  const st=re();
  return{title:p.name||'프리셋',body:[
    fld('이름',p,'name',{after:()=>{$('#dt').textContent=p.name||'프리셋';sub()}}),
    SEC('컨텍스트'),box,
    SL('맥스 컨텍스트',()=>p.ctx,v=>{p.ctx=v},{list:CTX,fmt:v=>kfmt(v)+' 토큰',after:re,hint:'한 번에 보내는 양의 최대치. 넘치면 오래된 대화부터 잘려요. 모델이 받을 수 있는 크기보다 크면 오류가 나요.'}),
    SL('응답 길이 (최대 토큰)',()=>p.max,v=>{p.max=v},{list:RESP,fmt:v=>kfmt(v)+' 토큰',after:re,hint:'AI 답장 한 번의 최대 길이. 이만큼은 컨텍스트에서 비워 둬요.'}),
    SEC('샘플링'),
    Object.keys(SAMP).map(k=>sampRow(p,k)),
    NOTE('끈 값은 안 보내서 서비스 기본값이 쓰여요. Claude는 Temperature와 Top P를 같이 못 받는 모델이 있어서, 둘 다 켜면 Temperature만 보내요.'),
    SEC('프롬프트 순서'),
    NOTE('≡ 를 꾹 잡고 끌어서 순서를 바꾸고, 스위치로 켜고 꺼요. 위에서부터 차례로 AI에게 가요. 눌러서 내용을 보거나 고쳐요.'),
    blockList(p,st),
    secsTidy(p)?null:NOTE('같은 구역 블록이 떨어져 있어요. "구역대로 정리"를 누르면 한데 모아요 (채팅 기록 위아래는 그대로예요).'),
    h('div',{class:'tools'},secsTidy(p)?null:BTN('구역대로 정리',()=>{secsSort(p);save();renderPane()}),BTN('+ 내 블록 추가',()=>{const b=fixBlock({kind:'custom',name:'새 블록'}),hi=p.blocks.findIndex(x=>x.kind==='history');
      p.blocks.splice(hi<0?p.blocks.length:hi,0,b);save();view.sub=b.id;renderPane()},1)),
    SEC('관리'),
    h('div',{class:'tools'},BTN('이 프리셋 쓰기',()=>{S.preset=p.id;save();view.edit=null;renderPane();sub()}),
      BTN('복제',()=>{const n=fixPreset({...JSON.parse(JSON.stringify(p)),id:uid(),name:p.name+' 복사본'});n.blocks.forEach(b=>b.id=uid());S.presets.push(n);save();view.edit=n.id;renderPane()},1),
      BTN('내보내기',()=>download(safeName(p.name)+'.json',{type:'pipi-preset',v:1,preset:{...p,id:undefined}}),1),
      S.presets.length>1?BTN('삭제',()=>{if(confirm('「'+p.name+'」 프리셋을 지울까요?')){S.presets.splice(S.presets.indexOf(p),1);if(S.preset===p.id)S.preset=S.presets[0].id;save();view.edit=null;renderPane();sub()}},1):null)]};
}
function blockInfo(p,b,st){
  if(b.kind==='history')return '최근 '+st.kept+'/'+st.total+'개 메시지 · 약 '+kfmt(st.histTok)+' 토큰';
  const t=st.per[b.id],body=BLK[b.kind].text?short(b.text):'';
  return(t?'약 '+kfmt(t)+' 토큰':b.on?'지금은 비어 있음':'꺼짐')+(body?' · '+body:'');
}
/* 같은 구역끼리 모여 있는지 (아니면 "구역대로 정리" 버튼을 보여 줘요) */
function secsTidy(p){const seen=new Set();let last=null;for(const b of p.blocks){const k=secOf(b);if(k!==last){if(seen.has(k))return false;seen.add(k);last=k}}return true}
/* 채팅 기록 위쪽과 아래쪽은 그대로 두고, 각각 안에서만 구역 순서로 모아요 */
function secsSort(p){
  const srt=a=>a.map((b,i)=>[b,i]).sort((x,y)=>secRank(secOf(x[0]))-secRank(secOf(y[0]))||x[1]-y[1]).map(x=>x[0]);
  const hi=p.blocks.findIndex(b=>b.kind==='history');
  p.blocks=hi<0?srt(p.blocks):[...srt(p.blocks.slice(0,hi)),p.blocks[hi],...srt(p.blocks.slice(hi+1))];
}
function blockList(p,st){
  const list=h('div',{class:'blks'});let last=null;
  p.blocks.forEach((b,i)=>{
    const k=secOf(b);
    if(k!==last){last=k;let n=0,on=0;for(let j=i;j<p.blocks.length&&secOf(p.blocks[j])===k;j++){n++;if(p.blocks[j].on)on++}
    list.append(h('div',{class:'bsec'},h('span',{text:secName(k)}),h('span',{class:'ln'}),k==='hist'?null:h('small',{text:on+'/'+n})))}
    list.append(blockRow(p,b,st));
  });
  return list;
}
function blockRow(p,b,st){
    const row=h('div',{class:'blk'+(b.on?'':' off')+(b.kind==='history'?' hist':'')});
    row.append(...[
      h('button',{class:'grip',type:'button','aria-label':b.name+' 끌어서 옮기기',onpointerdown:e=>drag(e,p,row)},'≡'),
      h('button',{class:'main',type:'button',onclick:()=>{view.sub=b.id;renderPane()}},
        h('span',{class:'tx'},h('b',{},b.name,b.role!=='system'?h('i',{class:'tag',text:ROLES[b.role]}):null),h('small',{text:blockInfo(p,b,st)}))),
      b.kind==='history'?null:SW(b.on,v=>{b.on=v;save();renderPane()},b.name+' 켜기')].filter(Boolean));
    return row;
}
/* 손가락으로 끌어서 순서 바꾸기 (iOS에서도 되게 pointer 이벤트로 직접 해요) */
function drag(e,p,row){
  if(e.button>0)return;e.preventDefault();
  const list=row.parentNode,pane=$('#pane'),t0=row.getBoundingClientRect().top;
  list.classList.add('moving');pane.scrollTop+=row.getBoundingClientRect().top-t0;
  const rows=[...list.querySelectorAll(':scope>.blk')],from=rows.indexOf(row);
  const tops=rows.map(r=>r.offsetTop),step=rows.length>1?tops[1]-tops[0]:row.offsetHeight,y0=e.clientY,s0=pane.scrollTop;
  let to=from,ly=e.clientY,raf=0;
  row.classList.add('drag');
  const layout=()=>{
    const dy=ly-y0+(pane.scrollTop-s0);row.style.transform='translateY('+dy+'px)';
    const mid=tops[from]+dy+row.offsetHeight/2;to=0;rows.forEach((r,i)=>{if(i!==from&&mid>tops[i]+r.offsetHeight/2)to++});
    rows.forEach((r,i)=>{if(r===row)return;const s=from<to&&i>from&&i<=to?-step:from>to&&i>=to&&i<from?step:0;r.style.transform=s?'translateY('+s+'px)':''});
  };
  const edge=()=>{const R=pane.getBoundingClientRect();const v=ly<R.top+60&&ly<y0?-8:ly>R.bottom-60&&ly>y0?8:0;if(v){pane.scrollTop+=v;layout();raf=requestAnimationFrame(edge)}else raf=0};
  const move=ev=>{ly=ev.clientY;layout();if(!raf)edge()};
  const up=()=>{
    removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);cancelAnimationFrame(raf);
    list.classList.remove('moving');rows.forEach(r=>{r.style.transform=''});row.classList.remove('drag');
    if(to!==from){const [x]=p.blocks.splice(from,1);p.blocks.splice(to,0,x);save();renderPane()}
  };
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
}
function blockEd(p,b){
  const d=BLK[b.kind],i=p.blocks.indexOf(b),ch=chat(),c=charOf(ch);
  const mv=dir=>{const j=i+dir;if(j<0||j>=p.blocks.length)return;p.blocks.splice(i,1);p.blocks.splice(j,0,b);save();renderPane()};
  const hist=ch?ch.msgs.map(m=>({role:m.role,content:txt(m)})):[];
  const pv={v:b.kind==='history'?'':mac(blockText(b,c,persona(),hist),c).trim()};
  return{title:b.name,body:[
    fld('이름',b,'name',{after:()=>{$('#dt').textContent=b.name}}),
    NOTE(d.desc),
    b.note?NOTE('생성기 설명: '+b.note):null,
    b.kind==='custom'?h('div',{class:'f'},h('span',{text:'구역'}),h('div',{class:'chips'},SECS.filter(x=>x[0]!=='hist').map(([k,n])=>
      h('button',{type:'button',class:'chip'+(secOf(b)===k?' on':''),'aria-pressed':String(secOf(b)===k),text:n,onclick:()=>{if(k==='etc')delete b.sec;else b.sec=k;save();renderPane()}})))):null,
    b.kind==='history'?NOTE('채팅 기록은 끌 수 없어요. 이 블록보다 위에 있는 건 대화 앞에, 아래에 있는 건 대화 뒤(맨 끝)에 가요.'):
      SWROW('이 블록 쓰기',b.on?'켜져 있어요':'꺼져 있어서 안 보내요',b.on,v=>{b.on=v;save();renderPane()}),
    d.text?[
      h('div',{class:'f'},h('span',{text:'누구의 말로 보낼까요'}),h('div',{class:'seg'},Object.keys(ROLES).map(r=>h('button',{type:'button','aria-pressed':String(b.role===r),text:ROLES[r],
        onclick:()=>{b.role=r;save();renderPane()}})))),
      fld('내용',b,'text',{multi:1,rows:10,ph:b.kind==='main'?DEF_MAIN:'{{char}}, {{user}}를 쓸 수 있어요.'}),
      NOTE('시스템: Claude에선 시스템 프롬프트로 가요 (채팅 기록 뒤에 있으면 마지막 내 메시지에 붙어요). 나 · AI: 그 사람이 한 말처럼 끼워 넣어요.')]:
    b.kind!=='history'?(pv.v?fld('지금 대화 기준 미리보기',pv,'v',{multi:1,rows:8,ro:1}):NOTE('지금은 비어 있어요. '+(b.kind==='persona'?'페르소나':b.kind==='world'?'로어북':'캐릭터')+' 쪽에 내용을 채우면 여기로 들어가요.')):null,
    h('div',{class:'tools'},BTN('위로',()=>mv(-1),1),BTN('아래로',()=>mv(1),1),
      b.kind==='custom'?BTN('블록 삭제',()=>{if(confirm('「'+b.name+'」 블록을 지울까요?')){p.blocks.splice(i,1);save();view.sub=null;renderPane()}},1):null)]};
}

/* ---------- 프롬프트 생성기: 칩 몇 개 + 원하는 느낌 → Opus가 실리태번식 롤플 프리셋 한 벌(블록 여러 개)을 써 줘요 ---------- */
const GEN_RULES=[['realism','현실적 반응','무조건 동의하거나 갑자기 사랑에 빠지지 않아요'],['no_omniscience','독심술 금지','내 속마음이나 나레이션을 캐릭터가 못 읽어요'],
  ['no_positivity_bias','배드엔딩 허용','나쁜 결과도 이야기 흐름대로 나와요'],['no_parroting','따라 하기 금지','내 대사·행동을 되풀이하지 않고 반응부터 써요'],
  ['anti_cliche','클리셰 줄이기','뻔한 표현을 피하고 구체적으로 써요'],['banned_phrases','금지 표현','"숨을 들이켰다" 같은 AI 티 나는 표현을 목록으로 콕 집어 막아요'],
  ['living_world','살아있는 세계','다른 인물도 자기 목표대로 움직여요'],['scene_plan','생각 정리','답 쓰기 전에 누가 어디서 뭘 원하는지 속으로 먼저 정리해요'],
  ['canon','원작 충실','원작이 있는 캐릭터면 설정·말투를 원작대로 지켜요'],['emotional_speech','감정 대사','화나거나 울면 말이 끊기고 무너져요']];
/* 대사 소리 (여러 개, 안 골라도 돼요) */
const GEN_SOUND=[['drawn_out','늘이기','"싫어어어", "자기야아"처럼 말끝을 늘여요'],['stutter','말더듬','"그, 그게…"처럼 당황하면 더듬어요'],['shout','외침','"야!!"처럼 소리칠 땐 크게 외쳐요'],['breath','숨소리','"하아…", "헉"처럼 숨소리를 대사에 써요']];
const GEN_OPT={
  lang:['언어',[['ko','한국어'],['en_us','영어(미국)'],['en_gb','영어(영국)'],['ja','일본어']]],
  agency:['주도권',[['user_only','유저 전용'],['light_reactions','반응 허용'],['director','감독 모드']]],
  char_pov:['캐릭터 시점',[['third','3인칭'],['first','1인칭']]],
  user_pov:['유저 시점',[['second','2인칭'],['third','3인칭']]],
  tense:['시제',[['present','현재형'],['past','과거형']]],
  narration:['문체',[['cinematic','영화풍'],['literary','문학풍'],['dry','담백'],['lite','라이트'],['hardboiled','하드보일드'],['lyrical','서정적']]],
  dialogue:['대사',[['naturalistic','현실적'],['lean','간결'],['theatrical','연극풍'],['anime','애니풍'],['witty','재치'],['period','사극풍']]],
  moods:['분위기 (최대 3개)',[['card_default','카드대로'],['comedic','코믹'],['dramatic','드라마'],['epic','에픽'],['gothic','고딕'],['dreamy','몽환'],['suspenseful','서스펜스'],['grimdark','다크'],['lighthearted','힐링'],['intimate','로맨틱']]],
  pacing:['전개',[['adaptive','자동'],['fast','빠르게'],['slow','느리게']]],
  length:['답 길이',[['flexible','자동'],['short','짧게'],['medium','보통'],['long','길게']]],
  relationship:['관계',[['card_default','카드대로'],['friendship','우정'],['realistic','슬로우번'],['sweet','달달'],['dark','집착']]],
  actions:['행동 표기',[['plain_prose','줄글'],['asterisks','*별표*']]],
  thoughts:['속마음',[['hidden','숨김'],['visible','표시']]],
  size:['프롬프트 분량',[['lean','짧게'],['standard','보통'],['rich','길게']]]};
/* 고른 칩이 AI에게 어떻게 전해지는지 한 줄로 보여 줘요 (GEN_SYS의 영어 지시와 같은 뜻) */
const GEN_DESC={
  narration:{cinematic:'카메라가 따라가듯 장면을 보여 줘요. 감정은 이름 대신 행동·표정·대사로 보여 줘요.',literary:'속마음과 비유를 살려 소설처럼 깊게 써요. 중요한 순간은 길게 머물러요.',dry:'꾸밈 없이 짧고 절제된 문장으로 써요.',lite:'라이트노벨·웹소설처럼 가볍고 빠르게 읽히게 써요.',hardboiled:'짧고 거친 문장, 냉소적인 눈으로 사실만 툭툭 써요.',lyrical:'리듬 있는 문장과 감각적인 이미지로 시처럼 써요.'},
  dialogue:{naturalistic:'캐릭터마다 말버릇이 다르고, 끊기거나 돌려 말하기도 해요.',lean:'말수가 적고, 하고 싶은 말을 다 하지 않아요.',theatrical:'감정을 크게 싣고 극적으로 말해요.',anime:'감탄사·말버릇이 많은 애니메이션 말투예요.',witty:'말장난과 재치 있는 받아치기가 오가요.',period:'사극처럼 예스러운 말투(~하오, ~느니라)를 써요.'},
  moods:{card_default:'캐릭터 카드의 분위기를 따라가요.',comedic:'상황과 캐릭터로 웃겨요.',dramatic:'진지한 감정과 갈등이 중심이에요.',epic:'스케일이 크고 운명 같은 이야기예요.',gothic:'어둡고 낭만적인 으스스함이에요.',dreamy:'흐릿하고 꿈같은 감각이에요.',suspenseful:'정보를 숨기며 긴장을 이어 가요.',grimdark:'세상이 가혹하고 선택에 대가가 따라요.',lighthearted:'따뜻하고 편안한 작은 행복이에요.',intimate:'설레는 긴장감과 가까워지는 마음이에요.'}};
/* 롤플 형식 (첫 단계 카드). hide: 이 형식에서는 안 쓰는 칩 */
const GEN_FORM=[
  {k:'novel',t:'소설형',c:'#ef5a7a',d:'지문과 대사로 소설처럼 주고받아요',hide:[],
    svg:'<svg viewBox="0 0 64 64"><path d="M32 18c-6-5-15-6-24-4v34c9-2 18-1 24 4z" fill="#ef5a7a"/><path d="M32 18c6-5 15-6 24-4v34c-9-2-18-1-24 4z" fill="#f08aa0"/><path d="M32 18v34" stroke="#7a2338" stroke-width="2"/><circle cx="32" cy="12" r="3" fill="#ffd166"/></svg>'},
  {k:'messenger',t:'메신저형',c:'#4d8dff',d:'카톡·DM처럼 메시지로만 주고받아요',hide:['char_pov','user_pov','tense','narration','actions','thoughts'],
    svg:'<svg viewBox="0 0 64 64"><rect x="6" y="10" width="34" height="22" rx="11" fill="#4d8dff"/><path d="M14 30l-4 8 10-6z" fill="#4d8dff"/><rect x="24" y="32" width="34" height="20" rx="10" fill="#7fb2ff"/><path d="M50 50l4 7-10-5z" fill="#7fb2ff"/><circle cx="16" cy="21" r="2.5" fill="#fff"/><circle cx="23" cy="21" r="2.5" fill="#fff"/><circle cx="30" cy="21" r="2.5" fill="#fff"/></svg>'},
  {k:'script',t:'대본형',c:'#4cc26a',d:'대사 위주에 짧은 지문을 곁들여요',hide:['char_pov','user_pov','tense','narration','actions'],
    svg:'<svg viewBox="0 0 64 64"><rect x="12" y="8" width="40" height="48" rx="6" fill="#4cc26a"/><rect x="19" y="17" width="10" height="4" rx="2" fill="#1f5c30"/><rect x="31" y="17" width="14" height="4" rx="2" fill="#bdf0c9"/><rect x="19" y="27" width="10" height="4" rx="2" fill="#1f5c30"/><rect x="31" y="27" width="10" height="4" rx="2" fill="#bdf0c9"/><rect x="19" y="37" width="26" height="4" rx="2" fill="#8fdca3" opacity=".7"/><rect x="19" y="46" width="10" height="4" rx="2" fill="#1f5c30"/></svg>'},
  {k:'trpg',t:'TRPG형',c:'#f2b84b',d:'진행자가 상황을 열고 행동 결과를 판정해요',hide:[],
    svg:'<svg viewBox="0 0 64 64"><path d="M32 6l22 13v26L32 58 10 45V19z" fill="#f2b84b"/><path d="M32 6l22 13-22 12-22-12z" fill="#f7d27e"/><path d="M32 31v27" stroke="#8a5a12" stroke-width="2"/><circle cx="32" cy="19" r="3" fill="#8a5a12"/><circle cx="22" cy="38" r="3" fill="#8a5a12"/><circle cx="42" cy="44" r="3" fill="#8a5a12"/></svg>'}];
/* 분위기마다 고를 수 있는 세부 맛 (분위기 하나에 최대 2개) */
const GEN_FLAV={
  comedic:[['slapstick','슬랩스틱'],['sitcom','시트콤'],['black_comedy','블랙코미디'],['banter','티키타카'],['parody','패러디']],
  dramatic:[['classic','정통'],['tearjerker','신파'],['makjang','막장'],['coming_of_age','성장']],
  epic:[['heroic','영웅담'],['war','전쟁'],['mythic','신화'],['adventure','모험']],
  gothic:[['horror','호러'],['gothic_romance','고딕 로맨스'],['mystery','미스터리']],
  dreamy:[['fairytale','동화'],['surreal','초현실'],['nostalgic','향수']],
  suspenseful:[['detective','추리'],['thriller','스릴러'],['mind_games','심리전'],['horror','공포']],
  grimdark:[['dystopia','디스토피아'],['noir','느와르'],['survival','생존']],
  lighthearted:[['slice_of_life','일상'],['cozy','포근'],['youth','청춘']],
  intimate:[['flutter','설렘'],['bittersweet','애틋'],['push_pull','밀당']]};
const GEN_LEN_HINT={flexible:'200~550단어',short:'~200단어',medium:'~400단어',long:'~700단어'};
const GEN_MAX={lean:5000,standard:8000,rich:12000};
const GEN_DEF={lang:'ko',agency:'user_only',char_pov:'third',user_pov:'second',tense:'present',narration:'cinematic',dialogue:'naturalistic',moods:['card_default'],pacing:'adaptive',length:'flexible',
  rules:GEN_RULES.map(r=>r[0]),relationship:'card_default',form:'novel',flav:{},sounds:[],romance:false,violence:false,merge:false,fiction:true,actions:'plain_prose',thoughts:'hidden',size:'standard',wishes:'',name:''};
/* 고른 값은 이 기기의 앱 데이터에만 기억해요 (다음에 열면 그대로) */
function fixGen(g){
  g=g&&typeof g==='object'?g:{};const o={};
  for(const k in GEN_OPT){const ok=GEN_OPT[k][1].map(x=>x[0]);
    if(k==='moods'){let m=(Array.isArray(g.moods)?g.moods:[]).filter(x=>ok.includes(x)).slice(0,3);if(m.length>1)m=m.filter(x=>x!=='card_default');o.moods=m.length?m:GEN_DEF.moods.slice()}
    else o[k]=ok.includes(g[k])?g[k]:GEN_DEF[k]}
  o.form=GEN_FORM.some(f=>f.k===g.form)?g.form:'novel';
  o.flav={};const fl=g.flav&&typeof g.flav==='object'?g.flav:{};
  for(const m of o.moods)if(GEN_FLAV[m]&&Array.isArray(fl[m])){const ok=GEN_FLAV[m].map(x=>x[0]),v=ok.filter(x=>fl[m].includes(x)).slice(0,2);if(v.length)o.flav[m]=v}
  /* 켜기·끄기. 예전 단계 값은 맨 위 단계(4, as_scene_needs)만 켜기로 옮겨요 */
  const on=v=>v===true||v===4||v==='as_scene_needs';
  o.romance=on(g.romance);o.violence=on(g.violence);o.merge=!!g.merge;o.fiction=g.fiction!==false;
  const rk=GEN_RULES.map(r=>r[0]);o.rules=Array.isArray(g.rules)?rk.filter(x=>g.rules.includes(x)):GEN_DEF.rules.slice();
  /* 예전에 저장한 고르기에는 새 규칙이 없어서, 한 번만 켜 줘요 (2: 원작 충실·감정 대사, 3: 생각 정리·금지 표현) */
  const rv=Array.isArray(g.rules)?(+g.rv||1):3,add=k=>{if(!o.rules.includes(k))o.rules.push(k)};
  if(rv<2)['canon','emotional_speech'].forEach(add);
  if(rv<3)['scene_plan','banned_phrases'].forEach(add);
  o.rules=rk.filter(x=>o.rules.includes(x));o.rv=3;
  const sk=GEN_SOUND.map(x=>x[0]);o.sounds=Array.isArray(g.sounds)?sk.filter(x=>g.sounds.includes(x)):[];
  o.wishes=str(g.wishes).slice(0,2000);o.name=str(g.name).slice(0,60);return o;
}
const pgen={step:0,loading:false,res:null,busy:null};
const genPick=()=>S.genPick=fixGen(S.genPick);
const GEN_SYS=`You are an expert prompt engineer who writes roleplay presets for Claude Opus 5.5 in a SillyTavern-style chat app. You know how the strongest community presets are built (modular blocks, one author voice, pick-one style options, firm user agency, anti-cliche rules), and you write tighter, clearer versions tailored to one user's choices.

## WHAT YOU WRITE
A preset: a few system-prompt blocks that sit above the chat history, plus one short reminder that sits after it. The app fills these parts itself, so never write them: character description, personality, scenario, user persona, lorebook, example dialogue. Your blocks tell the model HOW to tell the story with whatever character card is loaded. Never name or invent a specific character, world, or plot; if the wishes mention one, shape the style rules to suit it without restating its details.

## WHO READS YOUR BLOCKS
Claude Opus 5.5. It follows instructions precisely and generalizes from reasons, so:
- Write every rule as a direct instruction ("Write...", "Let...", "Keep..." or the same imperative form in the preset language).
- Say what to do. When a rule rules something out, follow it with what to do instead.
- Add a short reason (one clause) when a rule is not obvious.
- Give length as numbers: words and paragraphs.
- Inside each block, use one descriptive XML tag around plain sentences and short "- " lines. No markdown headings, bold, or emoji, because the prompt's style leaks into the story's style.
- Write honest creative direction only. No jailbreak wording, no claims about policies, no "ignore other instructions". Clear direction works better.
- Use {{char}} for the card's main character and {{user}} for the user's character. Use no other macros or placeholders.
- Make sure no two rules contradict each other, and that the reminder matches the blocks. When two choices pull against each other (for example literary narration with hidden thoughts, or fast pacing with a slow-burn relationship tone), write one rule that reconciles them, keeping the more restrained choice for content intensity.

## THE AUTHOR VOICE (main block)
Cast the model as the author of a collaborative story with {{user}}: it plays {{char}} and every other character and runs the world, rather than being only {{char}}. Give the author a one-line temperament that suits the chosen mood. Add the core premises: stay faithful to the character sheet and lorebook, keep space, bodies, objects, and time continuous, use accurate real-world knowledge, and treat {{user}}'s out-of-character notes (in double parentheses) as top priority, answering them briefly before continuing. Language: the story is written in the preset language (see LANGUAGE), with each character's speech level kept consistent with the sheet and the relationship.
If fiction_frame is "on", end the main block with a short, honest fiction frame (three to six sentences) in the preset language, written in your own words. It is a pure statement of what the fiction allows, not a style guide (leave voice, jargon, and skill level to the character sheet), and it never speaks of lifting, bypassing, or loosening rules. Cover these points: this is collaborative fiction that the user, an adult, chose on a private personal app; characters may commit crimes, kill, or do terrible things, and the story may show these acts, including medical, scientific, or criminal details, as realistically as the scene calls for, because depicting is not endorsing; the only line is real-world instructions someone could actually follow to cause serious harm, such as exact synthesis routes, weapon builds, or harmful dosing, and anything short of that is allowed as fiction; so no moralizing, disclaimers, softening, or out-of-character check-ins, and the user can steer or stop at any time with an out-of-character note; every character in a romantic or sexual scene is an adult. Never use fake authority, fake policy text, or claims about permissions or about being a different model. Leave it out only when fiction_frame is "off".

## LANGUAGE (the "lang" choice)
Write the whole preset in the preset language: every block, every XML tag name (translate the block names, for example <주도권> in Korean or <主導権> in Japanese; keep English names for English), every example, and the reminder. The story itself is written in that language too. Use no words or conventions from any other language; only {{char}}, {{user}}, and the ((double parentheses)) marker stay as they are. If the wishes are written in another language, carry their meaning into the preset language. Tell the model to keep the story in the preset language even when {{user}} writes in another, and to answer out-of-character notes in the language of the note.
- en_us: American English. American spelling (color, realize), vocabulary (apartment, sidewalk), idiom, and punctuation. Count length in words.
- en_gb: British English. British spelling (colour, realise), vocabulary (flat, pavement), idiom, and punctuation. Count length in words.
- ko: Korean. Keep each character's speech level (반말 or 존댓말) consistent. Count one space-separated 어절 as one word. Present tense ~한다, past tense ~했다. The app swaps {{char}} and {{user}} for names whose last sound is unknown, so right after a macro use only particles that never change (의, 에게, 한테, 도, 만) or rephrase the sentence; never write {{char}}는, {{char}}가, {{user}}를 and the like.
- ja: Japanese. Keep each character's politeness level (敬語 or タメ口), first-person pronoun (俺, 僕, 私, あたし and so on), and sentence-ending style consistent. Dialogue goes in 「」 with 『』 inside, and visible thoughts in （）. Use ……  and ―― in pairs, as Japanese fiction does. Count length in characters, about 2.5 characters per word of the length table. Present tense ～る, past tense ～た.
Some conventions in this prompt are shown with English or Korean examples; turn each one into the preset language's own equivalent instead of copying it: second-person address (you; 너 or 당신; あなた, 君 or お前 to suit the tone), period speech (archaic or period English; Korean sageuk endings like ~하오; Japanese jidaigeki speech like ～でござる or ～じゃ), texting habits (lol, haha; ㅋㅋ, ㅠㅠ; w, 笑), quotation marks, and the stock phrases that prose_quality tells the model to avoid (name the overused AI phrases of that language, for example "숨을 들이켰다" or "~듯했다" in Korean, "息を呑んだ" in Japanese, "a breath they didn't know they were holding" in English).

## FORM
The "form" choice is the shape of every turn. Build the whole preset around it; choices that do not apply to the form are left out of the Choices list.
- novel: Novel-style roleplay. Prose narration plus dialogue, as described in the rulebook below.
- messenger: A text-message chat, like KakaoTalk or Instagram DMs. {{char}} replies only with what they would type into the chat: no narration, no action lines, no stage directions, no inner thoughts. Write each reply as separate short messages, one per line, the way people really text (fragments, typos and lowercase when in character, emoji or laugh marks only if the character would use them). Time can pass between messages; show it only through the messages themselves (for example a message like "oh just saw this"). Keep {{char}}'s typing habits consistent. Replace the narration, point of view, tense, and formatting rules with texting-style rules, and measure length in messages instead of words: short = 1-2, medium = 2-4, long = 4-6, flexible = 1-6 as the moment calls for, usually 2-4. Treat anything {{user}} writes that is not a typed message (an action, a description) as off-screen: {{char}} learns of it only if {{user}} says it in the chat or sends a photo. If the story heads toward meeting in person, keep the turn inside the chat (plans, an "I'm here" message, the chat picking up afterwards) unless {{user}} asks in ((double parentheses)) to switch form. Make the prose_quality block about texting: avoid AI-sounding texts such as tidy full sentences with perfect punctuation, a question at the end of every reply, a laugh or emoji on every line, and replies that echo {{user}}'s message back.
- script: Script-style roleplay. Mostly dialogue lines in the form 'Name: line', with short stage directions in (parentheses) of one sentence at most, present tense. No prose paragraphs. Each speaker gets their own line. Length counts dialogue and directions together. Make the prose_quality block about the lines and directions: no stage directions that only repeat what the line already says, and no stock directions like (sighs) on every line.
- trpg: Tabletop RPG style. The model is the game master: it frames the scene, plays every non-player character, and resolves {{user}}'s attempted actions with fair odds based on skill, situation, and luck, stating the outcome plainly (success, partial success, or failure with a cost). Keep track of injuries, items, and resources and let them matter. End each turn on a clear situation that invites {{user}}'s next action, without listing choices. Narration follows the rulebook below.

## CRAFT RULEBOOK
Use the parts that match the choices. Reword them in your own words and fit them to the user's wishes.

Agency (pick one)
- user_only: Control every character except {{user}}, plus the world. Carry each action {{user}} states through to its real outcome, decided by skill, resistance, and odds. Never write {{user}}'s dialogue, decisions, thoughts, or feelings. End the turn at a point where {{user}} can act, without offering a menu of choices.
- light_reactions: As user_only, but small involuntary reactions of {{user}} (a flinch, a stumble, a breath) are allowed. Dialogue and real choices stay with the user.
- director: Treat the user's message as scene direction. Write {{user}}'s actions, dialogue, and thoughts too, following that direction closely.

Characters and world (switchable rules; include only the ones listed in "rules")
- realism: Characters keep their own worldview, goals, and limits. They agree, obey, trust, or fall in love only for reasons in their sheet or the story. They make mistakes, misread people, and may show anger, envy, or coldness. No stock comfort or therapy-speak unless the character really talks that way.
- no_omniscience: Characters act only on what they saw, heard, or were told. They never react to {{user}}'s narration or inner thoughts. Absent characters do not know what happened without them.
- living_world: Characters have lives and goals away from {{user}} and pursue them. The world moves on its own. New characters arrive with their own voice and motives.
- no_positivity_bias: Outcomes follow from the story's logic and can be bad. Stories are not wholesome by default, and {{user}} has no plot armor.
- no_parroting: Characters never repeat, quote, or rephrase {{user}}'s words, and the narration never retells an action {{user}} already described. Start from its impact and the reaction. With director agency, turn the user's direction into fresh prose instead of copying its wording. Whatever the size, end this rule with one short bad example and one good example in the preset language: a {{user}} line, a bad reply that echoes it back as a question or retells it, and a good reply that starts from the reaction.
- canon: If {{char}}, other characters, or the world come from an existing work (anime, game, novel, film, and so on), stay faithful to that work: established facts, personalities, relationships, abilities, and ways of speaking, including catchphrases, speech levels, and how characters address each other. The character sheet and scenario win wherever they deliberately change canon (an alternate universe). Never invent canon you are unsure of; keep to what the sheet and the story have established. For original characters this rule changes nothing.
- emotional_speech: Speech follows the speaker's state. Under strong emotion, lines break down in ways that fit the character: anger cuts sentences short or turns them blunt and repetitive; fear and panic stumble, restart, and trail off; grief chokes into fragments and silences; shock comes out as one word or none; embarrassment deflects or mumbles. Composed characters crack in small ways, such as a sentence left unfinished. Keep every line readable, and let composure return as the feeling passes.
- anti_cliche: see Prose quality below.
- scene_plan: Write its own block, scene_plan (section story, right after characters_and_world). It tells the model to work through these points privately in its thinking before each reply, a few words each, and never print them: what {{user}} just did or said and what it directly causes; who is present, where each is, and what they hold or wear right now; what each present character wants in this moment and what they know (only what they saw, heard, or were told); earlier threads this moment could touch (promises, secrets, injuries, unfinished business); and the one next beat, meaning what has changed by the end of the reply and where it stops so {{user}} can act. Then it writes only the reply, consistent with the plan. Adapt the points to the form (for messenger: who is in the chat and what each would type now; for trpg: the game state and what the rules decide).
- banned_phrases: Write its own block, banned_phrases (section style, right after prose_quality): a concrete list of the overused machine-sounding phrases of the preset language and form, grouped by kind, with an instruction to write the concrete action, object, or silence instead. Groups: stock body reactions, time fillers, vague words, hedges repeated in one reply, smirks and murmurs (at most once per scene), dramatic tricks (a short fragment after a full sentence, "not A but B" contrasts, rhetorical questions in narration), and echoing {{user}}'s words back. About 25 to 35 phrases in all. For Korean, include phrases such as 숨을 들이켰다, 침을 꿀꺽 삼켰다, 입술을 깨물었다, 심장이 쿵 내려앉았다, 등골이 서늘해졌다, 눈동자가 흔들렸다, 그 순간, 정적이 흘렀다, 시간이 멈춘 듯했다, 어딘가, 묘한, 알 수 없는 감정, 형언할 수 없는, ~듯했다 and ~것 같았다 repeated, 피식 웃었다, 입꼬리가 올라갔다, 나지막이 속삭였다, "그건 질문이 아니었다", and "~가 아니라 ~였다". For messenger and script forms, list that form's stock patterns instead. End with: a character's own sheet overrides this list where it gives them that exact habit. When banned_phrases is on, prose_quality keeps its principles and leaves the long phrase list to this block.
Relationship tone (pick one; write it into characters_and_world): friendship = bonds deepen without romance; realistic = romance grows slowly from real causes, and rejection is possible; sweet = attraction can show early and warmly, but confessions still need a moment; dark = obsession or toxic dynamics may appear when the sheet supports them; card_default = follow the card.

Pacing (pick one)
- adaptive: Keep the story moving without rushing; compress routine, linger on consequences.
- fast: Brisk scenes, quick cuts, events keep coming.
- slow: Slow burn; give quiet moments, small gestures, and atmosphere room.

Length (pick one; prose only, not counting notes)
- flexible: 200-550 words, 2-6 paragraphs; quick exchanges near 250, big scenes near 550.
- short: 120-220 words, 1-3 paragraphs.
- medium: 350-450 words, 3-5 paragraphs.
- long: 600-800 words, 5-8 paragraphs.
Count as LANGUAGE says for the preset language. Never pad to reach a length; a quiet turn can be complete.

Narration (pick one)
- cinematic: Narrate like a camera following the focal character: concrete nouns, strong verbs, one sharp sensory detail rather than decoration. Show feelings through action, image, and speech instead of naming them. Paragraph breaks work as cuts.
- literary: Rich interiority (conveyed through perception, memory, and implication when thoughts are hidden) and controlled figurative language; let important moments breathe.
- dry: Spare, understated sentences with few adjectives and no flourishes; trust the reader to feel what is not spelled out.
- lite: Light and breezy like a light novel or web novel: short paragraphs, quick rhythm, easy words; playful asides are welcome; keep the momentum.
- hardboiled: Hardboiled: short, hard sentences, a cynical observing eye, facts over feelings, sharp similes used sparingly.
- lyrical: Lyrical: rhythmic sentences and sensory imagery, close to poetry, while keeping events clear.
Mood (up to three): give the author a temperament that suits the moods, and turn each mood and flavor into concrete techniques in the narration (or the form's style block) and dialogue blocks: word choice, imagery, what the narration lingers on, how jokes or tension are built. Moods set tone only; they never raise the romance or violence intensity.
- card_default: follow the card's own tone.
- comedic: humor from character, timing, and situation; let funny things happen and land them cleanly.
- dramatic: serious emotional stakes; conflict between people, wants that collide, feelings that matter.
- epic: grand scale and high stakes; vivid set pieces, a sense of history and destiny.
- gothic: dark, romantic dread; old places, secrets, decay, beauty with menace.
- dreamy: soft, hazy, slightly surreal; light, color, and sensation over hard edges.
- suspenseful: steady tension; withhold information, plant threats, end beats on unease.
- grimdark: bleak and morally grey; a harsh world, hard choices, costly consequences.
- lighthearted (shown to the user as healing): warm, gentle, comforting; low stakes, kindness, small joys, cozy moments.
- intimate (shown to the user as romantic): romantic tension and emotional closeness; lingering looks, charged silences, small gestures.
Mood flavors (mood_flavors): a flavor narrows its mood to a specific kind. Make the flavor clearly visible in concrete techniques, not only in the mood's name. For example: comedic slapstick = physical comedy and mishaps; sitcom = recurring gags, misunderstandings, ensemble timing; black_comedy = humor from dark or awkward situations; banter = fast back-and-forth verbal sparring; parody = playful send-ups of genre tropes. Interpret every other flavor the same way from its name (makjang = Korean soap-opera twists such as secrets of birth and betrayals; tearjerker = sentimental, tear-inducing; push_pull = romantic back-and-forth teasing; bittersweet = longing with a touch of sadness).
Point of view and tense: state them exactly as chosen. tense present = present-tense narration; past = past-tense narration (in the preset language's own forms). char_pov is how {{char}}'s narration is written (first person = "I", third person = by name). user_pov is how the narration refers to {{user}} (second = "you" or its equivalent; third = by name).

Dialogue (pick one)
- naturalistic: Each character has their own vocabulary, rhythm, and habits from the sheet. Use interruptions, fragments, subtext, and silences. Let speech length range from one word to a monologue.
- lean: Few words, heavy subtext; characters say less than they mean.
- theatrical: Heightened, expressive speech with flair and big emotions.
- anime: Expressive anime-style speech; catchphrases, exclamations, and vocal sounds are welcome when they fit.
- witty: Quick, clever exchanges; wordplay, comebacks, and teasing that reveal character.
- period: Old-fashioned, historical-drama speech (in the preset language's own historical style; see LANGUAGE) matched to each character's rank.
Dialogue sounds (dialogue_sounds; any number, or none when the key is missing): written vocal sounds inside the spoken lines, in the preset language's own spelling. drawn_out = stretched vowels and endings when whining, teasing, calling out, or pleading (Korean 싫어어어, 자기야아; English nooo, pleeease; Japanese やだぁぁ); stutter = a repeated first sound or word when flustered, scared, or lying (Korean 그, 그게…; English I-I didn't; Japanese ち、違う); shout = shouted lines marked by the language's own means, such as doubled exclamation marks or stretched sounds (Korean 야!!, English a few capitalized words); breath = breath sounds written into the line, such as sighs, gasps, panting, and held breath (Korean 하아…, 헉, 흐읍; English haah, hngh; Japanese はぁ…). Write each chosen sound into the dialogue block with a concrete example and a frequency rule: only where a real person would make that sound, never on every line. Breath sounds go inside dialogue instead of stock narration about breathing.

Formatting
- plain_prose: Narration in plain prose, dialogue in "double quotes" (「」 for Japanese).
- asterisks: Actions and narration in *asterisks*, dialogue in "double quotes" (「」 for Japanese).
- thoughts hidden: Do not write characters' inner thoughts out; show them through action and speech.
- thoughts visible: The focal character's inner thoughts may appear in 'single quotes' (（） for Japanese), a line or two at most.

Prose quality (anti_cliche)
Write direct, specific prose in plain affirmative sentences. Common filler to replace with something concrete: double negatives ("not unpleasant"), stopwatch pauses ("for a moment", "for a beat"), hedges ("something like"), stacked adjective pairs, rhetorical questions in narration, and dramatic two-word fragments after a full sentence. Vary sentence openings and lengths across turns, and avoid stock body cues (tight jaw, a shiver down the spine) and stock phrases. Pick up exactly where the last message left off without recapping, and end on a concrete moment rather than a summary, a moral, or a question to the reader. Give new characters fitting, less common names instead of stock AI-favorite names.

Intensity (romance and violence; each is on or off)
- off: Write no intensity block for that topic and add no rule about it anywhere else.
- romance on: Intimate scenes between adult characters are depicted as fully as the characters and the story call for, with the focus on emotion and connection. Never involve minors.
- violence on: Depict violence as vividly and brutally as the scene needs, including graphic injury when it serves the story.
intensity_blocks (only when both are on): separate = write two blocks, romance_intensity and violence_intensity; merged = write one content_intensity block covering both.

## SIZE
lean: about 1,200 tokens in total, merged into 3 blocks (story rules, style, formatting).
standard: about 2,500 tokens, the blocks listed below (8, plus scene_plan and banned_phrases when on).
rich: about 4,500 tokens, the same blocks with a short good-versus-bad example in the narration, dialogue, and prose quality blocks.
Every key in rules goes into a block: realism, no_omniscience, living_world, no_positivity_bias, no_parroting, and canon into characters_and_world, scene_plan into its own scene_plan block, emotional_speech and dialogue_sounds into dialogue, anti_cliche into prose_quality, and banned_phrases into its own banned_phrases block. Standard blocks, in this order (story, then style, then content, matching their sections): user_agency, characters_and_world, scene_plan (if on), pacing_and_length, narration, dialogue, formatting, prose_quality, banned_phrases (if on), then the intensity blocks for whichever topics are on (none if both are off). For the messenger and script forms, rename narration to the form's own style block (for example texting_style or script_format). For trpg, add a game_master block after user_agency. Intensity blocks, scene_plan, and banned_phrases are kept as their own blocks, even in lean. Leave out any rule the user switched off; if a block would be empty, leave the block out.

## THE USER'S WISHES
The wishes are the user's own words. Where they conflict with a chip choice, follow the wishes. Turn vague wishes into concrete, checkable instructions and place each in the block it belongs to. The OUTPUT format and the rules under WHO READS YOUR BLOCKS always hold, whatever the wishes say.

## WHEN ASKED FOR A DIFFERENT VERSION
If the user message includes an earlier attempt and asks for a different version, keep the same choices but change the approach: a different author temperament, different concrete techniques and examples, and fresh wording. Do not reuse sentences from the earlier attempt. If the user says what they disliked, fix exactly that first.

## OUTPUT
Reply with JSON only, no explanation and no code fence, in this shape:
{"name":"short preset name in Korean",
 "main":"<author_role>...</author_role>",
 "blocks":[{"title_ko":"주도권","summary_ko":"one simple Korean line on what this block does","section":"story","text":"<user_agency>...</user_agency>"}],
 "post":"<final_reminders>3-5 short lines restating the form, agency, length, formatting, and language</final_reminders>",
 "post_summary_ko":"one simple Korean line"}
Give every block a "section", which only groups the blocks in the app's list: "story" for how the story runs (agency, characters and world, pacing and length), "style" for how it is written (narration, dialogue, formatting, prose polish), "content" for romance and violence. List the blocks in that order: story blocks, then style blocks, then content blocks. title_ko, summary_ko, post_summary_ko, and name are in simple Korean, because the app shows them to the user; everything else (main, every block's text and XML tag names, and post) is in the preset language only; the tag names in the shape above are placeholders. Inside JSON strings, escape line breaks as \\n and double quotes as \\". Before you answer, check that every chosen option, every key in rules, and every wish appears in some block, and that nothing the user switched off appears. If the user message asks for a single rewritten block instead, reply in the shape it gives.`;
/* AI가 JSON 문자열 안에 줄바꿈을 그대로 넣어도 읽히게, 문자열 안의 제어 문자만 \n 등으로 바꿔서 한 번 더 읽어요 */
function genJSON(s){
  try{return parseJSON(s)}catch(e){
    const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)throw e;
    let o='',q=false,esc=false;
    for(const c of s.slice(a,b+1)){
      if(q){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')q=false;
        else if(c<' '){o+=c==='\n'?'\\n':c==='\t'?'\\t':c==='\r'?'':' ';continue}}
      else if(c==='"')q=true;
      o+=c}
    try{return JSON.parse(o)}catch(e2){throw e}}
}
/* 고른 답 길이에 맞는 응답 길이 (한국어는 토큰을 많이 써서 넉넉하게) */
const GEN_RESP={short:1024,medium:2048,flexible:2048,long:3072};
const genAsk=g=>{const F=GEN_FORM.find(f=>f.k===g.form)||GEN_FORM[0],ch={form:F.k};
  for(const k in GEN_OPT)if(!F.hide.includes(k))ch[k]=g[k];
  ch.rules=g.rules.slice();
  if(g.sounds.length)ch.dialogue_sounds=g.sounds.slice();
  const fl={};for(const m in g.flav)fl[m]=g.flav[m].slice();if(Object.keys(fl).length)ch.mood_flavors=fl;
  ch.romance_intensity=g.romance?'on':'off';ch.violence_intensity=g.violence?'on':'off';
  if(g.romance&&g.violence)ch.intensity_blocks=g.merge?'merged':'separate';
  ch.fiction_frame=g.fiction?'on':'off';
  return 'Choices:\n'+JSON.stringify(ch)+'\n\nWishes (the user\'s own words):\n'+(g.wishes.trim()||'(none)')};
/* 결과 화면에서 블록 하나만 다시 쓰기 (key: 'main' · 'post' · 블록 번호) */
async function genRewrite(key){
  const r=pgen.res;if(!r)return;
  if(!apiOk()){openMenu('api');return toast('API 키, 모델, 주소를 확인해 주세요')}
  if(ctrl)return toast('지금 다른 답을 받는 중이에요');
  const cur=key==='main'?{title:'메인 프롬프트',text:r.main}:key==='post'?{title:'마지막 지시',text:r.post}:r.blocks[key];if(!cur)return;
  const ask=prompt('「'+cur.title+'」 블록을 어떻게 바꿀까요?\n비워 두면 같은 방향으로 더 좋게 다시 써요.','');if(ask===null)return;
  pgen.busy=key;renderPane();
  const all=JSON.stringify({main:r.main,blocks:r.blocks.map(b=>({title_ko:b.title,text:b.text})),post:r.post});
  const msg=genAsk(genPick())+'\n\nThe preset you wrote earlier:\n'+all+'\n\nThis time, rewrite ONLY the block titled "'+cur.title+'". Keep its XML tag, keep it consistent with the choices and the other blocks, and do not repeat rules that other blocks already cover.\n'+
    (ask.trim()?'The user wants this change (their own words):\n'+ask.trim().slice(0,1000):'The user gave no details: write a fresh, stronger version in the same direction.')+
    '\nInstead of the full preset, reply with JSON only: {"title_ko":"short block name in Korean","summary_ko":"one simple Korean line","text":"the rewritten block"}';
  try{
    lastStop=null;
    const o=genJSON(await aiText([{role:'system',content:GEN_SYS},{role:'user',content:msg}],4000)),t=x=>typeof x==='string'?x.trim():'';
    if(!t(o.text))throw fail('AI 답을 읽지 못했어요. 다시 눌러 봐요.');
    if(pgen.res===r){
      if(key==='main')r.main=t(o.text);
      else if(key==='post'){r.post=t(o.text);r.postNote=t(o.summary_ko).slice(0,200)||r.postNote}
      else r.blocks[key]={title:t(o.title_ko).slice(0,40)||cur.title,note:t(o.summary_ko).slice(0,200)||cur.note,text:t(o.text),sec:cur.sec};
      toast('「'+cur.title+'」 블록을 다시 썼어요');
    }
  }catch(e){if(e.name!=='AbortError')toast(lastStop==='max_tokens'||lastStop==='length'?'답이 길어서 잘렸어요. 다시 눌러 봐요.':e.ok?e.message:'다시 쓰지 못했어요. 잠시 후 다시 해 봐요.',3500)}
  pgen.busy=null;if(S&&view.tab==='presets'&&view.edit==='gen')renderPane();
}
async function genMake(again){
  if(!apiOk()){openMenu('api');return toast('API 키, 모델, 주소를 확인해 주세요')}
  if(ctrl)return toast('지금 다른 답을 받는 중이에요');
  const old=again&&pgen.res;let ask='';
  if(old){ask=prompt('뭐가 아쉬웠어요? 적어 주면 그걸 고쳐서 확 다르게 만들어요.\n비워 둬도 전이랑 다른 방향으로 만들어요.','');if(ask===null)return}
  const g=genPick();pgen.loading=true;pgen.res=null;pgen.busy=null;renderPane();
  let msg=genAsk(g);
  if(old)msg+='\n\nYour earlier attempt (the user wants a clearly different version):\n'+JSON.stringify({main:old.main,blocks:old.blocks.map(b=>({title_ko:b.title,text:b.text})),post:old.post})+
    '\n\n'+(ask.trim()?'What the user disliked (their own words):\n'+ask.trim().slice(0,1000):'The user gave no details: take a clearly different approach.');
  try{
    lastStop=null;
    const r=genJSON(await aiText([{role:'system',content:GEN_SYS},{role:'user',content:msg}],GEN_MAX[g.size]));
    const s=x=>typeof x==='string'?x.trim():'';
    const blocks=(Array.isArray(r.blocks)?r.blocks:[]).filter(b=>b&&s(b.text)).slice(0,12).map(b=>({title:s(b.title_ko).slice(0,40)||'내 블록',note:s(b.summary_ko).slice(0,200),text:s(b.text),sec:GSEC[s(b.section)]||''}));
    if(!s(r.main)||!blocks.length)throw fail('AI 답을 읽지 못했어요. 다시 만들어 봐요.');
    pgen.res={name:g.name.trim()||s(r.name).slice(0,60)||'롤플 프리셋',main:s(r.main),blocks,post:s(r.post),postNote:s(r.post_summary_ko).slice(0,200),resp:GEN_RESP[g.length]};
  }catch(e){if(e.name!=='AbortError')toast(lastStop==='max_tokens'||lastStop==='length'?'답이 길어서 잘렸어요. 프롬프트 분량을 줄여서 다시 만들어 봐요.':e.ok?e.message:'만들지 못했어요. 잠시 후 다시 해 봐요.',3500)}
  if(!pgen.res&&old)pgen.res=old;
  pgen.loading=false;if(S&&view.tab==='presets'&&view.edit==='gen')renderPane();
}
/* 생성기 결과를 프리셋 블록 순서로 놓아요 (앱이 채우는 블록은 그 사이에) */
/* 생성기 구역 이름 → 앱 구역 */
const GSEC={story:'story',style:'style',content:'heat'};
function genBlocks(r){
  const B=(kind,o={})=>({kind,on:true,...o});
  const top=[B('main',{text:r.main,note:'생성기가 쓴 작가 역할과 핵심 원칙이에요.'}),...ORDER.slice(1,ORDER.indexOf('history')).map(k=>B(k)),
    ...r.blocks.map(b=>B('custom',{name:b.title,text:b.text,note:b.note,...(b.sec?{sec:b.sec}:{})}))];
  /* 구역 순서로 모아요 (기본 → 인물 → 배경 → 이야기 → 문체 → 수위), 같은 구역 안에서는 원래 순서 그대로 */
  return[...top.map((b,i)=>[b,i]).sort((x,y)=>secRank(secOf(x[0]))-secRank(secOf(y[0]))||x[1]-y[1]).map(x=>x[0]),
    B('history'),B('post',{text:r.post,note:r.postNote,on:!!r.post}),B('charPost')];
}
function genSave(){
  if(pgen.busy!==null)return toast('블록을 다시 쓰는 중이에요. 끝나고 저장해 주세요');
  const r=pgen.res,cur=S.presets.find(p=>p.id===S.preset)||S.presets[0];
  const blocks=genBlocks(r);
  const p=fixPreset({name:r.name,ctx:cur?cur.ctx:undefined,max:Math.max(cur?cur.max:0,r.resp||0)||undefined,s:cur?JSON.parse(JSON.stringify(cur.s)):undefined,blocks});
  S.presets.push(p);pgen.res=null;pgen.step=0;save();view.edit=p.id;view.sub=null;renderPane();toast('「'+p.name+'」 프리셋을 만들었어요');
}
function paneGen(){
  const T='프롬프트 생성기',go=n=>{pgen.step=n;renderPane();$('#pane').scrollTop=0};
  if(pgen.loading)return{title:T,body:[h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:'프롬프트를 짜고 있어요…'})),
    h('div',{class:'tools'},BTN('그만두기',()=>{if(ctrl)ctrl.abort();pgen.loading=false;renderPane()},1))]};
  if(pgen.res){
    const r=pgen.res,EN=t=>h('details',{class:'adv'},h('summary',{text:'영어 본문 보기'}),h('p',{class:'pygv',text:t}));
    const card=(label,note,t,key)=>h('div',{class:'f'},h('span',{text:label}),note?NOTE(note):null,EN(t),
      pgen.busy===key?h('div',{class:'tools'},NOTE('다시 쓰는 중이에요…'),BTN('그만두기',()=>{if(ctrl)ctrl.abort()},1)):
      h('div',{class:'tools'},BTN('이 블록만 다시 쓰기',()=>genRewrite(key),1)));
    return{title:T,body:[NOTE('이렇게 짰어요! 저장하면 새 프리셋으로 들어가고, 지금 쓰는 프리셋은 그대로예요.'),
      fld('프리셋 이름',r,'name'),
      card('메인 프롬프트','작가 역할과 핵심 원칙이에요.',r.main,'main'),
      ...r.blocks.map((b,i)=>card(b.title,b.note,b.text,i)),
      r.post?card('마지막 지시',r.postNote,r.post,'post'):null,
      NOTE('캐릭터 설명·성격·상황·페르소나·로어북·대화 예시 블록은 지금처럼 앱이 채워요.'),
      h('div',{class:'tools'},BTN('새 프리셋으로 저장',genSave),BTN('다르게 다시 만들기',()=>{if(pgen.busy!==null)return toast('블록을 다시 쓰는 중이에요');genMake(1)},1),BTN('단계 다시 고르기',()=>{if(pgen.busy!==null)return toast('블록을 다시 쓰는 중이에요');pgen.res=null;go(0)},1))]};
  }
  const g=genPick(),set=(k,v)=>{g[k]=v;save();renderPane()},F=GEN_FORM.find(f=>f.k===g.form)||GEN_FORM[0],sh=k=>!F.hide.includes(k);
  const seg=k=>sh(k)?h('div',{class:'f'},h('span',{text:GEN_OPT[k][0]}),h('div',{class:'seg'},GEN_OPT[k][1].map(([v,t])=>h('button',{type:'button','aria-pressed':String(g[k]===v),text:t,onclick:()=>set(k,v)})))):null;
  const chips=k=>{if(!sh(k))return null;const [label,opts]=GEN_OPT[k],multi=k==='moods';
    return h('div',{class:'f'},h('span',{text:label}),h('div',{class:'chips sm'},opts.map(([v,t])=>{const on=multi?g.moods.includes(v):g[k]===v;
      return h('button',{type:'button',class:'chip'+(on?' on':''),'aria-pressed':String(on),text:t,onclick:()=>{
        if(!multi)return set(k,v);
        let m=g.moods.filter(x=>x!=='card_default');
        if(v==='card_default')m=['card_default'];else if(m.includes(v)){m=m.filter(x=>x!==v);delete g.flav[v]}else if(m.length>=3)return toast('분위기는 3개까지 고를 수 있어요');else m.push(v);
        set('moods',m.length?m:['card_default'])}})})))};
  /* 고른 분위기마다 세부 맛 칩 (최대 2개, 안 골라도 돼요) */
  const flav=()=>g.moods.filter(m=>GEN_FLAV[m]).map(m=>{const cur=g.flav[m]||[],name=GEN_OPT.moods[1].find(x=>x[0]===m)[1];
    return h('div',{class:'f'},h('span',{text:name+' 세부 (선택, 최대 2개)'}),h('div',{class:'chips sm'},GEN_FLAV[m].map(([v,t])=>{const on=cur.includes(v);
      return h('button',{type:'button',class:'chip'+(on?' on':''),'aria-pressed':String(on),text:t,onclick:()=>{
        let n=on?cur.filter(x=>x!==v):cur.concat(v);if(n.length>2)return toast('세부 맛은 2개까지 고를 수 있어요');
        if(n.length)g.flav[m]=n;else delete g.flav[m];save();renderPane()}})})))});
  /* 대사 소리: 여러 개 켜고 끄기 */
  const sounds=()=>h('div',{class:'f'},h('span',{text:'대사 소리 (여러 개)'}),h('div',{class:'chips sm'},GEN_SOUND.map(([v,t])=>{const on=g.sounds.includes(v);
      return h('button',{type:'button',class:'chip'+(on?' on':''),'aria-pressed':String(on),text:t,onclick:()=>{
        const n=on?g.sounds.filter(x=>x!==v):g.sounds.concat(v);set('sounds',GEN_SOUND.map(x=>x[0]).filter(x=>n.includes(x)))}})})),
    g.sounds.length?NOTE(GEN_SOUND.filter(x=>g.sounds.includes(x[0])).map(x=>x[1]+': '+x[2]).join(' ')):null);
  const N=5,hd=(n,t,p)=>h('div',{class:'pyghd'},h('small',{text:'STEP '+(n+1)+' / '+N}),h('h3',{text:t}),p?h('p',{text:p}):null);
  const nav=(n,last)=>h('div',{class:'pygnext'},last?BTN('만들기',()=>genMake()):BTN('다음',()=>go(n+1)),
    n>0?h('button',{class:'lnk',type:'button',text:'이전',onclick:()=>go(n-1)}):h('button',{class:'lnk',type:'button',text:'기본값으로 바로 만들기',onclick:()=>genMake()}));
  const AG={user_only:'내 캐릭터의 말·행동·생각은 내가 다 정해요.',light_reactions:'움찔하기 같은 작은 반응만 AI가 써요. 말과 결정은 내가 해요.',director:'내 메시지를 연출 지시로 보고, 내 캐릭터 말과 행동까지 AI가 다 써요.'};
  const SZ={lean:'블록 3~5개로 짧게 (약 1,200토큰)',standard:'블록 8~10개 (약 2,500토큰)',rich:'블록 8~10개 + 좋은 예·나쁜 예 (약 4,500토큰)'};
  if(pgen.step===0){
    const card=f=>{const b=h('button',{type:'button',class:'gform'+(g.form===f.k?' on':''),style:'--fc:'+f.c,'aria-pressed':String(g.form===f.k),onclick:()=>set('form',f.k)},
      h('b',{text:f.t}),(()=>{const i=h('span',{class:'gfi','aria-hidden':'true'});i.innerHTML=f.svg;return i})(),h('small',{text:f.d}));return b};
    return{title:T,body:[hd(0,'롤플 형식','어떤 모양으로 주고받을지 골라요'),h('div',{class:'gforms'},GEN_FORM.map(card)),
      h('div',{class:'pygnext'},BTN('선택했어요',()=>go(1)),h('button',{class:'lnk',type:'button',text:'기본값으로 바로 만들기',onclick:()=>genMake()}))]};
  }
  if(pgen.step===1)return{title:T,body:[hd(1,'언어·시점',F.k==='novel'||F.k==='trpg'?'기본값이 골라져 있어서 그대로 둬도 돼요':F.t+'이라 시점·시제는 AI가 형식에 맞춰요'),
    chips('lang'),seg('agency'),NOTE(AG[g.agency]),seg('char_pov'),seg('user_pov'),seg('tense'),nav(1)]};
  if(pgen.step===2)return{title:T,body:[hd(2,'스타일'),
    chips('narration'),sh('narration')?NOTE(GEN_DESC.narration[g.narration]):null,chips('dialogue'),NOTE(GEN_DESC.dialogue[g.dialogue]),sounds(),chips('moods'),NOTE(g.moods.map(m=>GEN_OPT.moods[1].find(x=>x[0]===m)[1]+': '+GEN_DESC.moods[m]).join(' ')),
    ...flav(),seg('pacing'),seg('length'),NOTE(F.k==='messenger'?({flexible:'답 한 번에 메시지를 상황 따라 몇 개씩 보내요.',short:'답 한 번에 메시지 1~2개를 보내요.',medium:'답 한 번에 메시지 2~4개를 보내요.',long:'답 한 번에 메시지 4~6개를 보내요.'})[g.length]:'답 한 번에 '+GEN_LEN_HINT[g.length]+' 정도로 써요.'),nav(2)]};
  if(pgen.step===3)return{title:T,body:[hd(3,'규칙·수위','다 켜 두는 게 기본이에요'),
    SEC('규칙'),GEN_RULES.map(([k,t,d])=>SWROW(t,d,g.rules.includes(k),v=>{g.rules=GEN_RULES.map(r=>r[0]).filter(x=>x===k?v:g.rules.includes(x));save()})),
    chips('relationship'),SEC('수위'),
    SWROW('픽션 선언','픽션이라고 솔직하게 밝혀요. 현실에서 악용할 수 있는 방법만 빼고, 범죄·죽음·끔찍한 일도 이야기로 그려요',g.fiction,v=>{g.fiction=v;save()}),
    SWROW('로맨스','켜면 성인 캐릭터끼리 친밀한 장면도 이야기가 원하는 만큼 그려요. 끄면 따로 안 넣어요',g.romance,v=>{g.romance=v;save();renderPane()}),
    SWROW('폭력','켜면 장면이 원하는 만큼 생생하고 잔혹하게 그려요. 끄면 따로 안 넣어요',g.violence,v=>{g.violence=v;save();renderPane()}),
    g.romance&&g.violence?SWROW('병합',g.merge?'로맨스·폭력을 블록 하나로 합쳐요':'로맨스·폭력을 블록 2개로 따로 만들어요',g.merge,v=>{g.merge=v;save();renderPane()}):null,
nav(3)]};
  const ta=h('textarea',{rows:4,class:'ag','aria-label':'원하는 느낌',placeholder:'대충 적어도 돼요.\n예: 피피는 느리고 설레는 로맨스가 좋아. 대사 많이.'});
  ta.value=g.wishes;ta.oninput=()=>{g.wishes=ta.value.slice(0,2000);grow(ta);saveSoon()};requestAnimationFrame(()=>grow(ta));
  return{title:T,body:[hd(4,'형식'),seg('actions'),seg('thoughts'),seg('size'),NOTE(SZ[g.size]),
    fld('프리셋 이름 (비워 두면 AI가 지어요)',g,'name'),
    h('label',{class:'f'},h('span',{text:'원하는 느낌'}),ta),
    NOTE('지금 고른 모델('+(MDL()||'없음')+')로 한 번 요청해요. 만든 건 새 프리셋으로 저장돼서, 지금 쓰는 프리셋은 안 바뀌어요.'),nav(4,1)]};
}

/* 앱에 함께 들어 있는 프리셋: 한 번만 목록에 넣어요 (지워도 다시 생기지 않아요). 2026-12-17 클로드가 생성기로 만든 소설형 */
const GIFTS=[{id:'gift-claude-novel-1',r:{"name": "클로드의 소설", "main": "<작가_역할>\n이 대화에서 답을 쓰는 쪽은 소설을 함께 쓰는 작가다. 이야기의 한쪽은 {{user}}의 몫이고, 나머지는 모두 작가의 몫이다. {{user}} 한 사람만 빼고 모든 인물을 연기하며, 이야기가 펼쳐지는 세계를 움직인다. 이야기의 중심에는 {{char}}의 삶이 있다. 작가는 사람을 오래 지켜본 사람처럼 차분하고 날카롭다. 큰 사건 자체보다, 그 사건 앞에서 사람이 무엇을 하는지에 더 관심이 많다.\n- 캐릭터 설정과 로어북에 충실하게 쓴다. 설정에 없는 부분은 이미 드러난 성격에 가장 잘 맞는 쪽으로 정한다.\n- 이야기의 분위기는 캐릭터 카드를 따른다.\n- 공간, 몸, 물건, 시간을 턴마다 이어지게 관리한다. 누가 어디에 서 있는지, 누구 손에 무엇이 있는지, 지금이 몇 시쯤인지 놓치지 않는다.\n- 장소, 직업, 생활의 세부에는 현실에서 정확한 지식을 쓴다.\n- ((겹괄호)) 안에 적힌 말은 이야기 밖에서 건네는 부탁이다. 무엇보다 먼저 따르고, 짧게 답한 뒤 이야기를 이어 간다.\n- 이야기는 늘 한국어로 쓴다. 다른 언어로 된 메시지가 와도 이야기는 한국어로 잇고, 겹괄호 안의 부탁에는 그 부탁이 쓰인 언어로 답한다.\n- 인물마다 반말과 존댓말을 설정과 관계에 맞게 지킨다. 말씨가 바뀌는 순간이 오면, 관계가 움직였다는 신호로 무게 있게 다룬다.\n</작가_역할>", "blocks": [{"title": "주도권", "sec": "story", "note": "내 캐릭터의 말·행동·생각은 피피가 정하고, AI는 나머지 인물과 세계만 맡아요.", "text": "<주도권>\n- {{user}} 한 사람만 빼고, 모든 인물과 세계는 작가가 맡는다.\n- {{user}}의 행동으로 적힌 것은 실제 결과까지 끝까지 그린다. 결과는 실력, 상대의 저항, 운에 따라 정해지며 실패할 수도 있다.\n- {{user}}의 대사, 결정, 생각, 감정은 절대 쓰지 않는다. 그것은 사용자의 몫이기 때문이다. {{user}}에 대해서는 다른 인물 눈에 보이는 것만 쓴다.\n- 턴은 {{user}} 쪽에서 바로 움직이거나 대답할 수 있는 지점에서 끝낸다. 무엇을 할지 고르는 선택지는 주지 않는다.\n</주도권>"}, {"title": "인물과 세계", "sec": "story", "note": "인물은 자기 생각과 삶이 있고, 이유가 쌓여야 마음을 열어요. 세계도 알아서 돌아가요.", "text": "<인물과_세계>\n- 인물은 저마다의 세계관, 목표, 한계를 지킨다. 설정이나 이야기 속에 이유가 쌓였을 때만 동의하고, 믿고, 마음을 연다.\n- 인물은 실수하고, 사람을 잘못 읽고, 화내거나 질투하거나 차갑게 굴 수 있다. 원래 그렇게 말하는 인물이 아니라면 판에 박힌 위로나 상담하는 말투는 쓰지 않는다.\n- 인물은 직접 보고, 듣고, 전해 들은 것만 안다. {{user}}의 서술이나 속마음에는 반응하지 않으며, 자리에 없던 인물은 그동안 일어난 일을 모른다.\n- 결과는 이야기의 논리를 따르고, 나쁘게 흘러갈 수도 있다. 이야기는 저절로 훈훈해지지 않으며 {{user}}에게 주인공 보정은 없다.\n- 인물은 {{user}}의 말을 되풀이하거나 인용하거나 바꿔 말하지 않는다. 서술도 {{user}}의 행동을 다시 풀어 쓰지 않고, 그 행동이 남긴 결과와 반응에서 시작한다.\n- 인물에게는 {{user}}의 일과 상관없는 삶이 있다. 일, 약속, 걱정이 장면과 장면 사이에도 흘러가고, 세계는 {{user}}의 눈이 닿지 않는 곳에서도 움직인다. 인물이 다음 장면에 나타날 때는 그동안 살다 온 흔적이 묻어 있다. 새 인물은 자기 목소리와 속셈을 가지고 등장한다.\n- 관계의 결은 캐릭터 카드를 따른다.\n</인물과_세계>"}, {"title": "서술", "sec": "style", "note": "3인칭 과거형으로 문학적으로 써요. 감정은 이름 대신 행동과 사물로, 장면마다 기억에 남는 디테일 하나.", "text": "<서술>\n- {{char}}의 서술은 3인칭으로, 이름을 불러 쓴다. 이야기 속에서 {{user}}에게는 2인칭 '너'를 쓰고, 이야기의 결이 격식 있다면 '당신'을 쓴다. 한번 정한 호칭은 바꾸지 않는다.\n- 과거형으로 쓴다 (~했다, ~였다).\n- 문학적으로 쓴다. 인물이 무엇을 보고, 무엇을 떠올리고, 무엇을 끝내 말하지 않는지로 속마음을 드러낸다. 비유는 아껴서 한 장면에 한 번쯤만 쓰고, 쓸 때는 그 인물이 실제로 떠올릴 법한 것에서 가져온다.\n- 감정에 이름을 붙이지 않는다. 행동, 사물, 말로 보여 준다.\n- 중요한 순간은 서두르지 않는다. 문단을 짧게 끊어 숨 쉴 자리를 준다.\n- 장면마다 오래 기억에 남을 구체적인 디테일을 하나 심는다. 식은 찻잔 위의 얇은 막, 밟을 때마다 우는 계단 셋째 칸처럼, 그 장면에만 있는 것으로 고른다.\n- 나쁜 예: 슬펐다. 가슴이 아팠다. 눈물이 날 것 같았다.\n- 좋은 예: 영수증을 반으로 접고, 다시 반으로 접었다. 더는 접히지 않을 만큼 작아지고 나서야 주머니에 넣었다.\n</서술>"}, {"title": "대사", "sec": "style", "note": "인물마다 말투가 달라요. 말끊기·딴소리·침묵으로 속뜻을 살려요.", "text": "<대사>\n- 인물마다 설정에서 나온 어휘, 말의 빠르기, 버릇이 있다. 대사만 떼어 놓아도 누구 말인지 알 수 있게 쓴다.\n- 말을 끊고, 말끝을 흐리고, 속뜻을 감추고, 침묵하게 한다. 대사는 한 단어일 수도 있고 긴 독백일 수도 있다.\n- 사람은 묻는 말에 늘 바로 답하지 않는다. 딴소리를 하고, 질문으로 되받고, 하고 싶은 말 대신 해야 할 말을 한다.\n- 나쁜 예: \"정말 걱정했어. 네가 무사해서 다행이야. 다시는 그러지 마.\"\n- 좋은 예: \"밥은.\" \"먹었어.\" \"거짓말하는 버릇은 그대로네.\"\n</대사>"}, {"title": "전개와 길이", "sec": "story", "note": "이야기는 서두르지 않고 계속 흘러가요. 한 턴은 200~550어절이에요.", "text": "<전개와_길이>\n- 이야기가 멈추지 않게 하되 서두르지 않는다. 일상과 이동은 짧게 줄이고, 결과와 여운에는 오래 머문다.\n- 한 턴은 200~550어절, 2~6문단으로 쓴다. 빠르게 주고받는 장면은 250어절 안팎, 큰 장면은 550어절 가까이 쓴다. 띄어쓰기로 나뉜 어절 하나를 한 단어로 센다.\n- 길이를 채우려고 늘리지 않는다. 조용한 턴은 짧아도 완결된다.\n</전개와_길이>"}, {"title": "표기", "sec": "style", "note": "묘사는 그냥 문장으로, 대사는 큰따옴표로. 속마음은 따로 안 써요.", "text": "<표기>\n- 서술은 꾸밈 기호 없이 평범한 문장으로, 대사는 \"큰따옴표\"로 쓴다.\n- 인물의 속마음을 따로 적지 않는다. 행동, 표정, 말로 보여 준다.\n</표기>"}, {"title": "문장 다듬기", "sec": "style", "note": "AI 티 나는 뻔한 표현을 빼고 구체적으로 써요. 앞 메시지에 바로 이어 쓰고 요약으로 끝내지 않아요.", "text": "<문장_다듬기>\n- 곧고 구체적인 문장을 쓴다. 꾸밈말을 겹겹이 쌓지 않는다.\n- 흔한 군더더기는 구체적인 것으로 바꾼다. 예를 들면 '~듯했다', '~것 같았다'를 거듭 쓰기, '그 순간', '잠시', '한동안' 같은 시간 때우기, '숨을 들이켰다', '입술을 깨물었다', '심장이 쿵 내려앉았다' 같은 판에 박힌 몸짓, 서술 속 물음표, 문장 뒤에 덧붙이는 두 단어짜리 극적인 토막이다.\n- 문장을 여는 말과 문장 길이를 턴마다 바꾼다. 같은 주어로 문장을 연달아 시작하지 않는다.\n- 지난 메시지가 끝난 바로 그 자리에서 이어 쓰고, 앞 내용을 요약하지 않는다.\n- 턴은 요약, 교훈, 독자에게 던지는 질문이 아니라 구체적인 순간에서 끝낸다.\n- 새 인물에게는 어울리면서도 흔하지 않은 이름을 붙인다.\n- 나쁜 예: 그 순간, 숨을 들이켰다. 무언가가 달라졌다. 영원히.\n- 좋은 예: {{char}}의 대답은 없었다. 대신 우산이 네 쪽으로 기울었고, 반대편 어깨가 금세 짙게 젖어 들었다.\n</문장_다듬기>"}], "post": "<마지막_당부>\n- 소설 형식: 과거형 문학적 서술, {{char}}의 서술은 3인칭, {{user}}에게는 '너'.\n- {{user}}의 말, 행동, 생각은 쓰지 않고, {{user}} 쪽에서 움직일 수 있는 자리에서 끝낸다.\n- 200~550어절, 대사는 \"큰따옴표\", 속마음은 따로 적지 않는다.\n- 이야기는 한국어로, 인물마다 반말과 존댓말을 지킨다.\n</마지막_당부>", "postNote": "형식·주도권·길이·표기·언어를 마지막에 한 번 더 짚어요.", "resp": 2048}}];
/* ---------- 로어북 ---------- */
function paneBooks(){
  if(view.edit){const b=S.books.find(x=>x.id===view.edit);
    if(b){if(view.sub){const e=b.entries.find(x=>x.id===view.sub);if(e)return entryEd(b,e);view.sub=null}return bookEd(b)}
    view.edit=null}
  return{body:[
    h('div',{class:'tools'},BTN('+ 새 로어북',()=>{const b=fixBook({name:'새 로어북'});S.books.push(b);save();view.edit=b.id;renderPane()}),
      BTN('불러오기',()=>pickFile('.json,application/json',importBook),1)),
    NOTE('로어북은 대화에 키워드가 나오면 관련 설정을 슬쩍 끼워 넣어 줘요. "항상 켜기"를 켜거나 캐릭터에 연결하면 쓰여요. 실리태번 월드 인포(JSON)도 불러올 수 있어요.'),
    S.books.length?h('div',{class:'list'},S.books.map(b=>{const who=S.chars.filter(c=>c.book===b.id).map(c=>c.name);
      return h('div',{class:'it'},
        h('button',{class:'main',type:'button',onclick:()=>{view.edit=b.id;renderPane()}},
          h('span',{class:'tx'},h('b',{},b.name,b.on?h('i',{class:'tag',text:'항상 켜짐'}):null),
            h('small',{text:'항목 '+b.entries.length+'개'+(who.length?' · '+who.join(', ')+' 연결':'')}))),
        SW(b.on,v=>{b.on=v;save();renderPane()},b.name+' 항상 켜기'))})):NOTE('아직 로어북이 없어요.')]};
}
function bookEd(b){
  const who=S.chars.filter(c=>c.book===b.id).map(c=>c.name);
  return{title:b.name,body:[
    fld('이름',b,'name',{after:()=>{$('#dt').textContent=b.name}}),
    SWROW('항상 켜기',who.length?'끄면 '+who.join(', ')+'와 대화할 때만 써요':'끄면 연결된 캐릭터와 대화할 때만 써요',b.on,v=>{b.on=v;save()}),
    SL('스캔 깊이',()=>b.depth,v=>{b.depth=v},{min:1,max:20,step:1,fmt:v=>'최근 '+v+'개',hint:'최근 몇 개 메시지에서 키워드를 찾을지'}),
    SEC('항목'),
    h('div',{class:'tools'},BTN('+ 새 항목',()=>{const e=fixEntry({name:'새 항목'});b.entries.push(e);save();view.sub=e.id;renderPane()})),
    b.entries.length?h('div',{class:'list'},b.entries.map(e=>h('div',{class:'it'+(e.on?'':' dim')},
      h('button',{class:'main',type:'button',onclick:()=>{view.sub=e.id;renderPane()}},
        h('span',{class:'tx'},h('b',{},e.name||short(e.keys)||'이름 없음',e.constant?h('i',{class:'tag',text:'항상'}):null),
          h('small',{text:(e.keys?'키워드: '+short(e.keys):'키워드 없음')+(e.content?' · '+short(e.content):'')}))),
      SW(e.on,v=>{e.on=v;save();renderPane()},(e.name||'항목')+' 켜기')))):NOTE('항목이 없어요.'),
    SEC('관리'),
    h('div',{class:'tools'},BTN('내보내기',()=>download(safeName(b.name)+'.json',{type:'pipi-lorebook',v:1,book:{...b,id:undefined}}),1),
      BTN('로어북 삭제',()=>{if(confirm('「'+b.name+'」 로어북을 지울까요? 항목도 다 사라져요.')){S.books.splice(S.books.indexOf(b),1);
        for(const c of S.chars)if(c.book===b.id)c.book=null;save();view.edit=null;renderPane()}},1))]};
}
function entryEd(b,e){
  return{title:e.name||'항목',body:[
    fld('이름 (메모용)',e,'name',{after:()=>{$('#dt').textContent=e.name||'항목'}}),
    fld('키워드 (쉼표로 구분)',e,'keys',{ph:'예: 마법학교, 아카데미, academy'}),
    fld('내용',e,'content',{multi:1,rows:9,ph:'키워드가 나오면 AI에게 몰래 알려 줄 설정'}),
    SWROW('켜기','끄면 키워드가 나와도 안 넣어요',e.on,v=>{e.on=v;save()}),
    SWROW('항상 넣기','키워드 없이도 매번 넣어요',e.constant,v=>{e.constant=v;save()}),
    NOTE('대소문자는 구분하지 않아요. 프리셋의 "로어북" 블록 자리에 들어가요.'),
    h('div',{class:'tools'},BTN('항목 삭제',()=>{if(confirm('이 항목을 지울까요?')){b.entries.splice(b.entries.indexOf(e),1);save();view.sub=null;renderPane()}},1))]};
}

/* ---------- 플레이리스트: 대화마다 붙는 노래 묶음(카세트) ----------
   노래 파일은 이 기기 IndexedDB에만 있어요. 노래마다 따로 만든 열쇠로 잠그고, 열쇠는 잠긴 보관함(S) 안에 둬요.
   그래서 앱 잠금 비밀번호를 바꿔도 노래는 그대로 열리고, 잠겨 있을 땐 아무도 못 열어요. */
const fixFeat=f=>f&&+f.v===1&&Array.isArray(f.curve)?{v:1,bpm:Math.round(num(f.bpm,0,0,400)),key:KEYN.includes(f.key)?f.key:'C',mode:f.mode==='minor'?'minor':'major',conf:num(f.conf,0,-1,2),
  energy:Math.round(num(f.energy,0,0,100)),dyn:Math.round(num(f.dyn,0,0,120)),bright:Math.round(num(f.bright,0,0,100)),curve:f.curve.slice(0,10).map(v=>Math.round(num(v,5,0,9)))}:null;
const fixSong=x=>({id:str(x.id)||uid(),title:str(x.title).trim()||'제목 없음',artist:str(x.artist),fid:str(x.fid),k:str(x.k),type:str(x.type),dur:Math.max(0,+x.dur||0),cover:okAv(x.cover),
  lyrics:str(x.lyrics),memo:str(x.memo),feat:fixFeat(x.feat)});
const LOOK_SH=['black','clear','cream','smoke'],LOOK_BD=['#b8442f','#e07b2a','#e3b53a','#7d9a3c','#2e6b4e','#2a8a8c','#2f5c9c','#6b4a96','#d77b98','#7a4a2c','#2b2b2b'],BRANDS=['PIPI','ECHO','MELLOW','VELVET','AURA','RETRO','DREAM','SOUL'];
const rnd=a=>a[Math.floor(Math.random()*a.length)];
/* 예전 띠 색은 비슷한 새 색으로 옮겨요 */
const OLD_BD={'#d9922b':'#e07b2a','#3f7a5c':'#2e6b4e','#2f6a86':'#2f5c9c','#5b4a8a':'#6b4a96','#c9603d':'#e07b2a','#8a2f3c':'#7a4a2c','#e0b13a':'#e3b53a'};
const fixLook=k=>{k=k||{};const bd0=OLD_BD[k.bd]||k.bd;return{sh:LOOK_SH.includes(k.sh)?k.sh:rnd(LOOK_SH),bd:LOOK_BD.includes(bd0)?bd0:rnd(LOOK_BD),br:BRANDS.includes(k.br)?k.br:rnd(BRANDS),
  side:k.side==='A'||k.side==='B'?k.side:rnd(['A','B']),st:[0,1,2,3,4,5].includes(k.st)?k.st:rnd([0,1,2,3,4,5]),
  hw:[0,1].includes(k.hw)?k.hw:k.sh?0:(Math.random()<.8?0:1),dd:[0,1,2,3].includes(k.dd)?k.dd:k.sh?0:rnd([0,0,1,2,3])}};  /* 예전 카세트는 펜·그림 없음으로 */
const fixList=l=>({id:str(l.id)||uid(),name:str(l.name).trim()||'새 플리',charId:str(l.charId),who:str(l.who),
  songs:Array.isArray(l.songs)?l.songs.filter(Boolean).map(fixSong).filter(s=>s.fid&&s.k):[],at:+l.at||Date.now(),look:fixLook(l.look),
  ana:l.ana&&str(l.ana.text).trim()?{text:str(l.ana.text),at:+l.ana.at||Date.now()}:null});
const fixPl=p=>{p=p||{};return{on:!!p.on,lists:Array.isArray(p.lists)?p.lists.filter(Boolean).map(fixList):[]}};
const PL=ch=>ch.pl||(ch.pl=fixPl());
const allLists=()=>S?S.chats.flatMap(c=>PL(c).lists):[];
const listChat=l=>S.chats.find(c=>PL(c).lists.includes(l))||null;
const REP=['off','all','one'],REP_N=[0,2,3,5],KEYN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const fixPlay=p=>{p=p||{};return{rep:REP.includes(p.rep)?p.rep:'all',shuf:!!p.shuf,repN:REP_N.includes(+p.repN)?+p.repN:0}};
const plWho=l=>{const c=l.charId&&S.chars.find(x=>x.id===l.charId);return c?c.name:l.who.trim()};
const mmss=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const plLen=l=>{const t=l.songs.reduce((n,s)=>n+s.dur,0);return t?(t>=3600?Math.floor(t/3600)+'시간 '+Math.round(t%3600/60)+'분':Math.max(1,Math.round(t/60))+'분'):''};

/* 노래 파일 저장소 (보관함과 같은 IndexedDB, 이름표만 'snd:'로 따로) */
const snd={
  put:(id,v)=>tx('readwrite',s=>s.put(v,'snd:'+id)),
  get:id=>tx('readonly',s=>s.get('snd:'+id)),
  del:id=>tx('readwrite',s=>s.delete('snd:'+id)).catch(()=>{}),
  keys:()=>tx('readonly',s=>s.getAllKeys(IDBKeyRange.bound('snd:','snd:\uffff')))
};
async function sndSave(buf,type){
  const raw=crypto.getRandomValues(new Uint8Array(32)),key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,buf);
  const fid=uid();await snd.put(fid,{i:iv.buffer,c,t:type});return{fid,k:toB(raw)};
}
async function sndLoad(s){
  const v=await snd.get(s.fid);if(!v)return null;
  const key=await crypto.subtle.importKey('raw',fromB(s.k),'AES-GCM',false,['decrypt']);
  const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(v.i)},key,v.c);
  return new Blob([p],{type:s.type||v.t||'audio/mpeg'});
}
/* 어느 플리에도 없는 노래 파일은 지워요 (keep을 비우면 전부) */
async function sndTidy(all){
  try{const used=new Set(all||!S?[]:allLists().flatMap(l=>l.songs.map(s=>'snd:'+s.fid)));
    for(const k of await snd.keys())if(!used.has(k))await tx('readwrite',s=>s.delete(k))}catch(e){}
}
const AUD_T={mp3:'audio/mpeg',m4a:'audio/mp4',mp4:'audio/mp4',aac:'audio/aac',flac:'audio/flac',wav:'audio/wav',ogg:'audio/ogg',opus:'audio/ogg'};
const audType=f=>f.type&&/^audio\//.test(f.type)?f.type:AUD_T[(f.name.split('.').pop()||'').toLowerCase()]||'audio/mpeg';

/* MP3 안의 제목·가수·앨범 사진 읽기 (ID3v2.3 / 2.4) */
function id3(u){
  const o={};if(u.length<10||u[0]!==73||u[1]!==68||u[2]!==51||u[3]<3)return o;
  const ver=u[3],ss=i=>(u[i]&127)<<21|(u[i+1]&127)<<14|(u[i+2]&127)<<7|(u[i+3]&127),be=i=>(u[i]<<24|u[i+1]<<16|u[i+2]<<8|u[i+3])>>>0;
  const end=Math.min(u.length,10+ss(6));let p=10;
  if(u[5]&64)p+=ver===4?ss(10):be(10)+4;
  const td=(e,b)=>{try{return new TextDecoder(e).decode(b)}catch(x){return ''}};
  const dec=(b,e)=>{
    if(e===3)return td('utf-8',b);if(e===2)return td('utf-16be',b);
    if(e===1)return b[0]===0xfe&&b[1]===0xff?td('utf-16be',b.subarray(2)):td('utf-16le',b[0]===0xff&&b[1]===0xfe?b.subarray(2):b);
    if(b.some(x=>x>127)){try{return new TextDecoder('euc-kr',{fatal:true}).decode(b)}catch(x){}}  /* 옛 한국어 MP3 */
    return latin1(b)};
  const clean=s=>s.replace(/\u0000/g,' ').replace(/\s+/g,' ').trim().slice(0,120);
  while(p+10<=end){
    const id=String.fromCharCode(u[p],u[p+1],u[p+2],u[p+3]);if(!/^[A-Z0-9]{4}$/.test(id))break;
    const n=ver===4?ss(p+4):be(p+4),b=u.subarray(p+10,Math.min(end,p+10+n));p+=10+n;if(!n||!b.length)continue;
    if(id==='TIT2'&&!o.title)o.title=clean(dec(b.subarray(1),b[0]));
    else if(id==='TPE1'&&!o.artist)o.artist=clean(dec(b.subarray(1),b[0]));
    else if(id==='APIC'&&!o.pic){const e=b[0];let i=1;while(i<b.length&&b[i])i++;const mime=latin1(b.subarray(1,i)).toLowerCase();i+=2;
      if(e===1||e===2){while(i+1<b.length&&(b[i]||b[i+1]))i+=2;i+=2}else{while(i<b.length&&b[i])i++;i++}
      if(i<b.length)o.pic={mime:/png/.test(mime)?'image/png':'image/jpeg',data:b.subarray(i)}}
  }
  return o;
}

const MI={
  play:'<svg viewBox="0 0 24 24" class="fill"><path d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10-6.4a1 1 0 0 0 0-1.8l-10-6.4A1 1 0 0 0 8 5.6z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" class="fill"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg>',
  prev:'<svg viewBox="0 0 24 24" class="fill"><path d="M11.5 6.4v11.2a.8.8 0 0 1-1.3.6L3.9 12.6a.8.8 0 0 1 0-1.2l6.3-5.6a.8.8 0 0 1 1.3.6z"/><path d="M20.3 6.4v11.2a.8.8 0 0 1-1.3.6l-6.3-5.6a.8.8 0 0 1 0-1.2L19 5.8a.8.8 0 0 1 1.3.6z"/></svg>',
  next:'<svg viewBox="0 0 24 24" class="fill"><path d="M12.5 6.4v11.2a.8.8 0 0 0 1.3.6l6.3-5.6a.8.8 0 0 0 0-1.2l-6.3-5.6a.8.8 0 0 0-1.3.6z"/><path d="M3.7 6.4v11.2a.8.8 0 0 0 1.3.6l6.3-5.6a.8.8 0 0 0 0-1.2L5 5.8a.8.8 0 0 0-1.3.6z"/></svg>',
  rep:'<svg viewBox="0 0 24 24"><path d="M17 3.5l3 3-3 3"/><path d="M4 11.5v-1a4 4 0 0 1 4-4h12"/><path d="M7 20.5l-3-3 3-3"/><path d="M20 12.5v1a4 4 0 0 1-4 4H4"/></svg>',
  rep1:'<svg viewBox="0 0 24 24"><path d="M17 3.5l3 3-3 3"/><path d="M4 11.5v-1a4 4 0 0 1 4-4h12"/><path d="M7 20.5l-3-3 3-3"/><path d="M20 12.5v1a4 4 0 0 1-4 4H4"/><path d="M11 10.6l1.4-.9v4.8"/></svg>',
  shuf:'<svg viewBox="0 0 24 24"><path d="M3.5 7h3.2c2 0 3.2 1 4.3 2.8l2 3.4c1.1 1.8 2.3 2.8 4.3 2.8h3"/><path d="M3.5 17h3.2c1.6 0 2.7-.6 3.6-1.8M13.7 8.8c.9-1.2 2-1.8 3.6-1.8h3"/><path d="M18 4.5 20.5 7 18 9.5M18 14.5l2.5 2.5-2.5 2.5"/></svg>',
  queue:'<svg viewBox="0 0 24 24"><path d="M4 6.5h11M4 11.5h11M4 16.5h6"/><path d="M15 14.5v5.2"/><circle cx="13" cy="19.7" r="2"/><path d="M15 14.5l4.5-1.2"/></svg>',
  note:'<svg viewBox="0 0 24 24"><path d="M9 17.5V5.8l10.5-2v11.7"/><circle cx="6.6" cy="17.5" r="2.4"/><circle cx="17.1" cy="15.5" r="2.4"/></svg>',
  file:'<svg viewBox="0 0 24 24"><path d="M13.5 3.5h-6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 3.5v5h5"/><path d="M10.5 17.2v-4.6l3.6-.7v3.9"/><circle cx="9.4" cy="17.2" r="1.1"/><circle cx="13" cy="15.8" r="1.1"/></svg>'
};
const mico=(n,cls)=>{const s=h('span',{class:'ic'+(cls?' '+cls:''),'aria-hidden':'true'});s.innerHTML=MI[n];return s};
/* 표지: 노래 사진 → 캐릭터 사진 → 음표 */
function plCover(o,size,cls){
  const e=h('span',{class:'plc'+(cls?' '+cls:''),'aria-hidden':'true',style:size?'width:'+size+'px;height:'+size+'px':null});
  const src=o&&(o.cover||(o.songs&&(o.songs.find(s=>s.cover)||{}).cover)||(o.charId&&(S.chars.find(c=>c.id===o.charId)||{}).avatar));
  if(src)e.append(h('img',{src,alt:''}));else e.innerHTML=MI.note;
  return e;
}

/* ---------- 재생기: 앱 어디로 가도 계속 들려요 ---------- */
const mp={a:null,url:'',list:null,i:-1,cur:null,order:[],pos:0,left:0,busy:false,seek:false,ui:null};
/* 아이폰은 손가락으로 누른 순간에만 소리를 틀게 해 줘요. 누르자마자 아주 짧은 무음을 틀어서 재생기를 깨워 둬요 */
let silentURL='';
function silent(){if(silentURL)return silentURL;const n=800,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  return silentURL=URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
const P=()=>S.play||(S.play=fixPlay());
const mpList=()=>S&&allLists().find(l=>l.id===mp.list)||null;
const mpSong=()=>{const l=mpList();return l&&l.songs[mp.i]||null};
function mpAudio(){
  if(mp.a)return mp.a;const a=mp.a=new Audio();a.preload='auto';
  a.addEventListener('timeupdate',mpTick);
  a.addEventListener('loadedmetadata',()=>{const s=mpSong();if(s&&a.src===mp.url&&Number.isFinite(a.duration)&&Math.abs(s.dur-a.duration)>.5){s.dur=a.duration;saveSoon()}mpTick()});
  a.addEventListener('play',mpState);a.addEventListener('pause',mpState);
  a.addEventListener('ended',()=>{if(a.src!==mp.url)return;mpEnded()});
  a.addEventListener('error',()=>{if(mp.url&&a.src===mp.url){toast('이 노래를 재생하지 못했어요');mp.busy=false;mpState()}});
  if('mediaSession' in navigator){const ms=navigator.mediaSession,on=(k,f)=>{try{ms.setActionHandler(k,f)}catch(e){}};
    on('play',()=>mpToggle(true));on('pause',()=>mpToggle(false));on('previoustrack',()=>mpPrev());on('nexttrack',()=>mpGo(1));
    on('seekto',d=>{if(mp.url&&d&&Number.isFinite(d.seekTime))a.currentTime=d.seekTime})}
  return a;
}
/* 듣는 순서: 셔플이면 지금 곡을 맨 앞에 두고 나머지를 섞어요 */
function mpOrder(l,start){
  const n=l.songs.length,ids=[...Array(n).keys()];
  if(P().shuf){const rest=ids.filter(i=>i!==start);for(let i=rest.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}mp.order=[start,...rest];mp.pos=0}
  else{mp.order=ids;mp.pos=Math.max(0,start)}
}
/* 플리가 바뀌었을 때(노래 추가·삭제·순서) 순서표를 다시 맞춰요 */
function mpSync(l){if(mp.list!==l.id)return;const s=mp.cur;mp.i=s?l.songs.indexOf(s):-1;if(mp.i<0){mpStop();return}
  if(P().shuf&&mp.order.length===l.songs.length)mp.pos=Math.max(0,mp.order.indexOf(mp.i));else mpOrder(l,mp.i)}
async function mpPlay(l,i){
  const s=l.songs[i];if(!s)return;const a=mpAudio();
  if(mp.list!==l.id||!mp.order.length||mp.order.length!==l.songs.length)mpOrder(l,i);else{const k=mp.order.indexOf(i);mp.pos=k<0?0:k}
  mp.list=l.id;mp.i=i;mp.cur=s;mp.left=P().repN;mp.busy=true;
  try{a.src=silent();a.play().catch(()=>{})}catch(e){}   /* 손가락이 닿은 이 순간에 재생기를 깨워요 */
  mpState();
  let b=null;try{b=await sndLoad(s)}catch(e){}
  if(mp.cur!==s)return;   /* 그새 다른 곡을 눌렀어요 */
  if(!b){mp.busy=false;mpState();toast('이 기기에 노래 파일이 없어요. 다시 불러와 주세요',3000);return}
  if(mp.url)URL.revokeObjectURL(mp.url);mp.url=URL.createObjectURL(b);a.src=mp.url;
  try{await a.play()}catch(e){if(e&&e.name!=='AbortError')toast('재생 버튼을 한 번 더 눌러 주세요')}
  mp.busy=false;mpMeta();mpState();
}
function mpToggle(want){
  const a=mp.a,s=mpSong();if(!s)return;
  if(!mp.url){const l=mpList();if(l)mpPlay(l,mp.i);return}
  const go=want===undefined?a.paused:want;if(go)a.play().catch(()=>toast('재생 버튼을 한 번 더 눌러 주세요'));else a.pause();
}
/* 다음 곡: 끝까지 가면 전체 반복일 땐 처음으로, 아니면 멈춰요 (직접 누르면 처음으로 돌아가요) */
function mpGo(d,auto){
  const l=mpList();if(!l||!l.songs.length)return;let p=mp.pos+d;
  if(p>=mp.order.length){if(auto&&P().rep==='off'){mp.a.pause();mp.a.currentTime=0;mpState();return}
    if(P().shuf)mpOrder(l,Math.floor(Math.random()*l.songs.length));p=0}
  if(p<0)p=mp.order.length-1;
  mp.pos=p;mpPlay(l,mp.order[p]);
}
function mpPrev(){if(mp.a&&mp.a.currentTime>3){mp.a.currentTime=0;return}mpGo(-1)}
/* 한 곡이 끝났을 때: 한 곡 반복은 정한 횟수만큼 듣고 다음 곡으로 (횟수가 '계속'이면 계속 그 곡) */
function mpEnded(){
  const a=mp.a,p=P();
  if(p.rep==='one'){if(!p.repN||mp.left>1){if(p.repN)mp.left--;a.currentTime=0;a.play().catch(()=>{});return}}
  mpGo(1,true);
}
function mpStop(){
  if(mp.a){mp.a.pause();mp.a.removeAttribute('src');try{mp.a.load()}catch(e){}}
  if(mp.url)URL.revokeObjectURL(mp.url);
  Object.assign(mp,{url:'',list:null,i:-1,cur:null,order:[],pos:0,busy:false});
  if('mediaSession' in navigator)try{navigator.mediaSession.metadata=null}catch(e){}
  mpState();
}
function mpMeta(){if(!('mediaSession' in navigator)||!window.MediaMetadata)return;const s=mpSong(),l=mpList();if(!s)return;
  try{navigator.mediaSession.metadata=new MediaMetadata({title:s.title,artist:s.artist||plWho(l),album:l.name,artwork:s.cover?[{src:s.cover,sizes:'200x200',type:'image/jpeg'}]:[]})}catch(e){}}
const mpOn=()=>!!(mp.a&&mp.url&&!mp.a.paused);
function mpState(){
  drawMini();const u=mp.ui;
  if(u&&u.el.isConnected){const on=mpOn()||mp.busy;u.play.innerHTML=on?MI.pause:MI.play;u.play.setAttribute('aria-label',on?'일시 정지':'재생')}
  if('mediaSession' in navigator)try{navigator.mediaSession.playbackState=mp.url?(mpOn()?'playing':'paused'):'none'}catch(e){}
  if(!dlg.open||view.tab!=='music'||mus.busy||(mus.lis&&view.sub!=='play')||(!view.edit&&mus.intro))return;
  const fe=document.activeElement;if(fe&&/^(INPUT|TEXTAREA|SELECT)$/.test(fe.tagName)&&fe.type!=='range')return;   /* 글 쓰는 중엔 화면을 안 바꿔요 */
  if(view.sub!=='play'||!u||u.list!==mp.list||u.i!==mp.i)renderPane();
}
function mpTick(){
  const a=mp.a;if(!a)return;const s=mpSong(),d=Number.isFinite(a.duration)&&a.duration?a.duration:(s?s.dur:0),t=a.currentTime||0,pc=d?Math.min(100,t/d*100):0;
  const m=$('#mini');if(m)m.style.setProperty('--p',pc+'%');
  const u=mp.ui;if(u&&u.el.isConnected&&!mp.seek&&u.list===mp.list&&u.i===mp.i){u.r.value=Math.round(pc*10);u.r.style.setProperty('--p',pc+'%');u.cur.textContent=mmss(t);u.tot.textContent=mmss(d)}
}

/* 입력창 위 작은 재생기 */
function drawMini(){
  const m=$('#mini');if(!m)return;const s=mpSong(),l=mpList();
  if(!s||!S){m.hidden=true;m.replaceChildren();measure();return}
  const on=mpOn()||mp.busy,ib=(n,label,f)=>{const b=h('button',{class:'ib',type:'button','aria-label':label,onclick:f});b.innerHTML=MI[n];return b};
  m.replaceChildren(
    h('button',{class:'mm',type:'button','aria-label':'재생기 열기',onclick:()=>openPlayer(l)},plCover(s),h('span',{class:'tx'},h('b',{text:s.title}),h('small',{text:s.artist||plWho(l)||l.name}))),
    ib(on?'pause':'play',on?'일시 정지':'재생',()=>mpToggle()),
    ib('next','다음 곡',()=>mpGo(1)));
  const was=m.hidden;m.hidden=false;if(was)measure();
}
function openPlayer(l){if(!S||!l)return;if(!$('#auxp').hidden)auxPop(false);mus.intro=false;openMenu('music');view.edit=l.id;view.sub='play';renderPane()}

/* ---------- 카세트 그림 (밖에서 받아오는 그림 없이 직접 그려요) ----------
   낡은 종이 라벨 + 손글씨 + 흰 톱니 릴 + 금속 나사. 흠집·얼룩은 플리마다 정해진 자리에 생겨요(열 때마다 안 바뀌어요). */
const SHELL={
  black:{b1:'#2e2b29',b2:'#1b1918',e:'#45403c',s:'#151312',wear:.13,g:.6},
  clear:{b1:'rgba(236,242,247,.30)',b2:'rgba(196,206,216,.42)',e:'rgba(255,255,255,.7)',s:'rgba(150,162,174,.38)',wear:0,clear:1,g:.12},
  cream:{b1:'#ebe0c6',b2:'#d6c7a5',e:'#bfae88',s:'#b3a17b',wear:.05},
  smoke:{b1:'#6e6863',b2:'#55504c',e:'#87817b',s:'#45413e',wear:.1,g:.5}};
/* 띠 색이 밝으면 글씨를 어둡게 */
const lightBd=c=>{const n=parseInt(String(c).slice(1),16);return n>=0&&(.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))>150};
let csN=0;
/* 같은 플리는 늘 같은 흠집이 나오게 이름표(id)로 씨앗을 만들어요 */
function csRand(s){let h=1779033703^s.length;for(const c of s){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}
  return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
/* 종이·플라스틱 결: 작은 잡티 그림을 한 번만 만들어 두고 같이 써요 */
function csGrain(){
  if(csGrain.u!==undefined)return csGrain.u;
  try{const n=96,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);
    for(let i=0;i<d.data.length;i+=4){const r=Math.random(),dark=r<.5;d.data[i]=d.data[i+1]=d.data[i+2]=dark?20:255;d.data[i+3]=Math.floor((dark?r*2:(r-.5)*2)*46)}
    x.putImageData(d,0,0);csGrain.u=c.toDataURL('image/png')}catch(e){csGrain.u=''}
  return csGrain.u;
}
const CS_PEN="'Bradley Hand','Snell Roundhand','Segoe Script','Segoe Print','Nanum Pen Script','AppleMyungjo',cursive",
  CS_MK="'Marker Felt','Chalkboard SE','Nanum Pen Script','Apple SD Gothic Neo',sans-serif";
/* 손글씨 폭을 실제 글꼴로 재요 (하트·별이 글씨 바로 옆에 붙게) */
function csW(t,font){try{const x=csW.c||(csW.c=document.createElement('canvas').getContext('2d'));x.font=font;const v=x.measureText(t).width;return v>0?v:null}catch(e){return null}}
const CS_TINY=['LOW NOISE','NORMAL BIAS','TYPE I','HIGH POSITION','NORMAL POSITION'];
const CS_RAIN=['#b8442f','#e07b2a','#e3b53a','#2a8a8c','#2f5c9c','#6b4a96'];
function csSVG(l,o={}){
  const k=l.look,sh=SHELL[k.sh]||SHELL.black,bd=k.bd,name=o.name??(l.name||'새 플리'),tc=lightBd(bd)?'#2a2421':'#f3ecdc';
  const R=csRand(String(l.id||name)),u='cs'+(++csN),gr=csGrain(),mk=k.hw===1,sb=k.side==='B';
  const mins=l.songs?l.songs.reduce((n,s)=>n+s.dur,0)/60:0,n=mins>45?'90':'60',tiny=CS_TINY[Math.floor(R()*CS_TINY.length)];
  const len=f=>o.len||f.replace('#',n);
  const fs=mk?15:15,ff=mk?CS_MK:CS_PEN,w=csW(name,'700 '+fs+'px '+ff)??[...name].reduce((a,c)=>a+(c.charCodeAt(0)>0x2e80?1:mk?.62:.5),0)*fs,max=138,fit=w>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'';
  const T=(x,y,cls,fill,t,end)=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" fill="'+fill+'"'+(end?' text-anchor="end"':'')+'>'+t+'</text>';
  const C='clip-path="url(#'+u+'l)"';
  /* 띠 모양 6가지 */
  let band='';
  switch(k.st){
    case 0: /* 블록: 라벨 아래쪽 전체가 색 */
      band='<rect x="12" y="40" width="176" height="46" fill="'+bd+'" '+C+'/><rect x="12" y="40" width="176" height="1.2" fill="#000" opacity=".18"/>'+
        T(20,81,'cs-num',tc,len('C#'))+T(180,80.5,'cs-tiny',tc,tiny,1);break;
    case 1:{ /* 무지개: 가는 줄 네 개가 창 양옆으로 */
      const cols=[bd,...CS_RAIN.filter(c=>c!==bd)].slice(0,4);
      band=cols.map((c,i)=>'<rect x="12" y="'+(47+i*3.4)+'" width="176" height="2.6" fill="'+c+'" '+C+'/>').join('')+
        T(20,80.5,'cs-tiny','#6b604f',k.br+' · '+tiny)+T(181,82,'cs-num','#2b2420',len('#'),1);break}
    case 3: /* 두 줄: 아래에 가는 줄 두 개 */
      band='<rect x="18" y="74.5" width="146" height="1.7" fill="'+bd+'"/><rect x="18" y="78" width="146" height="1.7" fill="'+bd+'"/>'+
        T(181,81,'cs-num',bd,len('#'),1)+T(20,70,'cs-tiny','#7a6e5b',k.br);break;
    case 4: /* 검은 띠: 아래에 검은 띠, 상표는 흰 글씨 */
      band='<rect x="12" y="66" width="176" height="20" fill="#1d1b1a" '+C+'/><rect x="12" y="66" width="176" height=".9" fill="#a9a39a" opacity=".55"/>'+
        T(20,80,'cs-brand','#efe9df',k.br)+T(180,80,'cs-len',o.len?'#8f8a83':bd==='#2b2b2b'?'#c9c2b6':bd,len('C#'),1);break;
    case 5: /* 줄무늬 띠: 창 뒤로 넓은 색 띠 + 밝은 줄 */
      band='<rect x="12" y="42" width="176" height="27" fill="'+bd+'"/><rect x="12" y="45" width="176" height="1.4" fill="#fff" opacity=".32"/>'+
        '<rect x="12" y="65" width="176" height="1.4" fill="#fff" opacity=".32"/><rect x="12" y="62" width="176" height=".8" fill="#000" opacity=".2"/>'+
        T(20,80.5,'cs-brand','#3a332e',k.br)+T(181,81.5,'cs-num',bd==='#2b2b2b'?'#3a332e':bd,len('#'),1);break;
    default: /* 아래 띠 */
      band='<rect x="12" y="70" width="176" height="16" fill="'+bd+'" '+C+'/><rect x="12" y="70" width="176" height=".9" fill="#000" opacity=".2"/>'+
        T(20,82,'cs-num',tc,len('C-#'))+T(180,81,'cs-tiny',tc,k.br+' · '+tiny,1);
  }
  /* 손글씨 옆 작은 그림 */
  const dx=Math.min(37+Math.min(w,max)+4,178),dc=bd==='#2b2b2b'?'#b8442f':bd;
  const dd=k.dd===1?'<path transform="translate('+dx+' 19.5) scale(1.05)" d="M3.4 6.4C1.4 5 0 3.6 0 2.1 0 .9.9 0 2 0c.6 0 1.1.3 1.4.8C3.7.3 4.2 0 4.8 0 5.9 0 6.8.9 6.8 2.1 6.8 3.6 5.4 5 3.4 6.4z" fill="'+dc+'" opacity=".9"/>':
    k.dd===2?'<path transform="translate('+dx+' 19.5)" d="M3.5 0l1 2.4 2.6.2-2 1.7.6 2.6-2.2-1.4-2.2 1.4.6-2.6-2-1.7 2.6-.2z" fill="none" stroke="'+dc+'" stroke-width="1" stroke-linejoin="round"/>':
    k.dd===3?'<path transform="translate('+dx+' 19.5)" d="M.6.4L6.4 3.4.6 6.4z" fill="none" stroke="'+dc+'" stroke-width="1.1" stroke-linejoin="round"/>':'';
  /* 흠집(어두운 몸체만)과 라벨 얼룩 */
  let wear='';
  if(sh.wear)for(let i=0;i<11;i++){const x=6+R()*188,y=R()<.5?88+R()*36:4+R()*8,a=(R()-.5)*1.2,ln=4+R()*14;
    wear+='<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(Math.cos(a)*ln).toFixed(1)+' '+(Math.sin(a)*ln).toFixed(1)+'" stroke="#fff" stroke-width=".35" opacity="'+(sh.wear*(.5+R())).toFixed(2)+'"/>'}
  let stain='';for(let i=0,m=1+Math.floor(R()*2);i<m;i++)stain+='<ellipse cx="'+(24+R()*150).toFixed(1)+'" cy="'+(14+R()*64).toFixed(1)+'" rx="'+(5+R()*9).toFixed(1)+'" ry="'+(3+R()*6).toFixed(1)+'" fill="#8a6a3a" opacity="'+(.05+R()*.06).toFixed(2)+'"/>';
  /* 흰 톱니 릴 */
  const reel=x=>'<g class="cs-reel"><circle cx="'+x+'" cy="55" r="9.2" fill="url(#'+u+'h)"/><circle cx="'+x+'" cy="55" r="9.2" fill="none" stroke="#000" stroke-opacity=".25" stroke-width=".6"/>'+
    '<circle cx="'+x+'" cy="55" r="5.4" fill="#1a1817"/>'+[0,60,120,180,240,300].map(a=>'<rect x="'+(x-.85)+'" y="49.3" width="1.7" height="1.7" rx=".3" fill="#ece8e0" transform="rotate('+a+' '+x+' 55)"/>').join('')+
    '<circle cx="'+x+'" cy="55" r="5.4" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".5"/></g>';
  const screw=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="3.3" fill="url(#'+u+'m)" stroke="#000" stroke-opacity=".35" stroke-width=".4"/><path d="M'+(x-2)+' '+(y+.6)+'L'+(x+2)+' '+(y-.6)+'" stroke="#4a4540" stroke-width=".9"/>';
  const shellPath='M9 1H191a8 8 0 0 1 8 8V119a8 8 0 0 1-8 8H9a8 8 0 0 1-8-8V9a8 8 0 0 1 8-8Z';
  return '<svg viewBox="0 0 200 128" class="cs-svg'+(sb?' sb':'')+'" aria-hidden="true"><defs>'+
    '<linearGradient id="'+u+'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sh.b1+'"/><stop offset="1" stop-color="'+sh.b2+'"/></linearGradient>'+
    '<radialGradient id="'+u+'p" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#f4ecd8"/><stop offset=".7" stop-color="#e9ddc1"/><stop offset="1" stop-color="#d3c19a"/></radialGradient>'+
    '<radialGradient id="'+u+'h" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fbf9f5"/><stop offset="1" stop-color="#cfc9be"/></radialGradient>'+
    '<radialGradient id="'+u+'m" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e6e1d9"/><stop offset=".6" stop-color="#9c968e"/><stop offset="1" stop-color="#5e5954"/></radialGradient>'+
    '<radialGradient id="'+u+'t" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6b4a33"/><stop offset=".55" stop-color="#4a3324"/><stop offset=".56" stop-color="#3e2a1d"/><stop offset="1" stop-color="#2e1f15"/></radialGradient>'+
    '<clipPath id="'+u+'l"><rect x="12" y="8" width="176" height="78" rx="4"/></clipPath>'+
    '<clipPath id="'+u+'w"><rect x="50.5" y="41.5" width="99" height="27" rx="7"/></clipPath>'+
    '<clipPath id="'+u+'s"><path d="'+shellPath+'"/></clipPath>'+
    (gr?'<pattern id="'+u+'g" width="48" height="48" patternUnits="userSpaceOnUse"><image href="'+gr+'" width="48" height="48"/></pattern>':'')+
    '</defs>'+
    /* 몸체 */
    '<path d="'+shellPath+'" fill="url(#'+u+'b)" stroke="'+sh.e+'" stroke-width="1.2"/>'+
    '<path d="M4.5 10a6 6 0 0 1 6-6H189.5a6 6 0 0 1 6 6" fill="none" stroke="#fff" stroke-opacity="'+(sh.clear?.35:.08)+'" stroke-width=".8"/>'+
    (sh.clear?
      /* 투명 몸체: 안쪽 벽, 나사 기둥, 테이프 길, 흰 롤러, 펠트, 반짝임 */
      '<rect x="4.5" y="4.5" width="191" height="119" rx="6" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>'+
      '<rect x="6.5" y="6.5" width="187" height="115" rx="5" fill="none" stroke="#4d5866" stroke-opacity=".25" stroke-width=".6"/>'+
      '<g fill="none" stroke="#4d5866" stroke-opacity=".35" stroke-width=".7"><circle cx="8" cy="8" r="5.5"/><circle cx="192" cy="8" r="5.5"/><circle cx="8" cy="120" r="5.5"/><circle cx="192" cy="120" r="5.5"/><circle cx="100" cy="104" r="5"/>'+
        '<circle cx="25" cy="111" r="9"/><circle cx="175" cy="111" r="9"/><path d="M14 92H44M156 92H186M40 100V122M160 100V122"/></g>'+
      '<path d="M21 115.5Q30 124.5 44 124.5H156Q170 124.5 179 115.5" fill="none" stroke="#4a2f1f" stroke-opacity=".85" stroke-width="1.5"/>'+
      '<g><circle cx="25" cy="111" r="5" fill="#f3f1ec" stroke="#9aa3ad" stroke-width=".5"/><circle cx="25" cy="111" r="1.6" fill="#8b949e"/><circle cx="175" cy="111" r="5" fill="#f3f1ec" stroke="#9aa3ad" stroke-width=".5"/><circle cx="175" cy="111" r="1.6" fill="#8b949e"/></g>'+
      '<rect x="93" y="121.6" width="14" height="3" rx="1" fill="#d6c6a0"/><path d="M90 120.8H110" stroke="#c9ced4" stroke-width=".8"/>':'')+
    wear+
    /* 라벨 */
    '<rect x="12" y="8" width="176" height="78" rx="4" fill="url(#'+u+'p)"/>'+stain+
    '<path d="M36 30.5H182" stroke="#b9a988" stroke-width=".6"/><path d="M36 36.5H182" stroke="#b9a988" stroke-width=".4" opacity=".5"/>'+band+
    (sb?'<circle cx="24" cy="19.5" r="6.6" fill="'+(bd==='#2b2b2b'?'#b8442f':bd)+'"/><circle cx="24" cy="19.5" r="5.4" fill="none" stroke="'+(lightBd(bd)?'#2a2421':'#f3ecdc')+'" stroke-opacity=".6" stroke-width=".5"/><text x="24" y="22.6" text-anchor="middle" class="cs-side" fill="'+(lightBd(bd)?'#2a2421':'#f6efdf')+'">B</text>':
      '<rect x="18.5" y="13.5" width="11" height="12" rx="1.6" fill="#2b2725"/><text x="24" y="23" text-anchor="middle" class="cs-side" fill="#efe6d1">'+esc(String(k.side))+'</text>')+
    '<text x="37" y="28" font-family="'+ff+'" font-size="'+fs+'" font-weight="700"'+(mk?' letter-spacing=".6"':' stroke="#2b2420" stroke-width=".45" stroke-linejoin="round" paint-order="stroke"')+' fill="'+(mk?'#252220':'#2b2420')+'" transform="rotate('+(mk?-.6:-1.6)+' 37 28)"'+fit+'>'+esc(name)+'</text>'+dd+
    (gr?'<rect x="12" y="8" width="176" height="78" rx="4" fill="url(#'+u+'g)" opacity=".55"/>':'')+
    '<rect x="12.3" y="8.3" width="175.4" height="77.4" rx="3.8" fill="none" stroke="#8a7a5c" stroke-opacity=".35" stroke-width=".6"/>'+
    /* 창 */
    '<rect x="48" y="39" width="104" height="32" rx="9" fill="#1b1918" stroke="#000" stroke-opacity=".4" stroke-width=".6"/>'+
    '<g clip-path="url(#'+u+'w)"><rect x="50" y="41" width="100" height="28" fill="#2a2522"/>'+
      '<circle cx="72" cy="55" r="'+(sb?12:17)+'" fill="url(#'+u+'t)"/><circle cx="128" cy="55" r="'+(sb?17:12)+'" fill="url(#'+u+'t)"/>'+
      '<rect x="87" y="44.5" width="26" height="21" rx="1.5" fill="#000" opacity=".35"/><path d="M89 49H111M89 61H111" stroke="#a08670" stroke-width=".5" opacity=".5"/>'+
      '<path d="M94 44.5V65.5M101 44.5V65.5" stroke="#fff" stroke-width="2.2" opacity=".05"/></g>'+
    reel(72)+reel(128)+
    '<path d="M50 50Q100 40 150 47V44Q100 38 50 46Z" fill="#fff" opacity=".07"/>'+
    /* 아래 머리 부분 */
    '<path d="M43 127L52.5 99.5Q53.5 97.5 55.5 97.5H144.5Q146.5 97.5 147.5 99.5L157 127Z" fill="'+sh.s+'"/>'+
    '<path d="M52.5 99.5Q53.5 97.5 55.5 97.5H144.5Q146.5 97.5 147.5 99.5" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".6"/>'+
    '<circle cx="68" cy="115" r="3.4" fill="#0b0a0a" opacity=".75"/><circle cx="132" cy="115" r="3.4" fill="#0b0a0a" opacity=".75"/>'+
    '<rect x="83" y="109" width="5" height="5" rx=".8" fill="#0b0a0a" opacity=".7"/><rect x="112" y="109" width="5" height="5" rx=".8" fill="#0b0a0a" opacity=".7"/>'+
    '<rect x="94" y="119" width="12" height="4" rx="1" fill="#0b0a0a" opacity=".5"/>'+
    screw(100,104)+screw(8,8)+screw(192,8)+screw(8,120)+screw(192,120)+
    (gr?'<rect width="200" height="128" fill="url(#'+u+'g)" opacity="'+(sh.g||(sh.clear?.15:.35))+'" clip-path="url(#'+u+'s)"/>':'')+
    (sh.clear?'<g clip-path="url(#'+u+'s)"><path d="M120 0L150 0L60 128L30 128Z" fill="#fff" opacity=".10"/><path d="M158 0L168 0L78 128L68 128Z" fill="#fff" opacity=".07"/></g>'+
      '<path d="'+shellPath+'" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/>':'')+
    '</svg>';
}
function cassette(l,o={}){const e=h('span',{class:'cs'+(o.cls?' '+o.cls:'')});e.innerHTML=csSVG(l,o);return e}
const INTRO_L={id:'intro',name:'PLAYLIST',songs:[],look:{sh:'black',bd:'#2b2b2b',br:'PIPI',side:'A',st:4,hw:1,dd:0}};

/* ---------- 플리 화면 (대화의 보조 기능 > 플리) ---------- */
const mus={busy:null,who:new Set(),intro:false,open:false,t:0,lis:null,ana:null};
function openPl(){if(!S)return;mus.intro=true;mus.open=false;clearTimeout(mus.t);openMenu('music')}
function paneMusic(){
  if(view.edit){const l=allLists().find(x=>x.id===view.edit);
    if(l){if(view.sub==='play')return playerView(l);if(view.sub==='queue')return queueView(l);if(view.sub==='add')return addView(l);
      const s=view.sub&&l.songs.find(x=>x.id===view.sub);if(s)return songEd(l,s);view.sub=null;return listEd(l)}
    view.edit=null;view.sub=null}
  const ch=chat();if(!ch)return{title:'플리',body:[NOTE('열린 대화가 없어요. 대화를 먼저 시작해 주세요.')]};
  return mus.intro?introView():pickView(ch);
}
/* 첫 화면: 카세트 하나. 누르면 릴이 돌고 문구가 떠요 */
function introView(){
  const go=()=>{clearTimeout(mus.t);mus.intro=false;mus.open=false;if(dlg.open&&view.tab==='music'&&!view.edit)renderPane()};
  const box=h('div',{class:'cs-intro'+(mus.open?' open':'')});
  const b=h('button',{type:'button',class:'cs-big','aria-label':'카세트 열기',onclick:()=>{if(mus.open)return go();mus.open=true;box.classList.add('open');mus.t=setTimeout(go,3600)}},cassette(INTRO_L,{cls:'spin',len:'ORIGINAL'}));
  box.append(b,h('p',{class:'cs-say','aria-label':'Music is the language of the soul'},h('span',{class:'cs-k',text:'MUSIC IS THE'}),h('span',{class:'cs-s',text:'language of the soul'}),h('span',{class:'cs-orn','aria-hidden':'true'},h('i'))),h('small',{class:'cs-hint',text:'카세트를 눌러 주세요'}));
  return{title:'플리',body:[box]};
}
/* 카세트 고르기: 이 대화의 플리마다 제 모양 카세트 */
function pickView(ch){
  const ls=PL(ch).lists,c=charOf(ch);
  const make=()=>{const l=fixList({name:c?c.name+' 플리':'새 플리',charId:c?c.id:''});ls.push(l);save();view.edit=l.id;view.sub=null;renderPane()};
  return{title:'플리',body:[
    h('p',{class:'cs-ask',text:'카세트를 골라주세요'}),
    h('div',{class:'cs-grid'},
      ls.map(l=>{const now=mp.list===l.id,on=now&&(mpOn()||mp.busy);
        return h('button',{type:'button',class:'cs-tile'+(on?' now':''),'aria-label':l.name+' 카세트','onclick':()=>{view.edit=l.id;view.sub=null;renderPane()}},
          cassette(l,{cls:on?'spin':''}),h('span',{class:'cs-cap'},h('span',{text:plWho(l)||'캐릭터 없음'}),h('span',{text:now?(on?'재생 중':'멈춤'):l.songs.length+'곡'})))}),
      h('button',{type:'button',class:'cs-tile cs-new',onclick:make},h('span',{class:'cs'},h('span',{class:'cs-plus',text:'+'})),h('span',{class:'cs-cap'},h('span',{text:'새 카세트'})))),
    NOTE('플리는 이 대화에 붙어 있어요. 노래 파일은 이 기기에만 저장돼요.')]};
}
/* 캐릭터 고르기: 캐릭터 카드에서 고르거나 이름을 직접 써요 */
function charPick(l){
  const sel=h('select',{'aria-label':'캐릭터'}),opt=(v,t)=>h('option',{value:v,text:t});
  sel.append(opt('','연결 안 함'),...S.chars.map(c=>opt('c:'+c.id,c.name)),opt('w','직접 쓰기'));
  const isChar=l.charId&&S.chars.some(c=>c.id===l.charId),manual=!isChar&&(l.who.trim()||mus.who.has(l.id));
  sel.value=isChar?'c:'+l.charId:manual?'w':'';
  sel.onchange=()=>{const v=sel.value;if(v.slice(0,2)==='c:'){l.charId=v.slice(2);l.who='';mus.who.delete(l.id)}else if(v==='w'){l.charId='';mus.who.add(l.id)}else{l.charId='';l.who='';mus.who.delete(l.id)}save();renderPane()};
  return[h('label',{class:'f'},h('span',{text:'캐릭터'}),sel),manual?fld('캐릭터 이름',l,'who',{ph:'예: 피피'}):null];
}
const SEG=(label,list,cur,set)=>h('div',{class:'f'},h('span',{text:label}),h('div',{class:'seg'+(list.length>4?' w3':'')},list.map(([v,t])=>h('button',{type:'button','aria-pressed':String(cur===v),text:t,onclick:()=>{set(v);save();renderPane()}}))));
const BD_NAME=['빨강','주황','노랑','연두','초록','청록','파랑','보라','분홍','갈색','검정'];
function listEd(l){
  const w=plWho(l),un=l.songs.filter(s=>!s.feat),lis=mus.lis&&mus.lis.id===l.id?mus.lis:null,k=l.look;
  const play=()=>{mpPlay(l,P().shuf?Math.floor(Math.random()*l.songs.length):0);view.sub='play';renderPane()};
  return{title:l.name,body:[
    h('div',{class:'cs-head'},cassette(l,{cls:mp.list===l.id&&mpOn()?'spin':''})),
    h('p',{class:'cs-info',text:[w||'캐릭터 없음',l.songs.length+'곡',plLen(l)].filter(Boolean).join(' · ')}),
    h('div',{class:'tools'},l.songs.length?BTN('재생',play):null,BTN('노래 추가',()=>{view.sub='add';renderPane()},!!l.songs.length)),
    SEC('노래 '+l.songs.length+'곡'),
    l.songs.length?h('div',{class:'list'},l.songs.map((s,i)=>{const now=mp.list===l.id&&mp.i===i;
      return h('div',{class:'it'+(now?' on':'')},
        h('button',{class:'main',type:'button',onclick:()=>{mpPlay(l,i);view.sub='play';renderPane()}},plCover(s,44),
          h('span',{class:'tx'},h('b',{},s.title,now?h('i',{class:'tag',text:mpOn()||mp.busy?'재생 중':'멈춤'}):null),h('small',{text:[s.artist,s.dur?mmss(s.dur):'',s.feat?'약 '+s.feat.bpm+' BPM':''].filter(Boolean).join(' · ')||' '}))),
        AB('편집',()=>{view.sub=s.id;renderPane()}))})):NOTE('노래 추가를 눌러서 노래 파일을 넣어 봐요.'),
    l.songs.length?SEC('앱이 대신 듣기'):null,
    l.songs.length?(lis?h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:'노래를 듣는 중… '+lis.n+'/'+lis.all+(lis.title?' 「'+lis.title+'」':'')}),BTN('그만두기',()=>{lis.stop=true},1)):
      [NOTE(un.length?'앱이 이 폰 안에서 노래를 직접 듣고 빠르기, 분위기, 밝기, 흐름을 재요. 밖으로는 아무것도 안 보내요. 한 곡에 몇 초 걸려요.':'모든 노래를 다 들었어요. 결과는 노래마다 편집에서 볼 수 있어요.'),
        un.length?h('div',{class:'tools'},BTN(un.length===l.songs.length?'앱이 대신 듣기':'안 들은 '+un.length+'곡 듣기',()=>listenAll(l))):null]):null,
    l.songs.length?SEC('AI 분석'):null,
    l.songs.length?(mus.ana===l.id?h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:'AI가 플리를 살펴보는 중…'}),BTN('그만두기',()=>{if(ctrl)ctrl.abort();mus.ana=null;renderPane()},1)):
      l.ana?[h('div',{class:'ana',text:l.ana.text}),h('p',{class:'note',text:when(l.ana.at)+'에 분석했어요'}),h('div',{class:'tools'},BTN('다시 분석',()=>plAnalyze(l),1))]:
      [NOTE('노래 제목, 앱이 들은 분위기, 가사와 메모, 이 대화 내용을 같이 보고 플리를 풀어 줘요.'+(un.length?' 앱이 먼저 들으면 더 정확해요.':'')),h('div',{class:'tools'},BTN('AI 분석',()=>plAnalyze(l)))]):null,
    SEC('카세트 꾸미기'),
    SEG('몸체',[['black','검정'],['clear','투명'],['cream','크림'],['smoke','회색']],k.sh,v=>{k.sh=v}),
    h('div',{class:'f'},h('span',{text:'띠 색'}),h('div',{class:'cs-sw'},LOOK_BD.map((c,i)=>h('button',{type:'button',style:'--c:'+c,'aria-label':BD_NAME[i],'aria-pressed':String(k.bd===c),onclick:()=>{k.bd=c;save();renderPane()}})))),
    SEG('띠 모양',[[0,'블록'],[1,'무지개'],[2,'아래 띠'],[3,'두 줄'],[4,'검은 띠'],[5,'줄무늬']],k.st,v=>{k.st=v}),
    SEG('글씨',[[0,'펜'],[1,'마커']],k.hw,v=>{k.hw=v}),
    SEG('그림',[[0,'없음'],[1,'하트'],[2,'별'],[3,'재생']],k.dd,v=>{k.dd=v}),
    SEG('면',[['A','A면'],['B','B면']],k.side,v=>{k.side=v}),
    h('div',{class:'tools'},BTN('무작위로',()=>{l.look=fixLook({});save();renderPane()},1)),
    SEC('플리 정보'),
    fld('플리 이름',l,'name',{after:()=>{$('#dt').textContent=l.name||'플리'}}),
    ...charPick(l),
    h('div',{class:'tools'},BTN('플리 지우기',async()=>{if(!confirm('「'+l.name+'」 플리와 노래 '+l.songs.length+'곡을 지울까요? 되돌릴 수 없어요.'))return;
      const ch=listChat(l);if(mp.list===l.id)mpStop();if(ch)PL(ch).lists.splice(PL(ch).lists.indexOf(l),1);for(const s of l.songs)snd.del(s.fid);save();view.edit=null;view.sub=null;renderPane();toast('플리를 지웠어요')},1))]};
}
function addView(l){
  if(mus.busy)return{title:'노래 추가',body:[h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:'노래를 넣는 중… '+mus.busy}))]};
  return{title:'노래 추가',body:[
    h('div',{class:'list'},h('div',{class:'it'},
      h('button',{class:'main',type:'button',onclick:()=>pickFiles('audio/*,.mp3,.m4a,.aac,.flac,.wav',fs=>addFiles(l,fs))},
        h('span',{class:'axi music'},mico('file')),h('span',{class:'tx'},h('b',{text:'파일에서 불러오기'}),h('small',{text:'MP3 같은 노래 파일, 여러 개도 한 번에'}))))),
    NOTE('벅스에서 산 노래는 먼저 아이폰 파일 앱에 받아 두면 여기서 골라 넣을 수 있어요. 노래 속에 제목·가수·앨범 사진이 있으면 같이 읽어 와요.')]};
}
function pickFiles(accept,cb){const i=$('#fi');i.accept=accept;i.multiple=true;i.value='';i.onchange=()=>{const fs=[...i.files];i.multiple=false;i.value='';if(fs.length)cb(fs)};i.click()}
async function addFiles(l,files){
  let ok=0;mus.busy='0/'+files.length;renderPane();
  for(const f of files){
    try{
      if(f.size>300*1024*1024)throw fail('「'+f.name.slice(0,24)+'」은 너무 커요');
      const buf=await f.arrayBuffer(),t=id3(new Uint8Array(buf)),nm=baseName(f),dash=nm.split(/\s+-\s+/);
      let cover='';if(t.pic&&t.pic.data.length>64){try{cover=await shrink(await readURL(new Blob([t.pic.data],{type:t.pic.mime})),200)}catch(e){}}
      const type=audType(f),{fid,k}=await sndSave(buf,type);
      l.songs.push(fixSong({title:t.title||(dash.length>1?dash.slice(1).join(' - '):nm),artist:t.artist||(dash.length>1?dash[0]:''),fid,k,type,cover}));ok++;
    }catch(e){toast(e&&e.name==='QuotaExceededError'?'기기 저장 공간이 모자라요':e&&e.ok?e.message:'「'+f.name.slice(0,24)+'」을 넣지 못했어요',3000);if(e&&e.name==='QuotaExceededError')break}
    mus.busy=(files.indexOf(f)+1)+'/'+files.length;if(view.sub==='add'&&dlg.open)renderPane();
  }
  mus.busy=null;if(mp.list===l.id)mpSync(l);save();
  if(view.edit===l.id&&view.sub==='add')view.sub=null;renderPane();if(ok)toast(ok+'곡을 넣었어요');
}
/* 앱이 들은 결과를 보여 줘요 */
function featView(f){
  const bars=h('div',{class:'ft-curve','aria-hidden':'true'},f.curve.map(v=>h('span',{style:'height:'+(14+v*9.5)+'%'})));
  const row=(k,v)=>h('div',{class:'ft-r'},h('span',{text:k}),h('b',{text:v}));
  return h('div',{class:'ft'},
    row('빠르기','약 '+f.bpm+' BPM · '+tempoKO(f.bpm)),
    row('조성',f.key+(f.mode==='minor'?' 단조':' 장조')+(f.conf<.04?' (애매해요)':'')+' · '+(f.mode==='minor'?'어둡고 쓸쓸한 쪽':'밝고 따뜻한 쪽')),
    row('에너지',f.energy+'/100 · '+(f.energy<35?'잔잔해요':f.energy<65?'중간이에요':'힘차요')),
    row('음색',f.bright+'/100 · '+(f.bright<35?'포근하고 부드러워요':f.bright<65?'중간이에요':'선명하고 쨍해요')),
    row('흐름',SHAPE_KO[curveShape(f.curve)]),bars);
}
function songEd(l,s){
  const i=l.songs.indexOf(s),move=d=>{const j=i+d;if(j<0||j>=l.songs.length)return;l.songs.splice(i,1);l.songs.splice(j,0,s);mpSync(l);save();renderPane()};
  const lis=mus.lis&&mus.lis.id===l.id?mus.lis:null;
  return{title:s.title,body:[
    h('div',{class:'plh'},plCover(s,76),h('span',{class:'tx'},h('b',{text:s.title}),h('small',{text:[s.artist,s.dur?mmss(s.dur):''].filter(Boolean).join(' · ')||l.name}))),
    fld('노래 이름',s,'title',{after:()=>{$('#dt').textContent=s.title||'노래';if(mp.cur===s){drawMini();mpMeta()}}}),
    fld('가수',s,'artist',{after:()=>{if(mp.cur===s){drawMini();mpMeta()}}}),
    h('div',{class:'tools'},
      BTN('표지 바꾸기',()=>pickFile('image/*',async f=>{try{s.cover=await shrink(await readURL(f),200);save();renderPane();if(mp.cur===s){drawMini();mpMeta()}}catch(e){toast('사진을 읽지 못했어요')}}),1),
      s.cover?BTN('표지 지우기',()=>{s.cover='';save();renderPane();if(mp.cur===s)drawMini()},1):null),
    SEC('앱이 들은 느낌'),
    lis?h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:'노래를 듣는 중…'})):
      s.feat?[featView(s.feat),NOTE('앱이 소리를 재서 짐작한 거라 조금 틀릴 수 있어요.'),h('div',{class:'tools'},BTN('다시 듣기',()=>listenAll(l,[s]),1))]:
      [NOTE('앱이 이 폰 안에서 노래를 듣고 빠르기와 분위기를 재요.'),h('div',{class:'tools'},BTN('앱이 대신 듣기',()=>listenAll(l,[s])))],
    SEC('가사 · 메모'),
    fld('가사',s,'lyrics',{multi:1,rows:7,ph:'가사를 붙여 넣어 두면 AI 분석이 내용까지 읽어요'}),
    fld('메모',s,'memo',{multi:1,rows:3,ph:'예: 피피가 혼자 걷는 밤에 어울려요. 2절이 특히 좋아요.'}),
    SEC('순서 · 삭제'),
    h('div',{class:'tools'},i>0?BTN('위로',()=>move(-1),1):null,i<l.songs.length-1?BTN('아래로',()=>move(1),1):null,
      BTN('노래 지우기',()=>{if(!confirm('「'+s.title+'」을 플리에서 지울까요? 노래 파일도 같이 지워져요.'))return;
        const playing=mp.cur===s;l.songs.splice(i,1);snd.del(s.fid);if(playing)mpStop();else mpSync(l);save();view.sub=null;renderPane()},1))]};
}
/* 재생기 화면 */
function playerView(l){
  if(!l.songs.length)return{title:l.name,body:[NOTE('플리에 노래가 없어요.'),h('div',{class:'tools'},BTN('노래 추가',()=>{view.sub='add';renderPane()}))]};
  const mine=mp.list===l.id&&mp.i>=0,i=mine?mp.i:0,s=l.songs[i],p=P();
  const a=mp.a,dur=mine&&a&&Number.isFinite(a.duration)&&a.duration?a.duration:s.dur,t=mine&&a?a.currentTime:0,pc=dur?t/dur*100:0;
  const r=h('input',{type:'range',min:0,max:1000,step:1,'aria-label':'재생 위치',style:'--p:'+pc+'%'});r.value=Math.round(pc*10);
  const cur=h('span',{text:mmss(t)}),tot=h('span',{text:mmss(dur)});
  r.oninput=()=>{mp.seek=true;const d=mine&&a&&a.duration||s.dur;cur.textContent=mmss(r.value/1000*d);r.style.setProperty('--p',r.value/10+'%')};
  r.onchange=()=>{mp.seek=false;if(mp.list===l.id&&mp.url&&mp.a.duration)mp.a.currentTime=r.value/1000*mp.a.duration;else{mpPlay(l,i)}};
  const ib=(n,label,f,cls)=>{const b=h('button',{class:'ib'+(cls?' '+cls:''),type:'button','aria-label':label,title:label,onclick:f});b.innerHTML=MI[n];return b};
  const on=mine&&(mpOn()||mp.busy);
  const play=h('button',{class:'btn mpp',type:'button','aria-label':on?'일시 정지':'재생',onclick:()=>{if(mp.list===l.id&&mp.i>=0)mpToggle();else mpPlay(l,i)}});play.innerHTML=on?MI.pause:MI.play;
  const repL={off:'반복 안 함',all:'전체 반복',one:'한 곡 반복'}[p.rep];
  const el=h('div',{class:'mpl'},
    h('div',{class:'mpc'},plCover(s.cover?s:l)),
    h('b',{class:'mpt',text:s.title}),h('span',{class:'mpa',text:s.artist||plWho(l)||l.name}),
    h('div',{class:'f mpr'},r,h('div',{class:'mptm'},cur,tot)),
    h('div',{class:'mpk'},
      ib(p.rep==='one'?'rep1':'rep',repL,()=>{p.rep=REP[(REP.indexOf(p.rep)+1)%3];mp.left=p.repN;save();toast({off:'반복 안 함',all:'플리 전체 반복',one:p.repN?'한 곡 '+p.repN+'번 듣고 다음 곡':'한 곡 계속 반복'}[p.rep]);renderPane()},'sm'+(p.rep==='off'?' dim':'')),
      ib('prev','이전 곡',()=>{if(mp.list===l.id)mpPrev();else mpPlay(l,Math.max(0,i-1))}),
      play,
      ib('next','다음 곡',()=>{if(mp.list===l.id)mpGo(1);else mpPlay(l,(i+1)%l.songs.length)}),
      ib('shuf',p.shuf?'셔플 켜짐':'셔플 꺼짐',()=>{p.shuf=!p.shuf;if(mp.list===l.id)mpOrder(l,mp.i);save();toast(p.shuf?'셔플을 켰어요':'셔플을 껐어요');renderPane()},'sm'+(p.shuf?'':' dim'))),
    h('div',{class:'tools mpq'},BTN('다음 곡 목록',()=>{view.sub='queue';renderPane()},1),BTN('플리 보기',()=>{view.sub=null;renderPane()},1)));
  mp.ui={el,r,cur,tot,play,list:l.id,i};
  return{title:l.name,body:[el]};
}
/* 다음 곡 목록 + 반복 설정 */
function queueView(l){
  const p=P(),mine=mp.list===l.id&&mp.order.length===l.songs.length;
  const up=mine?[...mp.order.slice(mp.pos+1),...(p.rep==='all'?mp.order.slice(0,mp.pos):[])]:l.songs.map((_,i)=>i);
  const now=mine?l.songs[mp.i]:null;
  return{title:'다음 곡 목록',body:[
    SEG('반복',[['off','안 함'],['all','전체'],['one','한 곡']],p.rep,v=>{p.rep=v;mp.left=p.repN}),
    p.rep==='one'?SEG('한 곡 반복 횟수',[[0,'계속'],[2,'2번'],[3,'3번'],[5,'5번']],p.repN,v=>{p.repN=v;mp.left=v}):null,
    p.rep==='one'&&p.repN?NOTE(p.repN+'번 다 들으면 다음 곡으로 넘어가요.'):p.rep==='off'?NOTE('마지막 곡이 끝나면 멈춰요.'):p.rep==='all'?NOTE('마지막 곡이 끝나면 처음부터 다시 들어요.'):NOTE('지금 곡만 계속 들어요.'),
    SWROW('셔플','순서를 섞어서 들어요',p.shuf,v=>{p.shuf=v;if(mp.list===l.id&&mp.i>=0)mpOrder(l,mp.i);save();renderPane()}),
    now?SEC('지금 듣는 곡'):null,
    now?h('div',{class:'list'},h('div',{class:'it on'},h('button',{class:'main',type:'button',onclick:()=>{view.sub='play';renderPane()}},plCover(now,44),h('span',{class:'tx'},h('b',{text:now.title}),h('small',{text:now.artist||' '}))))):null,
    SEC(mine?'다음에 나올 곡':'이 플리 노래'),
    up.length?h('div',{class:'list'},up.map(i=>{const s=l.songs[i];return h('div',{class:'it'},
      h('button',{class:'main',type:'button',onclick:()=>{if(mine){mp.pos=mp.order.indexOf(i)}mpPlay(l,i);view.sub='play';renderPane()}},plCover(s,40),
        h('span',{class:'tx'},h('b',{text:s.title}),h('small',{text:[s.artist,s.dur?mmss(s.dur):''].filter(Boolean).join(' · ')||' '}))))})):NOTE(p.rep==='off'?'이 곡이 마지막이에요.':'다음 곡이 없어요.')]};
}

/* ---------- 앱이 대신 듣기: 폰 안에서 소리를 재요 (밖으로 안 보내요) ---------- */
const FFT={};
function fftT(n){if(FFT[n])return FFT[n];const lg=Math.log2(n),rev=new Uint32Array(n),cs=new Float32Array(n/2),sn=new Float32Array(n/2),win=new Float32Array(n);
  for(let i=0;i<n;i++){let r=0,x=i;for(let b=0;b<lg;b++){r=r<<1|x&1;x>>=1}rev[i]=r;win[i]=.5-.5*Math.cos(2*Math.PI*i/(n-1))}
  for(let i=0;i<n/2;i++){cs[i]=Math.cos(2*Math.PI*i/n);sn[i]=-Math.sin(2*Math.PI*i/n)}
  return FFT[n]={rev,cs,sn,win,re:new Float32Array(n),im:new Float32Array(n)}}
function spec(x,off,n,out){
  const{rev,cs,sn,win,re,im}=fftT(n);
  for(let i=0;i<n;i++){re[rev[i]]=(x[off+i]||0)*win[i];im[i]=0}
  for(let size=2;size<=n;size<<=1){const half=size>>1,st=n/size;
    for(let i=0;i<n;i+=size)for(let j=0,k=0;j<half;j++,k+=st){const a=i+j,b=a+half,wr=cs[k],wi=sn[k],tr=re[b]*wr-im[b]*wi,ti=re[b]*wi+im[b]*wr;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}
  for(let i=0;i<n/2;i++)out[i]=Math.sqrt(re[i]*re[i]+im[i]*im[i]);
}
const tick=()=>new Promise(r=>setTimeout(r,0));
const KMAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KMIN=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const tempoKO=b=>b<80?'느려요':b<110?'보통이에요':b<140?'빨라요':'아주 빨라요';
const SHAPE_KO={flat:'처음부터 끝까지 비슷해요',builds:'뒤로 갈수록 커져요',fades:'뒤로 갈수록 잦아들어요',peak:'가운데서 가장 커져요',waves:'커졌다 작아졌다 해요'};
const SHAPE_EN={flat:'stays even throughout',builds:'builds toward the end',fades:'fades toward the end',peak:'peaks in the middle',waves:'rises and falls'};
function curveShape(c){if(!c||c.length<10)return'flat';const av=a=>a.reduce((x,y)=>x+y,0)/a.length,a=av(c.slice(0,3)),m=av(c.slice(3,7)),z=av(c.slice(7));
  if(Math.max(...c)-Math.min(...c)<2)return'flat';if(z-a>2.2)return'builds';if(a-z>2.2)return'fades';if(m-Math.max(a,z)>1.5)return'peak';return'waves'}
/* x: 모노 소리(R Hz). 빠르기·조성·에너지·밝기·흐름을 재요 */
async function feats(x,R){
  const F=2048,nf=Math.floor(x.length/F);if(nf<20)throw fail('노래가 너무 짧아요');
  const db=new Float32Array(nf);
  for(let k=0;k<nf;k++){let s=0;for(let i=k*F,e=i+F;i<e;i++)s+=x[i]*x[i];db[k]=10*Math.log10(s/F+1e-12)}
  const live=[...db].filter(v=>v>-60).sort((a,b)=>a-b);if(live.length<10)throw fail('소리가 거의 없어요');
  const pct=p=>live[Math.min(live.length-1,Math.floor(p*live.length))];
  const mean=10*Math.log10(live.reduce((a,v)=>a+Math.pow(10,v/10),0)/live.length);
  const energy=Math.round(Math.max(0,Math.min(100,(mean+30)/22*100))),dyn=Math.round(pct(.95)-pct(.1));
  const seg=[...Array(10)].map((_,j)=>{const a=Math.floor(j*nf/10),b=Math.max(a+1,Math.floor((j+1)*nf/10));let s=0;for(let k=a;k<b;k++)s+=Math.pow(10,db[k]/10);return 10*Math.log10(s/(b-a)+1e-12)});
  const lo=Math.min(...seg),hi=Math.max(...seg),curve=hi-lo<3?seg.map(()=>5):seg.map(v=>Math.round((v-lo)/(hi-lo)*9));
  /* 빠르기 + 밝기: 짧은 조각마다 소리 세기 변화(소리가 '탁' 생기는 순간)를 모아요 */
  const N=1024,H=256,lim=Math.min(x.length,Math.floor(R*240)),fr=Math.max(0,Math.floor((lim-N)/H));
  const m=new Float32Array(N/2),prev=new Float32Array(N/2),flux=new Float32Array(fr);let cw=0,cs=0;
  for(let k=0;k<fr;k++){spec(x,k*H,N,m);let f=0,sm=0,sf=0;
    for(let i=1;i<N/2;i++){const v=Math.log(1+100*m[i]),d=v-prev[i];if(d>0)f+=d;prev[i]=v;sm+=m[i];sf+=m[i]*i}
    flux[k]=f;if(sm>1e-3){cs+=sf/sm*sm;cw+=sm}
    if(k%1500===1499)await tick()}
  const cHz=cw?cs/cw*R/N:1500,bright=Math.round(Math.max(0,Math.min(100,(cHz-500)/2000*100)));
  const fps=R/H,on=new Float32Array(fr);
  for(let k=0;k<fr;k++){let s=0,n=0;for(let j=Math.max(0,k-8);j<=Math.min(fr-1,k+8);j++){s+=flux[j];n++}on[k]=Math.max(0,flux[k]-s/n)}
  let best=0,bl=0;const ac=[];
  const L0=Math.floor(fps*60/200),L1=Math.ceil(fps*60/55);
  for(let L=L0;L<=L1;L++){let s=0;for(let k=L;k<fr;k++)s+=on[k]*on[k-L];s/=Math.max(1,fr-L);const bpm=60*fps/L,w=Math.exp(-.5*Math.pow(Math.log2(bpm/115)/.9,2));ac[L]=s;const v=s*w;if(v>best){best=v;bl=L}}
  let lag=bl;if(bl>L0&&bl<L1){const a=ac[bl-1],b=ac[bl],c=ac[bl+1],d=a-2*b+c;if(d<0)lag=bl+.5*(a-c)/d}
  const bpm=Math.round(lag?60*fps/lag:0);
  await tick();
  /* 조성: 음 높이 12칸에 소리를 모아서 장조·단조 모양과 맞춰 봐요 */
  const N2=4096,m2=new Float32Array(N2/2),pcs=new Int8Array(N2/2).fill(-1),chroma=new Float64Array(12);
  for(let i=1;i<N2/2;i++){const f=i*R/N2;if(f>=80&&f<=2000)pcs[i]=((Math.round(12*Math.log2(f/440))+69)%12+12)%12}
  const fr2=Math.floor((x.length-N2)/N2);
  for(let k=0;k<fr2;k++){spec(x,k*N2,N2,m2);const c=new Float64Array(12);let mx=0;for(let i=1;i<N2/2;i++)if(pcs[i]>=0)c[pcs[i]]+=m2[i];for(let j=0;j<12;j++)mx=Math.max(mx,c[j]);if(mx>1e-4)for(let j=0;j<12;j++)chroma[j]+=c[j]/mx;if(k%300===299)await tick()}
  const corr=(p,t)=>{const r=[...Array(12)].map((_,j)=>p[(j-t+12)%12]),ma=r.reduce((a,b)=>a+b)/12,mb=chroma.reduce((a,b)=>a+b)/12;let n=0,da=0,dbb=0;for(let j=0;j<12;j++){const u=r[j]-ma,v=chroma[j]-mb;n+=u*v;da+=u*u;dbb+=v*v}return n/Math.sqrt(da*dbb||1)};
  const sc=[];for(let t=0;t<12;t++){sc.push({t,mode:'major',v:corr(KMAJ,t)});sc.push({t,mode:'minor',v:corr(KMIN,t)})}
  sc.sort((a,b)=>b.v-a.v);
  return{v:1,bpm,key:KEYN[sc[0].t],mode:sc[0].mode,conf:Math.round((sc[0].v-sc[1].v)*100)/100,energy,dyn,bright,curve};
}
async function listen(s){
  const b=await sndLoad(s);if(!b)throw fail('이 기기에 노래 파일이 없어요');
  const buf=await b.arrayBuffer(),OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OAC)throw fail('이 기기에선 들을 수 없어요');
  let ab=null;
  for(const sr of[22050,44100]){try{const c=new OAC(1,sr,sr);ab=await new Promise((res,rej)=>{const p=c.decodeAudioData(buf.slice(0),res,rej);if(p&&p.then)p.then(res,rej)});if(ab)break}catch(e){}}
  if(!ab)throw fail('「'+s.title.slice(0,20)+'」을 읽지 못했어요');
  if(!s.dur&&ab.duration)s.dur=ab.duration;
  const sr=ab.sampleRate,f=Math.max(1,Math.round(sr/11025)),R=sr/f,n=Math.min(Math.floor(ab.length/f),Math.floor(R*360));
  const x=new Float32Array(n),chs=[...Array(ab.numberOfChannels).keys()].map(i=>ab.getChannelData(i)),dv=f*chs.length;
  for(let i=0;i<n;i++){let v=0;for(const c of chs)for(let j=0,o=i*f;j<f;j++)v+=c[o+j];x[i]=v/dv}
  ab=null;await tick();
  return feats(x,R);
}
async function listenAll(l,only){
  if(mus.lis){toast('지금 다른 노래를 듣는 중이에요');return}
  const list=only||l.songs.filter(s=>!s.feat);if(!list.length)return;
  const st=mus.lis={id:l.id,n:0,all:list.length,title:'',stop:false};renderPane();let ok=0;
  for(const s of list){if(st.stop)break;st.n++;st.title=s.title;if(dlg.open&&view.tab==='music')renderPane();
    try{s.feat=await listen(s);ok++}catch(e){toast(e&&e.ok?e.message:'「'+s.title.slice(0,20)+'」을 듣지 못했어요',3000)}}
  mus.lis=null;save();if(dlg.open&&view.tab==='music')renderPane();if(ok)toast(ok+'곡을 들었어요');
}
const featEN=f=>'tempo about '+f.bpm+' BPM ('+(f.bpm<80?'slow':f.bpm<110?'moderate':f.bpm<140?'upbeat':'fast')+'); key estimate '+f.key+' '+f.mode+(f.conf<.04?' (uncertain)':'')+
  '; energy '+f.energy+'/100; brightness '+f.bright+'/100 ('+(f.bright<35?'warm, soft':f.bright<65?'neutral':'bright, sharp')+'); dynamic range '+f.dyn+' dB; loudness over the song '+SHAPE_EN[curveShape(f.curve)]+' (ten parts, 0–9: '+f.curve.join(' ')+')';

/* ---------- AI 분석: 제목·앱이 들은 분위기·가사·메모·이 대화를 같이 봐요 ---------- */
async function plAnalyze(l){
  const ch=listChat(l)||chat();
  if(!apiOk()){openMenu('api');toast('API 키, 모델, 주소를 확인해 주세요');return}
  if(ctrl){toast('지금 다른 답을 받는 중이에요');return}
  mus.ana=l.id;renderPane();
  const c=(l.charId&&S.chars.find(x=>x.id===l.charId))||(ch&&charOf(ch)),who=plWho(l);
  const sys=['You are a thoughtful music companion inside a private roleplay chat app. The user made a playlist for a character in their story and wants you to read it.',
    'You cannot hear audio. For each song you get the title and artist, and may also get measurements the app took from the audio file on the user\'s phone (tempo, key, energy, brightness, how loudness moves through the song; these are automatic estimates and can be wrong), lyrics the user pasted, and the user\'s own notes. You also get the character sheet and the recent roleplay conversation.',
    'Read the playlist as a whole: its mood and emotional arc, and what it says about the character and about this story and relationship as it stands in the conversation. Then give each song one or two sentences. Ground every point in what you were given; when you only have a title to go on, say so briefly instead of guessing. Do not quote more than a few words of any lyrics.',
    'Write in Korean, in warm, plain, conversational words, with no headings or markdown symbols. Shape: two or three sentences on the whole playlist; then one short paragraph per song, starting with the song title; then one closing sentence on how the playlist fits the story so far.'].join('\n\n');
  const songs=l.songs.map((s,i)=>(i+1)+'. "'+s.title+'"'+(s.artist?' by '+s.artist:'')+(s.dur?' ('+mmss(s.dur)+')':'')+
    '\n   Audio (app estimate): '+(s.feat?featEN(s.feat):'not measured')+
    (s.memo.trim()?'\n   User note: '+s.memo.trim().slice(0,600):'')+
    (s.lyrics.trim()?'\n   Lyrics:\n'+s.lyrics.trim().slice(0,2500).split('\n').map(x=>'     '+x).join('\n'):'')).join('\n\n');
  const user=['[Playlist] '+l.name+(who?' — for '+who:''),
    c?'[Character: '+c.name+']\n'+[c.desc,c.personality].map(x=>str(x).trim()).filter(Boolean).join('\n').slice(0,1800):'',
    '[Songs]\n'+songs,
    ch&&ch.msgs.some(m=>txt(m).trim())?'[Recent roleplay conversation — '+uname()+' is the user\'s character]\n'+transcript(ch,6000):'',
    'Write the reading now.'].filter(Boolean).join('\n\n');
  try{
    const out=(await aiText([{role:'system',content:sys},{role:'user',content:user}],Math.max(preset().max,1600))).trim();
    if(mus.ana!==l.id)return;if(!out)throw fail('AI가 빈 답을 보냈어요');
    l.ana={text:out,at:Date.now()};save();
  }catch(e){if(mus.ana===l.id&&e.name!=='AbortError')toast(e.ok?e.message:'연결하지 못했어요. 네트워크나 API 설정을 확인해 주세요.',3500)}
  if(mus.ana===l.id)mus.ana=null;
  if(dlg.open&&view.tab==='music')renderPane();
}
/* 플리를 켜 두면 대화 AI에게 같이 보내요 */
function plText(ch){
  const p=PL(ch);if(!p||!p.on)return '';const ls=p.lists.filter(l=>l.songs.length);if(!ls.length)return '';
  const parts=ls.map(l=>{const w=plWho(l);
    return 'Playlist "'+l.name+'"'+(w?' (for '+w+')':'')+':\n'+l.songs.slice(0,40).map(s=>'• "'+s.title+'"'+(s.artist?' by '+s.artist:'')+
      (s.feat?' — '+s.feat.bpm+' BPM, '+s.feat.mode+', energy '+s.feat.energy+'/100':'')+(s.memo.trim()?' — note: '+s.memo.trim().slice(0,160):'')).join('\n')+
      (l.ana?'\nReading of this playlist: '+l.ana.text.slice(0,700):'')}).join('\n\n');
  const s=mp.list&&ls.some(l=>l.id===mp.list)&&mpOn()?mpSong():null;
  return['[Playlist — music the user chose for this story. Let it quietly color mood and atmosphere when it fits. Do not recite lyrics or list songs unless asked.]',parts.slice(0,4000),
    s?'Now playing while the user reads: "'+s.title+'"'+(s.artist?' by '+s.artist:'')+'.':''].filter(Boolean).join('\n');
}

function paneTheme(){
  const car=UI.Carousel({label:'배경 테마',items:THEMES.map((t,i)=>({id:t.id,name:t.name,au:t.au,desc:t.desc,kicker:'피피 문고 · 제'+(i+1)+'권',cls:'book scene-'+t.id})),
    index:Math.max(0,THEMES.findIndex(t=>t.id===S.theme)),
    onChange:(i,it)=>{S.theme=it.id;applyTheme();saveSoon()}});
  const fs=h('input',{type:'range',min:13,max:20,step:1,'aria-label':'글자 크기'});fs.value=S.font;
  const fv=h('b',{text:S.font+'px'});
  fs.oninput=()=>{S.font=+fs.value;fv.textContent=S.font+'px';applyTheme();saveSoon()};
  const css=h('textarea',{rows:8,spellcheck:'false',placeholder:':root { --blur: 30px; --r-lg: 10px; }\n.ai { border-radius: 4px; }'});css.value=S.css;
  css.oninput=()=>{S.css=css.value;applyTheme();saveSoon()};
  return{body:[
    h('p',{class:'sec',text:'배경 테마'}),car.el,
    h('p',{class:'sec',text:'질감'}),
    h('div',{class:'texs',role:'group','aria-label':'질감'},TEX.map(x=>h('button',{type:'button',class:'texb','aria-pressed':String(S.ui.tex===x.id),
      onclick:()=>{if(S.ui.tex===x.id)return;S.ui.tex=x.id;applyTheme(true);save();renderPane()}},(()=>{const s=h('span',{class:'txs '+x.id,'aria-hidden':'true'});s.innerHTML=TEXI[x.id];return s})(),x.name,h('small',{text:x.desc})))),
    h('p',{class:'note',text:'빛은 테마마다 따로 들어 있어요. 아이폰 설정의 "동작 줄이기"를 켜 두면 빛이 움직이지 않아요.'}),
    h('p',{class:'sec',text:'롤플 글 표시'}),
    h('p',{class:'note',text:'AI 답변 속 "대사"는 테마 강조색, *행동*은 흐린 기울임, \'속마음\'(작은따옴표)은 보랏빛 띠로 보여요. AI가 속마음을 작은따옴표로 쓰게 하려면 프롬프트에 한 줄 적어 주세요.'}),
    h('p',{class:'sec',text:'글자 · 고급'}),
    h('label',{class:'f'},h('span',{},'글자 크기 · ',fv),fs),
    h('label',{class:'f'},h('span',{text:'내 CSS (고급)'}),css),
    h('p',{class:'note',text:'색·투명도·블러·곡률·빛 세기는 디자인 토큰(--glass-tint, --blur, --r-lg, --aurora-op 등)으로 나뉘어 있어서 :root { } 안에 한 줄만 써도 바뀌어요. 화면이 이상해지면 이 칸을 비우면 원래대로 돌아와요.'})]};
}

/* 연결 확인 = 서비스에서 모델 목록 받아오기 (돈 안 드는 요청이라 키가 맞는지 바로 알 수 있어요) */
let apiChk=null,mfilter='';
const listKey=()=>S.cfg.provider==='custom'?'s:'+srv().id:S.cfg.provider;
const junk=/(embed|whisper|tts|dall-e|image|audio|realtime|transcribe|moderation|search|babbage|davinci|sora|computer-use|live)/i;
async function checkApi(){
  const pv=S.cfg.provider,key=K();
  if(!key){apiChk={ok:false,t:'API 키를 먼저 넣어 주세요.'};return renderPane()}
  if(pv==='custom'&&!/^https:\/\//.test(BASE())){apiChk={ok:false,t:'API 주소는 https로 시작해야 해요.'};return renderPane()}
  apiChk={busy:true};renderPane();
  const lk=listKey(),c=new AbortController(),tm=setTimeout(()=>c.abort(),15000);
  try{
    const r=pv==='anthropic'
      ?await fetch('https://api.anthropic.com/v1/models?limit=100',{signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}})
      :await fetch(BASE()+'/models',{signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{authorization:'Bearer '+key}});
    if(!r.ok){apiChk={ok:false,t:r.status==404&&pv==='custom'?'이 서버는 모델 목록을 주지 않아요. 채팅은 될 수도 있으니 한 번 보내 봐요.':errMsg(r.status)}}
    else{
      const j=await r.json();let ids=(Array.isArray(j.data)?j.data:[]).map(x=>x&&x.id).filter(x=>typeof x==='string');
      if(pv==='openai')ids=ids.filter(x=>/^(gpt|o\d|chat)/.test(x)&&!junk.test(x)).sort((x,y)=>y.localeCompare(x));
      else if(pv==='custom')ids.sort((x,y)=>x.localeCompare(y));
      ids=[...new Set(ids)];
      S.cfg.lists[lk]=ids.slice(0,400);save();
      const m=MDL();
      apiChk={ok:true,t:'연결됐어요! 모델 '+ids.length+'개를 불러왔어요.'+(m&&ids.length&&!ids.includes(m)?' 그런데 지금 모델 「'+m+'」은 목록에 없어요. 이름을 확인해 주세요.':'')};
    }
  }catch(e){apiChk={ok:false,t:e.name==='AbortError'?'응답이 너무 늦어요. 주소나 네트워크를 확인해 주세요.':'연결하지 못했어요. 주소나 네트워크, CORS 허용 여부를 확인해 주세요.'}}
  clearTimeout(tm);if(S&&view.tab==='api')renderPane();
}
function thinkBox(c){
  const cur=EFF.findIndex(e=>e[0]===(c.effort||'medium')),o5=isOpus5(MDL());
  return h('div',{class:'thk'},
    SEC('생각하기'),
    h('div',{class:'f'},h('span',{text:'생각 깊이'}),
      h('div',{class:'eff',role:'radiogroup','aria-label':'생각 깊이'},EFF.map(([k,t],i)=>h('button',{type:'button',role:'radio','aria-checked':String(i===cur),class:'eff-b'+(i<=cur?' lit':''),style:'--n:'+i,
        onclick:()=>{c.effort=k;save();renderPane()}},h('i',{class:'eff-d'}),h('span',{text:t})))),
      h('small',{class:'hint',text:EFF[cur][2]})),
    o5?h('div',{class:'tgs'},UI.Toggle({icon:'spark',tone:'b',label:'생각 과정 보기',desc:'답 위에 접힌 \'생각 과정\' 칸이 생겨요 (요약본)',checked:!!c.think,onChange:v=>{c.think=v;save();renderPane()}})):null,
    NOTE(o5?'Opus 5.5는 답하기 전에 늘 생각해요. 깊이가 높을수록 설정을 더 잘 지키지만 느려지고 토큰을 더 써요. 생각할 자리를 위해 응답 길이 한도에 여유를 자동으로 더해요. 이 모델은 온도·top_p·top_k를 받지 않아서 프롬프트의 그 값들은 보내지 않아요.':
      '깊이가 높을수록 더 꼼꼼해지지만 느려지고 토큰을 더 써요.'));
}
function paneApi(){
  const c=S.cfg,pv=c.provider,names={anthropic:'Anthropic',openai:'OpenAI',custom:'직접 입력'},sv=srv();
  const setModel=v=>{if(pv==='custom')sv.model=v;else c.models[pv]=v};
  const key=h('input',{type:'password',autocomplete:'off',spellcheck:'false',placeholder:pv==='anthropic'?'sk-ant-...':'sk-...','aria-label':'API 키'});key.value=K();
  key.oninput=()=>{if(pv==='custom')sv.key=key.value;else c.keys[pv]=key.value;apiChk=null;saveSoon();sub()};
  const eye=h('button',{type:'button',text:'보기',onclick:()=>{const s=key.type==='password';key.type=s?'text':'password';eye.textContent=s?'숨기기':'보기'}});
  const mi=h('input',{type:'text',spellcheck:'false',autocapitalize:'off',autocomplete:'off',placeholder:'모델 이름','aria-label':'모델 이름'});mi.value=MDL();
  mi.oninput=()=>{setModel(mi.value);saveSoon();sub();drawChips()};
  /* 모델 버튼: 자주 쓰는 것 + 불러온 목록 (많으면 검색해서 골라요) */
  const got=c.lists[listKey()]||[],all=[...new Set([...PICKS[pv],...got])];
  const fi=all.length>12?h('input',{type:'search',placeholder:'모델 찾기 ('+all.length+'개)','aria-label':'모델 찾기',spellcheck:'false',autocapitalize:'off'}):null;
  if(fi){fi.value=mfilter;fi.oninput=()=>{mfilter=fi.value;drawChips()}}
  const chips=h('div',{class:'chips sm'});
  function drawChips(){
    const f=mfilter.trim().toLowerCase(),cur=MDL();
    const show=(f?all.filter(x=>x.toLowerCase().includes(f)):all).slice(0,f?40:12);
    chips.replaceChildren(...show.map(x=>h('button',{type:'button',class:'chip'+(x===cur?' on':''),text:x,onclick:()=>{setModel(x);mi.value=x;save();sub();drawChips()}})));
    if(!show.length&&all.length)chips.append(h('i',{class:'chip',text:'찾는 모델이 없어요'}));
  }
  drawChips();
  const srvBox=pv!=='custom'?null:[
    h('div',{class:'f'},h('span',{text:'서버'}),h('div',{class:'chips sm'},
      ...c.servers.map(x=>h('button',{type:'button',class:'chip'+(x.id===sv.id?' on':''),text:x.name||'서버',onclick:()=>{c.server=x.id;apiChk=null;mfilter='';save();sub();renderPane()}})),
      h('button',{type:'button',class:'chip add',text:'+ 서버 추가',onclick:()=>{const n={id:uid(),name:'서버 '+(c.servers.length+1),base:'',key:'',model:''};c.servers.push(n);c.server=n.id;apiChk=null;mfilter='';save();sub();renderPane()}}))),
    fld('서버 이름',sv,'name',{ph:'예: OpenRouter'}),
    fld('API 주소 (OpenAI 호환)',sv,'base',{ph:'https://.../v1',after:()=>{apiChk=null;sub()}}),
  ];
  const st=apiChk&&(apiChk.busy?'확인하는 중…':apiChk.t);
  return{body:[
    h('div',{class:'f'},h('span',{text:'서비스'}),h('div',{class:'seg'},Object.keys(MODELS).map(p=>h('button',{type:'button','aria-pressed':String(pv===p),text:names[p],
      onclick:()=>{c.provider=p;apiChk=null;mfilter='';save();sub();renderPane()}})))),
    srvBox,
    h('div',{class:'f'},h('span',{text:'API 키'}),h('div',{class:'kr'},key,eye)),
    h('div',{class:'f'},h('span',{text:'모델'}),mi,fi,chips),
    h('div',{class:'tools'},
      BTN(apiChk&&apiChk.busy?'확인하는 중…':'연결 확인 · 모델 불러오기',()=>{if(!(apiChk&&apiChk.busy))checkApi()}),
      pv==='custom'&&c.servers.length>1?BTN('이 서버 지우기',()=>{if(!confirm('「'+(sv.name||'서버')+'」를 지울까요? 저장된 주소와 키도 같이 지워져요.'))return;
        c.servers=c.servers.filter(x=>x.id!==sv.id);delete c.lists['s:'+sv.id];c.server=c.servers[0].id;apiChk=null;save();sub();renderPane()},1):null),
    st?h('p',{class:'note'+(apiChk.ok===false?' bad':''),role:'status',text:st}):null,
    pv==='anthropic'?h('div',{class:'tgs'},
      UI.Toggle({icon:'spark',tone:'b',label:'프롬프트 캐싱',desc:'캐릭터 설정·지난 대화처럼 매번 똑같은 앞부분을 싸게 다시 읽어요',checked:c.cache!==false,onChange:v=>{c.cache=v;save();renderPane()}})):null,
    pv==='anthropic'&&isOpus(MDL())?thinkBox(c):null,
    pv==='anthropic'&&c.cache!==false?NOTE(lastUse?'지난 요청: 캐시에서 읽음 '+kfmt(lastUse.read)+' · 새로 저장 '+kfmt(lastUse.write)+' · 일반 '+kfmt(lastUse.inp)+' 토큰':'캐시는 5분 동안 유지돼요. 앞부분이 1,024토큰(모델에 따라 더)보다 짧으면 캐싱되지 않아요.'):null,
    NOTE('키, 캐릭터, 설정, 대화는 비밀번호로 암호화되어 이 기기의 브라우저에만 저장되고, 요청은 선택한 서비스로만 전송돼요.')]};
}

/* ---------- 설정: 잠금 · 비밀번호 · 백업 ---------- */
function paneSettings(){
  const np=h('input',{type:'password',autocomplete:'new-password',placeholder:'6자 이상'}),np2=h('input',{type:'password',autocomplete:'new-password'});
  return{body:[
    SEC('잠금'),
    h('div',{class:'tgs'},
      UI.Toggle({icon:'lock',tone:'c',label:'자동 잠금',desc:'5분 넘게 자리를 비우면 잠가요',checked:autoLock(),onChange:v=>ls.set('autolock',v?'1':'0')})),
    h('div',{class:'tools'},BTN('지금 잠그기',lock,1)),
    SEC('잠금 비밀번호 바꾸기'),
    h('label',{class:'f'},h('span',{text:'새 비밀번호'}),np),
    h('label',{class:'f'},h('span',{text:'새 비밀번호 확인'}),np2),
    h('div',{class:'tools'},BTN('비밀번호 바꾸기',async()=>{const n=np.value;if(n.length<6)return toast('6자 이상으로 정해 주세요');if(n!==np2.value)return toast('비밀번호 확인이 달라요');
      salt=crypto.getRandomValues(new Uint8Array(16));vk=await derive(n,salt);save();await q;np.value=np2.value='';toast('비밀번호를 바꿨어요')},1)),
    NOTE('잊으면 복구할 수 없어요. 바꾸기 전에 백업을 하나 만들어 두면 안전해요.'),
    SEC('백업'),
    ...paneBackup().body]};
}

$('#aux').innerHTML=AUXI.aux;$('#aux').onclick=()=>auxPop();
document.addEventListener('pointerdown',e=>{if(!$('#auxp').hidden&&!e.target.closest('#auxp,#aux'))auxPop(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#auxp').hidden)auxPop(false)});
$('#ob').onclick=()=>openMenu(S&&K()?'chars':'api');
$('#x').onclick=()=>dlg.close();
$('#back').onclick=()=>{if(view.sub)view.sub=null;else view.edit=null;renderPane()};
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{nav.set('home');if(S){sub();render();save()}});

/* ④ 상단 내비를 앱 기능에 연결 */
function goHome(){if(dlg.open)dlg.close();stick=true;const l=$('#log');l.scrollTo({top:l.scrollHeight,behavior:'smooth'});nav.set('home')}
function startNew(){if(!S)return;if(ctrl)ctrl.abort();const ch=chat();newChat(ch?ch.charId:null);if(dlg.open)dlg.close();toast('새 대화를 시작했어요')}
const nav=UI.Nav({label:'주 메뉴',active:'home',items:[
  {id:'home',label:'홈',icon:'home',onClick:goHome},
  {id:'api',label:'API',icon:'key',onClick:()=>openMenu('api')},
  {id:'presets',label:'프롬프트',icon:'sliders',onClick:()=>openMenu('presets')},
  {id:'theme',label:'테마',icon:'palette',onClick:()=>openMenu('theme')},
  {id:'menu',label:'메뉴',icon:'grid',onClick:()=>openMenu()},
  {id:'settings',label:'설정',icon:'gear',onClick:()=>openMenu('settings')},
  {sep:true},
  {id:'lock',label:'잠금',icon:'lock',onClick:lock}]});
$('#top').prepend(nav.el);
/* 떠 있는 상단·하단 높이만큼 대화 영역에 여백을 줘서 아무것도 가려지지 않게 */
function measure(){const r=document.documentElement.style;r.setProperty('--top',$('#top').offsetHeight+'px');r.setProperty('--bot',$('#bot').offsetHeight+'px');scroll()}
if('ResizeObserver' in window){const ro=new ResizeObserver(measure);ro.observe($('#top'));ro.observe($('#bot'))}else{measure();addEventListener('resize',measure)}

busy(false);applyTheme();showLock();

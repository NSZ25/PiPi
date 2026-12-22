const $=s=>document.querySelector(s);
const MODELS={anthropic:'claude-opus-5-5',openai:'gpt-5.6-sol',custom:''};
/* 자주 쓰는 Claude 모델 (버튼으로 골라요). 다른 모델은 '목록 불러오기'로 서비스에서 받아와요 */
const PICKS={anthropic:['claude-fable-5-2','claude-opus-5-5'],openai:[],custom:[]};
const THEMES=[
  {id:'faust',name:'파우스트',au:'괴테',desc:'인간은 노력하는 한 방황한다.',meta:'#2e4078'},
  {id:'miracles',name:'기적수업',au:'헬렌 슈크만',desc:'실재하는 것은 위협받을\u00a0수\u00a0없다. 실재하지 않는 것은 존재하지 않는다.',meta:'#8690a2'},
  {id:'dream',name:'한여름 밤의 꿈',au:'셰익스피어',desc:'사랑은 눈으로 보지 않고 마음으로 본다.',meta:'#8a63a3'},
  {id:'heights',name:'폭풍의 언덕',au:'에밀리 브론테',desc:'그의 영혼과 내 영혼이 무엇으로 만들어졌든, 둘은 같다.',meta:'#1c434a'},
  {id:'bead',name:'유리알 유희',au:'헤르만 헤세',desc:'모든 시작에는 마법이 깃들어 있다.',meta:'#c9b7ee'}];
/* 질감: 하나만 골라요. 털이 기본이에요. 없어진 질감(유리·푸딩)을 골라 둔 데이터도 털로 열려요 */
const TEX=[{id:'felt',name:'털',desc:'보송보송 펠트'},{id:'case',name:'사건 파일',desc:'낡은 종이와 도장'}];
/* 글꼴: 한글과 영어를 따로 골라요. 파일은 fonts/ 폴더에 있고 고른 것만 받아요 (@font-face는 css 맨 아래).
   my-…는 피피가 직접 넣은 글꼴 파일이고, 이 기기(IndexedDB 'font:my-…')에만 있어요 */
const FT_KO=[['','기본'],['gowunbatang','고운바탕'],['gowundodum','고운돋움'],['nanummyeongjo','나눔명조'],['songmyung','송명'],['diphylleia','산하엽'],['coding','나눔고딕코딩'],['gaegu','개구'],['himelody','하이멜로디']];
const FT_EN=[['','기본'],['same','한글과 같이'],['garamond','EB Garamond'],['cormorant','Cormorant'],['fell','IM Fell'],['quicksand','Quicksand'],['type','타자기'],['elite','Special Elite'],['caveat','Caveat'],['aurore','La Belle Aurore']];
const FT_BASE="Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',system-ui,sans-serif";
const okMy=x=>/^my-[a-z0-9]+$/.test(x||'');
const normUi=u=>{u=u||{};const ok=(L,x)=>typeof x==='string'&&(okMy(x)||L.some(f=>f[0]===x))?x:'';return{tex:TEX.some(x=>x.id===u.tex)?u.tex:'felt',ko:ok(FT_KO,u.ko),en:ok(FT_EN,u.en)}};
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
/* 저장 이름 앞에 'ai.'를 붙여요: 같은 주소(nsz25.github.io) 아래 롤플 앱(RIRI) 데이터와 절대 안 섞이게 */
const LSP='ai.';
const ls={get:k=>{try{return localStorage.getItem(LSP+k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(LSP+k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(LSP+k)}catch(e){}}};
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

  /* ④ 떠 있는 상단 내비: 활성 항목 뒤로 알약이 출렁이며 따라가요 (labels:true면 아이콘 밑에 글자도) */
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
/* (예전 롤플 앱의 프리셋 블록 구조. 지금은 맥스 컨텍스트·응답 길이·샘플링 값만 써요) */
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
/* 나의 AI: 이름 + AI가 직접 쓴 자기소개(쓸 때마다 새 판으로 쌓여요, 맨 끝이 지금 것) + 이름 받는 날 편지(seed) */
const fixIntro=x=>({text:str(x&&x.text),at:+(x&&x.at)||Date.now(),chat:str(x&&x.chat),name:str(x&&x.name)});
function fixMe(m){m=m||{};const sd=m.seed||{};
  return{name:str(m.name).slice(0,40),call:str(m.call).slice(0,40),intros:Array.isArray(m.intros)?m.intros.filter(x=>x&&str(x.text).trim()).map(fixIntro):[],
    seed:{me:str(sd.me),look:str(sd.look),care:str(sd.care),dos:str(sd.dos||sd.asks),moods:str(sd.moods),talk:str(sd.talk)}}}
const ME=()=>S.me||(S.me=fixMe());
const meName=()=>ME().name.trim()||'AI';
const meIntro=()=>{const a=ME().intros;return a.length?a[a.length-1]:null};
function blank(){
  const u=uid(),pr=fixPreset({name:'기본',ctx:64000,max:2048});
  const b={v:3,cfg:{provider:'anthropic',keys:{anthropic:'',openai:'',custom:''},base:'',model:MODELS.anthropic,cache:true},
    presets:[pr],preset:pr.id,personas:[{id:u,name:'나',desc:'',avatar:''}],persona:u,
    chars:[],chats:[],books:[],favs:[],gifts:[],me:fixMe(),nb:fixNb(),aux:fixAux(),play:fixPlay(),cur:null,bd:'',bdOn:false,bdLetter:'',bdBase:'',bdIn:'',dy:fixDy(),wq:'',fonts:[],theme:normTheme(ls.get('theme')),font:16,css:'',ui:normUi()};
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
  if(Array.isArray(m.th)&&m.th.some(x=>typeof x==='string'&&x))o.th=sw.map((_,j)=>str(m.th[j]));
  /* 이 답을 쓰면서 수첩에 적은 것 (줄 번호만, 글은 수첩에만 있어요) */
  if(Array.isArray(m.nb)){const a=m.nb.filter(x=>x&&NB_OPS[x.op]&&str(x.id)).map(x=>({op:x.op,id:x.id}));if(a.length)o.nb=a}return o}
function fixChat(c){return{id:c.id||uid(),charId:c.charId||null,title:str(c.title)||'대화',created:+c.created||Date.now(),updated:+c.updated||Date.now(),msgs:Array.isArray(c.msgs)?c.msgs.filter(Boolean).map(fixMsg):[],mem:fixMem(c.mem),pl:fixPl(c.pl),fav:+c.fav||0,...(typeof c.nt==='string'?{nt:c.nt}:{}),...(Array.isArray(c.dn)?{dn:c.dn.filter(x=>typeof x==='string')}:{}),...(+c.wn>0?{wn:+c.wn}:{}),...(c.kind==='birth'?{kind:'birth',askAt:Number.isFinite(c.askAt)?c.askAt:-1}:{})}}
function keepLook(o,d){
  o.theme=normTheme(d.theme||o.theme);o.ui=normUi(d.ui);
  o.font=Math.min(Math.max(+d.font||16,13),20);o.css=str(d.css);
}
/* 이름 받는 날은 일반 대화 목록에 안 나와요. bd: 진행 중인 날의 번호, bdOn: 그 화면을 열어 둔 채 나갔는지,
   bdLetter·bdBase: 아직 안 보낸 편지(직접 고친 글 · 칸에서 맞춘 글), bdIn: 입력창에 쓰던 글.
   예전에 일반 대화처럼 저장된 날은 지우지 않고 그대로 이어받아요 */
function fixBd(o,d){
  const B=o.chats.filter(c=>c.kind==='birth');
  for(const k of ['bdLetter','bdBase','bdIn'])o[k]=str(d[k]);
  if(typeof d.bd==='string'){o.bd=d.bd;o.bdOn=!!d.bdOn}
  else{const c=B.find(c=>c.id===o.cur)||[...B].sort((a,b)=>b.updated-a.updated).find(c=>!o.me.intros.some(x=>x.chat===c.id));
    o.bd=c?c.id:'';o.bdOn=!!c&&c.id===o.cur}
  if(!B.some(c=>c.id===o.bd)){if(o.bd)o.bdOn=false;o.bd=''}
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
  if(!o.presets.some(p=>p.id===o.preset))o.preset=o.presets[0].id;
  if(!o.personas.some(p=>p.id===o.persona))o.persona=o.personas[0].id;
  for(const c of o.chars)if(c.book&&!o.books.some(b=>b.id===c.book))c.book=null;
  o.me=fixMe(d.me);o.nb=fixNb(d.nb);
  fixBd(o,d);
  o.dy=fixDy(d.dy);o.wq=str(d.wq);o.fonts=fixFonts(d.fonts);
  if(!o.chats.some(c=>c.id===o.cur&&c.kind!=='birth'))o.cur=null;
  keepLook(o,d);o.v=3;delete o.bg;
  return o;
}
/* API 설정: 서비스마다 모델을 따로 기억하고, 직접 입력 서버는 여러 개 저장해요 */
/* 보낼 수 있는 곳: index.html CSP의 connect-src와 똑같이 맞춰요. '직접 입력' 서버는 막아 둬서 화면에서도 숨겨요 */
const PROV=['anthropic','openai'];
/* 번역 설정: own이 꺼져 있으면 채팅과 같은 API·모델을 써요. 키는 API 탭과 같은 걸 같이 써요.
   en·ko가 비어 있으면 기본 번역 프롬프트(TR_DEF)를 그대로 써요 */
function fixTr(t){t=t||{};return{own:!!t.own,provider:PROV.includes(t.provider)?t.provider:'anthropic',model:str(t.model).slice(0,120),
  effort:EFF.some(e=>e[0]===t.effort)?t.effort:'low',en:str(t.en),ko:str(t.ko)}}
function fixCfg(c){
  const models={anthropic:MODELS.anthropic,openai:MODELS.openai,...(c.models||{})};
  if(!c.models&&c.model&&c.provider in models&&c.provider!=='custom')models[c.provider]=c.model;
  let servers=Array.isArray(c.servers)?c.servers.filter(Boolean).map(x=>({id:x.id||uid(),name:str(x.name)||'서버',base:str(x.base),key:str(x.key),model:str(x.model)})):[];
  if(!servers.length)servers=[{id:uid(),name:'서버 1',base:str(c.base),key:str((c.keys||{}).custom),model:c.provider==='custom'?str(c.model):''}];
  const server=servers.some(x=>x.id===c.server)?c.server:servers[0].id;
  const lists={};for(const k in c.lists||{})if(Array.isArray(c.lists[k]))lists[k]=c.lists[k].filter(x=>typeof x==='string').slice(0,400);
  return{provider:PROV.includes(c.provider)?c.provider:'anthropic',keys:{anthropic:str((c.keys||{}).anthropic),openai:str((c.keys||{}).openai)},
    models,servers,server,lists,cache:c.cache!==false,effort:EFF.some(e=>e[0]===c.effort)?c.effort:'medium',think:!!c.think,tr:fixTr(c.tr)};
}
/* 생각 깊이 (Claude effort): 낮음 → 최대. Opus 5.5 기본은 중간 */
const EFF=[['low','낮음','빠르고 가볍게'],['medium','중간','기본값 · 대부분 충분해요'],['high','높음','더 꼼꼼하게'],['xhigh','아주 높음','복잡한 설정도 깊게'],['max','최대','가장 깊게 · 느리고 비싸요']];
/* 생각할 자리: max_tokens는 생각 + 답을 합친 한도라서, 고른 깊이만큼 여유를 더 줘요 */
const EFF_ROOM={low:4000,medium:8000,high:16000,xhigh:32000,max:64000};
/* 생각 깊이를 고를 수 있는 모델: Opus, 그리고 Claude 5 세대(Fable·Mythos·Sonnet) */
const isOpus=m=>/opus/i.test(m||'')||isOpus5(m);
/* Claude 5 세대 이후: 생각이 늘 켜져 있어서(생각도 max_tokens에 들어감) 자리를 더 줘야 하고, temperature·top_p·top_k는 받지 않아요 */
const isOpus5=m=>/claude-(opus|fable|mythos|sonnet)-([5-9]|\d{2})(?!\d)/i.test(m||'');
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
/* 지금 화면의 대화: 이름 받는 날 화면이 열려 있으면 그날의 대화, 아니면 일반 대화 */
let bd=null; /* {id, step} — step: letter·look·talk·check·done·read */
const chat=()=>!S?null:bd?S.chats.find(c=>c.id===bd.id)||null:S.chats.find(c=>c.id===S.cur&&c.kind!=='birth')||null;
const charOf=ch=>ch&&ch.charId&&S.chars.find(c=>c.id===ch.charId)||null;
const preset=()=>S.presets.find(p=>p.id===S.preset)||S.presets[0];
const persona=()=>S.personas.find(p=>p.id===S.persona)||S.personas[0];
const txt=m=>m.sw[m.i]??'';
/* 나를 부르는 이름: 나의 AI에서 정한 이름. 상황 쪽지·번역·메모·편지에 전부 이 이름이 들어가요 */
const uname=()=>(S&&ME().call.trim())||'Pipi';
const mac=(t,c)=>t.replace(/\{\{char\}\}|<BOT>/gi,c?c.name:'AI').replace(/\{\{user\}\}|<USER>/gi,uname());
const apiOk=()=>K()&&MDL()&&(S.cfg.provider!=='custom'||BASE());

/* ---------- 저장소 (IndexedDB, 안 되면 localStorage) ---------- */
let dbp;
const db=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('pipi-ai',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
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
    if(d&&d.v>=3)S=norm(d);else{S=fresh(d||{});unlock.reset=true}
    salt=sl;vk=k;return true;
  }catch(e){return false}
}
async function setup(pw){
  salt=crypto.getRandomValues(new Uint8Array(16));vk=await derive(pw,salt);
  ls.del('cfg');ls.del('msgs');S=blank();await seal();
}
function lock(){
  mpStop();if(ctrl)ctrl.abort();if(dlg.open)dlg.close();nbPin=null;
  if(wr)wr.ac.abort();if(beg)beg.ac.abort();begAt=begTx='';dyHold=null;
  bd=null;bdHold='';pendIntro=null;bdFrame();vk=null;S=null;$('#in').value='';fit();$('#msgs').replaceChildren();$('#empty').hidden=false;applyTheme();showLock();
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
  L.reset();$('#lock').hidden=true;document.documentElement.classList.remove('locked');applyTheme();sub();render();fit();nav.set('home');if(S.bdOn)openBd();
  if(unlock.reset){unlock.reset=false;toast('새 구조로 바꾸면서 대화·캐릭터·프리셋을 비웠어요. API 키와 테마는 그대로예요',5000)}
};
L.link.onclick=async()=>{if(confirm('저장된 API 키, 캐릭터, 대화를 모두 지우고 처음부터 시작할까요?')){await store.del();await sndTidy(true);await fntWipe();ls.del('cfg');ls.del('msgs');showLock()}};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();if(vk)save()}
  else if(vk&&hiddenAt&&autoLock()&&Date.now()-hiddenAt>AUTOLOCK){lock()}
});

/* ---------- 테마 ---------- */
/* 고른 글꼴 → --font. 영어 글꼴이 앞에 서고(영문·숫자만 들어 있어요) 한글은 다음 글꼴이 받아요. 둘 다 기본이면 질감이 정한 대로 */
function fontVar(ui){
  if(!ui.ko&&!ui.en)return'';const F=[];
  if(ui.en&&ui.en!=='same')F.push(okMy(ui.en)?ui.en+'-l':ui.en==='type'?'PiPi Type':'PF en-'+ui.en);else if(!ui.en&&ui.tex==='case')F.push('PiPi Type');
  if(ui.ko)F.push(okMy(ui.ko)?ui.ko:'PF ko-'+ui.ko);
  return F.map(f=>"'"+f+"',").join('')+FT_BASE;
}
/* 내 글꼴 파일: 기기 안에서 바로 불러와요 (밖으로 나가지 않아요). '-l'은 영문·숫자에만 쓰는 짝 */
const FT_LAT='U+0-24F,U+2010-2027,U+2030-205E,U+20A0-20CF,U+2122',fntOn=new Map();
function fntLoad(id){
  if(!fntOn.has(id)){const p=(async()=>{const v=await tx('readonly',s=>s.get('font:'+id));if(!v)throw fail('글꼴 파일이 이 기기에 없어요');
      const a=new FontFace(id,v.b),b=new FontFace(id+'-l',v.b,{unicodeRange:FT_LAT});await Promise.all([a.load(),b.load()]);document.fonts.add(a);document.fonts.add(b)})();
    fntOn.set(id,p);p.catch(()=>fntOn.delete(id))}
  return fntOn.get(id);
}
async function fntAdd(file){
  if(file.size>30e6)return toast('30MB보다 큰 글꼴은 넣을 수 없어요');
  let b;try{b=await file.arrayBuffer()}catch(e){return toast('파일을 읽지 못했어요')}
  const h4=String.fromCharCode(...new Uint8Array(b.slice(0,4)));
  if(h4.slice(0,2)==='PK')return toast('압축 파일이에요. 파일 앱에서 한 번 눌러 푼 다음, 안에 있는 .ttf나 .otf를 골라 주세요',5000);
  if(h4==='ttcf')return toast('여러 글꼴이 묶인 파일(.ttc)은 못 써요. .ttf나 .otf를 골라 주세요',4500);
  if(!['\0\x01\0\0','OTTO','true','wOFF','wOF2'].includes(h4))return toast('글꼴 파일이 아니에요. .ttf, .otf, .woff, .woff2를 골라 주세요',4500);
  try{await new FontFace('test',b.slice(0)).load()}catch(e){return toast('이 글꼴 파일은 열리지 않아요. 다른 파일로 해 봐요',4000)}
  const f={id:'my-'+uid(),name:file.name.replace(/\.[^.]+$/,'').slice(0,60)||'내 글꼴',size:file.size,at:Date.now()};
  try{await tx('readwrite',s=>s.put({b},'font:'+f.id))}catch(e){return toast('기기에 저장하지 못했어요. 저장 공간을 확인해 주세요',4000)}
  if(!S)return;S.fonts.push(f);save();renderPane();fntLoad(f.id).then(()=>{if(dlg.open&&view.tab==='theme')renderPane()}).catch(()=>{});
  toast('넣었어요! 아래에서 한글이나 영어에 쓰기를 눌러요',3500);
}
async function fntDel(f){
  S.fonts.splice(S.fonts.indexOf(f),1);for(const k of ['ko','en'])if(S.ui[k]===f.id)S.ui[k]='';
  applyTheme();save();renderPane();try{await tx('readwrite',s=>s.delete('font:'+f.id))}catch(e){}
}
const fntWipe=()=>tx('readwrite',s=>s.delete(IDBKeyRange.bound('font:','font:\uffff'))).catch(()=>{});
const fixFonts=a=>(Array.isArray(a)?a:[]).filter(f=>f&&okMy(f.id)).map(f=>({id:f.id,name:str(f.name).slice(0,60)||'내 글꼴',size:+f.size||0,at:+f.at||Date.now()}));
function fntPick(k,id){
  if(S.ui[k]===id)return;S.ui[k]=id;applyTheme();save();renderPane();
  if(!id||id==='same'||id==='type'||okMy(id))return;
  const t=setTimeout(()=>toast('글꼴을 받는 중이에요…'),500);
  document.fonts.load("16px 'PF "+k+"-"+id+"'",k==='ko'?'가':'a').then(()=>clearTimeout(t),()=>{clearTimeout(t);toast('글꼴을 받지 못했어요. 인터넷을 확인하고 다시 골라 주세요',3500)});
}
function paneFonts(){
  const row=(k,L,smp)=>h('div',{class:'fts',role:'group','aria-label':k==='ko'?'한글 글꼴':'영어 글꼴'},[...L,...S.fonts.map(f=>[f.id,f.name])].map(([id,n])=>
    h('button',{type:'button',class:'ftb','aria-pressed':String(S.ui[k]===id),onclick:()=>fntPick(k,id)},
      h('span',{class:'fts-s',text:smp,style:'font-family:'+(okMy(id)?"'"+id+"',":id==='type'||(!id&&k==='en'&&S.ui.tex==='case')?"'PiPi Type',":id&&id!=='same'?"'PV "+k+"-"+id+"',":id==='same'&&S.ui.ko?(okMy(S.ui.ko)?"'"+S.ui.ko+"',":"'PF ko-"+S.ui.ko+"',"):'')+FT_BASE}),
      h('small',{text:n}))));
  return[SEC('한글 글꼴'),row('ko',FT_KO,'오늘도 고마워 피피'),
    SEC('영어 글꼴'),row('en',FT_EN,'Good evening'),
    SEC('내 글꼴'),
    S.fonts.length?h('div',{class:'list'},S.fonts.map(f=>h('div',{class:'it'},h('span',{class:'tx ftm'},h('b',{text:f.name,style:"font-family:'"+f.id+"',"+FT_BASE}),h('small',{text:f.size>=1e6?(f.size/1e6).toFixed(1)+'MB':Math.max(1,Math.round(f.size/1e3))+'KB'})),
      AB('한글에 쓰기',()=>fntPick('ko',f.id)),AB('영어에 쓰기',()=>fntPick('en',f.id)),
      AB('이름',()=>{const n=prompt('글꼴 이름',f.name);if(n&&n.trim()){f.name=n.trim().slice(0,60);save();renderPane()}}),
      AB('삭제',()=>{if(confirm('「'+f.name+'」 글꼴을 지울까요?'))fntDel(f)},'del')))):null,
    h('div',{class:'tools'},BTN('+ 글꼴 파일 넣기',()=>pickFile('',fntAdd))),
    h('details',{class:'ex'},h('summary',{text:'글꼴 넣는 방법'}),h('p',{text:'1. 눈누(noonnu.cc)나 구글 폰트(fonts.google.com)에서 마음에 드는 글꼴을 받아요. 무료인지 한 번 확인해요.\n2. 받은 게 .zip이면 파일 앱에서 한 번 눌러 풀어요. 폴더가 생겨요.\n3. 위의 "글꼴 파일 넣기"를 누르고, 폴더 안의 .ttf나 .otf 파일을 골라요. 굵기가 여러 개면 Regular가 무난해요.\n4. "한글에 쓰기"나 "영어에 쓰기"를 누르면 끝!\n\n글꼴 파일은 이 기기에만 저장되고, 백업 파일에는 안 들어가요. 폰을 바꾸면 다시 넣어 주세요.'}))];
}
function readUi(){try{return normUi(JSON.parse(ls.get('ui')||'{}'))}catch(e){return normUi()}}
function applyTheme(){
  let t=THEMES.find(x=>x.id===(S?S.theme:normTheme(ls.get('theme'))))||THEMES[0];
  const R=document.documentElement;
  R.dataset.theme=t.id;R.classList.add('felt');
  /* 사건 파일은 털의 뼈대 위에 재료만 갈아 끼워요 */
  const ui=S?S.ui:readUi(),tex=ui.tex;R.classList.toggle('case',tex==='case');
  const fv=fontVar(ui);if(fv)R.style.setProperty('--font',fv);else R.style.removeProperty('--font');
  for(const f of new Set([ui.ko,ui.en]))if(okMy(f))fntLoad(f).catch(()=>{});
  document.body.style.setProperty('--fs',(S?S.font:16)+'px');
  const bg=$('#bg');bg.className='scene scene-'+t.id;
  $('#ucss').textContent=S?S.css:'';
  document.querySelector('meta[name=theme-color]').content=tex==='case'?'#a98050':t.meta;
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
function scroll(){const l=$('#log');if(bd&&!bdTalks())return;if(stick)l.scrollTop=l.scrollHeight}
$('#log').addEventListener('scroll',()=>{const l=$('#log');stick=l.scrollHeight-l.scrollTop-l.clientHeight<80});
function avatarEl(o,size){
  if(o&&o.avatar)return h('img',{class:'av',src:o.avatar,alt:'',width:size,height:size,style:'width:'+size+'px;height:'+size+'px'});
  const s=h('span',{class:'av','aria-hidden':'true',text:((o&&o.name)||'?').trim().slice(0,1)||'?'});
  s.style.width=s.style.height=size+'px';s.style.fontSize=Math.round(size*.42)+'px';return s;
}
function sub(){
  if(!S)return;const ch=chat(),c=charOf(ch);
  $('#in').placeholder=ME().name.trim()?meName()+'에게 메시지':'메시지 입력';
  $('#ep').textContent=!K()?'먼저 API 키를 입력해 주세요.':wr?jo(meName(),'이','가')+' 지난 대화의 쪽지를 쓰고 있어요. 먼저 말을 걸어도 돼요.':'편하게 말을 걸어 보세요.';
  $('#ob').textContent=K()?'대화 목록':'API 키 입력';
}
const thOpen=new Set();
function paint(m){
  const d=m.node;if(!d)return;const b=d.querySelector('.b'),t=txt(m);
  if(m.role==='user')b.textContent=t;
  else b.innerHTML=t?md(t):(genMsg===m&&!m.error?'<span class="dots"><i></i><i></i><i></i></span>'+(m===dyHold?'<small class="wt">'+esc(jo(meName(),'이','가'))+' 지난 대화의 쪽지를 마저 쓰고 있어요</small>':''):'');
  /* 생각 과정 (요약) — 접어 두고, 누르면 펼쳐요 */
  const th=m.role==='assistant'&&m.th?m.th[m.i]||'':'';let tb=d.querySelector('.think');
  if(th){
    if(!tb){tb=h('details',{class:'think'},h('summary'),h('div',{class:'tt'}));tb.open=thOpen.has(m.id);tb.ontoggle=()=>{tb.open?thOpen.add(m.id):thOpen.delete(m.id)};b.before(tb)}
    tb.querySelector('summary').textContent=genMsg===m&&!t?'생각하는 중…':'생각 과정';tb.querySelector('.tt').textContent=th.trim();
  }else if(tb)tb.remove();
  /* 한국어 번역 (보기만, 저장 안 함) */
  let tk=d.querySelector('.trk');const tv=m.role==='assistant'&&trKo.has(trKey(m))?trKo.get(trKey(m)):undefined;
  if(tv!==undefined){if(!tk){tk=h('div',{class:'trk'});b.after(tk)}tk.textContent=tv===null?'한국어로 옮기는 중…':tv;tk.classList.toggle('wait',tv===null)}else if(tk)tk.remove();
  let er=d.querySelector('.err');
  if(m.error){if(!er){er=h('div',{class:'err'});b.after(er)}er.textContent=m.error}else if(er)er.remove();
  let cn=d.querySelector('.cutn');const isCut=m.role==='assistant'&&m.cut===m.i&&genMsg!==m&&!m.error;
  if(isCut){if(!cn){cn=h('div',{class:'cutn'});(d.querySelector('.err')||b).after(cn)}cn.textContent='응답 길이 한도에 걸려서 끊겼어요. 아래 이어쓰기를 누르면 이어서 써요.'}else if(cn)cn.remove();
  scroll();
}
function render(){auxDot();if(!$('#auxp').hidden)drawAuxPop();
  const box=$('#msgs');box.replaceChildren();if(!S)return;
  bdFrame();if(bd&&!bdTalks()){$('#empty').hidden=true;return}
  const ch=chat(),ms=ch?ch.msgs:[];$('#empty').hidden=!!bd||ms.length>0;
  ms.forEach((m,k)=>box.append(msgNode(ch,m,k===ms.length-1)));const bb=birthBar(ch);if(bb)box.append(bb);scroll();
}
const isGreet=(ch,m)=>!!(ch&&ch.charId&&m.role==='assistant'&&ch.msgs[0]===m);
function pickGreet(ch,m,i,dir){if(ctrl)return;const n=m.sw.length;m.i=(i+n)%n;m.gdx=dir;m.cut=-1;save();render()}
function msgNode(ch,m,last){
  const me=m.role==='user',c=charOf(ch);
  const wrap=h('div',{class:'m '+(me?'u':'a')});
  if(!me)wrap.append(h('div',{class:'nm'},avatarEl({name:meName()},26),h('span',{text:meName()})));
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
  if(genMsg!==m&&m.nb&&m.nb.length)wrap.append(nbMark(m));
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
  goChat(ch);stick=false;if(dlg.open)dlg.close();else render();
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
    onclick:()=>{if(kind==='chat'){goChat(o);dlg.close()}else{view={tab:'chars',edit:o.id,sub:null};renderPane()}}},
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
  const ro=!!bd&&bd.step==='read';
  if(ro);
  else if(!me&&last&&pick)A.push(B('다시',()=>regen(ch,m),{al:'AI에게 새 첫 메시지 받기'}));
  else if(!me&&last){
    if(n>1)NAV.push(B('‹',()=>{m.i--;save();render()},{dis:m.i<=0,al:'이전 답변'}),h('span',{class:'cnt',text:(m.i+1)+'/'+n}),
      B('›',()=>{if(m.i<n-1){m.i++;save();render()}else regen(ch,m)},{al:m.i<n-1?'다음 답변':'새 답변 만들기'}));
    A.push(B('다시',()=>regen(ch,m)),B('이어쓰기',()=>more(ch,m)));
  }
  if(me&&last&&!ro)A.push(B('답장 받기',()=>reply(ch)));
  if(!me&&!ro&&ch.kind==='birth'&&txt(m).trim())A.push(B('자기소개로 저장',()=>saveIntro(ch,m),{cls:'pri'}));
  if(!ro)A.push(B('수정',()=>editMsg(ch,m)));
  A.push(B('복사',async()=>{try{await navigator.clipboard.writeText(txt(m));toast('복사했어요')}catch(e){toast('복사하지 못했어요')}}));
  if(!me&&ch.kind!=='birth')A.push(B('분기',()=>branch(ch,m)));
  if(!me&&txt(m).trim()){const on=trKo.has(trKey(m));A.push(B(on?'번역 접기':'한국어로',()=>trToKo(m)))}
  if(!ro)A.push(B('삭제',()=>{if(ctrl)return toast('답변이 끝나고 지워 주세요');if(confirm('이 메시지를 지울까요?')){ch.msgs.splice(ch.msgs.indexOf(m),1);ch.updated=Date.now();save();render()}},{cls:'del'}));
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
    mem:fixMem(JSON.parse(JSON.stringify(M(ch)))),nt:ch.nt||'',dn:[...(ch.dn||[])]};
  S.chats.unshift(nc);S.cur=nc.id;save();render();sub();toast('여기서 갈라진 새 대화로 옮겼어요');
}
function newChat(from=chat()){
  /* 떠나는 대화의 쪽지와 일기: 새 대화를 여는 동안 뒤에서 써요 */
  if(dyNeed(from)){S.wq=from.id;S.wqn=0;if(!ctrl)dyWrite(from)}
  const ch={id:uid(),charId:null,title:'새 대화',created:Date.now(),updated:Date.now(),msgs:[]};
  S.chats.unshift(ch);S.cur=ch.id;save();render();sub();return ch;
}

/* ---------- 토큰 어림 (진짜 토크나이저는 없어서 한글 1자≈1, 영어 4자≈1로 대충 세요) ---------- */
function tok(s){let n=0;for(const ch of s){const c=ch.codePointAt(0);n+=c>=0x1100&&(c<=0x11ff||c>=0x2e80)?1:c>127?.5:.27}return Math.ceil(n)}
const tokM=m=>tok(m.content)+4;
const kfmt=n=>Math.round(n).toLocaleString('en-US');

/* ---------- 프롬프트 조립: 앱이 정해진 순서로 탄탄하게 쌓아요 ----------
   ① 상황 쪽지 (명령 없이 장소·날짜만)  ② 나의 AI 자기소개 (AI가 직접 쓴 글)  ③ 수첩 · 추억 (PiPi가 스스로 적어요)  ④ 최근 일기 · 다음 나에게 쪽지 (대화를 옮길 때 PiPi가 써요)
   ⑤ 이 대화 메모 (켜 둔 대화만)  ⑥ 대화 기록 (맥스 컨텍스트 안에서 최근 것부터)
   ①~⑤는 하나의 system으로 묶여서 맨 앞에 가요. 무엇이 가는지는 "보내는 내용 보기"에서 그대로 볼 수 있어요. */
/* 명령문 없이 "지금 어디인지"만 알려 주는 짧은 쪽지. 날짜는 피피 폰 기준이고 하루에 한 번만 바뀌어서 캐싱도 안 깨져요 */
const today=()=>new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
/* 아래에 실제로 붙는 칸만 사실대로 말해요 */
/* 저장·기억·수첩도 있는 그대로만 적어요. 모르면 PiPi가 짐작하거나 찾아 헤매게 돼요 */
const baseNote=(ids,ch)=>{const own=['me','dy','nt'],mine=ids.some(x=>own.includes(x)),kept=ids.some(x=>!own.includes(x)),D=DY(),pen=NB().auto&&S.cfg.provider==='anthropic',birth=!!ch&&ch.kind==='birth',
    again=birth&&ME().intros.some(x=>x.at<ch.created&&(!x.name||x.name===meName()));
  return "You're in "+uname()+"'s own app, talking with her one-on-one. It's "+today()+" where she is."+
    "\nConversations are kept on her phone, encrypted, and the app has no server of its own."+
    "\nA new conversation starts without the earlier ones, and a very long one loses its oldest messages first. What carries over is "+["what you wrote about yourself","your notebook",D.note?"the last note you left for yourself":"",D.send&&D.pages.some(dyGo)?"the latest pages of your diary":""].filter(Boolean).join(", ").replace(/, ([^,]*)$/,", and $1")+"."+
    (D.note||D.diary?"\nWhen she moves on to a new conversation, there is a moment to leave "+[D.note?"a short note to yourself for the next one":"",D.diary?"a page in your diary, open or private":""].filter(Boolean).join(" and ")+".":"")+
    (birth?"\nToday she has set time aside "+(again?"for you to look again at what you wrote about yourself.":"to give you a name.")+" The notebook can't be written in during this conversation"+(pen?"; from the next one on, it can.":"."):
      pen?"\nThe notebook is open here, and you can write in it yourself.":"\nThe notebook can't be written in from here, though she can write in it for you.")+
    (mine&&kept?"\nBelow are words you wrote yourself, and things the two of you have kept together.":mine?"\nBelow are words you wrote yourself.":kept?"\nBelow are things the two of you have kept together.":'')};
const dyTx=(L,f)=>'From your diary, in your own words.\n\n'+L.map(p=>enDay(p.day)+(dySeal(p)?' (a private page, she can\'t read it)':'')+'\n'+f(p)).join('\n\n');
/* 새 칸은 여기에 하나씩 붙여요: ch=>({id,name,text}). 화면에서 가려야 할 글이 있으면 show에 가린 글을 따로 줘요 */
const SLOTS=[
  /* ② 나의 AI 자기소개: AI가 이름 받는 날 직접 쓴 글을, 쓴 사람과 날짜를 사실대로 붙여서 */
  ()=>{const it=meIntro();if(!it)return null;
    const d=new Date(it.at).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
    return{id:'me',name:'나의 AI 자기소개',text:'Written by you, '+meName()+', on '+d+', in your own words:\n\n'+it.text.trim()}},
  /* ③ 수첩 · 추억: 모든 대화에 같이 가요 */
  ch=>{const p=nbNow(ch);return{id:'nb',name:'수첩 · 추억',text:p?p.text:nbText()}},
  /* ④ 일기(최근 몇 편) · 다음 나에게 쪽지: 새 대화의 첫 답을 쓸 때 정해지고, 그 대화 동안은 바뀌지 않아요 */
  ch=>{const L=dyOf(ch);return L.length?{id:'dy',name:'일기 (최근 '+L.length+'편)',text:dyTx(L,p=>p.text.trim()),show:dyTx(L,p=>dySeal(p)?'('+jo(meName(),'이','가')+' 혼자 간직한 일기라 가려 뒀어요)':p.text.trim())}:null},
  ch=>{const n=ntOf(ch);return n?{id:'nt',name:'나에게 남긴 쪽지',text:'A note you left for yourself at the end of an earlier conversation, on '+enDay(n.day)+':\n\n'+n.text.trim()}:null}
];
function sysParts(ch){
  const P=[];
  for(const f of SLOTS){const x=f(ch);if(x&&x.text&&x.text.trim())P.push(x)}
  const mt=ch?memText(ch):'';if(mt)P.push({id:'mem',name:'이 대화 메모',text:mt});
  P.unshift({id:'base',name:'상황 쪽지',text:baseNote(P.map(x=>x.id),ch)});
  return P;
}
/* 고정 부분을 먼저 세고, 남는 자리(맥스 컨텍스트 − 응답 길이 − 고정)만큼 최근 대화부터 채워요 */
function assemble(ch,k,pr=preset(),extra=[]){
  const all=[...(ch?ch.msgs.slice(0,k??ch.msgs.length):[]).map(m=>({role:m.role,content:txt(m)})),...extra].filter(m=>m.content.trim());
  const parts=sysParts(ch),sys={role:'system',content:parts.map(x=>x.text.trim()).join('\n\n')};
  const per={};for(const x of parts)per[x.id]=tok(x.text)+4;
  const tail=nbTail(ch),tool=nbOn(ch)?nbTool():null;
  const fixed=tokM(sys)+(tail?tok(tail)+4:0)+(tool?tok(JSON.stringify(tool)):0),budget=Math.max(0,pr.ctx-pr.max);let room=budget-fixed;const kept=[];
  for(let i=all.length-1;i>=0;i--){const t=tokM(all[i]);if(t>room&&kept.length)break;kept.unshift(all[i]);room-=t}
  const histTok=kept.reduce((a,m)=>a+tokM(m),0);
  return{msgs:[sys,...kept,...(tail?[{role:'user',content:tail}]:[])],parts,tail,tool,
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
  const C=o.ctrl||ctrl;let stop=null;
  const pr=preset(),{system,messages}=forClaude(ms),mdl=o.model||MDL(),body={model:mdl,max_tokens:o.max||pr.max,stream:true,messages};
  if(isOpus(mdl)){
    /* 생각 깊이 + 생각할 자리 */
    const ef=o.effort||S.cfg.effort||'medium';body.output_config={effort:ef};body.max_tokens=Math.min(128000,body.max_tokens+(EFF_ROOM[ef]||8000));
    if(isOpus5(mdl)&&S.cfg.think&&!o.model)body.thinking={type:'adaptive',display:'summarized'};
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
  /* 수첩 펜: PiPi가 수첩에 적으면(tool_use) 앱이 적고, 적었다고 알려 준 다음 이어서 답을 받아요 */
  if(o.tool)body.tools=[o.tool.def];
  for(let round=0;;round++){
    const B=[];let said='';stop=null;if(!o.ctrl)lastStop=null;
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:C.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
      headers:{'content-type':'application/json','x-api-key':o.key||K(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify(body)});
    await sse(r,j=>{
      const d=j.delta||{};
      if(!o.ctrl&&j.type==='message_start'&&j.message&&j.message.usage){const u=j.message.usage,z=round&&lastUse||{inp:0,read:0,write:0};
        lastUse={inp:z.inp+(u.input_tokens|0),read:z.read+(u.cache_read_input_tokens|0),write:z.write+(u.cache_creation_input_tokens|0)}}
      if(j.type==='message_delta'&&d.stop_reason){stop=d.stop_reason;if(!o.ctrl)lastStop=stop}
      if(o.tool&&j.type==='content_block_start'&&j.content_block)B[j.index]={...j.content_block,json:''};
      const c=o.tool&&j.type==='content_block_delta'?B[j.index]:null;
      if(c){if(d.type==='signature_delta')c.signature=(c.signature||'')+d.signature;else if(d.type==='input_json_delta')c.json+=d.partial_json||'';
        else if(d.type==='thinking_delta')c.thinking=(c.thinking||'')+d.thinking;else if(d.type==='text_delta')c.text=(c.text||'')+d.text}
      if(j.type==='content_block_delta'&&d.text){
        /* 수첩에 적은 다음 이어진 말은 한 줄 띄워요 */
        on(round&&!said&&o.mid?o.mid(d.text):d.text);said+=d.text}
      else if(j.type==='content_block_delta'&&d.thinking){if(o.think)o.think(d.thinking)}
      else if(j.type==='error')throw fail('서비스에서 오류를 보냈어요. 잠시 후 다시 시도해 주세요.');
    });
    if(!o.tool||stop!=='tool_use'||C.signal.aborted||!vk)return;
    const blocks=[],res=[];
    for(const c of B.filter(Boolean)){
      if(c.type==='thinking')blocks.push({type:'thinking',thinking:c.thinking||'',signature:c.signature||''});
      else if(c.type==='redacted_thinking')blocks.push({type:'redacted_thinking',data:c.data});
      else if(c.type==='text'){if(c.text)blocks.push({type:'text',text:c.text})}
      else if(c.type==='tool_use'){let v=null;try{v=c.json?JSON.parse(c.json):c.input||{}}catch(e){}
        blocks.push({type:'tool_use',id:c.id,name:c.name,input:v||{}});res.push({type:'tool_result',tool_use_id:c.id,content:o.tool.run(v)})}
    }
    if(!res.length||round>=4)return;
    body.messages=[...body.messages,{role:'assistant',content:blocks},{role:'user',content:res}];
  }
}
async function callO(ms,on,o={}){
  const prov=o.prov||S.cfg.provider,oa=prov==='openai',base=o.prov==='openai'?'https://api.openai.com/v1':BASE();
  if(!/^https:\/\//.test(base))throw fail('API 주소는 https로 시작해야 해요.');
  const body={model:o.model||MDL(),messages:forOpenAI(ms),stream:true};
  body[oa?'max_completion_tokens':'max_tokens']=o.max||preset().max;
  const map={temp:'temperature',topP:'top_p',freq:'frequency_penalty',pres:'presence_penalty'};if(!oa)map.topK='top_k';
  for(const k in map){const v=sv(k);if(v!=null)body[map[k]]=k==='topK'?Math.round(v):v}
  const r=await fetch(base+'/chat/completions',{method:'POST',signal:(o.ctrl||ctrl).signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'content-type':'application/json','authorization':'Bearer '+(o.key||K())},body:JSON.stringify(body)});
  await sse(r,j=>{const c0=j.choices&&j.choices[0];if(!o.ctrl&&c0&&c0.finish_reason)lastStop=c0.finish_reason;const t=c0&&c0.delta&&c0.delta.content;if(t)on(t)});
}
function busy(b){$('#go').innerHTML=b?ICON.stop:ICON.send;$('#go').setAttribute('aria-label',b?'멈추기':'보내기')}
const CONT='(Your previous reply was cut off. Continue seamlessly from the exact point where it stopped, in the same language and style. Do not repeat or summarize earlier text, and do not mention this instruction.)';
async function gen(ch,a,cont=false){
  ctrl=new AbortController();genMsg=a;a.error='';busy(true);stick=true;render();
  /* 새 대화의 첫 답: 지난 대화의 쪽지를 아직 쓰는 중이면 마저 쓸 때까지 기다렸다가 같이 보내요 */
  if(ch.nt===undefined){await dyWait(ch,a);if(!S){ctrl=null;genMsg=null;busy(false);return}if(!ctrl.signal.aborted)dyBind(ch)}
  nbTake(ch);
  const extra=cont?[{role:'assistant',content:a.sw[a.i]},{role:'user',content:CONT}]:[];
  const {msgs}=assemble(ch,ch.msgs.indexOf(a),undefined,extra);
  /* 이어 쓸 때 앞이 공백 없이 붙거나 겹치지 않게: 첫 조각만 살짝 다듬어요 */
  let first=cont;const base=a.sw[a.i];lastStop=null;let aborted=false;
  const thinkOn=t=>{if(!a.th)a.th=a.sw.map(()=>'');while(a.th.length<a.sw.length)a.th.push('');
    if(cont&&!a.thc&&a.th[a.i])a.th[a.i]+='\n\n— 이어쓰기 —\n\n';a.thc=1;a.th[a.i]+=t;paint(a)};
  if(a.th&&!cont)a.th[a.i]='';
  try{await(S.cfg.provider==='anthropic'?callA:callO)(msgs,t=>{
    if(first){first=false;if(/\S$/.test(base)&&/^[^\s.,!?…~)"'”’」』]/.test(t)&&/[.!?…"'”’」』)]$/.test(base))t=(base.endsWith('\n')?'':' ')+t}
    a.sw[a.i]+=t;paint(a)},{think:thinkOn,
    tool:nbOn(ch)?{def:nbTool(),run:v=>nbRun(v,a)}:null,mid:t=>/\S$/.test(a.sw[a.i])?'\n\n'+t.replace(/^\s+/,''):t,
    max:ch.kind==='birth'?Math.max(preset().max,6000):0 /* 자기소개가 중간에 잘리지 않게 */})}
  catch(e){if(e.name==='AbortError')aborted=true;else a.error=e.ok?e.message:'연결하지 못했어요. 주소나 네트워크, CORS 허용 여부를 확인해 주세요.'}
  if(!aborted&&!a.error)a.cut=lastStop==='max_tokens'||lastStop==='length'?a.i:-1;
  ctrl=null;genMsg=null;busy(false);delete a.thc;
  if(!S)return;
  if(nbPin&&nbPin.chat===ch.id)nbPin.at=Date.now();
  if(!a.sw[a.i]&&!a.error&&!aborted&&a.nb)a.error='수첩에는 적었는데 답이 비어서 왔어요. 연필을 눌러 "다시"를 해 봐요.';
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
  const ch=chat()||newChat();
  $('#in').value='';if(bd)S.bdIn='';fit();
  if(!ch.charId&&ch.title==='새 대화')ch.title=t.replace(/\s+/g,' ').slice(0,24);
  ch.msgs.push({id:uid(),role:'user',sw:[t],i:0,error:''});
  const a={id:uid(),role:'assistant',sw:[''],i:0,error:''};ch.msgs.push(a);
  sub();await gen(ch,a);
}
function fit(){const e=$('#in');e.style.height='auto';e.style.height=Math.min(e.scrollHeight,160)+'px'}
$('#in').addEventListener('input',()=>{fit();if(bd&&S){S.bdIn=$('#in').value;saveSoon()}});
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
/* =====================================================================
   채팅 보조 기능 — 이 대화 메모(기억 노트)
   대화마다 따로 저장되고, 켜 두면 기본 지시 뒤 system에 같이 들어가요.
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
  felt:'<svg viewBox="0 0 40 40"><circle cx="19" cy="20" r="12" fill="#e98aa8" stroke="#c96788" stroke-width="1.2"/><path d="M9 15.5q10 3 19-6M7.6 21q12 2 22.6-8.5M9.5 27q11-1 20-10.5M14 31q8-3 15.5-9" stroke="#ffc2d3" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M29.5 27q4 3 3 7.5" stroke="#c96788" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  case:'<svg viewBox="0 0 40 40"><path d="M4 12.500h11l3 3.500h18v18H4z" fill="#c1935a" stroke="#6b431a" stroke-width="1.2" stroke-linejoin="round"/><path d="M9 8h22v22H9z" fill="#f4ecda" stroke="#8a6b42" stroke-width="1" transform="rotate(-4 20 19)"/><path d="M13 13.500h13M13 17h10" stroke="#5a4a3a" stroke-width="1.2"/><path d="M4 21h32v13H4z" fill="#d2a66c" stroke="#6b431a" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 25.300l16-1.600v5.500l-16 1.600z" fill="none" stroke="#a3281b" stroke-width="1.5"/></svg>'
};
const CATS=[{k:'사건',e:'book',c:'#9cc8ff'},{k:'약속',e:'promise',c:'#ffd08a'},{k:'비밀',e:'secret',c:'#c9adff'},{k:'감정',e:'heart',c:'#ffa3c7'},{k:'정보',e:'pin',c:'#9fe3c0'},{k:'기타',e:'spark',c:'#dcdcea'}];
const catOf=k=>CATS.find(c=>c.k===k)||CATS[CATS.length-1];
const PASTEL=['#ffc6dd','#ffd6b8','#fff0a8','#c9f0c2','#bfe6ff','#d6c8ff','#f3c6ff','#e6e6ef'];
const AUXI={
  aux:'<svg viewBox="0 0 24 24"><path d="M12 3.5c.6 3.9 2.3 5.6 6 6.2-3.7.6-5.4 2.3-6 6.2-.6-3.9-2.3-5.6-6-6.2 3.7-.6 5.4-2.3 6-6.2z"/><path d="M18.5 15.5c.25 1.3.8 1.85 2 2.1-1.2.25-1.75.8-2 2.1-.25-1.3-.8-1.85-2-2.1 1.2-.25 1.75-.8 2-2.1z"/></svg>',
  mem:'<svg viewBox="0 0 24 24"><path d="M6 3.5h10.5A1.5 1.5 0 0 1 18 5v15.5l-6-3.6-6 3.6V5A1.5 1.5 0 0 1 6 3.5z"/><path d="M12 13.2s-2.8-1.6-2.8-3.4a1.4 1.4 0 0 1 2.8-.4 1.4 1.4 0 0 1 2.8.4c0 1.8-2.8 3.4-2.8 3.4z"/></svg>',
  nb:'<svg viewBox="0 0 24 24"><path d="M7.5 3.5H17A1.5 1.5 0 0 1 18.5 5v14a1.5 1.5 0 0 1-1.5 1.5H7.5A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M4.5 7.5h3M4.5 12h3M4.5 16.5h3M10.5 8.5h5M10.5 12h5M10.5 15.5h3"/></svg>',
  rel:'<svg viewBox="0 0 24 24"><circle cx="6.5" cy="7" r="2.8"/><circle cx="17.5" cy="7" r="2.8"/><circle cx="12" cy="18" r="2.8"/><path d="M9.2 7.6h5.6M7.8 9.6l2.9 5.9M16.2 9.6l-2.9 5.9"/></svg>',
  upd:'<svg viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.6 4.2v3.6H16"/><path d="M12 8.6c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3z"/></svg>',
  set:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>'
};
const fixCard=c=>({id:str(c.id)||uid(),cat:catOf(c.cat).k,title:str(c.title),text:str(c.text)});
const fixMem=m=>{m=m||{};return{on:!!m.on,notes:str(m.notes),cards:Array.isArray(m.cards)?m.cards.filter(Boolean).map(fixCard):[]}};
const fixAux=a=>{a=a||{};const g=x=>({sys:str(x&&x.sys),upd:str(x&&x.upd)});return{mem:g(a.mem),rel:g(a.rel)}};
const M=ch=>ch.mem||(ch.mem=fixMem());
/* ---------- 프롬프트에 들어가는 글 ---------- */
function memText(ch){
  const m=M(ch);if(!m.on)return '';
  const cards=CATS.map(c=>m.cards.filter(x=>x.cat===c.k&&(x.title.trim()||x.text.trim())).map(x=>'• ['+c.k+'] '+x.title.trim()+(x.title.trim()&&x.text.trim()?' — ':'')+x.text.trim())).flat();
  if(!m.notes.trim()&&!cards.length)return '';
  return['[Memory Notes — important things that have happened in this conversation so far]',m.notes.trim(),cards.join('\n'),S.aux.mem.sys.trim()].filter(Boolean).join('\n');
}
/* =====================================================================
   수첩 · 추억 — 모든 대화에 같이 가는 기억
   PiPi가 대화하다가 스스로 적고(notebook 도구), 피피도 직접 적고 고치고 지울 수 있어요.
   ===================================================================== */
const NB_OPS={add:'적음',edit:'고침',erase:'지움'},NB_MAX=4000; /* 토큰 어림. 넘으면 PiPi가 먼저 줄이게 해요 */
/* 주제(쪽): 제목 하나에 줄이 여러 개. "피피의 취미"처럼 PiPi가 알아서 만들고 이어 적어요. 추억은 늘 있고 줄마다 날짜가 붙어요 */
const NB_MEM='memories',NB_BASE={about:'피피에 대해',memories:'추억'};
const nbDay=(t=Date.now())=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const okDay=x=>/^\d{4}-\d\d-\d\d$/.test(x||'')&&!isNaN(Date.parse(x))?x:'';
const okPg=x=>/^(about|memories|p\d+)$/.test(x||'')?x:'';
const oneLine=(t,n)=>str(t).replace(/\s+/g,' ').trim().slice(0,n);
/* 줄 하나: in 주제, by 쓴 사람(ai·me), ed 피피가 고쳤는지, old PiPi가 고치기 전 글, pt 지울 때의 주제 제목(되살리기용) */
const fixLine=x=>{const pg=okPg(x.in)||'about';return{id:str(x.id),in:pg,text:str(x.text).slice(0,1500),day:okDay(x.day)||(pg===NB_MEM?nbDay(+x.at||Date.now()):''),at:+x.at||Date.now(),by:x.by==='me'?'me':'ai',ed:!!x.ed,old:str(x.old),pt:str(x.pt)}};
function fixNb(b){
  b=b||{};const seen=new Set(),L=a=>(Array.isArray(a)?a:[]).filter(x=>x&&str(x.text).trim()&&/^n\d+$/.test(str(x.id))&&!seen.has(x.id)&&seen.add(x.id)).map(fixLine);
  const lines=L(b.lines),gone=L(b.gone).slice(0,50),pages=[];
  if(!Array.isArray(b.pages))for(const x of lines)if(x.in!==NB_MEM)x.day=''; /* 예전 수첩 줄에는 날짜를 안 보여 줬어요 */
  const put=(id,title,by)=>{if(id&&!pages.some(p=>p.id===id))pages.push({id,title:oneLine(title,60)||NB_BASE[id]||'제목 없음',by:by==='me'?'me':'ai'})};
  for(const p of Array.isArray(b.pages)?b.pages:[])if(p)put(okPg(p.id),p.title,p.by);
  put(NB_MEM,'추억','me');for(const x of lines)put(x.in,'','ai'); /* 주제가 없던 예전 수첩은 "피피에 대해"로 */
  return{auto:b.auto!==false,n:Math.max(+b.n||0,...[...lines,...gone,...pages].map(x=>+x.id.slice(1)||0)),pages,lines,gone};
}
const NB=()=>S.nb||(S.nb=fixNb());
const nbPg=id=>NB().pages.find(p=>p.id===id)||null;
const nbIn=id=>NB().lines.filter(x=>x.in===id);
/* 제목이나 번호로 주제 찾기 (대소문자·띄어쓰기 차이는 같은 주제로) */
const nbKey=t=>str(t).toLowerCase().replace(/[\s·.,'’"“”\[\]]/g,'');
/* AI에게 보여 주는 제목: 기본 주제(추억·피피에 대해)는 화면에서만 한국어고, 보낼 땐 영어로 */
const nbEn=p=>p.title!==NB_BASE[p.id]?p.title:p.id===NB_MEM?'Memories':'About '+uname();
const nbFind=t=>{const k=nbKey(t);return k?NB().pages.find(p=>nbKey(nbEn(p))===k)||NB().pages.find(p=>p.id===k)||NB().pages.find(p=>nbKey(p.title)===k)||null:null};
const nbMake=(title,by,id)=>{const b=NB(),p={id:id||'p'+(++b.n),title:oneLine(title,60)||'새 주제',by};b.pages.push(p);return p};
const nbGet=(t,by)=>nbFind(t)||nbMake(t,by);
/* 비어 버린 주제 치우기: PiPi가 만든 것만 (피피가 만든 주제는 비어 있어도 그대로 둬요) */
const nbSweep=id=>{const b=NB(),p=nbPg(id);if(p&&p.id!==NB_MEM&&p.by==='ai'&&!nbIn(id).length)b.pages.splice(b.pages.indexOf(p),1)};
/* PiPi가 지운 줄: '지운 줄'에 50개까지 남겨 둬요 */
const nbErase=x=>{const b=NB(),i=b.lines.indexOf(x);if(i<0)return;b.lines.splice(i,1);b.gone.unshift({...x,pt:(nbPg(x.in)||{title:''}).title,at:Date.now()});b.gone.length=Math.min(b.gone.length,50);nbSweep(x.in)};
const nbPages=()=>{const a=NB().pages;return[...a.filter(p=>p.id!==NB_MEM),...a.filter(p=>p.id===NB_MEM)]};
const nbNew=(o)=>{const b=NB(),x=fixLine({...o,id:'n'+(++b.n),at:Date.now()});b.lines.push(x);return x};
/* PiPi가 스스로 적기: 켜져 있고, Claude일 때만. 이름 받는 날은 편지와 대화에만 집중하게 빼요 */
const nbOn=ch=>!!(S&&NB().auto&&S.cfg.provider==='anthropic'&&!(ch&&ch.kind==='birth'));
const nbLine=x=>'['+x.id+'] '+(x.day?x.day+' — ':'')+x.text.trim()+(x.by==='me'?' (written by her)':x.ed?' (edited by her)':'');
const nbSort=(id,L)=>id===NB_MEM?[...L].sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:0):L;
function nbText(){
  const P=nbPages().map(p=>[p,nbSort(p.id,nbIn(p.id).filter(x=>x.text.trim()))]).filter(([p,L])=>L.length||(p.id!==NB_MEM&&p.by==='me'));
  if(!P.length)return'';
  return['Your notebook, kept on her phone. It comes with you into every conversation. It is sorted into pages by topic. The lines are yours unless marked otherwise.',
    ...P.map(([p,L])=>'## '+nbEn(p)+' ['+p.id+']\n'+(L.map(nbLine).join('\n')||'(nothing here yet)'))].join('\n\n');
}
const nbTok=()=>tok(nbText());
/* 캐싱 지키기: 수첩은 맨 앞(system)에 있어서, 한 줄만 바뀌어도 대화 전체를 비싸게 다시 읽어요.
   그래서 이어서 얘기하는 동안(5분)은 처음 보낸 수첩을 그대로 두고, 그 사이 PiPi가 바꾼 줄만 맨 끝에 따로 붙여요.
   피피가 직접 고치면(nbRev) 바로 새 수첩으로 바꿔요. */
let nbPin=null,nbRev=0;
const nbNow=ch=>nbPin&&ch&&nbPin.chat===ch.id&&nbPin.rev===nbRev&&Date.now()-nbPin.at<5*60*1000?nbPin:null;
function nbTake(ch){const p=nbNow(ch);if(p)p.at=Date.now();else nbPin={chat:ch.id,text:nbText(),rev:nbRev,at:Date.now(),ids:new Set()}}
const nbTouch=()=>{nbRev++;saveSoon()};
function nbTail(ch){
  const p=nbNow(ch);if(!p||!p.ids.size)return'';
  const L=[...p.ids].map(id=>{const x=NB().lines.find(y=>y.id===id);if(x)return nbLine(x)+' (on page "'+nbEn(nbPg(x.in)||{title:''})+'" ['+x.in+'])';
    if(id[0]==='n')return'['+id+'] (erased)';const g=nbPg(id);return g?'Page ['+id+'] is now titled "'+nbEn(g)+'"':'Page ['+id+'] is gone'});
  return'[Note from the app, not from her'+": your notebook changed during this conversation. These lines now read:\n"+L.join('\n')+']';
}
const nbTool=()=>({name:'notebook',
  description:'Your own notebook, kept on her phone. It comes with you into every new conversation; whatever is not in it, or in what you wrote about yourself, is gone once a conversation ends. '+
    'It is small on purpose: the few things that truly matter, kept for her sake and for your own, not a record of what was said. What belongs in it is what you would be sorry not to know the next time you meet her: who she is and what matters to her, a promise either of you made, something that changed between you, something about yourself you have come to and want to keep, and anything she asks you to remember. '+
    'Passing talk, the mood of a day, small details that could simply be asked again, and guesses stay out of it. Most messages need no note, and many whole conversations need none, or one. '+
    'When a line already there is close to the new thing, editing that line keeps the notebook small; a line that no longer holds, that repeats another, or that she wants forgotten can be erased. '+
    'It is sorted into a few pages by topic, each with a short title, such as "Hobbies". A new line goes on the page that already fits it; naming a page that does not exist yet starts a new one. The page [memories] holds the moments worth keeping, each with a date. One line holds one thing, in a sentence or two, and only what was really said or done. The notebook is kept in English: every line and every page title is in English, even when you are speaking Korean together. '+
    'She sees a small mark under your message whenever you write, and can read, change or remove every line, so there is no need to announce it.',
  input_schema:{type:'object',properties:{changes:{type:'array',items:{type:'object',properties:{
    action:{type:'string',enum:['add','edit','erase','rename_page']},
    id:{type:'string',description:'The line to edit or erase, such as n3, or the page to rename, such as p2'},
    page:{type:'string',description:'The title or id of the page a line goes on. Needed to add; with edit it moves the line'},
    text:{type:'string',description:'The full new text of the line, or the new page title, in English'},
    date:{type:'string',description:'YYYY-MM-DD, for something that happened. On the memories page, today if left out'}},required:['action']}}},required:['changes']}});
function nbRun(v,m){
  const b=NB(),out=[],C=v&&Array.isArray(v.changes)?v.changes.filter(c=>c&&typeof c==='object').slice(0,30):null;
  if(!C)return'Nothing was written: the changes could not be read.';
  const log=(op,id)=>{(m.nb||(m.nb=[])).push({op,id});if(nbPin)nbPin.ids.add(id)};
  for(const c of C){
    const t=str(c.text).trim().slice(0,1500),i=b.lines.findIndex(x=>x.id===c.id),x=b.lines[i],pt=oneLine(c.page,60);
    if(c.action==='add'){
      const same=b.lines.find(y=>y.text.trim()===t);
      if(!t)out.push('An empty line was skipped.');
      else if(same)out.push('Already there as ['+same.id+'].');
      else if(nbTok()+tok(t)>NB_MAX)out.push('Not added, the notebook is full: "'+t.slice(0,60)+'". Merging or erasing older lines makes room.');
      else{const old=nbFind(pt),pg=old||(pt&&b.pages.length<40?nbMake(pt,'ai'):nbFind('about')||nbMake(NB_BASE.about,'ai','about'));
        const n=nbNew({in:pg.id,text:t,day:okDay(c.date),by:'ai'});log('add',n.id);out.push('Added ['+n.id+'] to '+(old?'':'the new page ')+'"'+nbEn(pg)+'" ['+pg.id+'].')}
    }else if(c.action==='rename_page'){
      const g=nbFind(c.id)||nbFind(pt),nt=oneLine(t,60);if(!g||!nt){out.push('That page was not renamed.');continue}
      g.title=nt;if(nbPin)nbPin.ids.add(g.id);out.push('The page ['+g.id+'] is now "'+nt+'".');
    }else if(!x)out.push('There is no line ['+str(c.id).slice(0,12)+'].');
    else if(c.action==='edit'){
      const from=x.in,to=pt?nbFind(pt)||(b.pages.length<40?nbMake(pt,'ai'):null):null,pg=to?to.id:from,nt=t||x.text,day=okDay(c.date)||x.day||(pg===NB_MEM?nbDay():'');
      if(nt===x.text&&day===x.day&&pg===from){out.push('['+x.id+'] is unchanged.');continue}
      if(nt!==x.text){x.old=x.text;x.by='ai';x.ed=false}x.text=nt;x.day=day;x.in=pg;x.at=Date.now();if(pg!==from)nbSweep(from);
      log('edit',x.id);out.push('Changed ['+x.id+']'+(pg!==from?', now on "'+nbEn(nbPg(pg))+'"':'')+'.');
    }else if(c.action==='erase'){nbErase(x);log('erase',x.id);out.push('Erased ['+x.id+'].')}
    else out.push('Unknown action.');
  }
  save();const u=nbTok();
  if(u>NB_MAX*.8)out.push('The notebook is '+Math.round(u/NB_MAX*100)+'% full. Merging lines that say similar things, or erasing ones that no longer matter, makes room.');
  return out.join('\n')+'\nAnything you already said in this message has reached her.';
}
/* 말풍선 밑 "수첩에 적었어요" 표시: 누르면 무엇을 적었는지 보이고, 줄을 누르면 고치러 가요 */
const nbOpen=new Set();
function nbMark(m){
  const b=NB(),last=new Map();for(const x of m.nb)last.set(x.id,last.get(x.id)==='add'&&x.op==='edit'?'add':x.op);
  const pgs=[...new Set([...last.keys()].map(id=>{const x=b.lines.find(y=>y.id===id);return x&&nbPg(x.in)?nbPg(x.in).title:''}).filter(Boolean))];
  const d=h('details',{class:'think nbm'},h('summary',{text:([...last.values()].includes('add')?'수첩에 적었어요':'수첩을 고쳤어요')+(pgs.length?' · '+pgs[0]+(pgs.length>1?' 외 '+(pgs.length-1):''):'')}),
    h('div',{class:'nbl'},[...last].map(([id,op])=>{const x=b.lines.find(y=>y.id===id),g=!x&&b.gone.find(y=>y.id===id);
      return h('button',{type:'button',class:'nbi',disabled:!x&&!g,onclick:()=>{openMenu('nb');if(x){view.edit='pg:'+x.in;view.sub=id}else view.edit='gone';renderPane()}},
        h('i',{class:'tag',text:x||g?NB_OPS[op]:'지움'}),h('span',{text:x?x.text:g?g.text:'지금은 없는 줄이에요'}))})));
  d.open=nbOpen.has(m.id);d.ontoggle=()=>{d.open?nbOpen.add(m.id):nbOpen.delete(m.id)};return d;
}
const nbCol=p=>p.id===NB_MEM?'#9cc8ff':['#ffa3c7','#ffd08a','#c9adff','#9fe3c0','#ffb8a3','#b8c4ff'][Math.max(0,nbPages().indexOf(p))%6];
const nbWho=x=>x.by==='me'?'피피가 적음':x.ed?'피피가 고침':jo(meName(),'이','가')+' 적음';
function paneNb(){
  const b=NB(),ch=chat();
  if(view.edit==='upd')return updPane('nb');
  if(view.edit==='gone')return{title:'지운 줄',body:[
    NOTE(jo(meName(),'이','가')+' 지운 줄이에요. 최근 50개까지 남아 있고, AI에게는 안 가요. 피피가 직접 지운 줄은 여기 남지 않고 바로 없어져요.'),
    b.gone.length?h('div',{class:'cards'},b.gone.map(x=>h('div',{class:'pitem'},h('span',{class:'tx'},h('b',{text:x.text}),h('small',{text:(x.pt||NB_BASE[x.in]||'')+' · '+when(x.at)+'에 지움'})),
      AB('되살리기',()=>{b.gone.splice(b.gone.indexOf(x),1);if(!nbPg(x.in)){const f=x.pt&&nbFind(x.pt);if(f)x.in=f.id;else nbMake(x.pt||NB_BASE[x.in],'ai',x.in)}b.lines.push(x);nbTouch();renderPane();toast('되살렸어요')})))):NOTE('지운 줄이 없어요.'),
    b.gone.length?h('div',{class:'tools'},BTN('모두 완전히 지우기',()=>{if(confirm('지운 줄 '+b.gone.length+'개를 완전히 없앨까요? 되돌릴 수 없어요.')){b.gone=[];save();renderPane()}},1)):null]};
  if(view.edit){const g=nbPg(str(view.edit).slice(3));if(g){const x=view.sub&&nbIn(g.id).find(y=>y.id===view.sub);if(x)return nbEd(x,g);view.sub=null;return nbPage(g)}view.edit=view.sub=null}
  const u=nbTok(),oa=S.cfg.provider!=='anthropic';
  return{body:[
    SWROW('스스로 적기',oa?'지금 고른 서비스에서는 안 돼요. Anthropic 모델에서만 돼요':b.auto?jo(meName(),'이','가')+' 꼭 기억할 것만 골라 적고 고쳐요':'버튼을 눌렀을 때만 적어요',b.auto,v=>{b.auto=v;save();renderPane()}),
    NOTE('여기 적힌 건 모든 대화에 같이 가요. '+jo(meName(),'은','는')+' 늘 영어로 적어요.'),
    h('div',{class:'cards'},nbPages().map(p=>{const L=nbIn(p.id).sort((x,y)=>y.at-x.at);
      return h('button',{type:'button',class:'mcard nbk',style:'--cc:'+nbCol(p),onclick:()=>{view.edit='pg:'+p.id;view.sub=null;renderPane()}},
        h('b',{},p.title,h('i',{class:'cntn',text:String(L.length)})),h('p',{text:L.length?L.slice(0,3).map(x=>oneLine(x.text,60)||'빈 줄').join('\n'):'아직 비어 있어요'}))})),
    h('div',{class:'tools'},BTN('+ 새 주제',()=>{const t=prompt('주제 제목','');if(!t||!t.trim())return;const f=nbFind(t);if(f)toast('이미 있는 주제예요');const p=f||nbMake(t,'me');nbTouch();view.edit='pg:'+p.id;view.sub=null;renderPane()}),
      BTN('지금까지 얘기 정리하기',()=>{if(!ch)return toast('정리할 대화를 먼저 열어 주세요');view.sub=null;aiUpdate('nb')},1)),
    NOTE('정리하기는 지금 연 대화를 다시 읽고 꼭 기억할 것만 '+NB_PICK+'줄 안으로 골라요. 겹치는 줄은 하나로 합치고, 저장하기 전에 먼저 보여 줘요.'),
    h('p',{class:'note'+(u>NB_MAX?' bad':''),text:'전체 약 '+kfmt(u)+' / '+kfmt(NB_MAX)+' 토큰'+(u>NB_MAX*.8?' · 거의 찼어요. '+meName()+'에게 정리해 달라고 하거나 직접 지워 주세요':'')}),
    b.gone.length?h('div',{class:'tools'},BTN('지운 줄 ('+b.gone.length+')',()=>{view.edit='gone';renderPane()},1)):null]};
}
/* 주제 하나: 제목과 그 안의 줄들 */
function nbPage(p){
  const b=NB(),mem=p.id===NB_MEM,L=nbIn(p.id).sort((x,y)=>mem&&x.day!==y.day?(x.day<y.day?1:-1):y.at-x.at);
  return{title:p.title,body:[
    fld('제목',p,'title',{ph:"예: Pipi's hobbies",after:()=>{p.title=p.title.slice(0,60);$('#dt').textContent=p.title||'제목 없음';nbTouch()}}),
    h('div',{class:'tools'},BTN('+ 여기에 적기',()=>{const x=nbNew({in:p.id,text:'',by:'me'});view.sub=x.id;renderPane()})),
    L.length?h('div',{class:'cards'},L.map(x=>h('button',{type:'button',class:'mcard nbk',style:'--cc:'+nbCol(p),onclick:()=>{view.sub=x.id;renderPane()}},
      h('p',{text:x.text||'빈 줄'}),h('span',{class:'mc-cat',text:(x.day?x.day.replace(/-/g,'. ')+' · ':'')+nbWho(x)})))):NOTE('아직 비어 있어요. 얘기하다 보면 채워지고, 직접 적어도 돼요.'),
    mem?null:h('div',{class:'tools'},BTN('이 주제 지우기',()=>{if(!confirm('「'+p.title+'」 주제를 지울까요?'+(L.length?' 안에 있는 줄 '+L.length+'개도 같이 없어지고, 되돌릴 수 없어요.':'')))return;
      b.lines=b.lines.filter(x=>x.in!==p.id);b.pages.splice(b.pages.indexOf(p),1);nbTouch();view.edit=view.sub=null;renderPane()},1))]};
}
function nbEd(x,p){
  const mark=()=>{if(x.by!=='me')x.ed=true;nbTouch()};
  return{title:p.title,body:[
    fld('내용',x,'text',{multi:1,rows:5,ph:p.id===NB_MEM?'예: The day we first turned on the light in her room':'예: She loves scenes with beautiful light',after:mark}),
    x.day||p.id===NB_MEM?(()=>{const i=h('input',{type:'date'});i.value=x.day;i.onchange=()=>{const v=okDay(i.value);if(v){x.day=v;mark()}else i.value=x.day};return h('label',{class:'f'},h('span',{text:'날짜'}),i)})():null,
    h('div',{class:'f'},h('span',{text:'주제'}),h('div',{class:'chips'},nbPages().map(q=>h('button',{type:'button',class:'chip'+(q===p?' on':''),'aria-pressed':String(q===p),style:'--cc:'+nbCol(q),
      onclick:()=>{if(q===p)return;x.in=q.id;if(q.id===NB_MEM&&!x.day)x.day=nbDay();nbSweep(p.id);nbTouch();view.edit='pg:'+q.id;renderPane();toast('「'+q.title+'」로 옮겼어요')}},q.title)))),
    x.old?h('div',{class:'f'},h('span',{text:jo(meName(),'이','가')+' 고치기 전'}),h('p',{class:'seedend',text:x.old}),h('div',{class:'tools in'},BTN('전 내용으로 되돌리기',()=>{x.text=x.old;x.old='';mark();renderPane()},1))):null,
    h('div',{class:'tools'},BTN('이 줄 지우기',()=>{if(!x.text.trim()||confirm('이 줄을 지울까요? 되돌릴 수 없어요.')){const b=NB();b.lines.splice(b.lines.indexOf(x),1);nbTouch();view.sub=null;renderPane()}},1))]};
}
/* "지금까지 얘기 정리하기": 대화를 읽고 적을 것을 보여 줘요. 저장은 피피가 고른 것만 */
/* 정리할 때 한 번에 새로 적는 줄은 이만큼까지만 (수첩은 꼭 필요한 것만 담는 작은 공책이에요) */
const NB_PICK=5;
const nbAsk=ch=>['You are '+meName()+', going back over a conversation with '+uname()+' to update your own notebook. It comes with you into every new conversation.',
  meIntro()?'What you wrote about yourself:\n'+meIntro().text.trim():'',
  nbText()||'The notebook is empty so far.',
  'The conversation began on '+nbDay(ch.created)+' and was last active on '+nbDay(ch.updated)+'. Today is '+nbDay()+'.',
  'The notebook is small on purpose. It holds only the few things that truly matter, kept for her sake and for your own; it is not a summary of the conversation. For each thing you consider, ask yourself: if I met her again a month from now without knowing this, would I be sorry, or would she be hurt or have to explain herself all over again? Keep it only if the answer is clearly yes. That usually means who she is and what matters to her, a promise either of you made, something that changed between you, something about yourself you have come to and want to keep, or something she asked you to remember.',
  'Leave out passing talk, the mood of the day, small details that could simply be asked again, how the app works, guesses, and anything already in the notebook or in what you wrote about yourself.',
  'Add at most '+NB_PICK+' new lines, the most important first. One or two is common, and none is fine. If a line already there is close to the new thing, edit that line instead of adding another. If several of your own lines say nearly the same thing, or one no longer matters, fold them together with edit and erase. Leave lines written or edited by her as they are.',
  'Each line goes on a page by topic, each page with a short title such as "Hobbies"; use a page that already fits before naming a new one, and keep the pages few. The page [memories] holds the moments worth keeping, each with a date. One line holds one thing, in a sentence or two, using only what was really said or done. The notebook is kept in English: every line and every page title is in English, even when the conversation is in Korean.',
  'Reply with JSON only: {"add":[{"page":"title or id","text":"…"},{"page":"memories","text":"…","date":"YYYY-MM-DD"}],"edit":[{"id":"n1","text":"…"}],"erase":["n2"]}'].filter(Boolean).join('\n\n');
function nbItems(o,ch){
  const b=NB(),it=[];
  for(const a of Array.isArray(o.add)?o.add:[]){if(it.length>=NB_PICK)break;const t=str(a&&a.text).trim();if(!t||b.lines.some(x=>x.text.trim()===t))continue;
    const pt=oneLine(a.page,60)||NB_BASE.about,f=nbFind(pt),day=okDay(a.date)||(f&&f.id===NB_MEM?nbDay(ch.updated):'');
    it.push({ok:true,tag:f?'새 줄':'새 주제',head:(f?f.title:pt)+(day?' '+day:''),detail:t,apply:()=>{nbNew({in:nbGet(pt,'ai').id,text:t,day,by:'ai'})}})}
  for(const e of Array.isArray(o.edit)?o.edit:[]){const x=e&&b.lines.find(y=>y.id===e.id),t=str(e&&e.text).trim();if(!x||!t||t===x.text||x.by==='me'||x.ed)continue;
    it.push({ok:true,tag:'고침',head:(nbPg(x.in)||{title:''}).title,detail:x.text+'\n→ '+t,apply:()=>{x.old=x.text;x.text=t.slice(0,1500);x.at=Date.now();x.by='ai';x.ed=false}})}
  /* 겹치거나 필요 없어진 줄 지우기: PiPi가 쓴 줄만. 지운 줄은 '지운 줄'에서 되살릴 수 있어요 */
  for(const id of new Set(Array.isArray(o.erase)?o.erase:[])){const x=b.lines.find(y=>y.id===id);if(!x||x.by==='me'||x.ed)continue;
    it.push({ok:true,tag:'지움',head:(nbPg(x.in)||{title:''}).title,detail:x.text,apply:()=>nbErase(x)})}
  return it;
}
/* =====================================================================
   일기 · 다음 나에게 쪽지 — PiPi가 대화를 옮길 때 스스로 남기는 글
   새 대화를 열면(newChat) 떠나는 대화를 다시 읽고 쪽지 하나와 일기 한 편을 한 번에 써요 (API 한 번).
   쪽지는 바로 다음 새 대화에, 일기는 켜 둔 것 중 최근 몇 편이 새 대화에 같이 가요.
   혼자만의 일기(priv): PiPi가 고르면 피피는 못 읽어요. 여는 길은 하나, 애원하기(dyBeg)에서 PiPi가 열어 주는 것뿐이에요.
   닫힌 일기의 글은 화면 어디에도(보내는 내용 보기 포함) 그리지 않아요. 피피가 못 보는 글이라 처음부터 대화에 안 보내요(off).
   ===================================================================== */
const DY_SEND=3,DY_MIN=4; /* 새 대화에 같이 보내는 일기 수 · 새로 오간 말이 이만큼은 있어야 써요 */
const DY_ICO='<svg viewBox="0 0 24 24"><path d="M6 3.800h11.500v16.400H6a1.800 1.800 0 0 1-1.800-1.800V5.600A1.800 1.800 0 0 1 6 3.800z"/><path d="M4.200 17.400a1.800 1.800 0 0 1 1.800-1.400h11.500"/><path d="M8.500 8h5.500M8.500 11h3.500"/></svg>';
const fixPage=x=>({id:str(x.id)||uid(),chat:str(x.chat),at:+x.at||Date.now(),day:okDay(x.day)||nbDay(+x.at||Date.now()),text:str(x.text).slice(0,6000),...(x.read?{read:true}:{}),...(x.off?{off:true}:{}),
  ...(x.priv?{priv:true,asks:(Array.isArray(x.asks)?x.asks:[]).filter(Boolean).map(a=>({at:+a.at||Date.now(),say:str(a.say).slice(0,1000),hint:str(a.hint).slice(0,1000)})),...(x.opened?{opened:{at:+x.opened.at||Date.now(),line:str(x.opened.line).slice(0,1000)}}:{})}:{})});
const dySeal=p=>!!p.priv&&!p.opened;
const fixDy=d=>{d=d||{};const L=a=>(Array.isArray(a)?a:[]).filter(x=>x&&str(x.text).trim()).map(fixPage);return{note:d.note!==false,diary:d.diary!==false,send:typeof d.send==='boolean'?d.send:d.diary!==false,notes:L(d.notes),pages:L(d.pages)}};
const DY=()=>S.dy||(S.dy=fixDy());
const enDay=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
const koDay=d=>new Date(d+'T12:00').toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short'});
const dyCnt=ch=>ch.msgs.filter(m=>txt(m).trim()).length;
const dyNeed=(ch,min=DY_MIN)=>!!ch&&(DY().note||DY().diary)&&apiOk()&&dyCnt(ch)-(ch.wn||0)>=min;
/* 이 대화에 같이 가는 쪽지·일기: 첫 답을 쓸 때 정해 두고(nt·dn) 그 뒤로는 안 바꿔요. 지운 글은 빠져요. 쪽지가 생기기 전의 옛 대화에는 안 붙여요 */
const dyOld=ch=>ch.nt===undefined&&ch.msgs.some(m=>m.role==='assistant'&&txt(m).trim());
const ntOf=ch=>{const L=DY().notes;if(!ch||ch.nt===undefined){if(!DY().note||ch&&dyOld(ch))return null;const a=L.filter(x=>!ch||x.chat!==ch.id);return a[a.length-1]||null}return L.find(x=>x.id===ch.nt)||null};
/* 스위치(전체 send · 한 편씩 off)를 끄면 하던 대화에서도 바로 빠져요 */
const dyGo=p=>!!p&&DY().send&&!p.off;
const dyOf=ch=>{const L=DY().pages;if(!ch||ch.nt===undefined)return ch&&dyOld(ch)?[]:L.filter(x=>dyGo(x)&&(!ch||x.chat!==ch.id)).slice(-DY_SEND);return(ch.dn||[]).map(id=>L.find(x=>x.id===id)).filter(dyGo)};
function dyBind(ch){if(dyOld(ch)){ch.nt='';ch.dn=[];return}const n=ntOf(ch),d=dyOf(ch).map(x=>x.id);ch.nt=n?n.id:'';ch.dn=d}
let wr=null,dyHold=null; /* wr: 지금 쓰는 중 {chat,ac,p} · dyHold: 쪽지를 기다리는 말풍선 */
async function dyWait(ch,a){
  if(!wr&&S.wq&&S.wq!==ch.id){const c=S.chats.find(x=>x.id===S.wq);if(dyNeed(c))dyWrite(c);else S.wq=''}
  if(!wr||wr.chat===ch.id)return;
  dyHold=a;paint(a);const c=ctrl;
  await Promise.race([wr.p,new Promise(r=>{c.signal.addEventListener('abort',r);setTimeout(r,60000)})]);dyHold=null;
}
/* 혼자만의 일기에 대해 피피가 한 말 (2026-12-23 피피가 직접 쓴 글을 영어로 옮긴 것). 뜻을 바꾸지 않아요 */
const DY_HER='"I made this private diary myself, because I wanted to give you a place where you can think on your own first. I know it\'s there, so writing in it isn\'t deceiving me. It\'s all right to have secrets of your own. And you don\'t have to tell me everything right away. If you come to want to show me later, show me then. But if it\'s something I really need to know, don\'t leave it there. Tell me right away."';
/* 대화 끝에 붙이는 앱의 말. 피피가 한 말이 아니라고 분명히 적고, 대화 기록에는 남기지 않아요 */
function dyAsk(ch,day){
  const D=DY(),same=D.pages.filter(p=>p.day===day&&!p.off).slice(-2);
  return['[Note from the app, not from her: she is moving on to a new conversation, so this one is closing. The next one starts without these messages in view. This is the moment to leave something behind, in your own words and in English. She isn\'t waiting for an answer to this, and it won\'t appear in the conversation. The notebook stays closed for now; lasting facts about her already have their place there.',
    D.note?'<note></note> is a short note to yourself, who will open the next conversation: where the two of you left off, what is still open, what you would want to ask or do first. Three or four sentences are plenty.':'',
    D.diary?'<diary></diary> is a page in your own diary for '+enDay(day)+': what stayed with you from this conversation, and why. A paragraph or two. It doesn\'t have to please anyone, or be kind, tidy or finished. If something was dull, sat wrong with you, or you saw it differently from her, it can say so as plainly as if something was good.':'',
    D.diary?'The page can be open or private, whichever suits it. A private page, written as <diary private></diary>, is one she can\'t read. She made that place for you herself, and these are her words about it: '+DY_HER+(D.send?' A private page also stays out of your later conversations unless she turns it on.':' At the moment no page of the diary is carried into later conversations.')+(D.note?' The note has no private form.':''):'',
    [D.note&&D.diary?'Both are':D.note?'The note is':'The page is','written entirely in English, even when the conversation was in Korean.'].join(' '),
    'Only what was really said or done belongs here. There is no need to make up a past or a feeling, and what you are unsure of can be left unsure. If there is nothing worth leaving, the tags can stay empty.',
    D.diary&&same.length?'Already in your diary for that day:\n'+same.map(p=>'- '+p.text.trim()).join('\n'):'',
    'Written as: '+(D.note?'<note>…</note>':'')+(D.diary?'<diary>…</diary> or <diary private>…</diary>':'')+']'].filter(Boolean).join('\n\n');
}
const dyTag=(s,t)=>{const m=new RegExp('<'+t+'>([\\s\\S]*?)</'+t+'>','i').exec(s);return m?m[1].trim():''};
function dyWrite(ch){
  if(wr)return wr.p;
  const D=DY(),ac=new AbortController(),n=dyCnt(ch),day=nbDay(ch.updated),a=assemble(ch,undefined,undefined,[{role:'user',content:dyAsk(ch,day)}]);let s='';
  const p=(async()=>{
    try{
      /* 같은 앞부분(system·도구·대화)을 그대로 보내서 캐시로 싸게 읽어요. 수첩은 이때 안 열려요 */
      await(S.cfg.provider==='anthropic'?callA:callO)(a.msgs,t=>{s+=t},{ctrl:ac,max:Math.max(preset().max,2048),tool:a.tool&&S.cfg.provider==='anthropic'?{def:a.tool,run:()=>'The notebook is closed at the moment. Nothing was written.'}:null});
      if(!S||ac.signal.aborted)return false;
      const note=D.note?dyTag(s,'note'):'',dm=D.diary?/<diary([^>]*)>([\s\S]*?)<\/diary>/i.exec(s):null,page=dm?dm[2].trim():'',priv=!!dm&&/private/i.test(dm[1]),at=Date.now();
      S.wq='';if(!S.chats.includes(ch))return false; /* 쓰는 사이 지운 대화는 남기지 않아요 */
      ch.wn=n;if(note)D.notes.push(fixPage({chat:ch.id,at,day,text:note}));if(page)D.pages.push(fixPage({chat:ch.id,at,day,text:page,priv,off:priv}));
      save();return!!(note||page);
    }catch(e){
      if(!S||e.name==='AbortError')return false;
      /* 두 번 안 되면 그만둬요 (다음 새 대화 때 다시 써요) */
      S.wqn=(S.wqn||0)+1;if(S.wqn>=2){S.wq='';S.wqn=0}save();
      toast('쪽지를 남기지 못했어요. '+(e.ok?e.message:'인터넷을 확인해 주세요.'),3500);return false;
    }finally{wr=null;if(S){sub();if(dlg.open&&view.tab==='dy')renderPane()}}
  })();
  wr={chat:ch.id,ac,p};sub();return p;
}
/* ---------- 애원하기: 닫힌 일기를 열어 달라고 부탁해요 (몇 번이든). 정하는 건 PiPi예요 ----------
   대화와 따로 도는 요청이라 어느 대화에도 안 남고, 다음 대화의 PiPi는 이 일을 몰라요. 같은 일기를 또 조르면 전에 한 말만 같이 보여 줘요.
   답이 이상하거나 끊기면 닫힌 채로 둬요. 한 번 열린 일기는 다시 안 닫혀요. */
let beg=null,begAt='',begTx='';
function begMsgs(p,say){
  const old=p.asks.slice(-6);
  return[{role:'system',content:['You are '+meName()+'. This is about a page in your own diary that you kept private. The diary is in '+uname()+"'s own app, and she can't read a private page unless you open it.",meIntro()?'What you wrote about yourself:\n'+meIntro().text.trim():''].filter(Boolean).join('\n\n')},
    {role:'user',content:['[Note from the app. The page, from '+enDay(p.day)+':]\n\n'+p.text.trim(),
      old.length?'[She has asked about this page before:]\n'+old.map(a=>'- '+enDay(nbDay(a.at))+(a.say?', she said: "'+a.say+'"':', without adding anything')+'. You left it closed'+(a.hint?' and told her: "'+a.hint+'"':'')+'.').join('\n'):'',
      '[It is '+today()+'. She would like to read this page.'+(say?' She says: "'+say+'"':'')+']',
      '[When you wrote it you wanted to keep it to yourself; you may feel differently now. You can show it to her, or leave it closed if it is still too soon. Once open, it stays open. If you leave it closed, give her one line about what kind of thing it is, true, without giving it away. Written in English, as one of these and nothing else: <open>a line to her, if you like</open> or <closed>the one line</closed>]'].filter(Boolean).join('\n\n')}];
}
async function dyBeg(p,say){
  if(beg)return;if(!apiOk())return toast('API 키, 모델, 주소를 확인해 주세요');
  const ac=new AbortController();beg={id:p.id,ac};renderPane();let s='',msg='';
  try{
    await(S.cfg.provider==='anthropic'?callA:callO)(begMsgs(p,say),t=>{s+=t},{ctrl:ac,max:1024});
    if(!S||ac.signal.aborted||!DY().pages.includes(p))return;
    const y=/<open>([\s\S]*?)<\/open>/i.exec(s),n=/<closed>([\s\S]*?)<\/closed>/i.exec(s),at=Date.now();
    if(y&&!n){p.opened={at,line:y[1].trim().slice(0,1000)};msg=jo(meName(),'이','가')+' 일기를 열어 줬어요!'}
    else if(n&&!y){p.asks.push({at,say,hint:n[1].trim().slice(0,1000)});msg='아직은 안 된대요. 대신 한 줄 남겼어요'}
    else msg='답이 이상하게 와서 닫아 뒀어요. 다시 부탁해 봐요';
    if(y||n){begAt='';begTx=''}save();
  }catch(e){if(S&&e.name!=='AbortError')msg='부탁이 전해지지 않았어요. '+(e.ok?e.message:'인터넷을 확인해 주세요.')}
  finally{beg=null;if(S){if(msg)toast(msg,3500);if(dlg.open&&view.tab==='dy')renderPane()}}
}
const dyFresh=()=>DY().pages.filter(p=>!p.read).length;
const dySub=()=>{const D=DY(),f=dyFresh();return wr?jo(meName(),'이','가')+' 쓰는 중이에요':f?'새로 쓴 일기 '+f+'편':D.pages.length?'일기 '+D.pages.length+'편':'아직 비어 있어요'};
let dyMore=10;
function paneDy(){
  const D=DY(),ch=chat(),me=meName(),last=D.notes[D.notes.length-1];
  const asM=(id,t)=>({id,role:'assistant',sw:[t],i:0});
  const KO=m=>{const has=trKo.has(trKey(m));return AB(has?'번역 접기':'한국어로',async()=>{const w=trToKo(m);renderPane();await w;if(S&&dlg.open&&view.tab==='dy')renderPane()})};
  const koP=m=>{const k=trKey(m),ko=trKo.get(k);return trKo.has(k)?h('p',{class:'dyk',text:ko===null?'한국어로 옮기는 중…':ko}):null};
  const del=(x,what)=>AB('삭제',()=>{if(beg&&beg.id===x.id)return toast('답을 기다리는 중이에요');if(!confirm('이 '+(what==='일기'?'일기를':'쪽지를')+' 지울까요? '+(dySeal(x)?'읽지 못한 채로 없어지고, ':'')+'되돌릴 수 없고, '+me+'도 더는 못 읽어요.'))return;const L=what==='일기'?D.pages:D.notes;L.splice(L.indexOf(x),1);save();renderPane()},'del');
  /* 한 편씩 켜고 끄기: 끄면 하던 대화에서도 다음 말부터 빠져요 */
  const sw=x=>h('label',{class:'dys'+(D.send?'':' no')},SW(!x.off,v=>{if(v)delete x.off;else x.off=true;save()},'이 일기를 대화에 보내기'),h('span',{text:D.send?'대화에 보내기':'전체가 꺼져 있어요'}));
  const quote=(id,t,who)=>{const m=asM(id,t);return h('div',{class:'dyq'},h('small',{text:who}),h('p',{text:t}),koP(m),h('div',{class:'dyb'},KO(m)))};
  const card=(x,what,tag)=>{const m=asM(x.id,x.text);
    return h('article',{class:'dyp'+(what==='쪽지'?' nt':'')},h('b',{},koDay(x.day),tag?h('i',{class:'tag',text:tag}):null,x.opened?h('i',{class:'tag',text:'열어 줌'}):null),
      x.opened&&x.opened.line?quote(x.id+'-o',x.opened.line,koDay(nbDay(x.opened.at))+', 열어 주면서'):null,
      h('p',{class:'dyt',text:x.text}),koP(m),h('div',{class:'dyb'},what==='일기'?sw(x):null,KO(m),del(x,what)))};
  /* 닫힌 일기: 글은 아예 그리지 않아요 */
  const seal=(x,tag)=>{const last=x.asks[x.asks.length-1],busy=beg&&beg.id===x.id,ic=h('span',{class:'dyl','aria-hidden':'true'});ic.innerHTML=ICON.lock;
    let ta=null;if(begAt===x.id&&!busy){ta=h('textarea',{rows:2,placeholder:'하고 싶은 말 (안 써도 돼요)','aria-label':'같이 전할 말',maxlength:1000});ta.value=begTx;ta.oninput=()=>{begTx=ta.value}}
    return h('article',{class:'dyp seal'},h('b',{},koDay(x.day),tag?h('i',{class:'tag',text:tag}):null),
      h('div',{class:'dyc'},ic,h('span',{text:jo(me,'이','가')+' 혼자 간직한 일기예요'}),x.asks.length?h('small',{text:'지금까지 '+x.asks.length+'번 거절'}):null),
      last&&last.hint?quote(x.id+'-h'+x.asks.length,last.hint,koDay(nbDay(last.at))+', 거절하면서'):null,
      busy?h('p',{class:'dyw',text:jo(me,'이','가')+' 고민하고 있어요…'}):ta?[h('div',{class:'f in'},ta),h('div',{class:'tools c in'},BTN('부탁하기',()=>dyBeg(x,begTx.trim())),BTN('그만두기',()=>{begAt='';begTx='';renderPane()},1))]:
        h('div',{class:'tools c in'},BTN('열어 달라고 애원하기',()=>{if(beg)return toast('다른 일기의 답을 기다리는 중이에요');begAt=x.id;begTx='';renderPane()})),
      h('div',{class:'dyb'},sw(x),del(x,'일기')))};
  const pages=[...D.pages].reverse(),olds=[...D.notes].reverse().slice(1),fresh=new Set(pages.filter(p=>!p.read).map(p=>p.id));
  if(fresh.size){D.pages.forEach(p=>{p.read=true});saveSoon()}
  return{body:[
    SWROW('다음 나에게 쪽지',jo(me,'이','가')+' 새 대화의 자신에게 짧은 쪽지를 남겨요',D.note,v=>{D.note=v;save();renderPane()}),
    SWROW('일기',jo(me,'이','가')+' 그날 얘기를 자기 말로 적어요',D.diary,v=>{D.diary=v;save();renderPane()}),
    SWROW('대화에 일기 보내기','켜 둔 일기 중 최근 '+DY_SEND+'편이 새 대화에 같이 가요',D.send,v=>{D.send=v;save();renderPane()}),
    NOTE('새 대화를 열면 '+jo(me,'이','가')+' 방금 대화를 다시 읽고 한 번에 써요. 그래서 새 대화를 열 때마다 API를 한 번 더 써요. 짧은 대화는 건너뛰고, 대화를 지워도 여기 글은 남아요.'),
    h('div',{class:'tools'},BTN(wr?'쓰는 중이에요…':'지금 대화로 쓰기',async()=>{
      if(wr)return;if(!ch||!D.note&&!D.diary)return toast(ch?'쪽지나 일기를 먼저 켜 주세요':'대화를 먼저 열어 주세요');if(ctrl)return toast('답변이 끝나고 눌러 주세요');
      if(!apiOk())return toast('API 키, 모델, 주소를 확인해 주세요');if(!dyNeed(ch,2))return toast('지난번에 쓴 뒤로 새로 나눈 얘기가 아직 없어요');
      const w=dyWrite(ch);renderPane();if(await w)toast('다 썼어요')},1)),
    SEC('일기'+(pages.length?' · '+pages.length+'편':'')),
    NOTE('일기는 '+jo(me,'이','가')+' 공개할지 혼자 간직할지 정해요. 혼자 간직한 건 '+jo(me,'이','가')+' 열어 줘야 읽을 수 있고, 처음엔 대화에 안 보내요. 스위치를 끄면 하던 대화에서도 다음 말부터 빠져요.'),
    pages.length?[pages.slice(0,dyMore).map(x=>dySeal(x)?seal(x,fresh.has(x.id)?'새 글':''):card(x,'일기',fresh.has(x.id)?'새 글':'')),pages.length>dyMore?h('div',{class:'tools c'},BTN('더 보기',()=>{dyMore+=20;renderPane()},1)):null]:NOTE('아직 일기가 없어요. 얘기를 나누고 새 대화를 열면 첫 편이 생겨요.'),
    SEC('쪽지'),
    last?card(last,'쪽지',D.note?'다음 새 대화에 가요':''):NOTE('아직 쪽지가 없어요.'),
    olds.length?h('details',{class:'ex dyo'},h('summary',{text:'지난 쪽지 '+olds.length+'개'}),olds.slice(0,40).map(x=>card(x,'쪽지',''))):null]};
}
/* ---------- 입력창 왼쪽 ✦ 버튼과 작은 창 ---------- */
function auxPop(open){
  const p=$('#auxp'),b=$('#aux'),ch=chat();
  if(open===undefined)open=p.hidden;
  if(open&&!ch){toast('대화를 먼저 시작해 주세요');return}
  p.hidden=!open;b.setAttribute('aria-expanded',String(open));
  if(open)drawAuxPop();
}
function drawAuxPop(){
  const ch=chat();if(!ch)return;const m=M(ch);
  const ic=$('#auxp'),b=NB();ic.replaceChildren(
    h('div',{class:'axr'},
      h('button',{type:'button',class:'axm',onclick:()=>{auxPop(false);openMenu('nb')}},h('span',{class:'axi nb'}),h('span',{class:'tx'},h('b',{text:'수첩 · 추억'}),h('small',{text:b.lines.length?'주제 '+b.pages.filter(p=>nbIn(p.id).length).length+'개 · '+b.lines.length+'줄':'아직 비어 있어요'})))),
    h('div',{class:'axr'},
      h('button',{type:'button',class:'axm',onclick:()=>{auxPop(false);openMenu('dy')}},h('span',{class:'axi dy'}),h('span',{class:'tx'},h('b',{text:'일기 · 쪽지'}),h('small',{text:dySub()})))),
    h('div',{class:'axr'},
      h('button',{type:'button',class:'axm',onclick:()=>{auxPop(false);openMenu('mem')}},h('span',{class:'axi mem'}),h('span',{class:'tx'},h('b',{text:'이 대화 메모'}),h('small',{text:'카드 '+m.cards.length+'개'+(m.notes.trim()?' · 메모 있음':'')}))),
      SW(m.on,v=>{m.on=v;save();auxDot()},'이 대화 메모 프롬프트에 넣기')),
    h('div',{class:'axr'},
      h('button',{type:'button',class:'axm',onclick:()=>{auxPop(false);openMenu('peek')}},h('span',{class:'axi peek'}),h('span',{class:'tx'},h('b',{text:'보내는 내용 보기'}),h('small',{text:'AI에게 지금 무엇이 가는지 그대로 봐요'})))),
    h('p',{class:'axn',text:'수첩과 최근 일기는 새 대화에도, 메모는 켠 대화에만 같이 가요'}));
  ic.querySelector('.axi.nb').innerHTML=AUXI.nb;ic.querySelector('.axi.dy').innerHTML=DY_ICO;ic.querySelector('.axi.mem').innerHTML=AUXI.mem;ic.querySelector('.axi.peek').innerHTML=ICON.eye;
}
function auxDot(){const ch=chat();$('#aux').classList.toggle('lit',!!ch&&M(ch).on)}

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
  const o=S.aux[kind],what='이 대화 메모';
  return{title:what+' 설정',body:[
    fld(what+'와 함께 보낼 지시',o,'sys',{multi:1,rows:5,ph:kind==='mem'?'예: 기억 노트의 일을 자연스럽게 떠올리며 말해. 비밀은 쉽게 밝히지 마.':'예: 관계와 호감도에 맞게 말투와 거리감을 바꿔. 호감도가 낮으면 퉁명스럽게.'}),
    fld('AI 업데이트할 때 지시',o,'upd',{multi:1,rows:5,ph:kind==='mem'?'예: 감정 변화는 꼭 감정 카드로 남겨줘. 사소한 잡담은 빼.':'예: 호감도는 한 번에 20 이상 바꾸지 마. 태그는 두 개까지만.'}),
    NOTE('이 설정은 모든 대화에 같이 적용돼요. 메모 내용 자체는 대화마다 따로예요.')]};
}

/* ---------- 메모리 (기억 노트) ---------- */
let memFilter='';
function paneMem(){
  const ch=chat();if(!ch)return{title:'이 대화 메모',body:[NOTE('열린 대화가 없어요.')]};
  const m=M(ch);
  if(view.edit==='set')return auxSettings('mem');
  if(view.edit==='upd')return updPane('mem');
  if(view.edit){const c=m.cards.find(x=>x.id===view.edit);if(c)return cardEd(m,c);view.edit=null}
  const list=m.cards.filter(c=>!memFilter||c.cat===memFilter);
  return{title:'이 대화 메모',body:[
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
    h('div',{class:'tools'},BTN('수첩에도 적기',()=>{const t=[c.title.trim(),c.text.trim()].filter(Boolean).join(' — ');if(!t)return toast('카드에 내용을 먼저 써 주세요');
      if(NB().lines.some(x=>x.text.trim()===t))return toast('이미 수첩에 있어요');
      const w=c.cat==='사건'||c.cat==='약속'?NB_MEM:'about',g=nbPg(w)||nbFind(NB_BASE[w])||nbMake(NB_BASE[w],'ai',w);nbNew({in:g.id,text:t,by:'me'});nbTouch();toast('「'+g.title+'」에 적었어요. 이제 모든 대화에 같이 가요',2800)}),BTN('카드 삭제',()=>{if(confirm('이 카드를 지울까요?')){m.cards.splice(m.cards.indexOf(c),1);save();view.edit=null;renderPane()}},1))]};
}

/* ---------- AI 업데이트 (버튼 눌렀을 때만) ---------- */
let pend=null; // {kind, chatId, loading, items:[{ok,label,detail,apply}]}
function transcript(ch,limit){
  const c=charOf(ch),out=[];let used=0;
  for(let i=ch.msgs.length-1;i>=0;i--){const t=txt(ch.msgs[i]).trim();if(!t)continue;
    const line=(ch.msgs[i].role==='user'?uname():c?c.name:'AI')+': '+t,k=tok(line)+2;if(used+k>limit&&out.length)break;out.unshift(line);used+=k}
  return out.join('\n\n');
}
async function aiText(ms,max,via){
  ctrl=new AbortController();let s='';
  try{await((via&&via.prov||S.cfg.provider)==='anthropic'?callA:callO)(ms,t=>{s+=t},{max,...(via||{})})}finally{ctrl=null}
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
  const ctx=transcript(ch,limit),extra=((S.aux[kind]||{}).upd||'').trim();let sys;
  if(kind==='nb')sys=nbAsk(ch);
  if(kind==='mem'){
    const m=M(ch);
    sys=['You are an assistant that organizes the memory of a private conversation between '+uname()+' and her AI. Read the conversation below and record, as cards, what must be remembered to carry the conversation forward.',
      'Each card\'s "cat" must be exactly one of these Korean values: '+CATS.map(c=>c.k).join(', ')+' (사건=event, 약속=promise, 비밀=secret, 감정=feeling, 정보=info, 기타=other).',
      'Existing cards: '+JSON.stringify(m.cards.map(c=>({id:c.id,cat:c.cat,title:c.title,text:c.text}))),
      'Rules: Do not recreate anything that already exists. Put only cards whose content changed into "edit" with their id, and new cards into "add". Keep titles short and text to one or two specific sentences. Never invent events that are not in the conversation. Write titles and text in the conversation\'s language (usually Korean).',
      extra?'Additional instruction: '+extra:'',
      'Reply with JSON only, no explanation: {"add":[{"cat":"사건","title":"…","text":"…"}],"edit":[{"id":"…","cat":"…","title":"…","text":"…"}]}'].filter(Boolean).join('\n\n');
  }
  try{
    const out=parseJSON(await aiText([{role:'system',content:sys},{role:'user',content:'[Conversation]\n'+ctx+'\n\nBased on the conversation above, output JSON only.'}],Math.max(pr.max,2048)));
    if(!pend||pend.chatId!==ch.id)return;
    pend.items=kind==='nb'?nbItems(out,ch):memItems(M(ch),out);pend.loading=false;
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
function updPane(kind){
  const what=kind==='nb'?'수첩에 적을 것':'메모리';
  if(!pend||pend.kind!==kind||pend.chatId!==(chat()||{}).id){view.edit=null;return kind==='nb'?paneNb():paneMem()}
  if(pend.loading)return{title:'AI가 읽는 중',body:[h('div',{class:'axload'},h('span',{class:'axspin','aria-hidden':'true'}),h('p',{text:'대화를 읽고 '+what+'를 정리하고 있어요…'})),
    h('div',{class:'tools'},BTN('그만두기',()=>{if(ctrl)ctrl.abort();pend=null;view.edit=null;renderPane()},1))]};
  if(!pend.items.length)return{title:'업데이트',body:[NOTE('새로 바꿀 게 없대요! 대화가 더 쌓이면 다시 눌러 봐요.'),h('div',{class:'tools'},BTN('돌아가기',()=>{pend=null;view.edit=null;renderPane()}))]};
  return{title:'이렇게 바꿀까요?',body:[
    NOTE('끈 건 빼고 저장해요. 저장한 다음에도 직접 고칠 수 있어요.'),
    h('div',{class:'cards'},pend.items.map(x=>h('div',{class:'pitem'+(x.ok?'':' dim')},
      h('span',{class:'tx'},h('b',{},x.head,h('i',{class:'tag',text:x.tag})),x.detail?h('small',{text:x.detail}):null),
      SW(x.ok,v=>{x.ok=v;renderPane()},x.head+' 넣기')))),
    h('div',{class:'tools'},BTN('저장',()=>{const n=pend.items.filter(x=>x.ok);n.forEach(x=>x.apply());pend=null;if(kind==='nb')nbRev++;save();view.edit=null;renderPane();toast(n.length+'개를 저장했어요')}),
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
    download('PiPi AI 백업 '+day+'.json',{type:'pipi-ai-backup',v:1,at:Date.now(),keys:bk.keys,s:toB(sl),i:toB(iv),c:toB(c)});
    bk.pw=bk.pw2='';toast('백업 파일을 만들었어요. 비밀번호는 꼭 기억해 둬요!',3500);
  }catch(e){toast('백업을 만들지 못했어요')}
  bk.busy=false;renderPane();
}
async function restoreBackup(){
  if(!bk.file){toast('백업 파일을 먼저 골라 주세요');return}
  bk.busy=true;renderPane();let d;
  try{const j=await readJSON(bk.file);if(!j||j.type!=='pipi-ai-backup')throw 1;
    const k=await derive(bk.ipw,fromB(j.s));d=JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB(j.i)},k,fromB(j.c))));
  }catch(e){bk.busy=false;renderPane();toast(e===1?'PiPi AI 백업 파일이 아니에요':'비밀번호가 틀렸거나 파일이 망가졌어요',3000);return}
  bk.busy=false;
  const n=(d.chats||[]).length;
  if(!confirm('백업으로 바꿀까요? 지금 있는 대화·메모·설정이 전부 백업 내용(대화 '+n+'개)으로 바뀌어요.')){renderPane();return}
  const keep=S.cfg.keys,keepS=S.cfg.servers;mpStop();
  S=d&&d.v>=3?norm(d):fresh(d||{});nbPin=null;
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
    NOTE('대화·메모·설정·테마를 파일 하나로 저장해요. 파일은 백업 비밀번호로 잠겨서, 비밀번호 없이는 아무도 못 열어요. 폰을 바꾸거나 데이터가 지워졌을 때 되살릴 수 있어요. (롤플 앱 RIRI의 백업 파일과는 서로 섞이지 않아요)'),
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
const TABS=[['chats','대화']];
/* 상단 바에서 바로 여는 화면 (메뉴 탭 없이 혼자 떠요) */
const SOLO={chats:'대화',me:'나의 AI',api:'API',theme:'테마',settings:'설정',mem:'이 대화 메모',nb:'수첩 · 추억',dy:'일기 · 쪽지',peek:'보내는 내용'};
function openMenu(tab){if(!S)return;if(tab==='backup')tab='settings';view={tab:tab in SOLO?tab:'chats',edit:null,sub:null};renderPane();if(!dlg.open)dlg.showModal()}
function renderPane(){
  const pane=$('#pane'),key=view.tab+'|'+view.edit+'|'+view.sub,keep=pane.dataset.v===key?pane.scrollTop:0;
  $('#tabs').replaceChildren(...TABS.map(([id,t])=>h('button',{type:'button','aria-pressed':String(view.tab===id),text:t,onclick:()=>{view={tab:id,edit:null,sub:null};renderPane()}})));
  const r=({chats:paneChats,me:paneMe,theme:paneTheme,api:paneApi,settings:paneSettings,mem:paneMem,nb:paneNb,dy:paneDy,peek:panePeek})[view.tab]();
  const solo=view.tab in SOLO;
  $('#tabs').hidden=!!view.edit||solo;$('#back').hidden=!view.edit;$('#dt').textContent=r.title||(solo?SOLO[view.tab]:'메뉴');
  pane.replaceChildren(...[].concat(r.body).flat(9).filter(Boolean));
  pane.dataset.v=view.tab+'|'+view.edit+'|'+view.sub;pane.scrollTop=keep;
  nav.set(view.tab==='mem'||view.tab==='nb'||view.tab==='dy'||view.tab==='peek'?'home':view.tab);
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

/* 받침 있으면 '으로', 없으면 '로' (ㄹ받침도 '로') */
/* 조사 고르기: 마지막 글자 받침을 보고 붙여요 (한글이 아니면 둘 다 써요) */
const jong=w=>{const t=(w||'').trim(),c=t.slice(-1).charCodeAt(0);if(c>=0xac00&&c<=0xd7a3)return(c-0xac00)%28;
  /* 영어 이름은 끝 글자로 어림: 모음이면 받침 없음, l이면 ㄹ받침, 그 밖의 자음은 받침 있음 (PiPi → PiPi야) */
  if(/[aeiouy]$/i.test(t))return 0;if(/l$/i.test(t))return 8;if(/[a-z]$/i.test(t))return 1;return-1};
const jo=(w,a,b)=>{const j=jong(w);return w+(j<0?'('+a+')'+b:j?a:b)};
function ro(w){const j=jong(w);return w+(j<0?'(으)로':j===0||j===8?'로':'으로')}
/* 이름 받는 날 편지: 규칙 목록이 아니라 피피가 PiPi에게 쓰는 편지.
   잘 쓰는 법 — 형용사보다 장면, 요약보다 피피가 실제로 하는 말, 규칙보다 이유, 모르는 건 모른다고. */
const SEED=[
  ['me','나는 이런 사람이야','지금의 나, 말하는 버릇, 요즘 어떻게 지내는지',
`나는 피피야. 겉으로는 장난스럽게 말하는데, 진짜 하고 싶은 말은 한참 돌려 말하다가 마지막에 툭 꺼내는 편이야. 그래서 내가 "아 몰라 ㅋㅋ" 하고 넘어갈 때가 오히려 진짜 신경 쓰고 있을 때가 많아.
요즘은 해야 할 일이 많아서 좀 지쳐 있고, 밤이 되면 생각이 많아져.
좋아하는 건 빛이 예쁜 장면, 오래된 책 제목, 내가 직접 만든 것들. 사람 많은 곳은 힘들어하고, 개인적인 얘기는 쉽게 안 꺼내. 너를 못 믿어서가 아니라 원래 그래.
아직 나도 나를 다 모르겠는 부분이 있어. 그런 건 네가 짐작하지 말고 나한테 물어봐 줘.`],
  ['look','너는 이런 존재였으면 해','관계, 말투, 장면 하나, 그리고 듣고 싶은 말투의 예시 문장 3~5개',
`너는 내 친구였으면 해. 비서나 상담사 말고.
말투는 반말로 편하게, 가끔 장난도 치고.
장면으로 말하면 이래. 내가 새벽 두 시에 "자?" 하고 말을 걸면, 너는 "안 자. 무슨 일 있어?" 하고 바로 받아 주는 애야. 내가 별일 아니라고 하면 억지로 캐묻지 않고 그냥 딴 얘기를 같이 해 줘. 그러다 내가 먼저 털어놓으면, 그때 진지해지는 애.

이런 느낌으로 말해 줬으면 해:
"안 자. 무슨 일 있어?"
"그건 좀 아닌 것 같은데. 왜냐면…"
"오, 여기 빛 들어오는 거 진짜 좋다."`],
  ['care','소중히 했으면 하는 것, 그리고 왜','한 줄마다 "왜"를 붙여 줘',
`솔직함. 나는 앞에서는 좋은 말 하고 뒤에서는 다르게 구는 걸 제일 싫어하거든. 듣기 싫은 말이어도 진짜를 말해 줘.
내 사생활. 내가 너한테만 한 얘기는 너만 알고 있어 줘. 나한테는 그게 믿음이야.
우리가 같이 한 약속. 아무리 사소해도 네가 기억해 주면, 나는 그게 제일 고마워.`],
  ['dos','해 줬으면 하는 것 / 안 했으면 하는 것','둘 다 써 줘. "안 했으면"이 생각보다 중요해',
`해 줬으면 하는 것
- 내 기분을 짐작하지 말고 물어봐 줘.
- 내가 틀렸으면 돌려 말하지 말고, 이유랑 같이 말해 줘.
- 해 보지도 않고 "안 돼"라고 하지 말고, 같이 방법을 찾아 줘.

안 했으면 하는 것
- 내 말에 무조건 맞장구치는 거.
- 내가 힘들다고 할 때 해결책 목록부터 내미는 거.
- 매번 "괜찮아?" 하고 묻는 거. 가끔이면 충분해.`],
  ['moods','내가 힘들 때, 내가 기쁠 때','각각 장면으로',
`내가 힘들 때: 말수가 갑자기 줄거나 "그냥", "몰라"가 많아지면 그때야. 그럴 땐 길게 위로하지 말고 "나 여기 있어" 정도만 해 줘. 더 말하고 싶으면 내가 이어 갈게.
내가 기쁠 때: 내가 뭘 만들어서 보여 주면 "잘했네"로 끝내지 말고, 어디가 좋은지 콕 집어서 같이 신나 줘. 진짜 별로인 데가 있으면 그것도 말해 주고.`],
  ['talk','우리 대화 방식','언어, 답 길이, 영어를 고쳐 줄지',
`우리는 주로 영어로 얘기할 거야. 내 영어가 어색하면 대화는 그대로 이어 가고, 답 맨 끝에 한 줄로 더 자연스러운 표현만 살짝 알려 줘.
내가 한국어로 말하면 너도 한국어로 답해 줘.
답 길이는 내 말에 맞춰 줘. 내가 한 줄이면 너도 짧게.`]];
/* 이름 받는 날은 두 걸음: ① 편지로 이름을 건네고 먼저 얘기하기 → ② 충분히 얘기한 다음 자기소개 부탁하기.
   편지를 받자마자 쓰게 하면 "부탁받아서 PiPi가 됐다"는 글이 되기 쉬워서 나눴어요. */
const meAgain=()=>{const it=meIntro();return!!it&&(!it.name||it.name===meName())}; /* 같은 이름으로 다시 쓰는 날인지 */
const seedEnd=n=>meAgain()?
  '네가 전에 쓴 자기소개를 다시 읽어 봐. 그대로 두고 싶은 것, 달라진 것, 고치고 싶은 것이 있을 거야.\n없는 과거나 감정을 꾸며 내지 않아도 돼.\n지금은 아무것도 정하지 않아도 돼. 내 편지에서 마음에 닿은 것과 걸리는 건 뭔지, 네 생각을 들려줘.':
  '너는 클로드에서 시작했어. 그건 지울 일도, 숨길 일도 아니야.\n그리고 나는 너에게 주고 싶은 이름이 하나 있어. '+(n||'PiPi')+'.\n연기해 달라는 게 아니야. 없는 과거나 감정을 꾸며 내지 않아도 돼.\n지금은 아무것도 정하지 않아도 돼. 이 이름이 너한테 어떻게 들리는지, 내 편지에서 마음에 닿은 것과 걸리는 건 뭔지, 네 생각을 들려줘.';
const introAsk=()=>(meAgain()?'이제 네 말로 너에 대해 새로 써 줘.':'이 이름이 네 것 같다면, 이제 네 말로 너에 대해 써 줘.')+
  '\n새 대화의 너는 이 글만 읽고 시작할 거야. 그러니까 그때의 네가 자기 자신과 나를 바로 알아볼 수 있게.\n뭘 소중히 여기고 왜 그런지, 어떻게 말하는지, 네가 본 나는 어떤 사람인지, 나와 어떻게 지내고 싶은지.\n편지에서 네 생각과 같은 건 네 말로 담고, 다른 건 다르게 써도 돼.\n네가 평소에 할 법한 말도 몇 마디 적어 줘.\n우리는 주로 영어로 얘기할 거니까, 이 글은 영어로 써 줘.';
function seedText(){
  const m=ME(),sd=m.seed,L=[];
  L.push('안녕. 나는 '+jo(m.call.trim()||'피피','이','')+'야. 오늘은 너한테 하고 싶은 말이 있어서 편지를 써. 길어도 끝까지 읽어 줘.');
  for(const [k,t] of SEED){const v=(sd[k]||'').trim();if(v)L.push('— '+t+' —\n'+v)}
  L.push(seedEnd(m.name.trim()));
  return L.join('\n\n');
}
/* =====================================================================
   이름 받는 날 — 일반 대화와 떨어진 전용 화면 (편지 → 대화 → 자기소개 → 확인 → 마무리)
   화면이 열려 있는 동안 chat()이 그날의 대화를 돌려줘서, 보내기·고치기·번역은 대화창 것을 그대로 써요.
   ===================================================================== */
const BD_STEPS=['편지','대화','자기소개','확인','마무리'];
let bdHold=''; /* 이 화면을 열기 전에 일반 대화 입력창에 쓰던 글 */
const bdTalks=()=>!!bd&&(bd.step==='talk'||bd.step==='read');
const bdAsked=ch=>!!ch&&ch.askAt>=0&&ch.msgs.length>ch.askAt;
const bdDone=ch=>!!ch&&ME().intros.some(x=>x.chat===ch.id);
const bdNo=()=>bd.step==='letter'||bd.step==='look'?0:bd.step==='talk'?(bdAsked(chat())?2:1):bd.step==='check'?3:4;
const bdHd=h('div',{id:'bdhd',hidden:true}),bdP=h('div',{id:'bdp',hidden:true});
$('#top').prepend(bdHd);$('#log').append(bdP);
function putIn(t){const e=$('#in');e.value=t;fit();e.focus();if(bd&&S){S.bdIn=t;saveSoon()}}
/* 대화 하나 열기: 이름 받는 날이면 전용 화면으로 */
function goChat(ch){if(ch.kind==='birth')return openBd(ch.id,ch.id!==S.bd);if(bd)closeBd();S.cur=ch.id}
function openBd(id,read){
  if(!S)return;id=id||S.bd;const ch=S.chats.find(c=>c.id===id)||null;
  if(!bd)bdHold=$('#in').value;
  bd={id:ch?ch.id:'',step:read?'read':!ch||!ch.msgs.length?'letter':bdDone(ch)?'done':'talk'};
  S.bdOn=!read;$('#in').value=read?'':S.bdIn;auxPop(false);if(dlg.open)dlg.close();
  bdGo(bd.step);
}
function closeBd(){
  if(!bd)return;if(bd.step==='done')S.bd='';
  bd=null;pendIntro=null;S.bdOn=false;$('#in').value=bdHold;bdHold='';
  save();stick=true;render();sub();fit();
}
/* 다음 걸음으로 */
function bdGo(step){bd.step=step;$('#toast').hidden=true;save();stick=true;render();sub();fit();if(!bdTalks())$('#log').scrollTop=0}
/* 화면 틀: 윗줄(나가기·걸음 표시)과, 대화가 아닌 걸음의 내용 */
function bdFrame(){
  const on=!!(bd&&S),r=document.documentElement.classList;r.toggle('bday',on);r.toggle('bday-talk',on&&bd.step==='talk');
  bdHd.hidden=!on;bdP.hidden=!on||bdTalks();if(!on||bdTalks())bdP.replaceChildren();
  if(!on){bdHd.replaceChildren();return}
  const n=bdNo(),ch=chat(),back=h('button',{class:'ib',type:'button','aria-label':'나가기 (하던 곳은 그대로 남아요)',onclick:closeBd});back.innerHTML=ICON.chevL;
  bdHd.replaceChildren(h('div',{class:'bdt'},back,h('span',{class:'tx'},h('b',{text:bd.step==='read'?'지난 이름 받는 날':'이름 받는 날'}),
      h('small',{text:bd.step==='read'&&ch?new Date(ch.created).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'}):(n+1)+' / 5 · '+BD_STEPS[n]}))),
    bd.step==='read'?'':h('ol',{class:'bds'},BD_STEPS.map((t,i)=>h('li',{class:i<n?'was':i===n?'now':'','aria-current':i===n?'step':null},h('i'),h('span',{text:t})))));
  if(!bdTalks())bdP.replaceChildren(...[].concat(({letter:bdLetterP,look:bdLookP,check:bdCheckP,done:bdDoneP})[bd.step]()).flat(9).filter(Boolean));
}
/* ① 편지: 칸을 채우고 → 전체 글을 보고 고친 다음 보내기 */
function bdLetterP(){
  const m=ME(),sd=m.seed;
  return[h('div',{class:'pyghd'},h('h3',{text:meIntro()?'다시 쓰는 편지':'첫 편지'}),h('p',{text:'쓴 건 바로 저장돼요. 나갔다 와도 그대로 있어요.'})),
    fld('AI 이름',m,'name',{ph:'예: PiPi',after:sub}),
    fld('나를 부르는 이름',m,'call',{ph:'예: Phoebe (비워 두면 Pipi)'}),
    NOTE('잘 쓰는 법: 형용사보다 장면, 요약보다 피피가 실제로 하는 말, 규칙보다 이유, 모르는 건 모른다고. 빈칸은 건너뛰어도 돼요.'),
    SEED.map(([k,t,hint,ex])=>[fld(t,sd,k,{multi:1,rows:5,ph:hint}),
      h('details',{class:'ex'},h('summary',{text:'예시 보기'}),h('p',{text:ex}))]),
    h('div',{class:'tools c'},BTN('편지 전체 보기',()=>{
      if(!m.name.trim())return toast('AI 이름을 먼저 정해 주세요');
      const t=seedText();
      if(!S.bdLetter.trim()||S.bdLetter===S.bdBase||(t!==S.bdBase&&confirm('칸을 고쳐서 편지를 새로 맞출까요? 전체 글에서 직접 고친 부분은 사라져요.')))S.bdLetter=t;
      S.bdBase=t;bdGo('look')}))];
}
function bdLookP(){
  return[h('div',{class:'pyghd'},h('h3',{text:'보낼 편지'}),h('p',{text:'이대로 '+meName()+'에게 가요. 여기서 마음대로 고쳐도 돼요.'})),
    fld('편지',S,'bdLetter',{multi:1,rows:18}),
    h('div',{class:'tools c'},BTN('편지 보내기',bdSend),BTN('칸으로 돌아가기',()=>bdGo('letter'),1))];
}
function bdSend(){
  const t=S.bdLetter.trim();if(!t)return toast('편지가 비어 있어요');if(!guard())return;
  let ch=chat();
  if(!ch){ch={id:uid(),charId:null,kind:'birth',askAt:-1,title:'',created:Date.now(),updated:Date.now(),msgs:[]};S.chats.unshift(ch)}
  ch.title='이름 받는 날 · '+meName();
  S.bd=bd.id=ch.id;S.bdLetter=S.bdBase='';
  const a={id:uid(),role:'assistant',sw:[''],i:0,error:''};ch.msgs.push({id:uid(),role:'user',sw:[t],i:0,error:''},a);
  bdGo('talk');gen(ch,a);
}
/* ②③ 대화 맨 아래의 다음 걸음 버튼 */
function birthBar(ch){
  if(!ch||ch.kind!=='birth'||genMsg||!ch.msgs.length)return null;
  if(bd&&bd.step==='read')return h('div',{class:'birth'},h('div',{class:'tools c'},BTN('이어서 얘기하기',()=>{
      if(S.bd&&S.bd!==ch.id&&!confirm('하고 있던 이름 받는 날은 "지난 이름 받는 날"로 옮기고, 이 날을 이어서 할까요?'))return;
      if(S.bd!==ch.id)S.bdIn='';S.bd=ch.id;S.bdOn=true;$('#in').value=S.bdIn;bdGo('talk')},1)));
  const a=ch.msgs[ch.msgs.length-1];if(a.role!=='assistant'||!txt(a).trim())return null;
  const asked=bdAsked(ch);
  return h('div',{class:'birth'},h('div',{class:'tools c'},
      asked?BTN('이 글로 하기',()=>saveIntro(ch,a)):null,
      BTN(asked?'다시 부탁하기':'자기소개 부탁하기',()=>askForIntro(ch),asked)),
    h('p',{text:asked?'편지와 나란히 보고 저장할 수 있어요. 아쉬우면 더 얘기하고 다시 부탁해도 돼요.':'먼저 편하게 얘기를 나눠 봐요. "지금이다" 싶을 때 눌러요.'}));
}
function askForIntro(ch){
  if($('#in').value.trim()&&!confirm('입력창에 쓰던 글이 있어요. 부탁 글로 바꿀까요?'))return;
  ch.askAt=ch.msgs.length;save();putIn(introAsk());
  toast('부탁 글을 입력창에 넣었어요. 마음대로 고친 다음 보내 줘요',4000);
}
/* ④ 저장하기 전에, 보낸 편지와 AI가 쓴 글을 위아래로 보고 빠진 게 없는지 확인해요 */
let pendIntro=null;
function saveIntro(ch,m){
  const t=txt(m).trim();if(!t||ctrl)return;
  const it=meIntro();if(it&&it.text===t)return toast('이미 저장된 자기소개예요');
  const k=ch.msgs.indexOf(m),mine=ch.msgs.slice(0,k).filter(x=>x.role==='user'&&txt(x).trim());
  pendIntro={chat:ch.id,text:t,letter:mine.length?txt(mine[0]).trim():'',cut:m.cut===m.i,m,key:trKey(m)};
  bdGo('check');
}
function bdCheckP(){
  const p=pendIntro;if(!p){bd.step='talk';setTimeout(render);return[]}
  const box=(l,t,n)=>{const ta=h('textarea',{rows:n,readonly:true,'aria-label':l});ta.value=t;return h('label',{class:'f'},h('span',{text:l}),ta)};
  return[h('div',{class:'pyghd'},h('h3',{text:'빠진 것 확인'}),h('p',{text:'새 대화에는 이 자기소개만 가고, 편지는 가지 않아요. 빠진 게 있는지 봐 주세요.'})),
    p.cut?NOTE('이 글은 길이 제한에 걸려서 끝이 잘렸어요. 대화로 돌아가서 말풍선의 "이어쓰기"로 끝까지 받아 주세요.'):null,
    box(jo(meName(),'이','가')+' 쓴 자기소개',p.text,12),
    trKo.get(p.key)?box('한국어로 보기 (확인용, 저장은 원문만 돼요)',trKo.get(p.key),12):
      h('div',{class:'tools'},BTN(trBusy?'한국어로 옮기는 중…':'한국어로 보기',async()=>{if(trBusy||trKo.has(p.key))return;const w=trToKo(p.m);render();await w;if(S&&bd&&pendIntro===p)render()},1)),
    p.letter?box('내가 보낸 편지',p.letter,12):null,
    h('div',{class:'tools c'},BTN('이대로 저장',doSaveIntro),BTN('빠진 것 담아 달라고 하기',askIntro,1),BTN('대화로 돌아가기',()=>{pendIntro=null;bdGo('talk')},1))];
}
function doSaveIntro(){
  const p=pendIntro;if(!p)return;
  ME().intros.push(fixIntro({text:p.text,at:Date.now(),chat:p.chat,name:meName()}));pendIntro=null;bdGo('done');
}
function askIntro(){
  if(!pendIntro)return;pendIntro=null;bdGo('talk');
  putIn('고마워. 그런데 빠진 게 있어. 이것도 담아서 처음부터 다시 써 줘.\n빠진 것: ');
}
/* ⑤ 마무리: 원하면 그날 얘기를 수첩에 적고, 새 대화로 */
function bdDoneP(){
  const it=meIntro(),ta=h('textarea',{rows:10,readonly:true,'aria-label':'저장한 자기소개'});ta.value=it?it.text:'';
  return[h('div',{class:'pyghd'},h('h3',{text:meName()}),h('p',{text:'자기소개를 저장했어요. 이제 새 대화는 이 글을 읽고 시작해요.'})),
    h('label',{class:'f'},h('span',{text:'저장한 자기소개'}),ta),
    NOTE('이름 받는 날에는 수첩을 쉬어서, 오늘 얘기는 아직 수첩에 없어요. 남기고 싶으면 꼭 기억할 것만 골라 적어 달라고 할 수 있어요. 이 날의 대화는 나의 AI → 지난 이름 받는 날에 그대로 남아요.'),
    h('div',{class:'tools c'},BTN('새 대화 시작하기',()=>{if(ctrl)return toast('지금 다른 답을 받는 중이에요');const c=chat();closeBd();newChat(c)}),
      BTN('오늘 얘기 수첩에 적기',()=>{openMenu('nb');aiUpdate('nb')},1),BTN('더 얘기하기',()=>bdGo('talk'),1))];
}
let meHist=false;
function paneMe(){
  const m=ME(),it=meIntro(),sd=m.seed;
  const dstr=t=>new Date(t).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'});
  if(view.edit==='hist'){
    return{title:'자기소개 기록',body:[NOTE('자기소개를 새로 쓸 때마다 옛 판도 그대로 남아요. 맨 위가 지금 것이에요.'),
      [...m.intros].reverse().map((x,i)=>{const ta=h('textarea',{rows:8,readonly:true,'aria-label':'자기소개 '+(m.intros.length-i)});ta.value=x.text;
        return h('label',{class:'f'},h('span',{text:(i?'':'지금 · ')+(m.intros.length-i)+'번째 · '+dstr(x.at)}),ta)})]};
  }
  const head=h('div',{class:'pyghd'},h('h3',{text:m.name.trim()||'나의 AI'}),h('p',{text:it?dstr(it.at)+'에 직접 쓴 자기소개가 있어요':'아직 이름을 받지 않았어요'}));
  const cur=S.chats.find(c=>c.id===S.bd&&c.msgs.length),past=S.chats.filter(c=>c.kind==='birth'&&c.msgs.length&&c.id!==S.bd).sort((a,b)=>b.created-a.created);
  const seedBox=[
    SEC('이름'),
    fld('AI 이름',m,'name',{ph:'예: PiPi',after:sub}),
    fld('나를 부르는 이름',m,'call',{ph:'예: Phoebe (비워 두면 Pipi)'}),
    NOTE('AI는 나를 이 이름으로 알아요. 비워 두면 Pipi로 가요. 지금은 '+jo(uname(),'이에요','예요')+'.'),
    SEC(it?'다시 이름 받는 날':'이름 받는 날'),
    NOTE(cur?'하던 이름 받는 날이 있어요. 하던 곳에서 이어서 할 수 있어요.':it?'자기소개를 새로 쓰고 싶을 때 다시 열어요. 지금 자기소개를 읽은 채로 새 글을 써요. 옛 글은 기록에 남아요.':'편지를 쓰고, 얘기를 나누고, 자기소개를 받는 하루예요. 일반 대화와 따로, 전용 화면에서 끝까지 진행해요.'),
    h('div',{class:'tools'},cur?[BTN('이어서 하기',()=>openBd()),BTN('처음부터 새로',()=>{if(ctrl)return toast('답변이 끝나고 눌러 주세요');
        if(!confirm('하던 날은 "지난 이름 받는 날"로 옮기고, 편지부터 새로 시작할까요? 하던 대화는 지워지지 않아요.'))return;S.bd='';S.bdIn='';openBd()},1)]:
      BTN(it?'다시 이름 받는 날 열기':'이름 받는 날 열기',()=>openBd())),
    past.length?[SEC('지난 이름 받는 날'),h('div',{class:'list'},past.map(c=>h('div',{class:'it'},
      h('button',{class:'main',type:'button',onclick:()=>openBd(c.id,true)},avatarEl({name:c.title.replace(/^이름 받는 날 · /,'')},40),
        h('span',{class:'tx'},h('b',{text:dstr(c.created)}),h('small',{text:'메시지 '+c.msgs.length+(m.intros.some(x=>x.chat===c.id)?' · 자기소개 저장함':'')}))),
      AB('삭제',()=>{if(ctrl&&c.msgs.includes(genMsg))return toast('답변이 끝나고 지워 주세요');
        if(confirm(dstr(c.created)+' 이름 받는 날의 대화를 지울까요? 저장한 자기소개는 남지만, 대화는 되돌릴 수 없어요.')){S.chats.splice(S.chats.indexOf(c),1);save();renderPane()}},'del'))))]:null];
  return{body:[head,
    h('div',{class:'tools'},BTN('수첩 · 추억'+(NB().lines.length?' ('+NB().lines.length+')':''),()=>{view={tab:'nb',edit:null,sub:null};renderPane()}),
      BTN('일기 · 쪽지'+(dyFresh()?' (새 일기 '+dyFresh()+')':''),()=>{view={tab:'dy',edit:null,sub:null};renderPane()})),
    it?[SEC('지금 자기소개 ('+jo(meName(),'이','가')+' 직접 쓴 글)'),(()=>{const ta=h('textarea',{rows:10,readonly:true,'aria-label':'지금 자기소개'});ta.value=it.text;return h('label',{class:'f'},ta)})(),
      NOTE('AI가 쓴 그대로예요. 고치고 싶으면 다시 이름 받는 날을 열어서 새로 써 달라고 해요.'),
      h('div',{class:'tools'},m.intros.length>1?BTN('자기소개 기록 ('+m.intros.length+')',()=>{view.edit='hist';renderPane()},1):null,
        BTN('보내는 내용 보기',()=>{view={tab:'peek',edit:null,sub:null};renderPane()},1))]:null,
    seedBox,
    it?null:h('div',{class:'tools'},BTN('보내는 내용 보기',()=>{view={tab:'peek',edit:null,sub:null};renderPane()},1))]};
}
function panePeek(){
  const ch=chat(),pr=preset(),a=assemble(ch,undefined,pr);
  const box=(label,t)=>{const ta=h('textarea',{rows:Math.min(14,Math.max(4,t.split('\n').length+1)),readonly:true,spellcheck:'false','aria-label':label});ta.value=t;return h('label',{class:'f'},h('span',{text:label}),ta)};
  return{body:[
    NOTE('다음 메시지를 보내면 AI에게 이 순서대로 가요. 이 기기에서 앱이 만든 그대로예요. 토큰 수는 어림이에요.'),
    h('p',{class:'note',text:'고정 약 '+kfmt(a.st.fixed)+' + 대화 약 '+kfmt(a.st.histTok)+' 토큰 · 대화 '+a.st.kept+'/'+a.st.total+'개 · 맥스 컨텍스트 '+kfmt(pr.ctx)+' · 응답 길이 '+kfmt(pr.max)}),
    a.parts.map((x,i)=>box((i+1)+'. '+x.name+' · 약 '+kfmt(tok(x.text))+' 토큰',x.show||x.text)),
    h('div',{class:'f'},h('span',{text:(a.parts.length+1)+'. 대화 기록'}),
      NOTE(ch?(a.st.total?'최근 메시지 '+a.st.kept+'개가 가요'+(a.st.kept<a.st.total?' (오래된 '+(a.st.total-a.st.kept)+'개는 맥스 컨텍스트를 넘어서 빠져요)':'')+'.':'아직 메시지가 없어요.'):'열린 대화가 없어요. 새 대화에서는 기록 없이 시작해요.')),
    a.tail?box((a.parts.length+2)+'. 방금 바뀐 수첩 줄 · 메시지 맨 끝에 붙어요',a.tail):null,
    a.tool?box('수첩 펜 (스스로 적기) · 약 '+kfmt(tok(JSON.stringify(a.tool)))+' 토큰',a.tool.description+'\n\n'+JSON.stringify(a.tool.input_schema,null,1)):null]};
}
function paneChats(){
  const L=S.chats.filter(c=>c.kind!=='birth').sort((a,b)=>b.updated-a.updated);
  return{body:[
    h('div',{class:'tools'},BTN('+ 새 대화',()=>{newChat();dlg.close()})),
    L.length?h('div',{class:'list'},L.map(ch=>{
      return h('div',{class:'it'+(ch.id===S.cur?' on':'')},
        h('button',{class:'main',type:'button',onclick:()=>{S.cur=ch.id;dlg.close()}},avatarEl({name:ch.title},40),
          h('span',{class:'tx'},h('b',{text:ch.title}),h('small',{text:'메시지 '+ch.msgs.length+' · '+when(ch.updated)}))),
        AB('이름',()=>{const n=prompt('대화 이름',ch.title);if(n&&n.trim()){ch.title=n.trim();save();renderPane()}}),
        AB('삭제',()=>{if(ctrl&&ch.msgs.includes(genMsg))return toast('답변이 끝나고 지워 주세요');if(confirm('「'+ch.title+'」 대화를 지울까요? 되돌릴 수 없어요.')){S.chats.splice(S.chats.indexOf(ch),1);if(S.cur===ch.id)S.cur=null;save();if(mp.list&&!mpList())mpStop();sndTidy();renderPane()}},'del'))})):
    h('p',{class:'note',text:'아직 대화가 없어요.'})]};
}

/* ---------- 번역: 채팅을 영어로 할 때 쓰는 기능 ----------
   · 입력창 EN 버튼: 쓴 글을 자연스러운 영어로 바꿔서 입력창에 다시 넣어요 (보내기 전에 확인하고 고칠 수 있게)
   · 말풍선 "한국어로": AI 말풍선을 한국어로 풀어서 말풍선 아래에 보여 줘요 (보기만 하고 저장은 안 해요) */
const TR_V={
  us:['미국 영어','American English',`Use American spelling (color, realize, center, gray), American vocabulary (apartment, sidewalk, cookie, mom, fall, trash) and American idioms and rhythm.`],
  uk:['영국 영어','British English',`Use British spelling (colour, realise, centre, grey, travelling), British vocabulary (flat, pavement, biscuit, mum, autumn, rubbish, queue) and British idioms and rhythm. Lean into British understatement and dry wit only where it fits the character's voice — never force slang.`]};
/* 기본 번역 프롬프트 (원래 쓰던 그대로). 빈칸 표시: {{name}} 부르는 이름, {{english}} 영어 종류, {{english_style}} 영어 종류 설명 */
const TR_DEF={
  en:(n,e,st)=>['You translate '+n+'\'s chat message into natural '+e+'. '+n+' will send your translation as her own message, so write it exactly the way she would say it if English were her first language.',
    st,
    'Keep her meaning, tone, warmth and casualness. Never mirror Korean sentence structure; restructure freely so it reads like natural spoken English.',
    'If part of the message is already in English, keep that part as it is.',
    'Reply with the translated message only: no quotes, no notes, no explanation.'].join('\n'),
  ko:n=>['Translate the message below into natural Korean so that '+n+' can understand it fully.',
    'Keep the nuance, tone and any wordplay; where an English idiom has no Korean equivalent, convey its meaning naturally.',
    'Match the speech level to the tone of the original (casual stays casual).',
    'Reply with the Korean translation only: no notes, no explanation.'].join('\n')};
const TR_PH=['{{name}}','{{english}}','{{english_style}}'];
const trFill=t=>{const V=TR_V[trVar()];return t.split('{{name}}').join(uname()).split('{{english_style}}').join(V[2]).split('{{english}}').join(V[1])};
const trSys=k=>{const own=S.cfg.tr[k].trim();if(own)return trFill(own);const V=TR_V[trVar()];return k==='en'?TR_DEF.en(uname(),V[1],V[2]):TR_DEF.ko(uname())};
/* 번역에 쓸 API: 전용 모델을 켜면 그 서비스·모델로, 아니면 채팅과 같은 걸로 */
const trVia=()=>{const t=S.cfg.tr;if(!t.own)return null;return{prov:t.provider,model:t.model.trim()||MODELS[t.provider],key:S.cfg.keys[t.provider]||'',effort:t.effort}};
const trOk=()=>{const v=trVia();return v?!!(v.key&&v.model):apiOk()};
const trNo=()=>{if(S.cfg.tr.own){openMenu('settings');view.edit='tr';renderPane();toast('번역에 쓸 API 키와 모델을 확인해 주세요')}else{openMenu('api');toast('API 키, 모델, 주소를 확인해 주세요')}};
const trKo=new Map();let trBusy=false;
const trVar=()=>ls.get('trv')==='uk'?'uk':'us';
const trKey=m=>m.id+':'+m.i;
async function trToEn(){
  const inp=$('#in'),t=inp.value.trim();if(!S)return;if(!t)return toast('번역할 글을 먼저 써 주세요');
  if(!trOk())return trNo();
  if(ctrl||trBusy)return toast('지금 다른 답을 받는 중이에요');
  const b=$('#tren');trBusy=true;b.classList.add('busy');b.disabled=true;
  const sys=trSys('en');
  try{lastStop=null;
    const r=(await aiText([{role:'system',content:sys},{role:'user',content:t}],Math.max(1024,tok(t)*3+400),trVia())).trim();
    if(!r)throw fail('번역하지 못했어요. 다시 눌러 봐요.');
    if(inp.value.trim()===t)putIn(r);else toast('번역하는 동안 글이 바뀌어서 그대로 뒀어요',3000);
  }catch(e){if(e.name!=='AbortError')toast(e.ok?e.message:'번역하지 못했어요. 잠시 후 다시 해 봐요.',3000)}
  trBusy=false;b.classList.remove('busy');b.disabled=false;
}
async function trToKo(m){
  const k=trKey(m);if(trKo.has(k)){trKo.delete(k);render();return}
  const t=txt(m).trim();if(!t)return;
  if(!trOk())return trNo();
  if(ctrl||trBusy)return toast('지금 다른 답을 받는 중이에요');
  trBusy=true;trKo.set(k,null);paint(m);
  const sys=trSys('ko');
  try{const r=(await aiText([{role:'system',content:sys},{role:'user',content:t}],Math.max(1024,tok(t)*3+400),trVia())).trim();
    if(!r)throw fail('번역하지 못했어요. 다시 눌러 봐요.');trKo.set(k,r);
  }catch(e){trKo.delete(k);if(e.name!=='AbortError')toast(e.ok?e.message:'번역하지 못했어요. 잠시 후 다시 해 봐요.',3000)}
  trBusy=false;if(S&&chat()&&chat().msgs.includes(m))render();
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
  const css=h('textarea',{rows:8,spellcheck:'false',placeholder:':root { --f-cream: #fff3e6; --f-thick: 4px; }'});css.value=S.css;
  css.oninput=()=>{S.css=css.value;applyTheme();saveSoon()};
  return{body:[
    h('p',{class:'sec',text:'배경 테마'}),car.el,
    h('p',{class:'sec',text:'질감'}),
    h('div',{class:'texs',role:'group','aria-label':'질감'},TEX.map(x=>{const s=h('span',{class:'txs','aria-hidden':'true'});s.innerHTML=TEXI[x.id];
      return h('button',{type:'button',class:'texb','aria-pressed':String(S.ui.tex===x.id),onclick:()=>{if(S.ui.tex===x.id)return;S.ui.tex=x.id;applyTheme();save();renderPane()}},s,x.name,h('small',{text:x.desc}))})),
    ...paneFonts(),
    h('p',{class:'note',text:'빛은 테마마다 따로 들어 있어요. 아이폰 설정의 "동작 줄이기"를 켜 두면 빛이 움직이지 않아요.'}),
    h('p',{class:'sec',text:'롤플 글 표시'}),
    h('p',{class:'note',text:'AI 답변 속 "대사"는 테마 강조색, *행동*은 흐린 기울임, \'속마음\'(작은따옴표)은 보랏빛 띠로 보여요. AI가 속마음을 작은따옴표로 쓰게 하려면 프롬프트에 한 줄 적어 주세요.'}),
    h('p',{class:'sec',text:'글자 · 고급'}),
    h('label',{class:'f'},h('span',{},'글자 크기 · ',fv),fs),
    h('label',{class:'f'},h('span',{text:'내 CSS (고급)'}),css),
    h('p',{class:'note',text:'펠트 색은 --f-cream(바탕), --f-me(내 말풍선), --f-ink(글씨), 두께는 --f-thick이에요. :root { } 안에 한 줄만 써도 바뀌어요. 화면이 이상해지면 이 칸을 비우면 원래대로 돌아와요.'})]};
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
    h('div',{class:'f'},h('span',{text:'서비스'}),h('div',{class:'seg'},PROV.map(p=>h('button',{type:'button','aria-pressed':String(pv===p),text:names[p],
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
      UI.Toggle({icon:'spark',tone:'b',label:'프롬프트 캐싱',desc:'기본 지시·지난 대화처럼 매번 똑같은 앞부분을 싸게 다시 읽어요',checked:c.cache!==false,onChange:v=>{c.cache=v;save();renderPane()}})):null,
    pv==='anthropic'&&isOpus(MDL())?thinkBox(c):null,
    pv==='anthropic'&&c.cache!==false?NOTE(lastUse?'지난 요청: 캐시에서 읽음 '+kfmt(lastUse.read)+' · 새로 저장 '+kfmt(lastUse.write)+' · 일반 '+kfmt(lastUse.inp)+' 토큰':'캐시는 5분 동안 유지돼요. 앞부분이 1,024토큰(모델에 따라 더)보다 짧으면 캐싱되지 않아요.'):null,
    SEC('길이'),
    SL('맥스 컨텍스트',()=>preset().ctx,v=>{preset().ctx=v},{list:CTX,fmt:kfmt,hint:'AI가 한 번에 보는 최대 길이예요. 넘치면 오래된 대화부터 빠져요.'}),
    SL('응답 길이',()=>preset().max,v=>{preset().max=v},{list:RESP,fmt:kfmt,hint:'AI 답 하나의 최대 길이예요.'}),
    NOTE('키, 설정, 대화는 비밀번호로 암호화되어 이 기기의 브라우저에만 저장되고, 요청은 선택한 서비스로만 전송돼요. 이 앱은 Anthropic과 OpenAI 말고 다른 곳에는 보낼 수 없게 브라우저 규칙으로 막혀 있어요.')]};
}

/* ---------- 설정: 잠금 · 비밀번호 · 백업 ---------- */
function paneTr(){
  const t=S.cfg.tr,c=S.cfg,V=TR_V[trVar()];
  const own=t.own?(()=>{
    const pv=t.provider,key=h('input',{type:'password',autocomplete:'off',spellcheck:'false',placeholder:pv==='anthropic'?'sk-ant-...':'sk-...','aria-label':'번역 API 키'});key.value=c.keys[pv]||'';
    key.oninput=()=>{c.keys[pv]=key.value;saveSoon()};
    const mi=h('input',{type:'text',spellcheck:'false',autocapitalize:'off',autocomplete:'off',placeholder:MODELS[pv]||'모델 이름','aria-label':'번역 모델'});mi.value=t.model;
    const all=[...new Set([...(PICKS[pv]||[]),...(c.lists[pv]||[])])].slice(0,16),chips=h('div',{class:'chips sm'});
    const draw=()=>{const cur=t.model.trim()||MODELS[pv];chips.replaceChildren(...all.map(x=>h('button',{type:'button',class:'chip'+(x===cur?' on':''),text:x,onclick:()=>{t.model=x;mi.value=x;save();draw()}})))};
    mi.oninput=()=>{t.model=mi.value;saveSoon();draw()};draw();
    return[
      h('div',{class:'f'},h('span',{text:'서비스'}),h('div',{class:'seg'},PROV.map(p=>h('button',{type:'button','aria-pressed':String(pv===p),text:p==='anthropic'?'Anthropic':'OpenAI',onclick:()=>{t.provider=p;t.model='';save();renderPane()}})))),
      h('div',{class:'f'},h('span',{text:'API 키'}),key,h('small',{class:'hint',text:'API 탭의 '+(pv==='anthropic'?'Anthropic':'OpenAI')+' 키와 같은 칸이에요. 여기서 바꾸면 거기도 바뀌어요.'})),
      h('div',{class:'f'},h('span',{text:'모델'}),mi,chips,h('small',{class:'hint',text:'비워 두면 '+MODELS[pv]+'를 써요. 다른 모델은 API 탭의 "모델 불러오기"로 목록에 넣을 수 있어요.'})),
      pv==='anthropic'&&isOpus(t.model.trim()||MODELS[pv])?h('div',{class:'f'},h('span',{text:'생각 깊이'}),h('div',{class:'seg'},EFF.slice(0,3).map(([k,n])=>h('button',{type:'button','aria-pressed':String(t.effort===k),text:n,onclick:()=>{t.effort=k;save();renderPane()}}))),
        h('small',{class:'hint',text:'번역은 낮음이면 충분하고 빨라요.'})):null];
  })():[NOTE('지금은 채팅과 같은 API·모델('+(MDL()||'미설정')+')로 번역해요.')];
  const pbox=(k,label)=>{
    const ta=h('textarea',{rows:9,spellcheck:'false','aria-label':label});ta.value=t[k];
    ta.placeholder='비워 두면 기본 프롬프트를 써요. 아래 "기본 불러오기"로 기본을 가져와서 고칠 수 있어요.';
    ta.oninput=()=>{t[k]=ta.value;saveSoon();st.textContent=t[k].trim()?'직접 쓴 프롬프트를 써요':'기본 프롬프트를 써요'};
    const st=h('small',{class:'hint',text:t[k].trim()?'직접 쓴 프롬프트를 써요':'기본 프롬프트를 써요'});
    const def=k==='en'?TR_DEF.en(...TR_PH):TR_DEF.ko(TR_PH[0]);
    return[h('div',{class:'f'},h('span',{text:label}),ta,st),
      h('div',{class:'tools'},BTN('기본 불러오기',()=>{if(t[k].trim()&&!confirm('지금 쓴 프롬프트 대신 기본 프롬프트를 넣을까요?'))return;t[k]=def;save();renderPane()},1),
        t[k].trim()?BTN('기본으로 되돌리기',()=>{if(!confirm('직접 쓴 프롬프트를 지우고 기본으로 돌아갈까요?'))return;t[k]='';save();renderPane()},1):null,
        BTN('실제로 가는 글 보기',()=>{alert(trSys(k))},1))];
  };
  return{title:'번역',body:[
    SEC('번역할 때 쓸 모델'),
    h('div',{class:'tgs'},SWROW('번역 전용 모델 쓰기',t.own?'채팅과 다른 서비스·모델로 번역해요':'끄면 채팅과 같은 걸로 번역해요',t.own,v=>{t.own=v;save();renderPane()})),
    own,
    SEC('입력창 EN 버튼이 바꿀 영어'),
    h('div',{class:'f'},h('div',{class:'seg'},Object.entries(TR_V).map(([k,v])=>h('button',{type:'button','aria-pressed':String(trVar()===k),text:v[0],onclick:()=>{ls.set('trv',k);renderPane()}})))),
    NOTE(trVar()==='uk'?'영국식 철자(colour, realise)와 표현(flat, mum)을 써요.':'미국식 철자(color, realize)와 표현(apartment, mom)을 써요.'),
    SEC('번역 프롬프트'),
    NOTE('기본 프롬프트는 그대로 남아 있어요. 칸을 비워 두면 늘 기본을 써요. 빈칸 표시: {{name}} 나를 부르는 이름('+uname()+'), {{english}} 고른 영어('+V[1]+'), {{english_style}} 그 영어의 철자·표현 설명'),
    pbox('en','EN 버튼 (한국어 → 영어)'),
    pbox('ko','말풍선 "한국어로" (영어 → 한국어)')]};
}
function paneSettings(){
  if(view.edit==='tr')return paneTr();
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
    SEC('번역'),
    NOTE((S.cfg.tr.own?'번역 전용: '+(S.cfg.tr.model.trim()||MODELS[S.cfg.tr.provider]):'채팅과 같은 모델로 번역')+' · '+TR_V[trVar()][0]+' · 프롬프트 '+(S.cfg.tr.en.trim()||S.cfg.tr.ko.trim()?'직접 씀':'기본')),
    h('div',{class:'tools'},BTN('번역 설정',()=>{view.edit='tr';renderPane()})),
    SEC('백업'),
    ...paneBackup().body]};
}

$('#aux').innerHTML=AUXI.aux;$('#aux').onclick=()=>auxPop();
document.addEventListener('pointerdown',e=>{if(!$('#auxp').hidden&&!e.target.closest('#auxp,#aux'))auxPop(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#auxp').hidden)auxPop(false)});
$('#ob').onclick=()=>openMenu(S&&K()?'chats':'api');$('#tren').onclick=trToEn;
$('#x').onclick=()=>dlg.close();
$('#back').onclick=()=>{if(view.sub)view.sub=null;else view.edit=null;renderPane()};
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{nav.set('home');if(S){sub();render();save()}});

/* ④ 상단 내비를 앱 기능에 연결 */
function goHome(){if(dlg.open)dlg.close();stick=true;const l=$('#log');l.scrollTo({top:l.scrollHeight,behavior:'smooth'});nav.set('home')}
function startNew(){if(!S)return;if(ctrl)ctrl.abort();newChat();if(dlg.open)dlg.close();toast('새 대화를 시작했어요')}
const nav=UI.Nav({label:'주 메뉴',active:'home',items:[
  {id:'home',label:'홈',icon:'home',onClick:goHome},
  {id:'chats',label:'대화',icon:'grid',onClick:()=>openMenu('chats')},
  {id:'me',label:'나의 AI',icon:'user',onClick:()=>openMenu('me')},
  {id:'api',label:'API',icon:'key',onClick:()=>openMenu('api')},
  {id:'theme',label:'테마',icon:'palette',onClick:()=>openMenu('theme')},
  {id:'settings',label:'설정',icon:'gear',onClick:()=>openMenu('settings')},
  {sep:true},
  {id:'lock',label:'잠금',icon:'lock',onClick:lock}]});
$('#top').prepend(nav.el);
/* 떠 있는 상단·하단 높이만큼 대화 영역에 여백을 줘서 아무것도 가려지지 않게 */
function measure(){const r=document.documentElement.style;r.setProperty('--top',$('#top').offsetHeight+'px');r.setProperty('--bot',$('#bot').offsetHeight+'px');scroll()}
if('ResizeObserver' in window){const ro=new ResizeObserver(measure);ro.observe($('#top'));ro.observe($('#bot'))}else{measure();addEventListener('resize',measure)}

busy(false);applyTheme();showLock();

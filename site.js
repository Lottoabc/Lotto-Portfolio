'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const root = 'https://github.com/Lottoabc/Lotto-Portfolio/';
const projects = {
  museum: {
    title:'VR 博物馆漫游与交互', stack:'Unity · SteamVR · XR Interaction Toolkit',
    video:'VGgtfCvVX90', dir:'MuseumScript',
    abstract:'在虚拟博物馆里，观众可以拿起展品查看细节，用手柄射线打开画作旁的介绍，或在展厅里直接观看讲解视频。我把材质和光线的控制也放进了场景，方便观众在同一空间里比较不同的展陈效果。',
    items:[
      ['展厅切换','更换墙面和地板材质时，先淡出画面再淡入。烘焙光照与光照探针共同表现展厅里的明暗变化。','GameManager.cs'],
      ['射线交互','沿手柄朝向发射射线，按图层筛选可交互目标。射线命中时显示光束，移开后隐藏。','UImanager.cs'],
      ['实时调色','将菜单滑杆绑定到 URP 后处理参数，在头显内直接调节色温、色调、曝光和饱和度。','GameManager.cs']
    ]
  },
  dunhuang: {
    title:'敦煌莫高窟数字体验馆', stack:'Unity · XRTK · PXR',
    video:'RVqD44g99II',dir:'ComepetitionScript',
    abstract:'我把莫高窟的展品讲解放在一次 VR 拼接任务之后。观众先观察佛像各部分的形状和位置，亲手把它们拼合，再对照完整的佛像阅读展品介绍。',
    items:[
      ['部件匹配','碰撞触发时，比对部件与目标位置的名称。名称相同时恢复目标材质，移除手中的临时模型。','FFFTrigger.cs'],
      ['顺序判断','安装每个部件前先检查上一步是否完成。顺序错误时重新开始，最后一步完成后进入展品介绍。','FFFManager.cs'],
      ['场景过渡','用 PXR 控制场景淡入淡出。讲解面板打开后，协程每隔 0.08 秒显示一个字。','FFFManager.cs']
    ]
  },
  twin: {
    title:'虚实共融孪生系统',stack:'Unity · 高德 API · AI 助手',
    video:'VPIWn6czRpc',
    abstract:'我把城市的天气和时间接入 Unity，让虚拟场景里的天空与光照跟随现实环境变化。观众既可以直接观察这座城市，也可以向场景中的助手询问当前的天气。',
    items:[
      ['数据接入','通过高德 API 获取城市天气信息，结合时间数据更新场景的环境状态。'],
      ['昼夜变化','用环境组件控制天空、光照与天气表现，让场景随时间变化。'],
      ['状态查询','接入场景内的 AI 助手，提供状态查询和场景操作引导。']
    ]
  },
  pico: {
    title:'Pico 手势与物件交互',stack:'Unity · PicoSDK · XR Interaction Toolkit',
    video:'lkxX5npWaH0',dir:'PicoSDK_Interaction_Note',
    abstract:'我在 Pico 上尝试了凝视选择、手势追踪、攀爬和无手柄钢琴演奏。上图展示的是其中一项练习，物件放进插槽后才能打开菜单，取出时菜单自动收起。',
    items:[
      ['吸附检测','监听物件的选中与释放事件，判断当前交互器是否为 XRSocketInteractor。','InSocketToAlter.cs'],
      ['菜单控制','只有物件在插槽中时才响应激活动作。取出物件会关闭已打开的菜单。','InSocketToAlter.cs'],
      ['动画反馈','用 DOTween 在 0.3 秒内缩放面板。收起动画播放完毕后，再停用菜单对象。','InSocketToAlter.cs']
    ]
  }
};
const ids = Object.keys(projects);
const nav = $$('nav a');
const modal = $('dialog');
const media = $('#media');
const gallery = $('#gallery');
const shareText = $('#share span');
let key, project, frame = 0;
function route() {
  const hash = location.hash.slice(1);
  if (hash === 'author' && key) return;
  if (modal.open) modal.close();
  key = ids.includes(hash) ? hash : 'museum';
  project = projects[key];
  const i = ids.indexOf(key);
  nav.forEach((a,j) => j === i ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  document.title = project.title + ' · Lotto';
  $('h1').textContent = project.title;
  $('#stack').textContent = project.stack;
  $('#watch').href = 'https://www.youtube.com/watch?v=' + project.video;
  $('#code').hidden = !project.dir;
  if (project.dir) $('#code').href = root + 'tree/main/' + project.dir;
  shareText.textContent = '复制链接';
  $$('[data-page]').forEach(el => el.hidden = el.dataset.page !== key);
  $('#abstract').textContent = project.abstract;
  studyPage();
  $('dl').replaceChildren(...project.items.map(([title,text,file]) => {
    const row = document.createElement('div'), term = document.createElement('dt'), def = document.createElement('dd');
    if (file) {
      const a = document.createElement('a');
      const lines={dunhuang:['16-L24','53-L108','110-L128'],pico:['35-L41','43-L59','62-L76']};
      const range=lines[key]?.[project.items.findIndex(entry=>entry[0]===title)];
      a.href = root + 'blob/main/' + project.dir + '/' + file + (range ? '#L'+range : '');
      a.textContent = title + ' ↗';
      a.target = '_blank';
      a.rel = 'noopener';
      term.append(a);
    } else term.textContent = title;
    def.textContent = text;
    row.append(term,def);
    return row;
  }));
  for (const [sel,offset] of [['#prev',-1],['#next',1]]) {
    const anchor = nav[(i+offset+ids.length)%ids.length];
    $(sel).href = anchor.hash;
    $(sel+' span').textContent = anchor.textContent;
  }
  if (hash === 'author') $('#author').scrollIntoView();
  else window.scrollTo(0,0);
}
let copied;
$('#share').onclick = async () => {
  const base = location.protocol === 'file:' ? 'https://lottoabc.github.io/Lotto-Portfolio/' : location.href.split('#')[0];
  const url = base + '#' + key;
  try {
    await navigator.clipboard.writeText(url);
    shareText.textContent = '已复制';
    clearTimeout(copied);
    copied = setTimeout(() => shareText.textContent = '复制链接',1800);
  } catch { window.prompt('复制当前项目链接',url); }
};
const scenes = [
  ['white','拖动分隔线，对比两段实录中的展厅材质。',127,'白墙与木质地板的展厅'],
  ['wide','走进绘画展厅，观察窗格的投影和展品照明。',228,'绘画展厅内的坐垫和窗格投影'],
  ['sculpture','用手柄射线指向雕塑旁的图标，打开或关闭说明。',75,'绿色射线指向雕塑旁的按钮'],
  ['film','在画作前展开讲解影像，保留周围的参观视野。',178,'画作旁的讲解影像'],
  ['menu','在展厅里直接调整色温、色调、曝光与饱和度。',35,'手柄射线操作调色面板']
];
function setFrame(i) {
  frame = (i+scenes.length)%scenes.length;
  const [name,caption,sec,alt] = scenes[frame];
  $('#base').src = 'assets/' + name + '.webp';
  $('#base').alt = alt;
  $('#overlay').hidden = $('.compare').hidden = frame !== 0;
  $$('.modes button').forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===frame)));
  $('#fig').textContent = '图 ' + (frame+1);
  $('#caption').textContent = caption;
  $('#stamp').textContent = '▶ ' + [Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':');
  $('#stamp').title = '从此处播放实录';
}
$$('.modes button').forEach((btn,i) => {
  btn.onclick = () => setFrame(i);
  btn.onkeydown = e => {
    if(['ArrowLeft','ArrowRight'].includes(e.key)) {
      setFrame(i + (e.key==='ArrowRight'?1:-1));
      $$('.modes button')[frame].focus();
    }
  };
});
$('#splitter').oninput = e => {
  const pos = e.target.value;
  $('.stage').style.setProperty('--pos',pos+'%');
  e.target.setAttribute('aria-valuetext','石材地面占画面 ' + Math.round(pos) + '%');
  $('.left').hidden = pos < 25;
  $('.right').hidden = pos > 75;
};
$('#enlarge').onclick = () => {
  $('#modal-title').textContent = project.title + ' · 实录';
  $('.video-links').hidden = true;
  media.append(gallery);
  modal.showModal();
};
function play(start = 0) {
  const link = $('#watch').href + (start ? '&t=' + start + 's' : '');
  $('#modal-title').textContent = project.title;
  $('.video-links').hidden = false;
  $('#youtube').href = link;
  const state = $('#state');
  const embed = () => {
    const f = document.createElement('iframe');
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.title = project.title;
    f.src = 'https://www.youtube-nocookie.com/embed/' + project.video + '?autoplay=1&rel=0&start=' + start;
    state.textContent = 'YouTube';
    media.replaceChildren(f);
  };
  modal.showModal();

  if (key !== 'museum') return embed();
  const v = document.createElement('video');
  v.controls = v.playsInline = true;
  v.poster = $('#base').src;
  state.textContent = '载入实录…';
  v.onplaying = () => state.textContent = 'VR 博物馆实录';
  v.onwaiting = () => state.textContent = '正在缓冲…';
  v.onerror = () => {if (media.contains(v) && modal.open) embed();};
  v.src = 'https://media.githubusercontent.com/media/Lottoabc/Lotto-Portfolio/main/VR_Museum.mp4' + (start ? '#t='+start : '');
  media.append(v);
  v.play().catch(err => {if(err.name==='NotAllowedError')state.textContent='请按播放键';});
}
$('#watch').onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  // Local previews open YouTube directly. Published pages can also embed it.
  if (key !== 'museum' && location.protocol === 'file:') return;
  e.preventDefault();
  play();
};
$('#stamp').onclick = () => play(scenes[frame][2]);
$('#close').onclick = () => modal.close();
modal.onclick = e => { if (e.target===modal) modal.close(); };
modal.onclose = () => {
  if (media.contains(gallery)) {
    $('[data-page="museum"]').prepend(gallery);
    $('#enlarge').focus({preventScroll:true});
  }
  const v = media.querySelector('video');
  if(v) {v.onerror=v.onwaiting=v.onplaying=null; v.pause(); v.removeAttribute('src'); v.load();}
  media.replaceChildren();
};

const sliders = $$('#values input');
function adjust() {
  const [ev,h,s] = sliders.map(input=>{
    input.nextElementSibling.textContent = input.value;
    return Number(input.value);
  });
  $('#preview').style.filter = 'brightness('+2**(ev/10)+') hue-rotate('+h+'deg) saturate('+(100+s)+'%)';
}
sliders.forEach(input => input.oninput=adjust);
$('#reset').onclick = () => {sliders.forEach(input=>input.value=0);adjust();};
const original = $('#original');
original.onpointerdown = e=>{original.setPointerCapture(e.pointerId);$('#preview').style.filter='none';};
original.onkeydown = e => {if (e.key===' '||e.key==='Enter') $('#preview').style.filter='none';};
original.onkeyup = original.onblur = original.onlostpointercapture = adjust;


// Each optional media path is relative to index.html. Leave it empty until a recording is available.
const recordings = {dunhuang:'',twin:'',pico:''};
const stages = {
  dunhuang:[
    ['部件定位','OnTriggerEnter','拿起一个部件，找到佛像上与它对应的位置。'],
    ['拼接顺序','JudgeOrder','从头部、躯干到双手，按顺序拼合，最后安装底座。'],
    ['展品讲解','UIKeyboard','装好底座后，展品介绍会在眼前逐字展开。']
  ],
  twin:[
    ['城市数据','Weather & Time','获取城市当前的天气和当地时间。'],
    ['环境渲染','Unity Scene','观察天空和光照随当地时间变化，呈现白天与夜晚的差别。'],
    ['状态查询','AI Assistant','在场景中向助手提问，了解天气或获取操作提示。']
  ],
  pico:[
    ['选中物件','XR Grab Interactable','用手柄抓起物件，移向插槽。此时按下激活键不会打开菜单。'],
    ['插槽吸附','XR Socket Interactor','松手后，物件吸附在插槽中。此时可以按下激活键。'],
    ['菜单反馈','DOTween','按一次展开菜单，再按一次收起。拿走物件也会关闭菜单。']
  ]
};
const diagramTitles={dunhuang:'佛像拼接流程',twin:'数据与场景',pico:'插槽交互流程'};
function studyPage() {
  const museum=key==='museum', film=$('#film'), player=film.querySelector('video');
  player.onerror=null;
  if(player.hasAttribute('src')){
    player.pause();player.removeAttribute('src');player.load();
  }
  $('#study').hidden=museum;
  $('#watch span').textContent=museum?'演示视频':'YouTube 原片';
  if(museum)return;
  $('#study').dataset.project=key;
  $('#method').setAttribute('aria-label',diagramTitles[key]+'示意图');
  film.hidden=!recordings[key];
  if(recordings[key]) {
    player.setAttribute('aria-label',project.title+'实录');
    player.src=recordings[key];
    player.onerror=()=>{film.hidden=true;};
  }
  const flow=stages[key];
  const buttons=flow.map(([name,api],i)=>{
    const button=document.createElement('button');
    const caption=document.createElement('span');
    const note=document.createElement('small');
    button.type='button';
    button.innerHTML=diagram(key,i);
    caption.textContent=name;
    button.setAttribute('aria-controls','method-text');
    note.textContent=api;
    button.append(caption,note);
    button.onclick=()=>select(i);
    button.onkeydown=e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();
      const index=(i+(e.key==='ArrowLeft'?2:1))%3;
      select(index);buttons[index].focus();
    };
    return button;
  });
  function select(i){
    buttons.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)));
    $('#method-title').textContent='图 1'+String.fromCharCode(97+i)+'　'+diagramTitles[key];
    $('#method-text').textContent=flow[i][2];
  }
  $('.stages').replaceChildren(...buttons);
  select(0);
}

setFrame(0);
window.addEventListener('hashchange',route);
route();

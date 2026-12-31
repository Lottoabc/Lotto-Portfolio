'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const viewer = $('#viewer');
const media = $('#media');
const still = $('#still');
const frames = [
  ['hall', '绘画展厅', '02:07', still.alt],
  ['sculpture', '射线交互', '01:15', '手柄射线指向雕塑旁的介绍面板'],
  ['lighting', '材质切换', '03:44', '切换为白墙、木地板的展厅'],
  ['film', '展品讲解', '02:58', '展品前展开的影像与文字介绍'],
  ['menu', '画面设置', '00:35', 'VR 中的色温、色调、曝光与饱和度滑杆'],
  ['gallery', '光影与空间', '02:04', '窗格投影与展厅内的坐垫']
];
let current = 0;
const thumbs = frames.map(([file, title], i) => {
  const button = document.createElement('button');
  const image = new Image();
  image.src = './assets/' + file + '.webp';
  image.alt = '';
  image.fetchPriority = 'low';
  button.append(image);
  button.setAttribute('aria-label', '查看' + title);
  button.addEventListener('click', () => show(i));
  $('.strip').append(button);
  return button;
});

function show(index) {
  current = (index + frames.length) % frames.length;
  const [file, name, time, alt] = frames[current];
  const label = 'Fig. ' + String(current + 1).padStart(2, '0');
  still.src = './assets/' + file + '.webp';
  still.alt = alt;
  $('.fig-no').textContent = label;
  $('.fig-title').textContent = name;
  $('.time span').textContent = time;
  $('.time').setAttribute('aria-label', '从 ' + time + ' 播放实录');
  thumbs.forEach((item, i) => item.setAttribute('aria-pressed', String(current === i)));
  if (viewer.open && viewer.dataset.mode === 'still') {
    $('#viewer-title').textContent = label + '　' + name + ' · ' + time;
    const large = new Image();
    large.alt = alt;
    large.src = still.src;
    media.replaceChildren(large);
  }
}
show(0);
$$('[data-step]').forEach(button => {
  button.onclick = () => show(current + Number(button.dataset.step));
});
$('.screen').onclick = () => {
  viewer.dataset.mode = 'still';
  viewer.showModal();
  show(current);
};
document.addEventListener('keydown', event => {
  const inGallery = viewer.open ? viewer.dataset.mode === 'still' : $('.gallery').contains(event.target);
  if (!inGallery || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowRight') show(current + 1);
  if (event.key === 'ArrowLeft') show(current - 1);
});
for (const surface of [$('.screen'), media]) {
  let start;
  surface.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  surface.addEventListener('touchend', e => {
    if (!start || (viewer.open && viewer.dataset.mode !== 'still')) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4)) {
      if (e.cancelable) e.preventDefault();
      show(current + (dx > 0 ? -1 : 1));
    }
  }, {passive:false});
}

function embed(link, title) {
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.src = 'https://www.youtube-nocookie.com/embed/' + new URL(link).searchParams.get('v') + '?rel=0&autoplay=1&start=' + (parseInt(new URL(link).searchParams.get('t'),10) || 0);
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allowFullscreen = true;
  media.replaceChildren(frame);
}
let startAt = 0;
$('.time').onclick = () => {
  const [m, s] = frames[current][2].split(':').map(Number);
  startAt = m * 60 + s;
  $('.primary').click();
  startAt = 0;
};
$$('[data-video]').forEach(link => {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const name = document.getElementById(link.dataset.video).querySelector('strong').textContent;
    viewer.dataset.mode = 'video';
    $('#viewer-title').textContent = name + ' · 项目演示';
    $('#mirror').href = link.href + (startAt ? '&t=' + startAt + 's' : '');
    const state = $('#load-state');
    state.textContent = '视频来源 · YouTube';
    viewer.showModal();
    if (link.dataset.video === 'museum') {
      // GitHub Pages serves an LFS pointer at the repository-relative path.
      const player = document.createElement('video');
      player.controls = true;
      player.playsInline = true;
      player.autoplay = true;
      player.poster = still.src;
      player.setAttribute('aria-label', name);
      state.textContent = '正在载入实录…';
      player.onplaying = () => { state.textContent = '博物馆实录 · GitHub'; };
      player.onwaiting = () => { state.textContent = '正在缓冲…'; };
      player.onerror = () => {
        state.textContent = '备用播放 · YouTube';
        if (viewer.open && media.contains(player)) embed($('#mirror').href, name);
      };
      player.src = 'https://media.githubusercontent.com/media/Lottoabc/Lotto-Portfolio/main/VR_Museum.mp4' + (startAt ? '#t=' + startAt : '');
      media.replaceChildren(player);
      player.play().catch(error => {
        if (error.name === 'NotAllowedError') state.textContent = '请按播放键';
      });
    } else {
      embed(link.href, name);
    }
  };
});
$('#dismiss').onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target === viewer) viewer.close();
};
viewer.onclose = () => {
  const player = media.querySelector('video');
  if (player) {
    player.onerror = player.onplaying = player.onwaiting = null;
    player.pause();
    player.removeAttribute('src');
    player.load();
  }
  media.replaceChildren();
  $('#load-state').textContent = '';
};

const filters = $$('[data-filter]');
const projects = $$('details');
function filterBy(key) {
  filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
  for (const row of projects) {
    row.hidden = key !== 'all' && !row.dataset.category.split(' ').includes(key);
  }
  $('#count').textContent = String(projects.filter(row => !row.hidden).length).padStart(2,'0');
}
filters.forEach(b => b.onclick = () => filterBy(b.dataset.filter));
function visit() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) {
    if (target.hidden) filterBy('all');
    target.open = true;
    target.scrollIntoView();
  }
}
window.addEventListener('hashchange', visit);
visit();

const split = $('.compare input');
split.oninput = () => {
  split.parentElement.style.setProperty('--pos', split.value + '%');
  split.setAttribute('aria-valuetext', '原图占 ' + split.value + '%');
};
split.oninput();

// Web demonstrations follow the order and menu gating in the Unity scripts.
const parts = $$('#parts button');
const sequence = [2,4,1,3,0];
let progress = 0;
function restart(message) {
  progress = 0;
  parts.forEach(part => part.disabled = false);
  $('#progress').textContent = message;
}
$('#restart').onclick = () => restart('已完成 0 / 5');
parts.forEach((part,i) => {
  part.onclick = () => {
    if (i !== sequence[progress]) {
      restart('顺序有误，请从头部重新开始。');
      return;
    }
    part.disabled = true;
    progress++;
    $('#progress').textContent = progress === 5 ? '拼接完成，已解锁介绍。' : '已完成 ' + progress + ' / 5';
  };
});

const hour = $('#hour');
hour.oninput = () => {
  const minutes = Number(hour.value);
  const t = minutes / 1440;
  const sun = -Math.cos(2 * Math.PI * t);
  const light = Math.max(0, Math.min(1, sun + .25));
  const warmth = Math.max(0, 1 - Math.abs(sun) * 2);
  const sky = $('.sky');
  const orb = sky.firstElementChild;
  const label = [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2,'0')).join(':');
  $('#time').textContent = label;
  hour.setAttribute('aria-valuetext', label);
  sky.style.background = 'linear-gradient(hsl(215 44% ' + (12 + light * 55) + '%),hsl(' +
    (210 - warmth * 190) + ' 73% ' + (26 + light * 65 + warmth * 25) + '%))';
  orb.style.left = (4 + 86 * ((t + .25) % .5) * 2) + '%';
  orb.style.top = (72 - 63 * Math.abs(sun)) + '%';
  orb.style.background = sun > 0 ? '#ffebaa' : '#e5eeff';
};
hour.oninput();

const activate = $('#activate');
const menu = $('#item-menu');
function toggleMenu(open) {
  menu.hidden = !open;
  activate.setAttribute('aria-expanded',String(open));
  activate.textContent = open ? '关闭菜单' : '打开菜单';
}
$('#insert').onclick = () => {
  const placed = activate.disabled;
  activate.disabled = !placed;
  $('#insert').textContent = placed ? '取出物件' : '放入物件';
  $('#hint').textContent = placed ? '物件已吸附，可以打开菜单。' : '物件已取出，菜单已停用。';
  toggleMenu(false);
};
activate.onclick = () => toggleMenu(menu.hidden);
$('#inspect').onclick = () => { $('#hint').textContent = '物件状态：已吸附 · 菜单已激活'; };

$('#copy').onclick = async event => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText($('#contact').textContent);
    button.textContent = '已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('#contact'));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    button.textContent = '已选中，请手动复制';
  }
  setTimeout(() => { button.textContent = '复制邮箱'; }, 2500);
};

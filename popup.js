const SLOTS = 14; // 7열 x 2행
// 내 바로가기와 아이콘은 local.js에만 둠(.gitignore 대상). 파일이 없으면 빈 칸으로 시작
const DEFAULTS = (self.LOCAL?.shortcuts ?? []).map(([name, url]) => ({ name, url }));

// 브라우저가 아이콘을 저장하지 않는 사이트용
const LOCAL_ICONS = self.LOCAL?.icons ?? {};
const faviconUrl = (url) => chrome.runtime.getURL('/_favicon/') + '?pageUrl=' + encodeURIComponent(url) + '&size=64';
async function iconBytes(url) {
  const r = await fetch(faviconUrl(url));
  return new Uint8Array(await r.arrayBuffer()).join();
}
let blankIcon;
// 저장된 아이콘이 없어 기본 지구본이 나오는지 확인
async function isBlankIcon(url) {
  blankIcon ??= iconBytes('https://no-such-site.invalid/');
  return (await iconBytes(url)) === (await blankIcon);
}

const $ = (id) => document.getElementById(id);
const grid = $('grid'), editor = $('editor');
let slots = [], editing = -1, dragFrom = -1;

function toUrl(text) {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t);
    const ok = /^https?:$/.test(u.protocol) && (u.hostname.includes('.') || u.hostname === 'localhost');
    return ok ? u.href : null;
  } catch { return null; }
}
const normalize = (list) => Array.from({ length: SLOTS }, (_, i) => list?.[i] ?? null);
const save = () => chrome.storage.local.set({ slots });
function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text) n.textContent = text;
  return n;
}

function render() {
  grid.replaceChildren(...slots.map((s, i) => {
    const li = el('li', s ? 'slot' : 'slot add');
    const link = el(s ? 'a' : 'button', 'link');
    const icon = el('span', 'icon', s ? '' : '+');
    if (s) {
      link.href = s.url;
      link.title = s.name;
      const img = el('img');
      img.alt = '';
      img.draggable = false;
      const useLetter = () => { icon.textContent = [...s.name][0]; icon.classList.add('letter'); };
      const local = LOCAL_ICONS[new URL(s.url).hostname];
      img.addEventListener('error', useLetter);
      img.src = local ?? faviconUrl(s.url);
      if (!local) isBlankIcon(s.url).then((blank) => { if (blank) useLetter(); }).catch(() => {});
      icon.append(img);
      li.draggable = true;
      li.addEventListener('dragstart', (e) => { dragFrom = i; e.dataTransfer.effectAllowed = 'move'; li.classList.add('dragging'); });
      li.addEventListener('dragend', () => { dragFrom = -1; li.classList.remove('dragging'); });
    } else {
      link.type = 'button';
      link.addEventListener('click', () => openEditor(i));
    }
    link.append(icon, el('span', 'name', s ? s.name : '추가'));
    li.append(link);
    if (s) {
      const edit = el('button', 'edit', '⋯');
      edit.type = 'button';
      edit.setAttribute('aria-label', s.name + ' 편집');
      edit.addEventListener('click', () => openEditor(i));
      li.append(edit);
    }
    li.addEventListener('dragover', (e) => { if (dragFrom < 0) return; e.preventDefault(); li.classList.add('over'); });
    li.addEventListener('dragleave', () => li.classList.remove('over'));
    li.addEventListener('drop', async (e) => {
      e.preventDefault();
      if (dragFrom < 0) return;
      [slots[dragFrom], slots[i]] = [slots[i], slots[dragFrom]];
      dragFrom = -1;
      await save();
      render();
    });
    return li;
  }));
}

function openEditor(i) {
  editing = i;
  const s = slots[i];
  $('editor-title').textContent = s ? '바로가기 편집' : '바로가기 추가';
  $('f-name').value = s?.name ?? '';
  $('f-url').value = s?.url ?? '';
  $('f-error').textContent = '';
  $('f-delete').hidden = !s;
  editor.showModal();
}

$('edit-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const url = toUrl($('f-url').value);
  if (!url) { $('f-error').textContent = '주소를 확인해 주세요. 예: example.com'; $('f-url').focus(); return; }
  slots[editing] = { name: $('f-name').value.trim() || new URL(url).hostname.replace(/^www\./, ''), url };
  await save();
  editor.close();
  render();
});
$('f-delete').addEventListener('click', async () => { slots[editing] = null; await save(); editor.close(); render(); });
$('f-cancel').addEventListener('click', () => editor.close());

// 다른 창에서 바꾼 내용도 바로 반영
chrome.storage.onChanged.addListener((c) => { if (c.slots) { slots = normalize(c.slots.newValue); render(); } });
chrome.storage.local.get('slots').then((r) => { slots = normalize(r.slots ?? DEFAULTS); render(); });

// 새 탭 화면이면 그 탭에서 열고, 웹페이지나 Aside 작업 화면이면 덮지 않고 새 탭으로 엶
grid.addEventListener('click', async (e) => {
  const a = e.target.closest('a.link');
  if (!a) return;
  e.preventDefault();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const background = e.metaKey || e.ctrlKey;
  if (tab && !background && isNewTab(tab.pendingUrl || tab.url)) await chrome.tabs.update(tab.id, { url: a.href });
  else await chrome.tabs.create({ url: a.href, active: !background, ...(tab && { index: tab.index + 1, windowId: tab.windowId }) });
  if (!background) window.close();
});

// 팝업이 키보드 포커스를 가져가므로, 글자를 입력하거나 붙여넣으면 닫고 원래 화면으로 돌려줌
document.addEventListener('keydown', (e) => {
  if (editor.open) return;
  const paste = (e.metaKey || e.ctrlKey) && e.code === 'KeyV';
  const typing = !e.metaKey && !e.ctrlKey && !e.altKey && ((e.key.length === 1 && e.key !== ' ') || e.key === 'Process');
  if (paste || typing) window.close();
});

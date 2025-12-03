const c = document.getElementById('c'),
uBox = document.getElementById('users'),
curBox = document.getElementById('cursors'),
rSpan = document.getElementById('room-id');

const room=new URLSearchParams(location.search).get('room')||'main';
rSpan.textContent=room;

let name = '';
while(!name){
  const n = prompt('Enter username');
  if(!n || !n.trim()) alert('Username required');
  else name = n.trim();
}

const me ={
  id: 'u-' + Math.random().toString(36).slice(2, 8),
  name,
  color: color.value,
  width: +width.value,
  tool: tool.value
};

joinRoom(room, name);
const app = new CanvasCollab(c, {sendOps, sendCursor, sendUndo, sendRedo}, me);
color.onchange = e => me.color = e.target.value;
width.oninput = e => me.width = +e.target.value;
tool.onchange = e => me.tool = e.target.value;

undo.onclick = () => app.undoLastLocal();
redo.onclick = () => app.redoLastLocal();

socket.on('init-state', d =>{
  uBox.innerHTML = '';
  (d.users || []).forEach(addUser);
  app.receiveRemoteOps(d.ops||[]);
});

socket.on('user-joined', addUser);
socket.on('user-left', d =>{
  document.querySelectorAll(`[data-id="${d.clientId}"]`).forEach(e => e.remove());
});

socket.on('remote-ops', d => app.receiveRemoteOps(d.ops));
socket.on('cursor', d =>{
  if(d.clientId === me.id) return;
  let el = document.querySelector(`.cursor[data-id="${d.clientId}"]`);
  if(!el){
    el = document.createElement('div');
    el.className = 'cursor'; el.dataset.id = d.clientId;
    el.innerHTML = `<div class="cursor-dot"></div><div class="cursor-label"></div>`;
    curBox.appendChild(el);
  }
  el.style.left = d.x + 'px'; el.style.top = d.y + 'px';
  const col = getColor(d.clientId)||'#000', dot = el.children[0], lab = el.children[1];
  dot.style.background = lab.style.background = col;
  lab.textContent = `${getName(d.clientId)||'User'} ${d.tool === 'eraser' ? '🧼' : '🖌️'}`;
});

socket.on('op-tombstone', d => app.applyTombstone(d.opId, d.tombstoned));

function addUser(u){
  if (document.querySelector(`[data-id="${u.clientId}"]`)) return;
  const e = document.createElement('div');
  e.className = 'user-entry'; e.dataset.id = u.clientId;
  e.innerHTML = `<div class="color-dot" style="background:${u.color}"></div>
  <div class="user-name">${u.username}${u.clientId === me.id ? ' (you)' : ''}</div>`;
  uBox.appendChild(e);
}

function getColor(id){
  const e = document.querySelector(`.user-entry[data-id="${id}"] .color-dot`);
  return e ? getComputedStyle(e).backgroundColor : null;
}

function getName(id){
  const e = document.querySelector(`.user-entry[data-id="${id}"] .user-name`);
  return e ? e.textContent.replace(' (you)', '') : null;
}

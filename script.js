// Simple local prototype for بنك الحظ
const boardEl = document.getElementById('board');
const playersInfoEl = document.getElementById('players-info');
const logEl = document.getElementById('log');
const rollBtn = document.getElementById('rollBtn');
const endTurnBtn = document.getElementById('endTurnBtn');
const newGameBtn = document.getElementById('newGameBtn');

const BOARD_TEMPLATE = [
  {type:'corner', name:'بداية'},
  {type:'prop', name:'شارع الهرم', price:100, rent:10},
  {type:'prop', name:'شارع المعادي', price:120, rent:12},
  {type:'chance', name:'حظ'},
  {type:'prop', name:'كورنيش النيل', price:140, rent:14},
  {type:'tax', name:'ضريبة', amount:50},
  {type:'corner', name:'سجن/زور'},
  {type:'prop', name:'وسط البلد', price:160, rent:16},
  {type:'prop', name:'شارع التحرير', price:180, rent:18},
  {type:'chance', name:'حظ'},
  {type:'prop', name:'شارع الزمالك', price:200, rent:20},
  {type:'corner', name:'موقف مجاني'},
];

let state = null;

function createBoardUI(){
  boardEl.innerHTML = '';
  // layout a 3x3-ish square using the template: We'll place boxes in a 7x7 grid and mark some empty ones
  // For simplicity just create a 12-space visible loop around edges (like small monopoly)
  for(let i=0;i<49;i++){
    const cell = document.createElement('div');
    cell.className = 'space';
    // determine if this cell belongs to the loop positions
    const loopPositions = getLoopPositions();
    const idx = loopPositions.indexOf(i);
    if(idx!==-1){
      const s = BOARD_TEMPLATE[idx];
      cell.dataset.pos = idx;
      cell.classList.add(s.type==='corner' ? 'corner' : 'prop');
      cell.innerHTML = `<div class="prop-name">${s.name}</div><div class="small">${s.price?('سعر: '+s.price): (s.amount?('مبلغ: '+s.amount):'')}</div><div class="pieces"></div>`;
    } else {
      cell.style.background = '#f0f0f2';
      cell.style.border='none';
    }
    boardEl.appendChild(cell);
  }
}

function getLoopPositions(){
  // return the 12 indices in a 7x7 grid that make the outer loop clockwise
  // top row: 6..0 (reverse because rtl visual)
  const pos=[];
  for(let x=6;x>=0;x--) pos.push(x);
  for(let y=1;y<=6;y++) pos.push(7*y+6);
  for(let x=5;x>=0;x--) pos.push(7*6 + x);
  for(let y=5;y>=1;y--) pos.push(7*y);
  return pos.slice(0,12);
}

function newGame(){
  state = {
    players:[
      {id:1,name:'لاعب 1',pos:0,money:1000,color:'p1'},
      {id:2,name:'لاعب 2',pos:0,money:1000,color:'p2'}
    ],
    current:0,
    properties: Array(BOARD_TEMPLATE.length).fill(null), // owner id or null
    log: []
  };
  updateUI();
  appendLog('لعبة جديدة بدأت.');
}

function updateUI(){
  // clear pieces
  document.querySelectorAll('.pieces').forEach(el=>el.innerHTML='');
  // draw pieces
  state.players.forEach(p=>{
    const loopPositions = getLoopPositions();
    const gridIndex = loopPositions[p.pos];
    const cell = boardEl.querySelector(`[data-pos="${p.pos}"]`);
    if(cell){
      const pieces = cell.querySelector('.pieces');
      const span = document.createElement('span');
      span.className = 'piece '+p.color;
      span.title = p.name;
      span.style.marginRight = '4px';
      pieces.appendChild(span);
    }
  });
  // players info
  playersInfoEl.innerHTML = '';
  state.players.forEach((p,idx)=>{
    const div = document.createElement('div');
    div.className='player-line';
    div.innerHTML = `<div><strong>${p.name}</strong> <span class="small">(${p.pos})</span></div><div>${p.money} جنيه</div>`;
    playersInfoEl.appendChild(div);
  });
  rollBtn.disabled = false;
  endTurnBtn.disabled = true;
}

function appendLog(txt){
  const p = document.createElement('div');
  p.textContent = txt;
  logEl.prepend(p);
}

function rollDice(){
  rollBtn.disabled = true;
  const d = Math.floor(Math.random()*6)+1;
  appendLog(`${state.players[state.current].name} رمى الزهر: ${d}`);
  movePlayer(d);
  endTurnBtn.disabled = false;
}

function movePlayer(steps){
  const p = state.players[state.current];
  p.pos = (p.pos + steps) % BOARD_TEMPLATE.length;
  appendLog(`${p.name} وصل لـ ${BOARD_TEMPLATE[p.pos].name}`);
  handleSpace(p.pos);
  updateUI();
}

function handleSpace(pos){
  const space = BOARD_TEMPLATE[pos];
  const player = state.players[state.current];
  if(space.type==='prop'){
    const owner = state.properties[pos];
    if(owner==null){
      // offer buy
      if(player.money >= space.price){
        // auto-buy for prototype
        player.money -= space.price;
        state.properties[pos] = player.id;
        appendLog(`${player.name} اشترى ${space.name} بـ ${space.price} جنيه`);
      } else {
        appendLog(`${player.name} معندوش فلوس يشتري ${space.name}`);
      }
    } else if(owner !== player.id){
      // pay rent
      const rent = space.rent;
      player.money -= rent;
      const other = state.players.find(pl=>pl.id===owner);
      if(other) other.money += rent;
      appendLog(`${player.name} دفع إيجار ${rent} جنيه لـ ${other.name}`);
    }
  } else if(space.type==='tax'){
    player.money -= space.amount;
    appendLog(`${player.name} دفع ضريبة ${space.amount} جنيه`);
  } else if(space.type==='chance'){
    const delta = (Math.random()>0.5?1:-1) * (Math.floor(Math.random()*100)+20);
    player.money += delta;
    appendLog(`${player.name} كارت حظ: ${delta>0?'+':''}${delta} جنيه`);
  } else if(space.type==='corner'){
    // special
    appendLog(`${player.name} على ${space.name}`);
  }
}

function endTurn(){
  state.current = (state.current+1) % state.players.length;
  appendLog(`دور ${state.players[state.current].name}`);
  updateUI();
}

rollBtn.addEventListener('click', rollDice);
endTurnBtn.addEventListener('click', ()=>{
  endTurn();
});
newGameBtn.addEventListener('click', newGame);

createBoardUI();
newGame();

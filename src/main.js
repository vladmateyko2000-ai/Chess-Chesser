
import { Chess } from 'chess.js';
import '../style.css';

const game = new Chess();
const app = document.querySelector('#app');

let selected = null;
let legalTargets = [];
let flipped = false;

let seconds = 300;
let increment = 0;
let whiteTime = seconds;
let blackTime = seconds;

let activeClock = 'w';
let timer = null;
let gameOverByTime = false;

const timeControls = {
  '2+1': [120, 1],
  '3+2': [180, 2],
  '5+0': [300, 0],
  '10+0': [600, 0]
};

app.innerHTML = `
  <header>
    <div class="brand">♟ CHESS ARENA</div>
    <span class="online">LOCAL GAME</span>
  </header>

  <main>
    <section class="game">
      <div class="players">
        <div class="player">
          <span>♚ Black</span>
          <strong id="black-clock">05:00</strong>
        </div>
      </div>

      <div id="board" class="board"></div>

      <div class="players">
        <div class="player">
          <span>♔ White</span>
          <strong id="white-clock">05:00</strong>
        </div>
      </div>
    </section>

    <aside class="panel">
      <h2 id="status">White to move</h2>

      <label for="control">Time control</label>
      <select id="control">
        <option>2+1</option>
        <option>3+2</option>
        <option selected>5+0</option>
        <option>10+0</option>
      </select>

      <div class="actions">
        <button id="new">New game</button>
        <button id="undo">Undo move</button>
        <button id="flip">Flip board</button>
      </div>

      <h3>Move history</h3>
      <ol id="moves" class="moves"></ol>

      <p class="note">Two-player game on one device.</p>
    </aside>
  </main>
`;

const boardEl = document.querySelector('#board');

const symbols = {
  wk: '♔', wq: '♕', wr: '♖',
  wb: '♗', wn: '♘', wp: '♙',
  bk: '♚', bq: '♛', br: '♜',
  bb: '♝', bn: '♞', bp: '♟'
};

const filesAxis = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function fmt(n) {
  const m = Math.floor(n / 60).toString().padStart(2, '0');
  const s = (n % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function updateClocks() {
  document.querySelector('#white-clock').textContent = fmt(whiteTime);
  document.querySelector('#black-clock').textContent = fmt(blackTime);
}

function stopClock() {
  if (timer) clearInterval(timer);
  timer = null;
}

function startClock() {
  stopClock();

  if (gameOverByTime || game.isGameOver()) return;

  activeClock = game.turn();

  timer = setInterval(() => {
    if (activeClock === 'w') {
      whiteTime--;
    } else {
      blackTime--;
    }

    updateClocks();

    if (whiteTime <= 0 || blackTime <= 0) {
      if (activeClock === 'w') whiteTime = 0;
      else blackTime = 0;

      updateClocks();
      stopClock();

      gameOverByTime = true;

      document.querySelector('#status').textContent =
        `${activeClock === 'w' ? 'White' : 'Black'} ran out of time`;

      selected = null;
      legalTargets = [];
      render();
    }
  }, 1000);
}

function render() {
  boardEl.innerHTML = '';

  const ranks = flipped
    ? [1, 2, 3, 4, 5, 6, 7, 8]
    : [8, 7, 6, 5, 4, 3, 2, 1];

  const cols = flipped
    ? [...filesAxis].reverse()
    : filesAxis;

  for (const rank of ranks) {
    for (const file of cols) {
      const square = `${file}${rank}`;
      const piece = game.get(square);

      const cell = document.createElement('button');
      cell.type = 'button';

      cell.className =
        `square ${(filesAxis.indexOf(file) + rank) % 2 ? 'dark' : 'light'}`;

      if (selected === square) {
        cell.classList.add('selected');
      }

      if (legalTargets.includes(square)) {
        cell.classList.add('target');
      }

      if (piece) {
        const glyph = document.createElement('span');

        glyph.className =
          `piece ${piece.color === 'w' ? 'white-piece' : 'black-piece'}`;

        glyph.textContent = symbols[piece.color + piece.type];
        cell.append(glyph);
      }

      cell.addEventListener('click', () => onSquare(square));
      boardEl.append(cell);
    }
  }

  let status;

  if (gameOverByTime) {
    status = `${activeClock === 'w' ? 'White' : 'Black'} ran out of time`;
  } else if (game.isCheckmate()) {
    status = `Checkmate — ${game.turn() === 'w' ? 'Black' : 'White'} wins`;
  } else if (game.isDraw()) {
    status = 'Draw';
  } else if (game.isCheck()) {
    status = `${game.turn() === 'w' ? 'White' : 'Black'} is in check`;
  } else {
    status = `${game.turn() === 'w' ? 'White' : 'Black'} to move`;
  }

  document.querySelector('#status').textContent = status;

  document.querySelector('#moves').innerHTML =
    game.history().map((move, i) =>
      `<li>${i % 2 === 0 ? Math.floor(i / 2) + 1 + '. ' : ''}${move}</li>`
    ).join('');
}

function onSquare(square) {
  if (game.isGameOver() || gameOverByTime) return;

  if (selected && legalTargets.includes(square)) {
    const move = game.move({
      from: selected,
      to: square,
      promotion: 'q'
    });

    if (move) {
      if (move.color === 'w') {
        whiteTime += increment;
      } else {
        blackTime += increment;
      }

      selected = null;
      legalTargets = [];

      render();
      updateClocks();
      startClock();
      return;
    }
  }

  const piece = game.get(square);

  if (piece && piece.color === game.turn()) {
    selected = square;

    legalTargets = game.moves({
      square,
      verbose: true
    }).map(m => m.to);
  } else {
    selected = null;
    legalTargets = [];
  }

  render();
}

function reset() {
  stopClock();

  game.reset();

  selected = null;
  legalTargets = [];
  gameOverByTime = false;

  whiteTime = seconds;
  blackTime = seconds;

  updateClocks();
  render();
  startClock();
}

document.querySelector('#control').addEventListener('change', e => {
  [seconds, increment] = timeControls[e.target.value];
  reset();
});

document.querySelector('#new').addEventListener('click', reset);

document.querySelector('#undo').addEventListener('click', () => {
  if (gameOverByTime) return;

  const move = game.undo();

  if (move) {
    selected = null;
    legalTargets = [];
    render();
    updateClocks();
    startClock();
  }
});

document.querySelector('#flip').addEventListener('click', () => {
  flipped = !flipped;
  render();
});

[seconds, increment] = timeControls['5+0'];

updateClocks();
render();
startClock();

// ------- Config -------
const ROUND_TIME = 30;          // seconds
const SPAWN_MS   = 800;         // drop spawn interval
const CLEAN_PCT  = 0.7;         // probability a drop is clean
const WIN_SCORE  = 150;         // celebrate wins when score >= this

// ------- State -------
let score = 0;
let timeLeft = ROUND_TIME;
let gameActive = false;
let timerId = null;
let spawnId = null;

// ------- Elements -------
const scoreEl   = document.getElementById('score');
const timerEl   = document.getElementById('timer');
const gameArea  = document.getElementById('game-area');
const messageEl = document.getElementById('message');
const startBtn  = document.getElementById('start-btn');
const resetBtn  = document.getElementById('reset-btn');
const confetti  = document.getElementById('confetti');
const ctx       = confetti.getContext('2d');

// Resize confetti canvas to viewport
function sizeCanvas(){
  confetti.width  = window.innerWidth;
  confetti.height = window.innerHeight;
}
sizeCanvas();
window.addEventListener('resize', sizeCanvas);

// ------- Game Control -------
function startGame(){
  if (gameActive) return;
  gameActive = true;

  // reset state
  score = 0;
  timeLeft = ROUND_TIME;
  scoreEl.textContent = score;
  timerEl.textContent = timeLeft;
  messageEl.textContent = '';
  gameArea.innerHTML = '';
  startBtn.style.display = 'none';
  resetBtn.style.display = 'inline-block';

  timerId = setInterval(tick, 1000);
  spawnId = setInterval(spawnDrop, SPAWN_MS);
}

function endGame(showFinal = true){
  gameActive = false;
  clearInterval(timerId);
  clearInterval(spawnId);
  timerId = spawnId = null;

  if (showFinal){
    messageEl.style.color = '#2E9DF7';
    messageEl.textContent = `Time’s up! Final Score: ${score}`;
  }
  startBtn.style.display = 'inline-block';
  resetBtn.style.display = 'none';
}

function resetGame(){
  endGame(false);
  score = 0;
  timeLeft = ROUND_TIME;
  scoreEl.textContent = score;
  timerEl.textContent = timeLeft;
  messageEl.textContent = '';
  gameArea.innerHTML = '';
  stopConfetti();
}

// ------- Timer -------
function tick(){
  if (timeLeft <= 0){
    endGame(true);
    return;
  }
  timeLeft--;
  timerEl.textContent = timeLeft;
}

// ------- Spawning & Interaction -------
function spawnDrop(){
  if (!gameActive) return;

  const isClean = Math.random() < CLEAN_PCT;
  const drop = document.createElement('div');
  drop.className = `drop ${isClean ? 'clean' : 'polluted'}`;

  // random horizontal position inside gameArea
  const maxLeft = gameArea.clientWidth - 48; // drop width
  drop.style.left = `${Math.max(0, Math.random() * maxLeft)}px`;
  gameArea.appendChild(drop);

  // fall loop
  let y = -60;
  const speed = 2 + Math.random() * 2.2; // px per tick
  const fallId = setInterval(() => {
    if (!gameActive){
      clearInterval(fallId);
      drop.remove();
      return;
    }
    y += speed;
    drop.style.top = `${y}px`;

    // off screen bottom
    if (y > gameArea.clientHeight){
      clearInterval(fallId);
      drop.remove();
    }
  }, 20);

  // click handler
  drop.addEventListener('click', () => {
    if (!gameActive) return;
    clearInterval(fallId);
    drop.remove();

    if (isClean){
      score += 10;
      messageEl.style.color = '#159A48';
      messageEl.textContent = '+10 Clean Water!';
    } else {
      score -= 15;
      messageEl.style.color = '#F5402C';
      messageEl.textContent = '-15 Polluted Drop!';
    }
    scoreEl.textContent = score;

    showMilestones();
    checkWinCelebrate();
  }, { once:true });
}

// ------- Milestones (awareness facts) -------
function showMilestones(){
  // display each message once when crossing the threshold range
  if (score >= 50 && score < 60){
    messageEl.style.color = '#2E9DF7';
    messageEl.textContent = '💧 771 million people lack access to clean water.';
  } else if (score >= 100 && score < 110){
    messageEl.style.color = '#2E9DF7';
    messageEl.textContent = '🚰 charity: water brings clean water to communities worldwide.';
  } else if (score >= 200 && score < 210){
    messageEl.style.color = '#2E9DF7';
    messageEl.textContent = '🌍 Clean water transforms health, education, and opportunity.';
  }
}

// ------- Celebrate Wins (Confetti) -------
let confettiParts = [];
let confettiLoopId = null;

function startConfetti(){
  confettiParts = [];
  const colors = ['#FFC907','#2E9DF7','#4FCB53','#FF902A','#F5402C'];

  for (let i=0; i<180; i++){
    confettiParts.push({
      x: Math.random() * confetti.width,
      y: -10 - Math.random() * 200,
      size: 5 + Math.random() * 6,
      speed: 2 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random()*colors.length)]
    });
  }

  if (confettiLoopId) cancelAnimationFrame(confettiLoopId);
  const draw = () => {
    ctx.clearRect(0,0,confetti.width, confetti.height);
    confettiParts.forEach(p=>{
      p.y += p.speed;
      p.rot += p.rotSpeed;
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
      ctx.restore();
    });
    confettiParts = confettiParts.filter(p => p.y < confetti.height + 20);
    if (confettiParts.length > 0){
      confettiLoopId = requestAnimationFrame(draw);
    }
  };
  draw();
  // auto stop after 4 seconds
  setTimeout(stopConfetti, 4000);
}
function stopConfetti(){
  if (confettiLoopId) cancelAnimationFrame(confettiLoopId);
  confettiLoopId = null;
  ctx.clearRect(0,0,confetti.width, confetti.height);
}
function checkWinCelebrate(){
  if (score >= WIN_SCORE && gameActive){
    messageEl.style.color = '#159A48';
    messageEl.textContent = `You reached ${WIN_SCORE}! 🎉`;
    startConfetti();
  }
}

// ------- Events -------
startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGame);

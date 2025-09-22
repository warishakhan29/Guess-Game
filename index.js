const levelBtns = document.querySelectorAll('.lvl');
const play = document.getElementById('play');
const desc = document.getElementById('desc');
const guessInput = document.getElementById('guess');
const checkBtn = document.getElementById('check');
const resetBtn = document.getElementById('reset');
const hintBtn = document.getElementById('hintBtn');
const feedback = document.getElementById('feedback');
const status = document.getElementById('status');
const best = document.getElementById('best');
const clearScores = document.getElementById('clearScores');

let target = null, attemptsLeft = 0, rangeMax = 10, attemptsTotal = 5;
const bestKey = 'gm_pro_scores_v1';

// Start game
function start(range, attempts){
  rangeMax = Number(range); attemptsTotal = Number(attempts);
  target = Math.floor(Math.random()*rangeMax)+1; attemptsLeft = attemptsTotal;
  play.classList.remove('hidden');
  feedback.textContent=''; status.textContent = `Attempts left: ${attemptsLeft}`;
  desc.textContent = `Guess a number between 1 and ${rangeMax}. You have ${attemptsTotal} attempts.`;
  guessInput.value='';
  updateBest();
}

// attach level buttons
levelBtns.forEach(b=> b.addEventListener('click', ()=> start(b.dataset.range, b.dataset.attempts)));

// update best scoreboard display
function updateBest(){
  const raw = JSON.parse(localStorage.getItem(bestKey) || '[]');
  if(raw.length===0){ best.textContent = 'No games yet'; return; }
  // show best per range (fewest attempts)
  const byRange = {};
  raw.forEach(r => {
    if(!byRange[r.range] || r.attempts < byRange[r.range].attempts) byRange[r.range] = r;
  });
  const parts = Object.keys(byRange).sort((a,b)=>Number(a)-Number(b)).map(k=>{
    const r = byRange[k];
    return `1–${k}: ${r.attempts} attempts (on ${new Date(r.time).toLocaleDateString()})`;
  });
  best.innerHTML = parts.join('<br>');
}

// check guess
checkBtn.addEventListener('click', ()=>{
  const v = Number(guessInput.value);
  if(!v || v<1 || v>rangeMax){ feedback.textContent = `Enter a number 1–${rangeMax}`; return; }
  attemptsLeft--;
  if(v===target){
    const used = attemptsTotal - attemptsLeft;
    feedback.textContent = `✅ Correct! You guessed ${target} in ${used} attempt(s).`;
    saveScore(rangeMax, used);
    play.classList.add('hidden');
    updateBest();
  } else {
    feedback.textContent = v>target ? '📉 Too high!' : '📈 Too low!';
    status.textContent = `Attempts left: ${attemptsLeft}`;
    if(attemptsLeft<=0){
      feedback.textContent = `❌ Out of attempts — the number was ${target}.`;
      play.classList.add('hidden');
    }
  }
  guessInput.value='';
});

// hint button (gives either parity or a range hint)
hintBtn.addEventListener('click', ()=>{
  if(target===null) return;
  // either parity or small range around
  const parity = target % 2 === 0 ? 'even' : 'odd';
  const delta = Math.max(1, Math.floor(rangeMax * 0.15)); // 15% of range
  const low = Math.max(1, target - delta);
  const high = Math.min(rangeMax, target + delta);
  feedback.textContent = `Hint: number is ${parity}. Also between ${low} and ${high}. (Using a hint costs 1 attempt)`;
  attemptsLeft--;
  status.textContent = `Attempts left: ${attemptsLeft}`;
  if(attemptsLeft<=0){ feedback.textContent += ' — no attempts left.'; play.classList.add('hidden'); }
});

// reset / cancel current game
resetBtn.addEventListener('click', ()=>{
  play.classList.add('hidden'); feedback.textContent=''; guessInput.value='';
});

// save score to localStorage
function saveScore(range, attempts){
  const raw = JSON.parse(localStorage.getItem(bestKey) || '[]');
  raw.push({range: range, attempts: attempts, time: Date.now()});
  localStorage.setItem(bestKey, JSON.stringify(raw));
}

// clear scoreboard
clearScores.addEventListener('click', ()=>{
  if(confirm('Clear all saved scores?')){ localStorage.removeItem(bestKey); updateBest(); }
});

// init
updateBest();

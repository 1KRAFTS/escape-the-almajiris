// Simple endless runner game logic
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const lanes = [80, 200, 320]; // x positions for 3 lanes
const laneWidth = 120;
const avatar = {
    lane: 1, // 0: left, 1: center, 2: right
    y: 500,
    width: 40,
    height: 60,
    color: '#4fc3f7',
    draw() {
        // Draw stickman avatar (male)
        const x = lanes[this.lane];
        const y = this.y;
        // Head
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fillStyle = '#ffe082';
        ctx.fill();
        // Body
        ctx.beginPath();
        ctx.moveTo(x, y + 16);
        ctx.lineTo(x, y + 16 + 32);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 4;
        ctx.stroke();
        // Arms
        ctx.beginPath();
        ctx.moveTo(x, y + 28);
        ctx.lineTo(x - 14, y + 38);
        ctx.moveTo(x, y + 28);
        ctx.lineTo(x + 14, y + 38);
        ctx.stroke();
        // Legs
        ctx.beginPath();
        ctx.moveTo(x, y + 48);
        ctx.lineTo(x - 10, y + 64);
        ctx.moveTo(x, y + 48);
        ctx.lineTo(x + 10, y + 64);
        ctx.stroke();
    }
};
const bot = {
    lane: 1,
    y: 100,
    width: 50,
    height: 70,
    color: '#e91e63',
    draw() {
        // Draw stickwoman bot (female)
        const x = lanes[this.lane];
        const y = this.y;
        // Hovering text 'almajiri'
        ctx.save();
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffb6c1';
        ctx.strokeStyle = '#c2185b';
        ctx.lineWidth = 1.5;
        ctx.fillText('almajiri', x, y - 30);
        ctx.strokeText('almajiri', x, y - 30);
        ctx.restore();
        // Head
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        // Hair (to look like a lady)
        ctx.beginPath();
        ctx.arc(x, y - 10, 22, Math.PI, 2 * Math.PI);
        ctx.fillStyle = '#ffb6c1';
        ctx.fill();
        // Body (slightly curvy)
        ctx.beginPath();
        ctx.moveTo(x, y + 18);
        ctx.bezierCurveTo(x + 8, y + 38, x - 8, y + 38, x, y + 58);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 4;
        ctx.stroke();
        // Arms
        ctx.beginPath();
        ctx.moveTo(x, y + 28);
        ctx.lineTo(x - 16, y + 38);
        ctx.moveTo(x, y + 28);
        ctx.lineTo(x + 16, y + 38);
        ctx.stroke();
        // Legs
        ctx.beginPath();
        ctx.moveTo(x, y + 58);
        ctx.lineTo(x - 12, y + 78);
        ctx.moveTo(x, y + 58);
        ctx.lineTo(x + 12, y + 78);
        ctx.stroke();
        // Skirt
        ctx.beginPath();
        ctx.moveTo(x, y + 38);
        ctx.lineTo(x - 10, y + 54);
        ctx.lineTo(x + 10, y + 54);
        ctx.closePath();
        ctx.fillStyle = '#ffb6c1';
        ctx.fill();
        // Lips
        ctx.beginPath();
        ctx.arc(x, y + 8, 6, 0, Math.PI);
        ctx.strokeStyle = '#c2185b';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
};
let lasers = [];
let gameOver = false;
let laserWords = ['food', 'sub', 'billing', 'opueh'];
let laserInterval = 1800; // ms
let lastLaserTime = 0;
let score = 0;
function drawLasers() {
    lasers.forEach(laser => {
        ctx.save();
        ctx.font = 'bold 28px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#81792cff';
        ctx.strokeStyle = '#c51818ff';
        ctx.lineWidth = 2;
        ctx.fillText(laser.word, lanes[laser.lane], laser.y);
        ctx.strokeText(laser.word, lanes[laser.lane], laser.y);
        ctx.restore();
    });
}

function updateLasers(dt) {
    for (let i = lasers.length - 1; i >= 0; i--) {
        lasers[i].y += lasers[i].speed * dt;
        // If laser passed avatar and not hit, add score (except opueh)
        if (lasers[i].y > avatar.y + avatar.height && lasers[i].word !== 'opueh') {
            score += 5;
            lasers.splice(i, 1);
        } else if (lasers[i].y > canvas.height + 40) {
            lasers.splice(i, 1);
        }
    }
}

function checkCollisions() {
    for (let i = 0; i < lasers.length; i++) {
        const laser = lasers[i];
        if (laser.lane === avatar.lane && laser.y > avatar.y && laser.y < avatar.y + avatar.height) {
            if (laser.word === 'opueh') {
                score += 10;
                lasers.splice(i, 1);
                return false; // No game over
            } else {
                return true;
            }
        }
    }
    return false;
}

function gameLoop(ts) {
    if (gameOver) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawLanes();
    // Draw bot behind avatar (bot is chasing)
    bot.draw();
    avatar.draw();
    drawLasers();
    // Move bot to follow avatar
    if (bot.lane < avatar.lane) bot.lane++;
    else if (bot.lane > avatar.lane) bot.lane--;
    // Fire laser at intervals
    if (!lastLaserTime) lastLaserTime = ts;
    if (ts - lastLaserTime > laserInterval) {
        lasers.push({
            lane: bot.lane,
            y: bot.y + bot.height,
            word: laserWords[Math.floor(Math.random()*laserWords.length)],
            speed: 0.5 + Math.random()*0.3
        });
        lastLaserTime = ts;
    }
    updateLasers(16);
    if (checkCollisions()) {
        endGame();
        return;
    }
    requestAnimationFrame(gameLoop);
}
function drawLanes() {
    // Draw lane dividers
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    for (let i = 1; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(laneWidth * i, 0);
        ctx.lineTo(laneWidth * i, canvas.height);
        ctx.stroke();
    }
    ctx.restore();
    // Draw score dashboard
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Score: ' + score, 16, 40);
    ctx.restore();
}
function endGame() {
    gameOver = true;
    document.getElementById('game-over').classList.remove('hidden');
}
function restartGame() {
    avatar.lane = 1;
    bot.lane = 1;
    lasers = [];
    gameOver = false;
    lastLaserTime = 0;
    document.getElementById('game-over').classList.add('hidden');
    requestAnimationFrame(gameLoop);
}
// Controls
window.addEventListener('keydown', e => {
    if (gameOver) return;
    if (e.key === 'ArrowLeft' && avatar.lane > 0) avatar.lane--;
    if (e.key === 'ArrowRight' && avatar.lane < 2) avatar.lane++;
});
// Touch controls for swipe
let touchStartX = null;
canvas.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
});
canvas.addEventListener('touchend', e => {
    if (touchStartX === null) return;
    let dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
        if (dx < 0 && avatar.lane > 0) avatar.lane--;
        if (dx > 0 && avatar.lane < 2) avatar.lane++;
    }
    touchStartX = null;
});
document.getElementById('restart-btn').onclick = restartGame;
// Start game
restartGame();

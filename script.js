const game = document.getElementById("game");
const player = document.getElementById("player");

const healthText = document.getElementById("health");
const scoreText = document.getElementById("score");
const levelText = document.getElementById("level");

const startScreen = document.getElementById("startScreen");
const pauseScreen = document.getElementById("pauseScreen");
const gameOverScreen = document.getElementById("gameOver");

const finalScore = document.getElementById("finalScore");
const finalLevel = document.getElementById("finalLevel");

let playerX = 375;
let playerY = 275;

let health = 100;
let score = 0;
let level = 1;

let gameRunning = false;
let paused = false;

let keys = {};
let zombies = [];
let bullets = [];

let lastSpawn = 0;
let spawnDelay = 1800;
let lastTime = 0;

const playerSpeed = 260;
const bulletSpeed = 650;

document.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;

    if (e.key === " " && gameRunning) {
        togglePause();
    }
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

function setPlayerPosition() {
    player.style.left = playerX + "px";
    player.style.top = playerY + "px";
}

function startGame() {

    health = 100;
    score = 0;
    level = 1;

    playerX = 375;
    playerY = 275;

    zombies.forEach(z => z.element.remove());
    bullets.forEach(b => b.element.remove());

    zombies = [];
    bullets = [];

    spawnDelay = 1800;

    healthText.textContent = health;
    scoreText.textContent = score;
    levelText.textContent = level;

    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");

    gameRunning = true;
    paused = false;

    setPlayerPosition();

    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

function gameLoop(time) {

    if (!gameRunning) return;

    const delta = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    if (!paused) {

        movePlayer(delta);
        updateZombies(delta);
        updateBullets(delta);
        checkCollisions();
        spawnZombie(time);
        updateLevel();
    }

    requestAnimationFrame(gameLoop);
}

function movePlayer(delta) {

    let dx = 0;
    let dy = 0;

    if (keys["arrowleft"] || keys["a"]) dx--;
    if (keys["arrowright"] || keys["d"]) dx++;
    if (keys["arrowup"] || keys["w"]) dy--;
    if (keys["arrowdown"] || keys["s"]) dy++;

    if (dx !== 0 || dy !== 0) {

        const length = Math.sqrt(dx * dx + dy * dy);

        dx /= length;
        dy /= length;

        playerX += dx * playerSpeed * delta;
        playerY += dy * playerSpeed * delta;
    }

    const maxX = game.clientWidth - 50;
    const maxY = game.clientHeight - 50;

    playerX = Math.max(0, Math.min(maxX, playerX));
    playerY = Math.max(0, Math.min(maxY, playerY));

    setPlayerPosition();
}

function spawnZombie(time) {

    if (time - lastSpawn < spawnDelay) return;

    lastSpawn = time;

    const zombie = document.createElement("div");

    zombie.className = "zombie";
    zombie.textContent = "🧟";

    const side = Math.floor(Math.random() * 4);

    let x;
    let y;

    if (side === 0) {
        x = Math.random() * game.clientWidth;
        y = -50;
    }

    if (side === 1) {
        x = game.clientWidth + 50;
        y = Math.random() * game.clientHeight;
    }

    if (side === 2) {
        x = Math.random() * game.clientWidth;
        y = game.clientHeight + 50;
    }

    if (side === 3) {
        x = -50;
        y = Math.random() * game.clientHeight;
    }

    game.appendChild(zombie);

    zombies.push({
        element: zombie,
        x: x,
        y: y,
        speed: 45 + level * 6
    });
}

function updateZombies(delta) {

    zombies.forEach(zombie => {

        const dx = playerX - zombie.x;
        const dy = playerY - zombie.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 1) {

            zombie.x += (dx / distance) * zombie.speed * delta;
            zombie.y += (dy / distance) * zombie.speed * delta;
        }

        zombie.element.style.left = zombie.x + "px";
        zombie.element.style.top = zombie.y + "px";
    });
}

game.addEventListener("click", shoot);

game.addEventListener("touchstart", e => {

    if (!gameRunning || paused) return;

    const touch = e.touches[0];

    shootAt(touch.clientX, touch.clientY);
});

function shoot(e) {
    shootAt(e.clientX, e.clientY);
}

function shootAt(clientX, clientY) {

    if (!gameRunning || paused) return;

    const rect = game.getBoundingClientRect();

    const targetX = clientX - rect.left;
    const targetY = clientY - rect.top;

    const startX = playerX + 25;
    const startY = playerY + 25;

    let dx = targetX - startX;
    let dy = targetY - startY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return;

    dx /= distance;
    dy /= distance;

    const bullet = document.createElement("div");

    bullet.className = "bullet";

    game.appendChild(bullet);

    bullets.push({
        element: bullet,
        x: startX,
        y: startY,
        dx: dx,
        dy: dy
    });
}

function updateBullets(delta) {

    bullets.forEach((bullet, index) => {

        bullet.x += bullet.dx * bulletSpeed * delta;
        bullet.y += bullet.dy * bulletSpeed * delta;

        bullet.element.style.left = bullet.x + "px";
        bullet.element.style.top = bullet.y + "px";

        if (
            bullet.x < -20 ||
            bullet.x > game.clientWidth + 20 ||
            bullet.y < -20 ||
            bullet.y > game.clientHeight + 20
        ) {

            bullet.element.remove();
            bullets.splice(index, 1);
        }
    });
}

function checkCollisions() {

    bullets.forEach((bullet, bulletIndex) => {

        zombies.forEach((zombie, zombieIndex) => {

            const distance = Math.hypot(
                bullet.x - zombie.x,
                bullet.y - zombie.y
            );

            if (distance < 40) {

                zombie.element.remove();
                bullet.element.remove();

                zombies.splice(zombieIndex, 1);
                bullets.splice(bulletIndex, 1);

                score += 10;

                scoreText.textContent = score;
            }
        });
    });

    zombies.forEach((zombie, index) => {

        const distance = Math.hypot(
            playerX - zombie.x,
            playerY - zombie.y
        );

        if (distance < 45) {

            zombie.element.remove();
            zombies.splice(index, 1);

            health -= 15;

            if (health < 0) health = 0;

            healthText.textContent = health;

            if (health <= 0) {
                endGame();
            }
        }
    });
}

function updateLevel() {

    const newLevel = Math.floor(score / 100) + 1;

    if (newLevel > level) {

        level = newLevel;

        levelText.textContent = level;

        spawnDelay = Math.max(
            500,
            1800 - level * 120
        );
    }
}

function togglePause() {

    if (!gameRunning) return;

    paused = !paused;

    if (paused) {
        pauseScreen.classList.remove("hidden");
    } else {
        pauseScreen.classList.add("hidden");
        lastTime = performance.now();
    }
}

function endGame() {

    gameRunning = false;

    finalScore.textContent = score;
    finalLevel.textContent = level;

    gameOverScreen.classList.remove("hidden");
}

document.getElementById("startBtn")
    .addEventListener("click", startGame);

document.getElementById("restartBtn")
    .addEventListener("click", startGame);

document.getElementById("pauseBtn")
    .addEventListener("click", togglePause);

document.getElementById("resumeBtn")
    .addEventListener("click", togglePause);


/* Mobile movement */

function holdKey(key) {

    keys[key] = true;

    setTimeout(() => {
        keys[key] = false;
    }, 180);
}

document.getElementById("up")
    .addEventListener("click", () => holdKey("arrowup"));

document.getElementById("down")
    .addEventListener("click", () => holdKey("arrowdown"));

document.getElementById("left")
    .addEventListener("click", () => holdKey("arrowleft"));

document.getElementById("right")
    .addEventListener("click", () => holdKey("arrowright"));

setPlayerPosition();
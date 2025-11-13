// ======== Vowel Quest × Space Shooter =========
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let WIDTH = canvas.width;
let HEIGHT = canvas.height;

// Game data
const departments = [
  {
    name: "Admissions",
    description:
      "Learn about our admission process and requirements for prospective students.",
    link: "https://example.com/admissions",
    unlocked: false,
  },
  {
    name: "Engineering",
    description:
      "Explore cutting-edge engineering programs and innovative research opportunities.",
    link: "https://example.com/engineering",
    unlocked: false,
  },
  {
    name: "Education",
    description:
      "Discover transformative education and teaching certification programs.",
    link: "https://example.com/education",
    unlocked: false,
  },
  {
    name: "Agriculture",
    description:
      "Study sustainable agriculture, food systems, and environmental science.",
    link: "https://example.com/agriculture",
    unlocked: false,
  },
  {
    name: "Entrepreneurship",
    description:
      "Develop business ideas and startup skills in our innovation incubator.",
    link: "https://example.com/entrepreneurship",
    unlocked: false,
  },
  {
    name: "Innovation",
    description:
      "Foster creativity and innovative thinking across all disciplines.",
    link: "https://example.com/innovation",
    unlocked: false,
  },
  {
    name: "Astronomy",
    description:
      "Explore the universe through advanced telescopes and space research.",
    link: "https://example.com/astronomy",
    unlocked: false,
  },
  {
    name: "Exploration",
    description: "Learn about terrestrial and space exploration methodologies.",
    link: "https://example.com/exploration",
    unlocked: false,
  },
  {
    name: "Operations",
    description:
      "Master operational efficiency, logistics, and management science.",
    link: "https://example.com/operations",
    unlocked: false,
  },
  {
    name: "Universe",
    description: "Study cosmology, astrophysics, and our place in the cosmos.",
    link: "https://example.com/universe",
    unlocked: false,
  },
];

const vowels = ["A", "E", "I", "O", "U"];

// Spacecraft types with enhanced properties
const spacecraftTypes = [
  {
    name: "Interceptor",
    color: "#62e0ff",
    shape: "triangular",
    special: "straight",
    speed: 6,
    description: "Balanced speed and firepower",
  },
  {
    name: "Striker",
    color: "#9dff7a",
    shape: "angular",
    special: "spread",
    speed: 5,
    description: "Wide attack spread pattern",
  },
];

// Game state
let player = {
  x: WIDTH / 2,
  y: HEIGHT - 100,
  width: 60,
  height: 40,
  speed: 6,
  shield: false,
  shieldTime: 0,
  shieldCharges: 3,
  shieldCooldown: 0,
  spacecraftType: 0,
  specialCooldown: 0,
};

let bullets = [];
let aliens = [];
let powerUps = [];
let score = 0;
let lives = 3;
let lastSpawn = 0;
let particles = [];
let stars = [];
let gameState = "start";
let powerUpSpawnTimer = 0;
let unlockedDepartments = 0;

// DOM Elements
const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");
const shieldFillElement = document.getElementById("shieldFill");
const shieldChargesElement = document.getElementById("shieldCharges");
const departmentProgressElement = document.getElementById("departmentProgress");
const finalProgressElement = document.getElementById("finalProgress");
const progressBadgeElement = document.getElementById("progressBadge");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScoreElement = document.getElementById("finalScore");
const unlockedCountElement = document.getElementById("unlockedCount");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const departmentMenu = document.getElementById("departmentMenu");
const closeMenuButton = document.getElementById("closeMenu");
const departmentButton = document.getElementById("progress-container-dept");
const departmentList = document.querySelector(".department-list");
const moveLeftButton = document.getElementById("moveLeft");
const moveRightButton = document.getElementById("moveRight");
const vowelButtons = document.querySelectorAll(".vowel-key");

// Initialize stars for background
function initStars() {
  stars = [];
  for (let i = 0; i < 200; i++) {
    stars.push({
      x: Math.random() * WIDTH,
      y: Math.random() * HEIGHT,
      size: Math.random() * 3 + 0.5,
      opacity: Math.random() * 0.8 + 0.2,
      speed: Math.random() * 0.8 + 0.2,
      twinkle: Math.random() * 0.1,
    });
  }
}

// Draw animated stars in background
function drawStars() {
  ctx.save();
  stars.forEach((star) => {
    // Twinkle effect
    const twinkle = Math.sin(Date.now() * 0.001 + star.x) * star.twinkle;
    const currentOpacity = Math.max(0.1, star.opacity + twinkle);

    ctx.fillStyle = `rgba(255, 255, 255, ${currentOpacity})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();

    // Move stars slowly for parallax effect
    star.y += star.speed;
    if (star.y > HEIGHT) {
      star.y = 0;
      star.x = Math.random() * WIDTH;
    }
  });
  ctx.restore();
}

// ---------- Game Functions ----------
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function makeAlien() {
  // Create a copy of a random department to avoid reference issues
  const deptIndex = Math.floor(Math.random() * departments.length);
  const dept = { ...departments[deptIndex] }; // Create a copy
  const chars = dept.name.split("");
  const vowelIdx = chars
    .map((c, i) => (vowels.includes(c.toUpperCase()) ? i : -1))
    .filter((i) => i >= 0);

  if (vowelIdx.length === 0) return;

  const idx = vowelIdx[Math.floor(Math.random() * vowelIdx.length)];
  const missing = chars[idx].toUpperCase();
  chars[idx] = "_";

  const isBoss = Math.random() > 0.85;
  const alienSpeed = isBoss ? rand(0.5, 1.5) : rand(1, 3);
  const alienHealth = isBoss ? 3 : 1;

  aliens.push({
    word: chars.join(""),
    need: missing,
    x: rand(80, WIDTH - 200),
    y: -60,
    speed: alienSpeed,
    alive: true,
    width: 160,
    height: 40,
    health: alienHealth,
    maxHealth: alienHealth,
    type: isBoss ? "boss" : "normal",
    department: dept.name,
    departmentIndex: deptIndex, // Store index for unlocking
    pulse: 0,
    hitFlash: 0,
  });
}

function shootBullet(vowel, special = false) {
  const spacecraft = spacecraftTypes[player.spacecraftType];
  let bulletCount = 1;
  let bulletPaths = [];

  // Determine bullet behavior based on spacecraft type
  switch (spacecraft.special) {
    case "straight":
      bulletCount = 1;
      bulletPaths.push({ angle: -Math.PI / 2, speed: 10 });
      break;
    case "spread":
      bulletCount = 3;
      bulletPaths.push(
        { angle: -Math.PI / 2, speed: 9 },
        { angle: -Math.PI / 2 - 0.25, speed: 9 },
        { angle: -Math.PI / 2 + 0.25, speed: 9 }
      );
      break;
    case "homing":
      bulletCount = 1;
      // Find nearest alien to home in on
      let targetAlien = null;
      let minDist = Infinity;
      aliens.forEach((a) => {
        if (a.alive) {
          const dist = Math.sqrt(
            Math.pow(player.x - a.x, 2) + Math.pow(player.y - a.y, 2)
          );
          if (dist < minDist) {
            minDist = dist;
            targetAlien = a;
          }
        }
      });

      bulletPaths.push({
        angle: -Math.PI / 2,
        speed: 8,
        homing: true,
        target: targetAlien,
      });
      break;
  }

  // Create bullets
  for (let i = 0; i < bulletCount; i++) {
    const path = bulletPaths[i];
    bullets.push({
      x: player.x + player.width / 2,
      y: player.y,
      vowel,
      speed: path.speed,
      width: 16,
      height: 16,
      damage: special ? 2 : 1,
      angle: path.angle,
      vx: Math.cos(path.angle) * path.speed,
      vy: Math.sin(path.angle) * path.speed,
      homing: path.homing || false,
      target: path.target || null,
      color: spacecraft.color,
      special: special,
      trail: [],
    });
  }

  // Visual feedback for shooting
  highlightVowelKey(vowel);

  // Create muzzle flash particles
  for (let i = 0; i < 8; i++) {
    particles.push({
      x: player.x + player.width / 2,
      y: player.y,
      vx: (Math.random() - 0.5) * 6,
      vy: -Math.random() * 4,
      life: 25,
      color: spacecraft.color,
      size: Math.random() * 3 + 1,
    });
  }

  // Set cooldown if using special
  if (special) {
    player.specialCooldown = 90; // 1.5 seconds at 60fps
  }
}

function drawPlayer() {
  const spacecraft = spacecraftTypes[player.spacecraftType];

  // Draw player shield if active
  if (player.shield) {
    ctx.save();
    const shieldSize = player.width + 20 + Math.sin(Date.now() * 0.01) * 5;
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(
      player.x + player.width / 2,
      player.y + player.height / 2,
      shieldSize,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    // Shield inner glow
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // Draw spacecraft based on type
  ctx.fillStyle = spacecraft.color;

  switch (spacecraft.shape) {
    case "triangular":
      // Enhanced triangular ship (Interceptor)
      ctx.save();
      ctx.shadowColor = spacecraft.color;
      ctx.shadowBlur = 20;

      // Main body
      ctx.beginPath();
      ctx.moveTo(player.x + player.width / 2, player.y - 5);
      ctx.lineTo(player.x + player.width - 5, player.y + player.height);
      ctx.lineTo(player.x + 5, player.y + player.height);
      ctx.closePath();
      ctx.fill();

      // Cockpit
      ctx.fillStyle = "#9dff7a";
      ctx.beginPath();
      ctx.arc(
        player.x + player.width / 2,
        player.y + player.height / 2,
        10,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Engine glow
      ctx.fillStyle = "#ff6584";
      ctx.beginPath();
      ctx.arc(
        player.x + player.width / 2,
        player.y + player.height + 8,
        6,
        0,
        Math.PI
      );
      ctx.fill();

      ctx.restore();
      break;

    case "angular":
      // Enhanced angular ship (Striker)
      ctx.save();
      ctx.shadowColor = spacecraft.color;
      ctx.shadowBlur = 20;

      ctx.beginPath();
      ctx.moveTo(player.x + player.width / 2, player.y);
      ctx.lineTo(player.x + player.width, player.y + player.height / 2);
      ctx.lineTo(player.x + player.width / 2, player.y + player.height);
      ctx.lineTo(player.x, player.y + player.height / 2);
      ctx.closePath();
      ctx.fill();

      // Central core
      ctx.fillStyle = "#ff6584";
      ctx.beginPath();
      ctx.arc(
        player.x + player.width / 2,
        player.y + player.height / 2,
        8,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Engine thrusters
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(player.x + 12, player.y + player.height, 8, 12);
      ctx.fillRect(
        player.x + player.width - 20,
        player.y + player.height,
        8,
        12
      );

      ctx.restore();
      break;
  }

  // Draw special cooldown indicator
  if (player.specialCooldown > 0) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.fillRect(player.x, player.y - 15, player.width, 4);

    ctx.fillStyle = spacecraft.color;
    ctx.fillRect(
      player.x,
      player.y - 15,
      player.width * (player.specialCooldown / 90),
      4
    );
  }
}

function drawAlien(a) {
  ctx.save();

  // Pulse + hit flash
  a.pulse += 0.05;
  const pulseSize = Math.sin(a.pulse) * 2;
  if (a.hitFlash > 0) {
    ctx.filter = `brightness(${1 + a.hitFlash})`;
    a.hitFlash -= 0.1;
  }

  // Alien body box
  const containerWidth = a.width + 20;
  const containerHeight = a.height + 20;
  const gradient = ctx.createLinearGradient(
    a.x - 10,
    a.y - 25,
    a.x - 10,
    a.y + 15
  );
  gradient.addColorStop(0, "rgba(30,30,60,0.8)");
  gradient.addColorStop(1, "rgba(20,20,40,0.9)");

  ctx.fillStyle = gradient;
  ctx.strokeStyle = a.type === "boss" ? "#ffd166" : "#ff6584";
  ctx.lineWidth = 3;
  ctx.shadowColor = ctx.strokeStyle;
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.roundRect(a.x - 15, a.y - 30, containerWidth, containerHeight, 10);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Department word (full, no missing letters)
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px 'Space Grotesk', monospace";
  ctx.textAlign = "center";
  ctx.fillText(a.word, a.x + containerWidth / 2 - 15, a.y + 5);

  // 🧹 REMOVE target-circle + vowel indicator section completely!

  // Boss health bar
  if (a.type === "boss") {
    const barWidth = containerWidth - 20;
    const barHeight = 8;
    const barX = a.x - 5;
    const barY = a.y - 45;

    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(barX, barY, barWidth, barHeight);

    const healthPercent = a.health / a.maxHealth;
    ctx.fillStyle =
      healthPercent > 0.5
        ? "#9dff7a"
        : healthPercent > 0.25
        ? "#ffd166"
        : "#ff7a7a";
    ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
  }

  ctx.restore();
}

function drawBullet(b) {
  ctx.save();

  // Bullet trail
  b.trail.push({ x: b.x, y: b.y });
  if (b.trail.length > 5) b.trail.shift();

  // Draw trail
  b.trail.forEach((point, index) => {
    const alpha = (index / b.trail.length) * 0.5;
    ctx.fillStyle = `rgba(98, 224, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(
      point.x,
      point.y,
      (b.width / 2) * (index / b.trail.length),
      0,
      Math.PI * 2
    );
    ctx.fill();
  });

  // Bullet body with enhanced gradient
  const gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.width / 2);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.3, b.color || "#7fffb3");
  gradient.addColorStop(1, b.color || "#62e0ff");

  ctx.fillStyle = gradient;
  ctx.shadowColor = b.color || "#7fffb3";
  ctx.shadowBlur = b.special ? 20 : 10;

  ctx.beginPath();
  ctx.arc(b.x, b.y, b.width / 2, 0, Math.PI * 2);
  ctx.fill();

  // Bullet letter
  ctx.fillStyle = "#000000";
  ctx.font = "bold 12px 'Space Grotesk', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(b.vowel, b.x, b.y);

  // Special bullet indicator
  if (b.special) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.width / 2 + 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function updateBullets() {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];

    // Update bullet position based on its path
    if (b.homing && b.target && b.target.alive) {
      // Homing bullet logic
      const dx = b.target.x + 60 - b.x;
      const dy = b.target.y - 10 - b.y;
      const angle = Math.atan2(dy, dx);

      // Gradually adjust bullet angle toward target
      const turnRate = 0.08;
      b.angle = b.angle * (1 - turnRate) + angle * turnRate;

      b.vx = Math.cos(b.angle) * b.speed;
      b.vy = Math.sin(b.angle) * b.speed;
    }

    b.x += b.vx;
    b.y += b.vy;

    // Remove bullets that go off screen
    if (b.x < -50 || b.x > WIDTH + 50 || b.y < -50 || b.y > HEIGHT + 50) {
      bullets.splice(i, 1);
    }
  }
}

function updateAliens(dt) {
  for (const a of aliens) {
    a.y += a.speed * dt;
    a.pulse += 0.05;
  }
  aliens = aliens.filter((a) => a.y < HEIGHT + 100 && a.alive);
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    if (p.type === "text") {
      // Text particles move upward and fade out
      p.y += p.vy;
      p.life--;
    } else {
      // Regular particles
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
    }

    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function drawParticles() {
  particles.forEach((p, index) => {
    if (p.type === "text") {
      // Draw text particle
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.font = "bold 16px 'Space Grotesk', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.globalAlpha = p.life / 60;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    } else {
      // Draw regular particle
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life / 25;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size || 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
}

// FIXED: Collision detection - now checks for any part of the alien container
function collide(bullet, alien) {
  // Get the alien container boundaries
  const alienLeft = alien.x - 15;
  const alienRight = alienLeft + (alien.width + 20);
  const alienTop = alien.y - 30;
  const alienBottom = alienTop + (alien.height + 20);

  // Check if bullet is within the alien container rectangle
  return (
    bullet.x >= alienLeft &&
    bullet.x <= alienRight &&
    bullet.y >= alienTop &&
    bullet.y <= alienBottom
  );
}

function checkCollisions() {
  // Check bullet-alien collisions
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    let bulletHit = false;

    for (let j = aliens.length - 1; j >= 0; j--) {
      const a = aliens[j];

      if (a.alive && collide(b, a)) {
        bulletHit = true;

        if (b.vowel === a.need) {
          // Correct shot - hit the target vowel
          a.health -= b.damage;
          a.hitFlash = 1;

          // Visual feedback for correct hit
          createExplosion(a.x + 60, a.y - 10, "#9dff7a", 8);
          flashTextOnCanvas(
            `${a.need} ✓ +${a.type === "boss" ? 75 : 15}`,
            "#9dff7a",
            a.x + 60,
            a.y - 25
          );

          if (a.health <= 0) {
            // Alien destroyed
            score += a.type === "boss" ? 75 : 15;
            a.alive = false;
            createExplosion(
              a.x + 60,
              a.y - 10,
              a.type === "boss" ? "#ffd166" : "#9dff7a",
              a.type === "boss" ? 25 : 15
            );

            // Unlock the department
            unlockDepartment(a.departmentIndex);

            // Chance to spawn power-up
            if (Math.random() > 0.6) {
              spawnPowerUp(a.x + 60, a.y - 10);
            }
          } else {
            // Alien hit but not destroyed
            flashTextOnCanvas(
              `HIT! ${a.health} HP`,
              "#ffd166",
              a.x + 60,
              a.y - 25
            );
          }
        } else {
          // Wrong vowel - hit the target but wrong letter
          score = Math.max(0, score - 5);
          createExplosion(a.x + 60, a.y - 10, "#ff7a7a", 10);
          flashTextOnCanvas(`${b.vowel} ✗ -5`, "#ff7a7a", a.x + 60, a.y - 25);
        }

        // Remove the bullet after collision
        bullets.splice(i, 1);
        break; // Bullet can only hit one alien
      }
    }
  }

  // Check alien-player collisions
  aliens.forEach((a) => {
    if (
      a.alive &&
      player.x < a.x + a.width &&
      player.x + player.width > a.x &&
      player.y < a.y + 20 &&
      player.y + player.height > a.y - 30
    ) {
      if (!player.shield) {
        lives--;
        updateLivesDisplay();
        createExplosion(player.x + player.width / 2, player.y, "#ff7a7a", 20);
        flashTextOnCanvas(
          "COLLISION! -1 LIFE",
          "#ff7a7a",
          player.x + player.width / 2,
          player.y - 40
        );

        if (lives <= 0) {
          gameOver();
        }
      } else {
        // Shield protected from collision
        createExplosion(a.x + 60, a.y - 10, "#ffd166", 15);
        flashTextOnCanvas("SHIELD PROTECTED!", "#ffd166", a.x + 60, a.y - 25);
      }
      a.alive = false;
    }
  });

  // Check power-up collisions
  powerUps.forEach((p, index) => {
    const dx = player.x + player.width / 2 - (p.x + p.width / 2);
    const dy = player.y + player.height / 2 - (p.y + p.height / 2);
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < player.width / 2 + p.width / 2) {
      applyPowerUp(p.type);
      powerUps.splice(index, 1);
    }
  });

  updateScoreDisplay();
}

// Add this new function for canvas text feedback
function flashTextOnCanvas(text, color, x, y) {
  // Create a temporary text element that fades out
  const textLife = 60; // frames

  particles.push({
    x: x,
    y: y,
    vx: 0,
    vy: -1,
    life: textLife,
    color: color,
    text: text,
    type: "text",
  });
}

function spawnPowerUp(x, y) {
  const types = ["shield", "life", "rapidFire", "changeShip"];
  const type = types[Math.floor(Math.random() * types.length)];

  powerUps.push({
    x: x,
    y: y,
    width: 25,
    height: 25,
    type: type,
    speed: 3,
    rotation: 0,
  });
}

function drawPowerUps() {
  powerUps.forEach((p) => {
    ctx.save();
    p.rotation += 0.05;

    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    // Different colors and shapes for different power-ups
    switch (p.type) {
      case "shield":
        ctx.fillStyle = "#ffd166";
        ctx.shadowColor = "#ffd166";
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, p.width / 2, 0, Math.PI * 2);
        ctx.fill();

        // Shield symbol
        ctx.fillStyle = "#000";
        ctx.font = "bold 14px 'Space Grotesk', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🛡️", 0, 0);
        break;

      case "life":
        ctx.fillStyle = "#9dff7a";
        ctx.shadowColor = "#9dff7a";
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, p.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#000";
        ctx.font = "bold 14px 'Space Grotesk', monospace";
        ctx.fillText("❤️", 0, 0);
        break;

      case "rapidFire":
        ctx.fillStyle = "#62e0ff";
        ctx.shadowColor = "#62e0ff";
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, p.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#000";
        ctx.font = "bold 14px 'Space Grotesk', monospace";
        ctx.fillText("⚡", 0, 0);
        break;

      case "changeShip":
        ctx.fillStyle = "#ff6584";
        ctx.shadowColor = "#ff6584";
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, p.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#000";
        ctx.font = "bold 14px 'Space Grotesk', monospace";
        ctx.fillText("🚀", 0, 0);
        break;
    }

    ctx.restore();
  });
}

function updatePowerUps() {
  for (let i = powerUps.length - 1; i >= 0; i--) {
    const p = powerUps[i];
    p.y += p.speed;

    if (p.y > HEIGHT) {
      powerUps.splice(i, 1);
    }
  }
}

function applyPowerUp(type) {
  switch (type) {
    case "shield":
      if (player.shieldCharges < 3) {
        player.shieldCharges++;
        updateShieldDisplay();
        // Visual feedback for shield gain
        flashTextOnCanvas(
          "SHIELD +1",
          "#ffd166",
          player.x + player.width / 2,
          player.y - 30
        );
      }
      break;
    case "life":
      lives = Math.min(lives + 1, 5);
      updateLivesDisplay();
      // Visual feedback for life gain
      flashTextOnCanvas(
        "LIFE +1",
        "#9dff7a",
        player.x + player.width / 2,
        player.y - 30
      );
      break;
    case "rapidFire":
      // Temporary rapid fire - implement if needed
      flashTextOnCanvas(
        "RAPID FIRE!",
        "#62e0ff",
        player.x + player.width / 2,
        player.y - 30
      );
      break;
    case "changeShip":
      player.spacecraftType =
        (player.spacecraftType + 1) % spacecraftTypes.length;
      flashTextOnCanvas(
        "SHIP CHANGED!",
        "#ff6584",
        player.x + player.width / 2,
        player.y - 30
      );
      break;
  }

  // Visual feedback
  createExplosion(player.x + player.width / 2, player.y, "#62e0ff", 12);
}

function updatePlayerShield() {
  if (player.shield) {
    player.shieldTime--;
    if (player.shieldTime <= 0) {
      player.shield = false;
      player.shieldCooldown = 180; // 3 second cooldown
    }
  } else if (player.shieldCooldown > 0) {
    player.shieldCooldown--;
  }

  // Update special cooldown
  if (player.specialCooldown > 0) {
    player.specialCooldown--;
  }

  updateShieldDisplay();
}

function activateShield() {
  if (
    !player.shield &&
    player.shieldCharges > 0 &&
    player.shieldCooldown <= 0
  ) {
    player.shield = true;
    player.shieldTime = 180; // 3 seconds
    player.shieldCharges--;
    updateShieldDisplay();

    // Shield activation visual effect
    createExplosion(player.x + player.width / 2, player.y, "#ffd166", 20);
    flashTextOnCanvas(
      "SHIELD ACTIVATED!",
      "#ffd166",
      player.x + player.width / 2,
      player.y - 40
    );
  }
}

function createExplosion(x, y, color, particleCount = 15) {
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      life: 30,
      color: color,
      size: Math.random() * 4 + 1,
    });
  }
}

function highlightVowelKey(vowel) {
  const keyElement = document.querySelector(
    `.vowel-key[data-vowel="${vowel}"]`
  );
  if (keyElement) {
    keyElement.classList.add("active");
    setTimeout(() => {
      keyElement.classList.remove("active");
    }, 200);
  }
}

function updateScoreDisplay() {
  scoreElement.textContent = score;

  // Add score gain animation
  scoreElement.classList.add("pulse");
  setTimeout(() => {
    scoreElement.classList.remove("pulse");
  }, 300);
}

function updateLivesDisplay() {
  livesElement.textContent = lives;

  // Add lives change animation
  livesElement.classList.add("pulse");
  setTimeout(() => {
    livesElement.classList.remove("pulse");
  }, 300);
}

function updateShieldDisplay() {
  const shieldPercent = player.shield ? (player.shieldTime / 180) * 100 : 0;
  shieldFillElement.style.width = `${shieldPercent}%`;
  shieldChargesElement.textContent = player.shieldCharges;

  // Update progress bars
  const departmentProgress = (unlockedDepartments / departments.length) * 100;
  departmentProgressElement.style.width = `${departmentProgress}%`;
  finalProgressElement.style.width = `${departmentProgress}%`;

  // Update progress badge
  progressBadgeElement.textContent = `${unlockedDepartments}/10`;

  // Add progress animation
  progressBadgeElement.classList.add("pulse");
  setTimeout(() => {
    progressBadgeElement.classList.remove("pulse");
  }, 300);
}

function unlockDepartment(departmentIndex) {
  const department = departments[departmentIndex];
  if (department && !department.unlocked) {
    department.unlocked = true;
    unlockedDepartments++;
    updateDepartmentMenu();
    updateShieldDisplay();

    // Visual feedback
    flashTextOnCanvas(
      `UNLOCKED: ${department.name}`,
      "#9dff7a",
      WIDTH / 2,
      HEIGHT / 2
    );
    createExplosion(WIDTH / 2, HEIGHT / 2, "#9dff7a", 30);
  }
}

function updateDepartmentMenu() {
  departmentList.innerHTML = "";

  departments.forEach((dept, index) => {
    const deptItem = document.createElement("div");
    deptItem.className = `department-item ${
      dept.unlocked ? "unlocked" : "locked"
    }`;

    // Add animation class if just unlocked
    if (dept.unlocked) {
      deptItem.classList.add("unlock-animation");
      setTimeout(() => {
        deptItem.classList.remove("unlock-animation");
      }, 1500);
    }

    const statusIcon = dept.unlocked ? "✅" : "🔒";
    const statusClass = dept.unlocked ? "unlocked" : "locked";

    deptItem.innerHTML = `
      <div class="department-header">
        <div class="department-name">${dept.name}</div>
        <div class="department-status ${statusClass}">${statusIcon}</div>
      </div>
      <div class="department-desc">${dept.description}</div>
      ${
        dept.unlocked
          ? `<a href="${dept.link}" target="_blank" class="department-link">Learn More →</a>`
          : `<span class="department-link">Locked - Keep Playing!</span>`
      }
    `;

    departmentList.appendChild(deptItem);
  });

  // Update unlocked count on game over screen
  unlockedCountElement.textContent = unlockedDepartments;
}

function toggleDepartmentMenu() {
  if (gameState === "playing") {
    departmentMenu.classList.toggle("hidden");
  }
}

function gameOver() {
  gameState = "gameOver";
  finalScoreElement.textContent = score;
  unlockedCountElement.textContent = unlockedDepartments;
  gameOverScreen.classList.remove("hidden");
}

function resetGame() {
  score = 0;
  lives = 3;
  player.x = WIDTH / 2;
  player.y = HEIGHT - 100;
  player.shield = false;
  player.shieldTime = 0;
  player.shieldCharges = 3;
  player.shieldCooldown = 0;
  player.spacecraftType = 0;
  player.specialCooldown = 0;

  bullets = [];
  aliens = [];
  powerUps = [];
  particles = [];

  // Reset department unlocks
  departments.forEach((dept) => (dept.unlocked = false));
  unlockedDepartments = 0;

  updateScoreDisplay();
  updateLivesDisplay();
  updateShieldDisplay();
  updateDepartmentMenu();

  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  departmentMenu.classList.add("hidden");
  gameState = "playing";
}

// ---------- Event Listeners ----------
let keys = {};
let touchControls = {
  left: false,
  right: false,
};

window.addEventListener("keydown", (e) => {
  if (gameState !== "playing") return;

  keys[e.key] = true;
  const v = e.key.toUpperCase();

  if ("AEIOU".includes(v)) {
    // Check if shift is pressed for special attack
    const special = e.shiftKey && player.specialCooldown === 0;
    shootBullet(v, special);
  }

  // Activate shield with spacebar
  if (
    e.key === " " &&
    !player.shield &&
    player.shieldCharges > 0 &&
    player.shieldCooldown <= 0
  ) {
    activateShield();
  }

  // Toggle department menu with M key
  if (e.key === "m" || e.key === "M") {
    toggleDepartmentMenu();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

// Touch controller events
moveLeftButton.addEventListener("touchstart", (e) => {
  e.preventDefault();
  touchControls.left = true;
});

moveLeftButton.addEventListener("touchend", (e) => {
  e.preventDefault();
  touchControls.left = false;
});

moveLeftButton.addEventListener("mousedown", () => {
  touchControls.left = true;
});

moveLeftButton.addEventListener("mouseup", () => {
  touchControls.left = false;
});

moveLeftButton.addEventListener("mouseleave", () => {
  touchControls.left = false;
});

moveRightButton.addEventListener("touchstart", (e) => {
  e.preventDefault();
  touchControls.right = true;
});

moveRightButton.addEventListener("touchend", (e) => {
  e.preventDefault();
  touchControls.right = false;
});

moveRightButton.addEventListener("mousedown", () => {
  touchControls.right = true;
});

moveRightButton.addEventListener("mouseup", () => {
  touchControls.right = false;
});

moveRightButton.addEventListener("mouseleave", () => {
  touchControls.right = false;
});

// Vowel button events
vowelButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (gameState !== "playing") return;
    const vowel = button.getAttribute("data-vowel");
    shootBullet(vowel);
  });

  button.addEventListener("touchstart", (e) => {
    e.preventDefault();
    if (gameState !== "playing") return;
    const vowel = button.getAttribute("data-vowel");
    shootBullet(vowel);
  });
});

// Department button event
departmentButton.addEventListener("click", () => {
  toggleDepartmentMenu();
});

// Movement function
function movePlayer() {
  if (keys["ArrowLeft"] || touchControls.left) player.x -= player.speed;
  if (keys["ArrowRight"] || touchControls.right) player.x += player.speed;
  player.x = Math.max(10, Math.min(WIDTH - player.width - 10, player.x));
}

// Handle window resize
window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  WIDTH = canvas.width;
  HEIGHT = canvas.height;
  player.x = Math.min(player.x, WIDTH - player.width - 10);
  initStars();
});

// Button event listeners
startButton.addEventListener("click", resetGame);
restartButton.addEventListener("click", resetGame);
closeMenuButton.addEventListener("click", () => {
  departmentMenu.classList.add("hidden");
});

// Initialize department menu
updateDepartmentMenu();

// ---------- MAIN LOOP ----------
let last = 0;
function loop(ts) {
  if (gameState !== "playing") {
    requestAnimationFrame(loop);
    return;
  }

  const dt = (ts - last) / 16.6; // normalize
  last = ts;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  drawStars();
  movePlayer();
  updatePlayerShield();
  updateBullets();
  updateAliens(dt);
  updatePowerUps();
  updateParticles();
  checkCollisions();

  drawPlayer();
  bullets.forEach(drawBullet);
  aliens.forEach(drawAlien);
  drawPowerUps();
  drawParticles();

  // Spawn aliens
  if (ts - lastSpawn > 1500 || aliens.length < 4) {
    makeAlien();
    lastSpawn = ts;
  }

  // Spawn power-ups occasionally
  powerUpSpawnTimer++;
  if (powerUpSpawnTimer > 450) {
    // ~7.5 seconds at 60fps
    if (Math.random() > 0.7) {
      spawnPowerUp(rand(80, WIDTH - 80), -30);
    }
    powerUpSpawnTimer = 0;
  }

  requestAnimationFrame(loop);
}

// Initialize and start the game
initStars();
requestAnimationFrame(loop);

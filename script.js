/* ============================================
   CUSTOMIZATION AND ADJUSTMENT — JAVASCRIPT
   Modify the values below to customize
   images, positions, sizes, and gameplay.
   ============================================ */

const CONFIG = {
  // ============================================
  // A. IMAGE ASSETS
  // Replace these paths when you have PNG files.
  // Leave the paths as they are to use fallback graphics.
  // ============================================

  assets: {
    runner: "assets/runner.png",
    obstacle1: "assets/obstacle1.png",
    obstacle2: "assets/obstacle2.png",
    background: "assets/background.png",
    doodad1: "assets/doodad1.png",
    doodad2: "assets/doodad2.png",
  },

  // ============================================
  // B. RUNNER SETTINGS
  // ============================================

  runner: {
    // Horizontal position of the runner.
    x: 150,

    // Vertical adjustment from the ground position.
    yOffset: 10,

    // Maximum displayed image width.
    maxWidth: 125,

    // Maximum displayed image height.
    maxHeight: 140,

    // Horizontal image adjustment.
    imageOffsetX: 0,

    // Vertical image adjustment.
    imageOffsetY: 0,

    // Initial upward jump strength.
    jumpStrength: 720,

    // Downward acceleration.
    gravity: 1900,

    // Shrinks the collision area horizontally.
    hitboxPaddingX: 30,

    // Shrinks the collision area vertically.
    hitboxPaddingY: 10,
  },

  // ============================================
  // C. OBSTACLE 1 SETTINGS
  // Bamboo spike
  // ============================================

  obstacle1: {
    maxWidth: 125,
    maxHeight: 172,

    imageOffsetX: 0,
    imageOffsetY: 8,

    groundOffset: 0,

    hitboxPaddingX: 30,
    hitboxPaddingY: 8,
  },

  // ============================================
  // D. OBSTACLE 2 SETTINGS
  // Boulder
  // ============================================

  obstacle2: {
    maxWidth: 85,
    maxHeight: 172,

    imageOffsetX: 0,
    imageOffsetY: 7,

    groundOffset: 0,

    hitboxPaddingX: 8,
    hitboxPaddingY: 8,
  },

  // ============================================
  // E. BACKGROUND SETTINGS
  // ============================================

  background: {
    // Horizontal background adjustment.
    offsetX: 0,

    // Vertical background adjustment.
    offsetY: 0,

    // Additional background scale multiplier.
    scale: 1,

    // Background scrolling speed in pixels per second.
    scrollSpeed: 22,

    // Fallback background color.
    fallbackColor: "#10172d",

    // Vertical image alignment: "top", "center", or "bottom".
    alignment: "center",
  },

  // ============================================
  // F. DOODAD 1 SETTINGS
  // Bamboo and grass foreground scenery
  // ============================================

  doodad1: {
    // Initial horizontal position.
    x: 0,

    // Vertical position.
    y: 275,

    // Maximum displayed width.
    maxWidth: 190,

    // Maximum displayed height.
    maxHeight: 115,

    // Image adjustments.
    imageOffsetX: 0,
    imageOffsetY: 0,

    // Repeat the scenery across the screen.
    repeat: true,

    // Extra space between repeated images.
    // Zero means the tiles touch.
    spacing: 0,

    // Scrolling speed in pixels per second.
    scrollSpeed: 85,
  },

  // ============================================
  // G. DOODAD 2 SETTINGS
  // Fog and mist
  // ============================================

  doodad2: {
    // Initial horizontal position.
    x: 0,

    // Vertical position.
    y: 185,

    // Maximum displayed width.
    maxWidth: 300,

    // Maximum displayed height.
    maxHeight: 145,

    // Image adjustments.
    imageOffsetX: 0,
    imageOffsetY: 0,

    // Repeat the scenery across the screen.
    repeat: true,

    // Extra space between repeated images.
    spacing: 0,

    // Slower movement creates distant scenery.
    scrollSpeed: 18,
  },

  // ============================================
  // H. GAMEPLAY SETTINGS
  // ============================================

  gameplay: {
    // Initial obstacle movement speed.
    startingSpeed: 360,

    // Maximum obstacle movement speed.
    maxSpeed: 750,

    // Speed increase per second.
    difficultyIncrease: 8,

    // Minimum horizontal obstacle spacing.
    minObstacleSpacing: 370,

    // Maximum horizontal obstacle spacing.
    maxObstacleSpacing: 600,
  },

  // ============================================
  // I. DEBUG SETTINGS
  // ============================================

  debug: {
    // Set true to display collision hitboxes.
    showHitboxes: false,

    // Runner hitbox outline color.
    runnerHitboxColor: "#00FF00",

    // Obstacle hitbox outline color.
    obstacleHitboxColor: "#FF0000",

    // Hitbox outline thickness.
    hitboxLineWidth: 2,
  },
};

/* ============================================
   END OF CUSTOMIZATION AND ADJUSTMENT
   GAME LOGIC BELOW
   ============================================ */

/* ============================================
   1. HTML ELEMENTS AND CANVAS
   ============================================ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("scoreDisplay");
const highScoreDisplay = document.getElementById("highScoreDisplay");

const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startButton = document.getElementById("startButton");
const assetStatus = document.getElementById("assetStatus");

const WIDTH = 960;
const HEIGHT = 450;
const GROUND_Y = 390;

const STORAGE_KEY = "samuraiRunnerHighScore";

// Keep the canvas's logical drawing resolution consistent.
canvas.width = WIDTH;
canvas.height = HEIGHT;

// Preserve the original HTML text for the starting overlay.
const originalOverlayTitle = overlayTitle.textContent;
const originalOverlayMessage = overlayMessage.textContent;

// Read button labels from HTML data attributes.
const startButtonText =
  startButton.dataset.startText || startButton.textContent;
const restartButtonText =
  startButton.dataset.restartText || startButton.textContent;

/* ============================================
   2. GAME STATE
   ============================================ */

let gameState = "ready";

let score = 0;
let highScore = loadHighScore();

let gameSpeed = CONFIG.gameplay.startingSpeed;

let lastFrameTime = 0;
let animationFrameId = null;

let backgroundPosition = 0;

let doodad1Position = CONFIG.doodad1.x;
let doodad2Position = CONFIG.doodad2.x;

let nextObstacleSpacing = 450;

let obstacles = [];

const runner = {
  x: CONFIG.runner.x,
  y: GROUND_Y,
  velocityY: 0,
  grounded: true,
  animationTime: 0,
};

/* ============================================
   3. IMAGE LOADING
   ============================================ */

const images = {
  runner: null,
  obstacle1: null,
  obstacle2: null,
  background: null,
  doodad1: null,
  doodad2: null,
};

const imageLoaded = {
  runner: false,
  obstacle1: false,
  obstacle2: false,
  background: false,
  doodad1: false,
  doodad2: false,
};

const assetKeys = [
  "runner",
  "obstacle1",
  "obstacle2",
  "background",
  "doodad1",
  "doodad2",
];

let loadedAssetCount = 0;

function loadImages() {
  assetStatus.textContent = "Loading game assets...";

  assetKeys.forEach((key) => {
    const image = new Image();

    images[key] = image;

    image.onload = () => {
      imageLoaded[key] = true;
      loadedAssetCount++;

      updateAssetStatus();
    };

    image.onerror = () => {
      imageLoaded[key] = false;
      loadedAssetCount++;

      updateAssetStatus();
    };

    image.src = CONFIG.assets[key];
  });
}

function updateAssetStatus() {
  if (loadedAssetCount < assetKeys.length) {
    assetStatus.textContent = `Loading assets: ${loadedAssetCount}/${assetKeys.length}`;

    return;
  }

  const fallbackCount = assetKeys.filter((key) => !imageLoaded[key]).length;

  if (fallbackCount === 0) {
    assetStatus.textContent = "All game assets loaded successfully.";
  } else {
    assetStatus.textContent = `${fallbackCount} asset(s) using built-in Canvas graphics.`;
  }
}

/* ============================================
   4. IMAGE SIZE CALCULATION
   ============================================ */

// Calculate displayed dimensions while preserving image proportions.
function getImageSize(image, maxWidth, maxHeight) {
  if (!image || !imageLoadedForImage(image)) {
    return {
      width: maxWidth,
      height: maxHeight,
    };
  }

  const width = image.naturalWidth;
  const height = image.naturalHeight;

  if (!width || !height) {
    return {
      width: maxWidth,
      height: maxHeight,
    };
  }

  const scale = Math.min(maxWidth / width, maxHeight / height);

  return {
    width: width * scale,
    height: height * scale,
  };
}

function imageLoadedForImage(image) {
  return image.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
}

// Return the actual display dimensions for an asset.
function getAssetSize(key) {
  let settings;

  if (key === "runner") {
    settings = CONFIG.runner;
  } else if (key === "obstacle1") {
    settings = CONFIG.obstacle1;
  } else if (key === "obstacle2") {
    settings = CONFIG.obstacle2;
  } else if (key === "doodad1") {
    settings = CONFIG.doodad1;
  } else if (key === "doodad2") {
    settings = CONFIG.doodad2;
  }

  return getImageSize(images[key], settings.maxWidth, settings.maxHeight);
}

/* ============================================
   5. IMAGE DRAWING HELPERS
   ============================================ */

// Draw an image using a bottom-center anchor.
function drawAnchoredImage(key, anchorX, anchorY, settings) {
  const size = getAssetSize(key);

  const x = anchorX - size.width / 2 + settings.imageOffsetX;

  const y = anchorY - size.height + settings.imageOffsetY;

  if (imageLoaded[key]) {
    ctx.drawImage(images[key], x, y, size.width, size.height);
  } else {
    drawFallbackAsset(key, x, y, size.width, size.height);
  }

  return {
    x,
    y,
    width: size.width,
    height: size.height,
  };
}

// Draw an image using a top-left anchor.
function drawTopLeftAsset(key, x, y, settings) {
  const size = getAssetSize(key);

  const drawX = x + settings.imageOffsetX;
  const drawY = y + settings.imageOffsetY;

  if (imageLoaded[key]) {
    ctx.drawImage(images[key], drawX, drawY, size.width, size.height);
  } else {
    drawFallbackAsset(key, drawX, drawY, size.width, size.height);
  }

  return {
    x: drawX,
    y: drawY,
    width: size.width,
    height: size.height,
  };
}

/* ============================================
   6. FALLBACK GRAPHICS
   ============================================ */

// All fallback graphics are drawn inside their own local coordinate space.
// Each object uses a 100 x 100 drawing area.

function drawFallbackAsset(key, x, y, width, height) {
  ctx.save();

  ctx.translate(x, y);

  ctx.scale(width / 100, height / 100);

  if (key === "runner") {
    drawFallbackRunner();
  }

  if (key === "obstacle1") {
    drawFallbackObstacle1();
  }

  if (key === "obstacle2") {
    drawFallbackObstacle2();
  }

  if (key === "doodad1") {
    drawFallbackDoodad1();
  }

  if (key === "doodad2") {
    drawFallbackDoodad2();
  }

  ctx.restore();
}

/* --------------------------------------------
   6A. Runner fallback
   -------------------------------------------- */

function drawFallbackRunner() {
  const runningFrame = Math.floor(runner.animationTime * 10) % 2;
  const legMovement = runningFrame === 0 ? 8 : -8;

  // Legs.
  ctx.fillStyle = "#24213f";

  ctx.fillRect(36, 72, 12, 24);
  ctx.fillRect(56, 72, 12, 24);

  ctx.strokeStyle = "#d8d4e9";
  ctx.lineWidth = 5;

  ctx.beginPath();
  ctx.moveTo(42, 88);
  ctx.lineTo(32 + legMovement, 98);
  ctx.moveTo(62, 88);
  ctx.lineTo(72 - legMovement, 98);
  ctx.stroke();

  // Body and clothing.
  ctx.fillStyle = "#303c68";
  ctx.fillRect(29, 38, 43, 42);

  ctx.fillStyle = "#161b31";
  ctx.fillRect(28, 59, 45, 12);

  // Belt.
  ctx.fillStyle = "#c7a45a";
  ctx.fillRect(30, 57, 42, 6);

  // Arms.
  ctx.strokeStyle = "#e8c4a1";
  ctx.lineWidth = 9;

  ctx.beginPath();
  ctx.moveTo(34, 45);
  ctx.lineTo(17, 61);
  ctx.moveTo(67, 45);
  ctx.lineTo(79, 30);
  ctx.stroke();

  // Neck.
  ctx.fillStyle = "#d8a982";
  ctx.fillRect(43, 29, 15, 14);

  // Head.
  ctx.fillStyle = "#e7bb98";

  ctx.beginPath();
  ctx.arc(50, 22, 17, 0, Math.PI * 2);
  ctx.fill();

  // Hair.
  ctx.fillStyle = "#202033";

  ctx.beginPath();
  ctx.arc(50, 16, 18, Math.PI, Math.PI * 2);
  ctx.fill();

  // Headband.
  ctx.fillStyle = "#b94d68";
  ctx.fillRect(33, 18, 34, 5);

  // Small headband tail.
  ctx.beginPath();
  ctx.moveTo(63, 20);
  ctx.lineTo(84, 11);
  ctx.lineTo(76, 28);
  ctx.closePath();
  ctx.fill();

  // Face.
  ctx.fillStyle = "#202033";
  ctx.fillRect(55, 25, 3, 3);

  // Simple sword on the back.
  ctx.strokeStyle = "#cbd7e8";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(72, 52);
  ctx.lineTo(91, 8);
  ctx.stroke();

  ctx.strokeStyle = "#a77a4e";
  ctx.lineWidth = 5;

  ctx.beginPath();
  ctx.moveTo(68, 53);
  ctx.lineTo(78, 57);
  ctx.stroke();
}

/* --------------------------------------------
   6B. Obstacle 1 fallback
   Bamboo spike
   -------------------------------------------- */

function drawFallbackObstacle1() {
  // Main bamboo spike.
  ctx.fillStyle = "#2e9b72";

  ctx.beginPath();
  ctx.moveTo(50, 3);
  ctx.lineTo(85, 95);
  ctx.lineTo(15, 95);
  ctx.closePath();
  ctx.fill();

  // Dark side.
  ctx.fillStyle = "#17604e";

  ctx.beginPath();
  ctx.moveTo(50, 3);
  ctx.lineTo(50, 95);
  ctx.lineTo(15, 95);
  ctx.closePath();
  ctx.fill();

  // Bamboo segment lines.
  ctx.strokeStyle = "#a4d69c";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(29, 66);
  ctx.lineTo(71, 66);

  ctx.moveTo(22, 84);
  ctx.lineTo(78, 84);
  ctx.stroke();
}

/* --------------------------------------------
   6C. Obstacle 2 fallback
   Boulder
   -------------------------------------------- */

function drawFallbackObstacle2() {
  // Boulder body.
  ctx.fillStyle = "#656b86";

  ctx.beginPath();
  ctx.moveTo(18, 88);
  ctx.lineTo(12, 56);
  ctx.lineTo(28, 22);
  ctx.lineTo(58, 12);
  ctx.lineTo(85, 35);
  ctx.lineTo(92, 72);
  ctx.lineTo(76, 91);
  ctx.closePath();
  ctx.fill();

  // Shaded section.
  ctx.fillStyle = "#41475f";

  ctx.beginPath();
  ctx.moveTo(50, 15);
  ctx.lineTo(85, 35);
  ctx.lineTo(92, 72);
  ctx.lineTo(76, 91);
  ctx.lineTo(48, 82);
  ctx.closePath();
  ctx.fill();

  // Highlight.
  ctx.fillStyle = "#9299b0";

  ctx.beginPath();
  ctx.moveTo(28, 30);
  ctx.lineTo(56, 19);
  ctx.lineTo(43, 43);
  ctx.lineTo(22, 51);
  ctx.closePath();
  ctx.fill();

  // Small cracks.
  ctx.strokeStyle = "#30364e";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(48, 43);
  ctx.lineTo(60, 56);
  ctx.lineTo(53, 70);
  ctx.stroke();
}

/* --------------------------------------------
   6D. Doodad 1 fallback
   Bamboo and grass
   -------------------------------------------- */

function drawFallbackDoodad1() {
  // Dark ground shadow instead of bright green grass.
  ctx.fillStyle = "#101a29";
  ctx.fillRect(0, 78, 100, 22);

  // Bamboo stalks: dark blue-gray silhouette.
  const stalkPositions = [12, 35, 66, 88];

  stalkPositions.forEach((position, index) => {
    const stalkHeight = index % 2 === 0 ? 94 : 76;

    // Main bamboo stalk.
    ctx.fillStyle = "#172238";
    ctx.fillRect(position, 100 - stalkHeight, 8, stalkHeight);

    // Subtle bamboo joints.
    ctx.fillStyle = "#202d46";

    for (let jointY = 100 - stalkHeight + 18; jointY < 95; jointY += 22) {
      ctx.fillRect(position - 2, jointY, 12, 3);
    }

    // Dark bamboo leaves.
    ctx.strokeStyle = "#1b2940";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(position + 4, 100 - stalkHeight + 18);
    ctx.lineTo(position - 12, 100 - stalkHeight + 5);

    ctx.moveTo(position + 4, 100 - stalkHeight + 25);
    ctx.lineTo(position + 20, 100 - stalkHeight + 12);

    ctx.moveTo(position + 4, 100 - stalkHeight + 30);
    ctx.lineTo(position - 8, 100 - stalkHeight + 38);

    ctx.stroke();
  });

  // Subtle dark grass silhouettes.
  ctx.strokeStyle = "#1a2b3b";
  ctx.lineWidth = 3;

  for (let i = 0; i < 12; i++) {
    const grassX = i * 9;

    ctx.beginPath();
    ctx.moveTo(grassX, 98);
    ctx.lineTo(grassX - 5, 82 - (i % 3) * 3);
    ctx.stroke();
  }
}

/* --------------------------------------------
   6E. Doodad 2 fallback
   Fog and mist
   -------------------------------------------- */

function drawFallbackDoodad2() {
  ctx.fillStyle = "rgba(150, 157, 201, 0.15)";

  ctx.beginPath();
  ctx.ellipse(25, 65, 30, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(57, 48, 35, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(85, 69, 28, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(183, 187, 219, 0.12)";

  ctx.beginPath();
  ctx.ellipse(50, 77, 48, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

/* ============================================
   7. BACKGROUND RENDERING
   ============================================ */

function drawBackgroundFallback(x, y, width, height) {
  ctx.fillStyle = CONFIG.background.fallbackColor;
  ctx.fillRect(x, y, width, height);

  // Night sky.
  ctx.fillStyle = "#11172e";
  ctx.fillRect(x, y, width, height * 0.72);

  // Full moon.
  ctx.fillStyle = "#e4e4f5";

  ctx.beginPath();
  ctx.arc(x + width * 0.76, y + height * 0.23, height * 0.105, 0, Math.PI * 2);
  ctx.fill();

  // Moon shadow detail.
  ctx.fillStyle = "#c5c8e3";

  ctx.beginPath();
  ctx.arc(x + width * 0.79, y + height * 0.2, height * 0.025, 0, Math.PI * 2);
  ctx.fill();

  // Stars.
  ctx.fillStyle = "#dce5ff";

  const stars = [
    [0.1, 0.12],
    [0.22, 0.24],
    [0.35, 0.1],
    [0.48, 0.21],
    [0.59, 0.09],
    [0.91, 0.13],
    [0.94, 0.31],
    [0.13, 0.35],
  ];

  stars.forEach(([starX, starY]) => {
    ctx.beginPath();
    ctx.arc(x + width * starX, y + height * starY, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Distant forest silhouettes.
  ctx.fillStyle = "#1b2542";

  ctx.beginPath();
  ctx.moveTo(x, y + height * 0.64);

  for (let i = 0; i <= 12; i++) {
    const treeX = x + (width / 12) * i;
    const treeHeight = height * (0.12 + (i % 3) * 0.04);

    ctx.lineTo(treeX, y + height * 0.64 - treeHeight);
    ctx.lineTo(treeX + width / 24, y + height * 0.64);
  }

  ctx.lineTo(x + width, y + height * 0.72);
  ctx.lineTo(x, y + height * 0.72);
  ctx.closePath();
  ctx.fill();

  // Ground.
  ctx.fillStyle = "#182b32";
  ctx.fillRect(x, y + height * 0.87, width, height * 0.13);

  // Ground line.
  ctx.fillStyle = "#31564c";
  ctx.fillRect(x, y + height * 0.87, width, 3);
}

function drawBackground() {
  const image = images.background;

  const backgroundScale = Math.max(0.01, CONFIG.background.scale);

  let tileWidth;
  let tileHeight;

  if (imageLoaded.background) {
    const coverScale = Math.max(
      WIDTH / image.naturalWidth,
      HEIGHT / image.naturalHeight,
    );

    const scale = coverScale * backgroundScale;

    tileWidth = image.naturalWidth * scale;
    tileHeight = image.naturalHeight * scale;

    // Ensure the background still covers the complete canvas.
    if (tileWidth < WIDTH || tileHeight < HEIGHT) {
      const extraScale = Math.max(WIDTH / tileWidth, HEIGHT / tileHeight);

      tileWidth *= extraScale;
      tileHeight *= extraScale;
    }
  } else {
    tileWidth = WIDTH * backgroundScale;
    tileHeight = HEIGHT * backgroundScale;

    const extraScale = Math.max(WIDTH / tileWidth, HEIGHT / tileHeight);

    tileWidth *= extraScale;
    tileHeight *= extraScale;
  }

  const alignment = CONFIG.background.alignment;

  let verticalPosition = 0;

  if (alignment === "center") {
    verticalPosition = (HEIGHT - tileHeight) / 2;
  } else if (alignment === "bottom") {
    verticalPosition = HEIGHT - tileHeight;
  }

  verticalPosition += CONFIG.background.offsetY;

  const horizontalOffset = CONFIG.background.offsetX - backgroundPosition;

  // Wrap the background position so there are no blank gaps.
  const startX =
    (((horizontalOffset % tileWidth) + tileWidth) % tileWidth) - tileWidth;

  for (let x = startX; x < WIDTH; x += tileWidth) {
    if (imageLoaded.background) {
      ctx.drawImage(image, x, verticalPosition, tileWidth, tileHeight);
    } else {
      drawBackgroundFallback(x, verticalPosition, tileWidth, tileHeight);
    }
  }
}

/* ============================================
   8. DOODAD RENDERING
   ============================================ */

function drawDoodad(key, settings, position) {
  const size = getAssetSize(key);

  const tileWidth = size.width + settings.spacing;

  const drawOne = (x) => {
    drawTopLeftAsset(key, x, settings.y, settings);
  };

  if (!settings.repeat) {
    drawOne(position);
    return;
  }

  // Prevent an invalid zero or negative repeat interval.
  if (tileWidth <= 0) {
    return;
  }

  // Start at the first tile that can cover the visible screen.
  let startX = position;

  while (startX > 0) {
    startX -= tileWidth;
  }

  while (startX + size.width < WIDTH) {
    drawOne(startX);
    startX += tileWidth;
  }
}

function updateDoodads(deltaTime) {
  const movementMultiplier = gameState === "playing" ? 1 : 0;

  doodad1Position -=
    CONFIG.doodad1.scrollSpeed * movementMultiplier * deltaTime;

  doodad2Position -=
    CONFIG.doodad2.scrollSpeed * movementMultiplier * deltaTime;

  if (CONFIG.doodad1.repeat) {
    const size = getAssetSize("doodad1");
    const interval = size.width + CONFIG.doodad1.spacing;

    if (interval > 0 && doodad1Position < -interval) {
      doodad1Position += interval;
    }
  }

  if (CONFIG.doodad2.repeat) {
    const size = getAssetSize("doodad2");
    const interval = size.width + CONFIG.doodad2.spacing;

    if (interval > 0 && doodad2Position < -interval) {
      doodad2Position += interval;
    }
  }
}

/* ============================================
   9. RUNNER POSITION AND HITBOX
   ============================================ */

function getRunnerHitbox() {
  const size = getAssetSize("runner");

  const x = runner.x + CONFIG.runner.imageOffsetX - size.width / 2;

  const y =
    runner.y + CONFIG.runner.yOffset + CONFIG.runner.imageOffsetY - size.height;

  return {
    x: x + CONFIG.runner.hitboxPaddingX,
    y: y + CONFIG.runner.hitboxPaddingY,
    width: Math.max(1, size.width - CONFIG.runner.hitboxPaddingX * 2),
    height: Math.max(1, size.height - CONFIG.runner.hitboxPaddingY * 2),
  };
}

function drawRunner() {
  const anchorY = runner.y + CONFIG.runner.yOffset;

  drawAnchoredImage("runner", runner.x, anchorY, CONFIG.runner);
}

/* ============================================
   10. OBSTACLE SYSTEM
   ============================================ */

function createObstacle() {
  const key = Math.random() < 0.5 ? "obstacle1" : "obstacle2";

  return {
    key,
    x: WIDTH + 40,
    passed: false,
  };
}

function getObstacleHitbox(obstacle) {
  const settings = CONFIG[obstacle.key];
  const size = getAssetSize(obstacle.key);

  const anchorY = GROUND_Y - settings.groundOffset;

  const x = obstacle.x + settings.imageOffsetX - size.width / 2;

  const y = anchorY + settings.imageOffsetY - size.height;

  return {
    x: x + settings.hitboxPaddingX,
    y: y + settings.hitboxPaddingY,
    width: Math.max(1, size.width - settings.hitboxPaddingX * 2),
    height: Math.max(1, size.height - settings.hitboxPaddingY * 2),
  };
}

function drawObstacle(obstacle) {
  const settings = CONFIG[obstacle.key];

  drawAnchoredImage(
    obstacle.key,
    obstacle.x,
    GROUND_Y - settings.groundOffset,
    settings,
  );
}

function spawnObstacle() {
  const spacing =
    CONFIG.gameplay.minObstacleSpacing +
    Math.random() *
      (CONFIG.gameplay.maxObstacleSpacing - CONFIG.gameplay.minObstacleSpacing);

  nextObstacleSpacing = spacing;

  obstacles.push(createObstacle());
}

/* ============================================
   11. COLLISION DETECTION
   ============================================ */

function rectanglesOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function checkCollisions() {
  const runnerRect = getRunnerHitbox();

  for (const obstacle of obstacles) {
    const obstacleRect = getObstacleHitbox(obstacle);

    if (rectanglesOverlap(runnerRect, obstacleRect)) {
      endGame();
      return;
    }
  }
}

/* ============================================
   12. HITBOX DEBUG DRAWING
   ============================================ */

function drawHitboxes() {
  if (!CONFIG.debug.showHitboxes) {
    return;
  }

  ctx.save();

  ctx.lineWidth = CONFIG.debug.hitboxLineWidth;

  // Runner collision hitbox.
  const runnerRect = getRunnerHitbox();

  ctx.strokeStyle = CONFIG.debug.runnerHitboxColor;

  ctx.strokeRect(
    runnerRect.x,
    runnerRect.y,
    runnerRect.width,
    runnerRect.height,
  );

  // Obstacle collision hitboxes.
  ctx.strokeStyle = CONFIG.debug.obstacleHitboxColor;

  obstacles.forEach((obstacle) => {
    const obstacleRect = getObstacleHitbox(obstacle);

    ctx.strokeRect(
      obstacleRect.x,
      obstacleRect.y,
      obstacleRect.width,
      obstacleRect.height,
    );
  });

  ctx.restore();
}

/* ============================================
   13. JUMPING AND GRAVITY
   ============================================ */

function jump() {
  if (gameState !== "playing") {
    return;
  }

  // Prevent double jumping.
  if (!runner.grounded) {
    return;
  }

  runner.velocityY = -CONFIG.runner.jumpStrength;
  runner.grounded = false;
}

function updateRunner(deltaTime) {
  runner.animationTime += deltaTime;

  if (runner.grounded) {
    return;
  }

  runner.velocityY += CONFIG.runner.gravity * deltaTime;

  runner.y += runner.velocityY * deltaTime;

  if (runner.y >= GROUND_Y) {
    runner.y = GROUND_Y;
    runner.velocityY = 0;
    runner.grounded = true;
  }
}

/* ============================================
   14. GAME UPDATE
   ============================================ */

function updateGame(deltaTime) {
  if (gameState !== "playing") {
    return;
  }

  // Gradually increase obstacle speed.
  gameSpeed = Math.min(
    CONFIG.gameplay.maxSpeed,
    gameSpeed + CONFIG.gameplay.difficultyIncrease * deltaTime,
  );

  // Update score using elapsed time and current speed.
  score += (deltaTime * gameSpeed) / 10;

  scoreDisplay.textContent = Math.floor(score).toString();

  // Update runner physics.
  updateRunner(deltaTime);

  // Move the background.
  backgroundPosition += CONFIG.background.scrollSpeed * deltaTime;

  // Update scenery.
  updateDoodads(deltaTime);

  // Move obstacles from right to left.
  obstacles.forEach((obstacle) => {
    obstacle.x -= gameSpeed * deltaTime;

    if (!obstacle.passed && obstacle.x < runner.x) {
      obstacle.passed = true;
    }
  });

  // Remove obstacles that have left the screen.
  obstacles = obstacles.filter((obstacle) => {
    return obstacle.x > -120;
  });

  // Create another obstacle when the last one is far enough away.
  const lastObstacle = obstacles[obstacles.length - 1];

  if (!lastObstacle || lastObstacle.x < WIDTH - nextObstacleSpacing) {
    spawnObstacle();
  }

  // Check collisions after positions have been updated.
  checkCollisions();
}

/* ============================================
   15. GAME RENDERING
   ============================================ */

function renderGame() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Background layer.
  drawBackground();

  // Decorative fog layer.
  drawDoodad("doodad2", CONFIG.doodad2, doodad2Position);

  // Decorative bamboo and grass layer.
  drawDoodad("doodad1", CONFIG.doodad1, doodad1Position);

  // Gameplay obstacles.
  obstacles.forEach(drawObstacle);

  // Runner.
  drawRunner();

  // Ground line.
  ctx.fillStyle = "#31564c";
  ctx.fillRect(0, GROUND_Y, WIDTH, 3);

  // Draw exact collision hitboxes last.
  drawHitboxes();
}

/* ============================================
   16. HIGH SCORE STORAGE
   ============================================ */

function loadHighScore() {
  try {
    const savedScore = localStorage.getItem(STORAGE_KEY);

    return Math.max(0, Number(savedScore) || 0);
  } catch (error) {
    return 0;
  }
}

function saveHighScore() {
  try {
    localStorage.setItem(STORAGE_KEY, Math.floor(highScore).toString());
  } catch (error) {
    // The game can still run if browser storage is unavailable.
  }
}

function updateHighScore() {
  if (score > highScore) {
    highScore = score;
    saveHighScore();
  }

  highScoreDisplay.textContent = Math.floor(highScore).toString();
}

/* ============================================
   17. START AND RESTART GAME
   ============================================ */

function resetGame() {
  score = 0;

  gameSpeed = CONFIG.gameplay.startingSpeed;

  runner.x = CONFIG.runner.x;
  runner.y = GROUND_Y;
  runner.velocityY = 0;
  runner.grounded = true;
  runner.animationTime = 0;

  obstacles = [];

  backgroundPosition = 0;

  doodad1Position = CONFIG.doodad1.x;
  doodad2Position = CONFIG.doodad2.x;

  nextObstacleSpacing = 450;

  scoreDisplay.textContent = "0";

  highScoreDisplay.textContent = Math.floor(highScore).toString();

  spawnObstacle();
}

function startGame() {
  resetGame();

  gameState = "playing";

  overlayTitle.textContent = originalOverlayTitle;
  overlayMessage.textContent = originalOverlayMessage;

  gameOverlay.style.display = "none";

  startButton.textContent = restartButtonText;
}

function endGame() {
  if (gameState !== "playing") {
    return;
  }

  gameState = "gameover";

  updateHighScore();

  overlayTitle.textContent = "Game Over";

  overlayMessage.textContent =
    `Your final score: ${Math.floor(score)}. ` +
    `High score: ${Math.floor(highScore)}.`;

  startButton.textContent = restartButtonText;

  gameOverlay.style.display = "flex";
}

/* ============================================
   18. INPUT CONTROLS
   ============================================ */

// Keyboard controls.
function handleKeyDown(event) {
  if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();

    if (gameState === "playing") {
      jump();
    } else if (gameState === "ready") {
      startGame();
    }
  }
}

// Mouse and touch controls on the Canvas.
function handleCanvasPointerDown() {
  if (gameState === "playing") {
    jump();
  } else if (gameState === "ready") {
    startGame();
  }
}

// Button controls.
startButton.addEventListener("click", startGame);

window.addEventListener("keydown", handleKeyDown);

canvas.addEventListener("pointerdown", handleCanvasPointerDown);

/* ============================================
   19. MAIN ANIMATION LOOP
   ============================================ */

function gameLoop(timestamp) {
  if (!lastFrameTime) {
    lastFrameTime = timestamp;
  }

  // Delta time is measured in seconds.
  // Limit large frame gaps to avoid sudden physics jumps.
  const deltaTime = Math.min((timestamp - lastFrameTime) / 1000, 0.05);

  lastFrameTime = timestamp;

  updateGame(deltaTime);

  renderGame();

  animationFrameId = requestAnimationFrame(gameLoop);
}

/* ============================================
   20. INITIALIZE GAME
   ============================================ */

function initializeGame() {
  scoreDisplay.textContent = "0";

  highScoreDisplay.textContent = Math.floor(highScore).toString();

  startButton.textContent = startButtonText;

  gameOverlay.style.display = "flex";

  loadImages();

  renderGame();

  // Start exactly one animation loop.
  if (animationFrameId === null) {
    animationFrameId = requestAnimationFrame(gameLoop);
  }
}

// Start the game after the page has loaded.
initializeGame();

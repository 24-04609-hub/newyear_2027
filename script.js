
const canvas = document.getElementById("numberCanvas");
const ctx = canvas.getContext("2d");

const background = document.getElementById("universe");
const bg = background.getContext("2d");

let width = 0;
let height = 0;

let particles = [];
let fireworks = [];
let stars = [];

let phase = "gather";
let phaseStart = performance.now();

let lastFirework = 0;

const COLORS = [
    "#fff4d6",
    "#ffd88a",
    "#e8b45e",
    "#ffb5c9",
    "#ff718e",
    "#ffffff",
    "#d99bba"
];

// =====================================
// CANVAS RESIZING
// =====================================

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const rect = canvas.getBoundingClientRect();

    width = rect.width;
    height = rect.height;

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    background.width = Math.round(window.innerWidth * dpr);
    background.height = Math.round(window.innerHeight * dpr);

    bg.setTransform(dpr, 0, 0, dpr, 0, 0);

    createStars();
    createNumberParticles();

    phase = "gather";
    phaseStart = performance.now();
}

window.addEventListener("resize", resize);

// =====================================
// BACKGROUND STARS
// =====================================

function createStars() {
    stars = [];

    for (let i = 0; i < 160; i++) {
        stars.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: Math.random() * 1.5 + 0.3,
            alpha: Math.random(),
            speed: Math.random() * 0.015 + 0.003
        });
    }
}

function drawStars() {
    bg.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

    stars.forEach(star => {
        star.alpha += star.speed;

        if (star.alpha >= 1 || star.alpha <= 0.2) {
            star.speed *= -1;
        }

        bg.beginPath();

        bg.arc(
            star.x,
            star.y,
            star.size,
            0,
            Math.PI * 2
        );

        bg.fillStyle = `rgba(255,240,220,${star.alpha})`;
        bg.fill();
    });
}

// =====================================
// CREATE PARTICLES TO FORM 2026
// =====================================

function createNumberParticles() {
    if (width <= 0 || height <= 0) return;

    const offscreen = document.createElement("canvas");

    offscreen.width = Math.max(1, Math.floor(width));
    offscreen.height = Math.max(1, Math.floor(height));

    const temp = offscreen.getContext("2d");

    const fontSize = Math.min(width * 0.29, height * 0.43);

    temp.font = `bold ${fontSize}px Georgia`;
    temp.textAlign = "center";
    temp.textBaseline = "middle";
    temp.fillStyle = "#ffffff";

    temp.fillText("2026", width / 2, height / 2);

    const pixels = temp.getImageData(
        0,
        0,
        offscreen.width,
        offscreen.height
    ).data;

    const targets = [];

    for (let y = 0; y < offscreen.height; y += 3) {
        for (let x = 0; x < offscreen.width; x += 3) {
            const index = (y * offscreen.width + x) * 4;

            if (pixels[index + 3] > 100) {
                targets.push({ x, y });
            }
        }
    }

    particles = targets.map((point, i) => {
        const startX = Math.random() * width;
        const startY = height + Math.random() * height;

        return {
            x: startX,
            y: startY,

            startX: startX,
            startY: startY,

            targetX: point.x,
            targetY: point.y,

            vx: 0,
            vy: 0,

            size: Math.random() * 1.4 + 0.8,
            color: COLORS[i % COLORS.length],

            alpha: 0,
            delay: Math.random() * 0.35
        };
    });
}

// =====================================
// FIREWORKS CREATION
// =====================================

function createFirework(x, y) {
    const color = COLORS[
        Math.floor(Math.random() * COLORS.length)
    ];

    const amount = 75 + Math.floor(Math.random() * 35);

    for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;

        fireworks.push({
            x: x,
            y: y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            alpha: 1,

            size: Math.random() * 2 + 0.5,
            color: color,

            gravity: 0.025 + Math.random() * 0.025
        });
    }
}

// =====================================
// FIREWORKS ANIMATION
// =====================================

function drawFireworks() {
    for (let i = fireworks.length - 1; i >= 0; i--) {
        const p = fireworks[i];

        p.x += p.vx;
        p.y += p.vy;

        p.vx *= 0.985;
        p.vy *= 0.985;

        p.vy += p.gravity;

        p.alpha -= 0.009;

        if (p.alpha <= 0) {
            fireworks.splice(i, 1);
            continue;
        }

        ctx.globalAlpha = p.alpha;

        ctx.fillStyle = p.color;

        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

// =====================================
// PARTICLES GATHER INTO 2026
// =====================================

function drawNumber(progress) {
    particles.forEach(p => {
        const localProgress = Math.max(
            0,
            Math.min(1, (progress - p.delay) / (1 - p.delay))
        );

        const ease = 1 - Math.pow(1 - localProgress, 3);

        p.x = p.startX + (p.targetX - p.startX) * ease;
        p.y = p.startY + (p.targetY - p.startY) * ease;

        p.alpha = Math.min(1, localProgress * 2);

        ctx.globalAlpha = p.alpha;

        ctx.fillStyle = p.color;

        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

// =====================================
// 2026 TO 2027 SLIDING ANIMATION
// =====================================

function drawSlidingYear(progress) {
    const fontSize = Math.min(width * 0.29, height * 0.43);

    const centerX = width / 2;
    const centerY = height / 2;

    const ease = progress * progress * (3 - 2 * progress);

    ctx.save();

    ctx.font = `bold ${fontSize}px Georgia`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowBlur = 18;
    ctx.shadowColor = "#ffd88a";
    ctx.fillStyle = "#fff4d6";

    const prefixWidth = ctx.measureText("202").width;

    const sixWidth = ctx.measureText("6").width;
    const sevenWidth = ctx.measureText("7").width;

    // Fixed digit slot keeps 202 in place
    const slotWidth = Math.max(sixWidth, sevenWidth);

    const leftEdge = centerX - (prefixWidth + slotWidth) / 2;

    const prefixX = leftEdge + prefixWidth / 2;
    const lastDigitX = leftEdge + prefixWidth + slotWidth / 2;

    // Keep 202 fixed
    ctx.globalAlpha = 1;
    ctx.fillText("202", prefixX, centerY);

    // Old 6 moves upward
    const sixY = centerY - ease * fontSize * 1.2;

    ctx.globalAlpha = 1 - ease;
    ctx.fillText("6", lastDigitX, sixY);

    // New 7 enters from below
    const sevenY = centerY + (1 - ease) * fontSize * 1.2;

    ctx.globalAlpha = ease;
    ctx.fillText("7", lastDigitX, sevenY);

    ctx.restore();
}

// =====================================
// RESET ANIMATION
// =====================================

function resetAnimation() {
    createNumberParticles();

    phase = "gather";
    phaseStart = performance.now();
}

// =====================================
// MAIN ANIMATION LOOP
// =====================================

function animate(time) {
    requestAnimationFrame(animate);

    ctx.clearRect(0, 0, width, height);

    drawStars();

    const elapsed = (time - phaseStart) / 1000;

    // PHASE 1: 2026 FORMS
    if (phase === "gather") {
        const progress = Math.min(elapsed / 3.5, 1);

        drawNumber(progress);

        if (elapsed >= 3.5) {
            phase = "hold";
            phaseStart = time;
        }
    }

    // PHASE 2: SHOW 2026
    else if (phase === "hold") {
        const pulse = 0.9 + Math.sin(time * 0.003) * 0.1;

        ctx.save();

        ctx.globalAlpha = pulse;

        drawNumber(1);

        ctx.restore();

        if (elapsed >= 3) {
            phase = "slide";
            phaseStart = time;
        }
    }

    // PHASE 3: 6 GOES UP, 7 COMES DOWN
    else if (phase === "slide") {
        const progress = Math.min(elapsed / 1.5, 1);

        drawSlidingYear(progress);

        if (elapsed >= 1.5) {
            phase = "final";
            phaseStart = time;

            // Celebration fireworks
            for (let i = 0; i < 8; i++) {
                setTimeout(() => {
                    createFirework(
                        Math.random() * width,
                        Math.random() * height * 0.65
                    );
                }, i * 200);
            }
        }
    }

    // PHASE 4: FINAL 2027
    else if (phase === "final") {
        drawSlidingYear(1);
    }

    drawFireworks();
}

// =====================================
// RANDOM BACKGROUND FIREWORKS
// =====================================

function backgroundFireworks(time) {
    if (time - lastFirework > 1300) {
        createFirework(
            Math.random() * width,
            Math.random() * height * 0.65
        );

        lastFirework = time;
    }

    requestAnimationFrame(backgroundFireworks);
}

// =====================================
// CELEBRATE BUTTON
// =====================================

const celebrateBtn = document.getElementById("celebrateBtn");

if (celebrateBtn) {
    celebrateBtn.addEventListener("click", () => {
        fireworks = [];

        resetAnimation();

        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                createFirework(
                    Math.random() * width,
                    Math.random() * height * 0.65
                );
            }, i * 200);
        }
    });
}

// =====================================
// START
// =====================================

resize();

requestAnimationFrame(animate);
requestAnimationFrame(backgroundFireworks);

const envelope = document.getElementById("envelope");
const openMessageBtn = document.getElementById("openMessageBtn");

openMessageBtn.addEventListener("click", () => {
    const isOpen = envelope.classList.toggle("open");

    openMessageBtn.textContent = isOpen
        ? "CLOSE LETTER ✦"
        : "OPEN YOUR LETTER ✦";
});
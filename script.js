
// GAME DATA

const levels = [
    {
        title: "Level 1 - Basic Calibration",
        description: "Your first robot needs help with its sensor calibration.",
        clue: "20 + 30 + 20 = ?",
        hint: "Add all three numbers.",
        answer: 70,
        objects: [
            { name: "Mobile Phone", emoji: "📱", type: "electronics" },
            { name: "T-Shirt", emoji: "👕", type: "clothing" },
            { name: "Notebook", emoji: "📓", type: "books" }
        ]
    },
    {
        title: "Level 2 - Object Sorting",
        description: "Calibrate the sensor and sort the lost objects.",
        clue: "100 − 25 − 11 = ?",
        hint: "Subtract both numbers from 100.",
        answer: 64,
        objects: [
            { name: "Headphones", emoji: "🎧", type: "electronics" },
            { name: "Jacket", emoji: "🧥", type: "clothing" },
            { name: "Story Book", emoji: "📚", type: "books" }
        ]
    },
    {
        title: "Level 3 - Hidden Clues",
        description: "A hidden calculation is waiting for you!",
        clue: "12 × 5 − 4 = ?",
        hint: "Multiply first, then subtract.",
        answer: 56,
        objects: [
            { name: "Camera", emoji: "📷", type: "electronics" },
            { name: "Shoes", emoji: "👟", type: "clothing" },
            { name: "Dictionary", emoji: "📖", type: "books" }
        ]
    },
    {
        title: "Level 4 - Feedback Challenge",
        description: "Your robot needs accurate calibration to continue.",
        clue: "(100 − 34) + 17 = ?",
        hint: "Calculate inside the brackets first.",
        answer: 83,
        objects: [
            { name: "Smart Watch", emoji: "⌚", type: "electronics" },
            { name: "Cap", emoji: "🧢", type: "clothing" },
            { name: "Magazine", emoji: "📰", type: "books" }
        ]
    },
    {
        title: "Level 5 - Master Calibration",
        description: "The final robot is waiting for its master engineer!",
        clue: "(8 × 9) − 22 = ?",
        hint: "Multiply first, then subtract 22.",
        answer: 50,
        objects: [
            { name: "Keyboard", emoji: "⌨️", type: "electronics" },
            { name: "Sweater", emoji: "🧥", type: "clothing" },
            { name: "Textbook", emoji: "📕", type: "books" }
        ]
    }
];

// GAME VARIABLES

let currentLevel = 0;
let score = 0;
let lives = 3;
let timeLeft = 60;
let calibration = 50;
let currentObject = 0;
let calibrationDone = false;
let timerInterval = null;
let paused = false;
let soundOn = true;

let highScore = Number(localStorage.getItem("robotHighScore")) || 0;

// ELEMENTS

const screens = document.querySelectorAll(".screen");

const levelDisplay = document.getElementById("levelDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const livesDisplay = document.getElementById("livesDisplay");
const timerDisplay = document.getElementById("timerDisplay");

const calibrationSlider = document.getElementById("calibrationSlider");
const calibrationValue = document.getElementById("calibrationValue");

const clueText = document.getElementById("clueText");
const levelTitle = document.getElementById("levelTitle");
const levelDescription = document.getElementById("levelDescription");

const calibrationFeedback = document.getElementById("calibrationFeedback");
const sortingFeedback = document.getElementById("sortingFeedback");

const sortingArea = document.getElementById("sortingArea");
const objectEmoji = document.getElementById("objectEmoji");
const objectName = document.getElementById("objectName");
const objectProgress = document.getElementById("objectProgress");

const checkCalibrationBtn = document.getElementById("checkCalibrationBtn");
const sortButtons = document.querySelectorAll(".sortBtn");

// SCREEN MANAGEMENT

function showScreen(screenId) {
    screens.forEach(screen => screen.classList.remove("active"));
    document.getElementById(screenId).classList.add("active");
}

// SOUND

function playSound(frequency = 500) {
    if (!soundOn) return;

    try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.frequency.value = frequency;
        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audio.currentTime + 0.2
        );

        oscillator.stop(audio.currentTime + 0.2);
        oscillator.onended = () => audio.close();
    } catch (error) {
        console.log("Audio unavailable");
    }
}

// START GAME

document.getElementById("startBtn").addEventListener("click", () => {
    currentLevel = 0;
    score = 0;
    lives = 3;
    startLevel();
});

document.getElementById("instructionsBtn").addEventListener("click", () => {
    showScreen("instructionsScreen");
});

document.getElementById("backBtn").addEventListener("click", () => {
    showScreen("welcomeScreen");
});

// LEVEL SETUP

function startLevel() {
    clearInterval(timerInterval);

    if (currentLevel >= levels.length) {
        showGameOver(true);
        return;
    }

    timeLeft = 60;
    calibration = 50;
    currentObject = 0;
    calibrationDone = false;
    paused = false;

    const level = levels[currentLevel];

    levelTitle.textContent = level.title;
    levelDescription.textContent = level.description;
    clueText.textContent = level.clue;

    levelDisplay.textContent = currentLevel + 1;

    calibrationSlider.value = calibration;
    calibrationValue.textContent = calibration;

    calibrationFeedback.textContent = "";
    sortingFeedback.textContent = "";

    sortingArea.classList.add("hidden");
    calibrationSlider.disabled = false;
    checkCalibrationBtn.disabled = false;

    updateStats();
    showScreen("gameScreen");
    startTimer();
}

// TIMER

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (paused) return;

        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            loseLife("⏰ Time is over!");
        }
    }, 1000);
}

// UPDATE STATS

function updateStats() {
    scoreDisplay.textContent = score;
    livesDisplay.textContent = "❤️".repeat(lives) + "🖤".repeat(3 - lives);
    timerDisplay.textContent = timeLeft;
}

// CALIBRATION SLIDER

calibrationSlider.addEventListener("input", () => {
    calibration = Number(calibrationSlider.value);
    calibrationValue.textContent = calibration;
});

document.getElementById("minusBtn").addEventListener("click", () => {
    calibration = Math.max(0, calibration - 1);
    calibrationSlider.value = calibration;
    calibrationValue.textContent = calibration;
});

document.getElementById("plusBtn").addEventListener("click", () => {
    calibration = Math.min(100, calibration + 1);
    calibrationSlider.value = calibration;
    calibrationValue.textContent = calibration;
});

// CHECK CALIBRATION

checkCalibrationBtn.addEventListener("click", () => {
    if (calibrationDone) return;

    const correctAnswer = levels[currentLevel].answer;

    if (calibration === correctAnswer) {
        calibrationDone = true;

        score += 20;
        updateStats();

        calibrationFeedback.textContent = "✅ Perfect calibration! Sorting unlocked.";
        calibrationFeedback.style.color = "#65f0a5";

        calibrationSlider.disabled = true;
        checkCalibrationBtn.disabled = true;

        sortingArea.classList.remove("hidden");

        playSound(700);
        showObject();
    } else {
        calibrationFeedback.textContent = "❌ Incorrect calibration! Try again.";
        calibrationFeedback.style.color = "#ff8585";

        loseLife("Incorrect calibration!");
        playSound(180);
    }
});

// SHOW OBJECT

function showObject() {
    const objects = levels[currentLevel].objects;

    if (currentObject >= objects.length) {
        completeLevel();
        return;
    }

    const object = objects[currentObject];

    objectEmoji.textContent = object.emoji;
    objectName.textContent = object.name;

    objectProgress.textContent =
        `Object ${currentObject + 1} of ${objects.length}`;

    sortingFeedback.textContent = "";
}

// SORT OBJECTS

sortButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (!calibrationDone || paused) return;

        const selectedBox = button.dataset.box;
        const object = levels[currentLevel].objects[currentObject];

        if (selectedBox === object.type) {
            score += 10;

            sortingFeedback.textContent = "✅ Correct! Object sorted successfully.";
            sortingFeedback.style.color = "#65f0a5";

            playSound(650);

            currentObject++;
            updateStats();

            setTimeout(() => {
                if (lives > 0) showObject();
            }, 600);

        } else {
            sortingFeedback.textContent = "❌ Wrong box! Try again.";
            sortingFeedback.style.color = "#ff8585";

            loseLife("Wrong storage box!");
            playSound(180);
        }
    });
});

// COMPLETE LEVEL

function completeLevel() {
    clearInterval(timerInterval);

    score += 20;

    if (score > highScore) {
        highScore = score;
        localStorage.setItem("robotHighScore", highScore);
    }

    updateStats();

    document.getElementById("resultTitle").textContent = "🎉 Level Completed!";
    document.getElementById("resultMessage").textContent =
        `Amazing! You completed Level ${currentLevel + 1}.`;

    document.getElementById("finalScore").textContent = score;

    const nextButton = document.getElementById("nextBtn");

    nextButton.textContent =
        currentLevel === levels.length - 1 ? "Finish Game" : "Next Level";

    showScreen("resultScreen");
    playSound(850);
}

// LOSE LIFE

function loseLife(message) {
    lives--;

    updateStats();

    if (lives <= 0) {
        clearInterval(timerInterval);
        showGameOver(false);
        return;
    }

    if (message === "⏰ Time is over!") {
        timeLeft = 60;
        timerDisplay.textContent = timeLeft;
    }
}

// GAME OVER / WIN

function showGameOver(won) {
    clearInterval(timerInterval);

    document.getElementById("resultTitle").textContent =
        won ? "🏆 Master Engineer!" : "🤖 Game Over!";

    document.getElementById("resultMessage").textContent =
        won
            ? "You successfully calibrated all 5 robots and sorted every object!"
            : "Your robot mission ended. Try again and become a master engineer!";

    document.getElementById("finalScore").textContent = score;

    document.getElementById("nextBtn").classList.add("hidden");

    showScreen("resultScreen");
}

// NEXT LEVEL

document.getElementById("nextBtn").addEventListener("click", () => {
    document.getElementById("nextBtn").classList.remove("hidden");

    currentLevel++;

    if (currentLevel >= levels.length) {
        showGameOver(true);
    } else {
        startLevel();
    }
});

// PLAY AGAIN

document.getElementById("playAgainBtn").addEventListener("click", () => {
    document.getElementById("nextBtn").classList.remove("hidden");

    currentLevel = 0;
    score = 0;
    lives = 3;

    startLevel();
});

// HINT

document.getElementById("hintBtn").addEventListener("click", () => {
    if (paused) return;

    const hint = levels[currentLevel].hint;

    calibrationFeedback.textContent = "💡 Hint: " + hint;
    calibrationFeedback.style.color = "#ffe28a";

    score = Math.max(0, score - 5);
    updateStats();

    playSound(400);
});

// PAUSE

document.getElementById("pauseBtn").addEventListener("click", () => {
    paused = true;
    showScreen("pauseScreen");
});

document.getElementById("resumeBtn").addEventListener("click", () => {
    paused = false;
    showScreen("gameScreen");
});

document.getElementById("pauseRestartBtn").addEventListener("click", () => {
    document.getElementById("nextBtn").classList.remove("hidden");

    currentLevel = 0;
    score = 0;
    lives = 3;

    startLevel();
});

// RESTART

document.getElementById("restartBtn").addEventListener("click", () => {
    document.getElementById("nextBtn").classList.remove("hidden");

    currentLevel = 0;
    score = 0;
    lives = 3;

    startLevel();
});

// SOUND BUTTON

document.getElementById("soundBtn").addEventListener("click", () => {
    soundOn = !soundOn;

    document.getElementById("soundBtn").textContent =
        soundOn ? "🔊 Sound On" : "🔇 Sound Off";

    playSound(500);
});

// INITIAL SCREEN

showScreen("welcomeScreen");
const progressBar = document.createElement("div");
progressBar.id = "missionProgress";
progressBar.style.cssText = "height:8px;background:#29395f;border-radius:10px;margin:15px 0;overflow:hidden";
progressBar.innerHTML = '<div id="progressFill" style="height:100%;width:0%;background:#38d9f5;transition:width .3s"></div>';

document.querySelector(".game-card").prepend(progressBar);

function updateMissionProgress() {
    document.getElementById("progressFill").style.width =
        ((currentObject / levels[currentLevel].objects.length) * 100) + "%";
}

const originalShowObject = showObject;
showObject = function () {
    originalShowObject();
    updateMissionProgress();
};
const highScoreBox = document.createElement("p");
highScoreBox.id = "highScoreBox";
highScoreBox.style.cssText = "color:#38d9f5;margin:12px;font-weight:bold";
highScoreBox.textContent = "🏆 Best Score: " + highScore;

document.querySelector("#welcomeScreen .hero").appendChild(highScoreBox);
const robotStatus = document.createElement("p");
robotStatus.id = "robotStatus";
robotStatus.textContent = "🤖 Robot Status: Ready";
robotStatus.style.cssText = "color:#38d9f5;margin:15px;font-weight:bold";

document.querySelector(".game-card").appendChild(robotStatus);
const botButton = document.createElement("button");
botButton.id = "botButton";
botButton.textContent = "🤖 Ask Robot";
botButton.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:10";
document.body.appendChild(botButton);

botButton.onclick = function () {
    alert("Hello Engineer! 🤖 I am your Robot Assistant. Solve the clue and calibrate your sensor!");
};
botButton.onclick = function () {
    const choice = prompt(
        "ROBOT ASSISTANT\n1. How to calibrate?\n2. How to sort objects?\n3. How to earn points?"
    );

    const answers = {
        "1": "Solve the mathematical clue and adjust the slider.",
        "2": "Select the correct category for each object.",
        "3": "Correct calibration earns 20 points. Each correct object earns 10 points."
    };

    alert(answers[choice] || "Please select 1, 2 or 3.");
};
const oldUpdateStats = updateStats;

updateStats = function () {
    oldUpdateStats();

    const status = document.getElementById("robotStatus");

    if (status) {
        status.textContent =
            lives > 0
            ? "🤖 Robot Status: " + (calibrationDone ? "Sorting Objects" : "Waiting for Calibration")
            : "🤖 Robot Status: Offline";
    }
};
const feedbackStyle = document.createElement("style");

feedbackStyle.textContent = `
#calibrationFeedback, #sortingFeedback {
    transition: all .3s ease;
    animation: feedbackPop .3s ease;
}
@keyframes feedbackPop {
    from { transform:scale(.9); opacity:0; }
    to { transform:scale(1); opacity:1; }
}`;

document.head.appendChild(feedbackStyle);
const timerWarning = document.createElement("style");

timerWarning.textContent = `
#timerDisplay.danger {
    color:#ff5555;
    animation:timerPulse .7s infinite alternate;
}
@keyframes timerPulse {
    from { opacity:1; }
    to { opacity:.4; }
}`;

document.head.appendChild(timerWarning);

const originalTimerUpdate = updateStats;

updateStats = function () {
    originalTimerUpdate();

    timerDisplay.classList.toggle("danger", timeLeft <= 10);
};
function showAchievement(message) {
    const notification = document.createElement("div");

    notification.textContent = "🏆 " + message;

    notification.style.cssText = `
        position:fixed;
        top:20px;
        left:50%;
        transform:translateX(-50%);
        background:#26385e;
        color:white;
        padding:15px 25px;
        border:1px solid #38d9f5;
        border-radius:12px;
        z-index:1000;
    `;

    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 2500);
}

document.getElementById("startBtn").addEventListener("click", () => {
    showAchievement("Mission Started!");
});
const resultStyle = document.createElement("style");

resultStyle.textContent = `
#resultScreen.active h2 {
    animation:resultGlow 1.2s infinite alternate;
}
@keyframes resultGlow {
    from { text-shadow:0 0 5px #38d9f5; }
    to { text-shadow:0 0 25px #a78bfa; }
}`;

document.head.appendChild(resultStyle);
document.addEventListener("keydown", function (event) {
    if (!document.getElementById("gameScreen").classList.contains("active")) return;
    if (paused || calibrationDone) return;

    if (event.key === "ArrowRight") {
        calibration = Math.min(100, calibration + 1);
    }

    if (event.key === "ArrowLeft") {
        calibration = Math.max(0, calibration - 1);
    }

    calibrationSlider.value = calibration;
    calibrationValue.textContent = calibration;
});
let sortingLocked = false;

sortButtons.forEach(button => {
    button.addEventListener("click", function () {
        if (sortingLocked) return;

        sortingLocked = true;

        setTimeout(() => {
            sortingLocked = false;
        }, 650);
    });
});
const statistics = document.createElement("div");

statistics.id = "gameStatistics";
statistics.style.cssText = `
    background:#172443;
    padding:15px;
    margin-top:15px;
    border-radius:12px;
    color:#38d9f5;
`;

statistics.innerHTML = `
    <h3>📊 Mission Statistics</h3>
    <p>Highest Score: ${highScore}</p>
    <p>Total Levels: ${levels.length}</p>
    <p>Objects Per Level: 3</p>
`;

document.querySelector("#welcomeScreen .hero").appendChild(statistics);
document.querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-label", button.textContent.trim());
});

document.querySelectorAll("button").forEach(button => {
    button.addEventListener("focus", () => {
        button.style.outline = "2px solid #38d9f5";
    });

    button.addEventListener("blur", () => {
        button.style.outline = "none";
    });
});
const originalCompleteLevel = completeLevel;

completeLevel = function () {
    originalCompleteLevel();

    if (score > highScore) {
        highScore = score;
        localStorage.setItem("robotHighScore", highScore);
    }

    const box = document.getElementById("highScoreBox");

    if (box) {
        box.textContent = "🏆 Best Score: " + highScore;
    }
};
const mobileStyle = document.createElement("style");

mobileStyle.textContent = `
button {
    touch-action:manipulation;
    -webkit-tap-highlight-color:transparent;
}
input[type="range"] {
    min-height:30px;
}
@media(max-width:480px) {
    button {
        padding:13px 15px;
        font-size:13px;
    }
    .stats div {
        font-size:11px;
    }
}`;

document.head.appendChild(mobileStyle);
const polishStyle = document.createElement("style");

polishStyle.textContent = `
.game-card, .clue-box, .calibration-area,
.sorting-area, .stats div {
    transition:transform .25s, box-shadow .25s;
}
.stats div:hover {
    transform:translateY(-3px);
    box-shadow:0 5px 20px #38d9f533;
}
.sortBtn:hover {
    border-color:#38d9f5;
}
.sensor-value {
    transition:box-shadow .3s;
}
.sensor-value:hover {
    box-shadow:0 0 35px #38d9f577;
}`;

document.head.appendChild(polishStyle);

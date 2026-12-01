// Sample prompts grouped by difficulty level
const PROMPTS = {
    easy: [
        "The cat sat on the mat.",
        "Sun rises over quiet hills.",
        "Fast fingers type clean code."
    ],
    medium: [
        "Practice steady rhythm before chasing high typing speed.",
        "Small daily improvements build reliable software skills.",
        "Clear structure makes front-end code easier to maintain."
    ],
    hard: [
        "Asynchronous workflows demand careful state tracking and predictable edge-case handling.",
        "Accessible interfaces combine semantic markup, keyboard navigation, and clear contrast.",
        "Measuring words per minute accurately requires clean timing and strict word matching."
    ]
};

// Track best WPM per difficulty level
const bestWpmByLevel = {
    easy: 0,
    medium: 0,
    hard: 0
};

// DOM element references matching index.html IDs
const difficultySelect = document.getElementById("difficulty-select");
const sampleTextEl = document.getElementById("sample-text");
const userInputEl = document.getElementById("user-input");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const retryBtn = document.getElementById("retry-btn");

const resultLevelEl = document.getElementById("result-level");
const resultTimeEl = document.getElementById("result-time");
const resultWpmEl = document.getElementById("result-wpm");

const bestEasyEl = document.getElementById("best-easy");
const bestMediumEl = document.getElementById("best-medium");
const bestHardEl = document.getElementById("best-hard");

// Test state variables
let currentPrompt = "";
let timerInterval = null;
let elapsedSeconds = 0;
let isRunning = false;

// Format level key ("easy") to display label ("Easy")
function formatLevel(level) {
    return level.charAt(0).toUpperCase() + level.slice(1);
}

// Pick a random prompt for the given difficulty and render each word in a <span>
function loadPromptForLevel(level) {
    const pool = PROMPTS[level] || PROMPTS.easy;
    currentPrompt = pool[Math.floor(Math.random() * pool.length)];

    // Wrap each word so we can style individual words in real time
    sampleTextEl.innerHTML = currentPrompt
        .split(" ")
        .map((word, index) => `<span class="word" data-index="${index}">${word}</span>`)
        .join(" ");
}

// Update best WPM display for each difficulty
function updateBestResultsUI() {
    bestEasyEl.textContent = bestWpmByLevel.easy;
    bestMediumEl.textContent = bestWpmByLevel.medium;
    bestHardEl.textContent = bestWpmByLevel.hard;
}

// Count words that match the target prompt at the same word position
function countCorrectWords() {
    const targetWords = currentPrompt.trim().split(/\s+/);
    const typedWords = userInputEl.value.trim() ? userInputEl.value.trim().split(/\s+/) : [];

    let correctCount = 0;
    for (let i = 0; i < typedWords.length; i++) {
        if (typedWords[i] === targetWords[i]) {
            correctCount++;
        }
    }
    return correctCount;
}

// Calculate WPM from correctly typed words and elapsed seconds
function calculateWpm(correctWords, seconds) {
    if (seconds <= 0 || correctWords <= 0) {
        return 0;
    }
    return Math.round((correctWords / seconds) * 60);
}

// Highlight typed words in blue (correct) or red (incorrect) as the user types
function highlightWords() {
    const wordSpans = sampleTextEl.querySelectorAll(".word");
    const targetWords = currentPrompt.split(" ");
    // Keep trailing space handling clean while checking completed/active words
    const rawTypedWords = userInputEl.value.split(/\s+/);
    const hasTrailingSpace = /\s$/.test(userInputEl.value);
    const completedCount = hasTrailingSpace
        ? rawTypedWords.filter(Boolean).length
        : Math.max(0, rawTypedWords.filter(Boolean).length - 1);

    wordSpans.forEach((span, idx) => {
        span.classList.remove("word-correct", "word-incorrect");

        // Only color words once the user moves past them (or finishes the last word)
        const isLastWord = idx === targetWords.length - 1 && rawTypedWords[idx] === targetWords[idx];
        if (idx < completedCount || isLastWord) {
            if (rawTypedWords[idx] === targetWords[idx]) {
                span.classList.add("word-correct");
            } else {
                span.classList.add("word-incorrect");
            }
        }
    });
}

// Start the typing test and live timer
function startTest() {
    const level = difficultySelect.value;
    clearInterval(timerInterval);

    loadPromptForLevel(level);
    elapsedSeconds = 0;
    isRunning = true;

    userInputEl.disabled = false;
    userInputEl.value = "";
    userInputEl.focus();

    resultLevelEl.textContent = formatLevel(level);
    resultTimeEl.textContent = "0s";
    resultWpmEl.textContent = "0";

    timerInterval = setInterval(() => {
        elapsedSeconds++;
        resultTimeEl.textContent = `${elapsedSeconds}s`;
    }, 1000);
}

// Stop the typing test, lock input, and display final stats + best WPM
function stopTest() {
    if (!isRunning) return;

    clearInterval(timerInterval);
    isRunning = false;
    userInputEl.disabled = true;

    const level = difficultySelect.value;
    const correctWords = countCorrectWords();
    const wpm = calculateWpm(correctWords, elapsedSeconds);

    resultLevelEl.textContent = formatLevel(level);
    resultTimeEl.textContent = `${elapsedSeconds}s`;
    resultWpmEl.textContent = String(wpm);

    if (wpm > bestWpmByLevel[level]) {
        bestWpmByLevel[level] = wpm;
        updateBestResultsUI();
    }
}

// Reset test on the same difficulty level and start fresh
function retryTest() {
    startTest();
}

// Initial setup on page load
function init() {
    userInputEl.disabled = true;
    loadPromptForLevel(difficultySelect.value);
    resultLevelEl.textContent = formatLevel(difficultySelect.value);
    updateBestResultsUI();

    startBtn.addEventListener("click", startTest);
    stopBtn.addEventListener("click", stopTest);
    retryBtn.addEventListener("click", retryTest);
    userInputEl.addEventListener("input", highlightWords);

    // Update displayed prompt and level label when difficulty changes before/between runs
    difficultySelect.addEventListener("change", () => {
        clearInterval(timerInterval);
        isRunning = false;
        userInputEl.disabled = true;
        userInputEl.value = "";
        elapsedSeconds = 0;

        const level = difficultySelect.value;
        loadPromptForLevel(level);
        resultLevelEl.textContent = formatLevel(level);
        resultTimeEl.textContent = "0s";
        resultWpmEl.textContent = "0";
    });
}

init();
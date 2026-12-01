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
let startTimeMs = null;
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
    renderSampleWords(currentPrompt);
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

// Calculate WPM from correctly typed words and elapsed seconds, rounded to a whole number
function calculateWpm(correctWords, seconds) {
    if (seconds <= 0 || correctWords <= 0) {
        return 0;
    }
    return Math.round((correctWords / seconds) * 60);
}

// Start the test, record start timestamp, and toggle button states
function startTest() {
    const level = difficultySelect.value;

    loadPromptForLevel(level);
    startTimeMs = performance.now();
    elapsedSeconds = 0;
    isRunning = true;

    startBtn.disabled = true;
    stopBtn.disabled = false;
    userInputEl.disabled = false;
    userInputEl.value = "";
    userInputEl.focus();

    resultLevelEl.textContent = formatLevel(level);
    resultTimeEl.textContent = "0.00s";
    resultWpmEl.textContent = "0";
}

// Stop the test, calculate elapsed time to 2 decimal places, and display level, time, and WPM
function stopTest() {
    if (!isRunning || startTimeMs === null) return;

    const endTimeMs = performance.now();
    elapsedSeconds = (endTimeMs - startTimeMs) / 1000;
    isRunning = false;

    startBtn.disabled = false;
    stopBtn.disabled = true;
    userInputEl.disabled = true;

    const level = difficultySelect.value;
    const correctWords = countCorrectWords();
    const wpm = calculateWpm(correctWords, elapsedSeconds);

    resultLevelEl.textContent = formatLevel(level);
    resultTimeEl.textContent = `${elapsedSeconds.toFixed(2)}s`;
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

// Reset test state when switching difficulty level
function handleDifficultyChange() {
    isRunning = false;
    startTimeMs = null;
    elapsedSeconds = 0;

    startBtn.disabled = false;
    stopBtn.disabled = true;
    userInputEl.disabled = true;
    userInputEl.value = "";

    const level = difficultySelect.value;
    loadPromptForLevel(level);
    resultLevelEl.textContent = formatLevel(level);
    resultTimeEl.textContent = "0.00s";
    resultWpmEl.textContent = "0";
}

// Initial setup on page load
function init() {
    startBtn.disabled = false;
    stopBtn.disabled = true;
    userInputEl.disabled = true;

    loadPromptForLevel(difficultySelect.value);
    resultLevelEl.textContent = formatLevel(difficultySelect.value);
    resultTimeEl.textContent = "0.00s";
    updateBestResultsUI();

    startBtn.addEventListener("click", startTest);
    stopBtn.addEventListener("click", stopTest);
    retryBtn.addEventListener("click", retryTest);
    userInputEl.addEventListener("input", updateTypingAccuracyFeedback);
    difficultySelect.addEventListener("change", handleDifficultyChange);
}

// Ensure sample text is wrapped in individual word spans for live styling
function renderSampleWords(text) {
    sampleTextEl.innerHTML = text
        .split(" ")
        .map((word, index) => `<span class="word" data-index="${index}">${word}</span>`)
        .join(" ");
}

// Update real-time word feedback (blue = match, red = mismatch) as the user types
function updateTypingAccuracyFeedback() {
    const wordSpans = sampleTextEl.querySelectorAll(".word");
    if (wordSpans.length === 0) {
        renderSampleWords(currentPrompt);
    }

    const activeSpans = sampleTextEl.querySelectorAll(".word");
    const targetWords = currentPrompt.split(" ");
    const rawValue = userInputEl.value;
    const typedTokens = rawValue.trim() ? rawValue.trim().split(/\s+/) : [];
    const endsWithSpace = /\s$/.test(rawValue);

    // A word is considered completed once followed by a space, or when typing the final word
    const completedWordsCount = endsWithSpace
        ? typedTokens.length
        : Math.max(0, typedTokens.length - 1);

    activeSpans.forEach((span, index) => {
        span.classList.remove("word-correct", "word-incorrect");

        const isFinalWordAttempt = index === targetWords.length - 1 && typedTokens.length === targetWords.length;
        const shouldEvaluate = index < completedWordsCount || isFinalWordAttempt;

        if (shouldEvaluate && typedTokens[index] !== undefined) {
            if (typedTokens[index] === targetWords[index]) {
                span.classList.add("word-correct");
            } else {
                span.classList.add("word-incorrect");
            }
        }
    });
}

init();
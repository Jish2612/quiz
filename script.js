let questions = [];
let currentIdx = 0;
let score = 0;
let timer;
let timeLeft = 15;

const startBtn = document.getElementById("start-btn");
const nextBtn = document.getElementById("next-btn");
const quitBtn = document.getElementById("quit-btn");
const leaveBtn = document.getElementById("leave-btn");
const categorySelect = document.getElementById("category-select");
const actionArea = document.getElementById("action-area");
const optionsContainer = document.getElementById("options-container");

// 1. INITIALIZE CATEGORIES
async function loadCategories() {
  try {
    const response = await fetch("https://opentdb.com/api_category.php");
    const data = await response.json();
    categorySelect.innerHTML = '<option value="">Any Category</option>';
    data.trivia_categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.id;
      option.textContent = cat.name;
      categorySelect.appendChild(option);
    });
  } catch (error) {
    console.error("Category fetch failed", error);
  }
}
loadCategories();

// 2. DATA HANDLING
async function fetchQuestions() {
  const cat = categorySelect.value;
  const url = `https://opentdb.com/api.php?amount=5&category=${cat}&type=multiple&encode=url3986`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    if (data.response_code === 0) {
      questions = data.results.map((q) => {
        const choices = [...q.incorrect_answers, q.correct_answer]
          .sort(() => Math.random() - 0.5)
          .map((c) => decodeURIComponent(c));
        return {
          question: decodeURIComponent(q.question),
          options: choices,
          correct: choices.indexOf(decodeURIComponent(q.correct_answer)),
        };
      });
      loadQuestion();
    }
  } catch (error) {
    alert("Network Error. Check your connection.");
    resetToHome();
  }
}

// 3. GAMEPLAY LOGIC
function loadQuestion() {
  resetQuestionState();
  const q = questions[currentIdx];
  document.getElementById("question-text").innerText = q.question;
  document.getElementById("question-count").innerText =
    `Question ${currentIdx + 1}/${questions.length}`;
  document.getElementById("progress-bar").style.width =
    `${((currentIdx + 1) / questions.length) * 100}%`;

  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.innerText = opt;
    btn.className =
      "w-full text-left p-5 rounded-2xl border border-slate-800 bg-slate-800/40 hover:border-indigo-500 transition-all duration-300 font-medium text-slate-300 flex justify-between items-center group";
    btn.onclick = () => selectOption(i, btn);
    optionsContainer.appendChild(btn);
  });
  startTimer();
}

function selectOption(idx, btn) {
  clearInterval(timer);
  const correct = questions[currentIdx].correct;
  const allBtns = optionsContainer.querySelectorAll("button");
  allBtns.forEach((b) => (b.disabled = true));

  if (idx === correct) {
    score++;
    btn.classList.add(
      "border-emerald-500",
      "bg-emerald-500/10",
      "text-emerald-400",
    );
    btn.innerHTML += '<i class="fa-solid fa-check-circle"></i>';
  } else {
    if (btn) {
      btn.classList.add(
        "border-rose-500",
        "bg-rose-500/10",
        "text-rose-400",
        "animate-shake",
      );
      btn.innerHTML += '<i class="fa-solid fa-times-circle"></i>';
    }
    allBtns[correct].classList.add("border-emerald-500", "text-emerald-400");
  }
  actionArea.classList.remove("hidden");
  actionArea.classList.add("flex");
}

// 4. NAVIGATION & TIMING
function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("time-left").innerText = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timer);
      selectOption(-1, null);
    }
  }, 1000);
}

function resetQuestionState() {
  actionArea.classList.add("hidden");
  actionArea.classList.remove("flex");
  optionsContainer.innerHTML = "";
  clearInterval(timer);
  timeLeft = 15;
  document.getElementById("time-left").innerText = timeLeft;
}

function resetToHome() {
  if (currentIdx > 0 && currentIdx < questions.length) {
    if (!confirm("Discard current quiz?")) return;
  }
  currentIdx = 0;
  score = 0;
  questions = [];
  document.getElementById("quiz-screen").classList.add("hidden");
  document.getElementById("start-screen").classList.remove("hidden");
}

startBtn.addEventListener("click", () => {
  document.getElementById("start-screen").classList.add("hidden");
  document.getElementById("quiz-screen").classList.remove("hidden");
  fetchQuestions();
});

nextBtn.addEventListener("click", () => {
  currentIdx++;
  currentIdx < questions.length ? loadQuestion() : showResults();
});

quitBtn.addEventListener("click", resetToHome);
leaveBtn.addEventListener("click", resetToHome);

function showResults() {
  document.getElementById("quiz-screen").classList.add("hidden");
  document.getElementById("result-screen").classList.remove("hidden");
  document.getElementById("score-text").innerText =
    `Final Score: ${score} / ${questions.length}`;
}

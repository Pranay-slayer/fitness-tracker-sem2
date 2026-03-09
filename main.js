(function () {
  const STORAGE_KEYS = {
    profile: "fitnessProfile",
    workouts: "fitnessWorkouts",
    water: "fitnessWater",
    theme: "fitnessTheme",
    dietHistory: "dietHistory"
  };

  function getStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function setStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function $(selector) {
    return document.querySelector(selector);
  }

  function createAnalysisMarkup(plan, profile) {
    return `
      <div class="analysis-metric"><strong>Name:</strong> ${profile.name}</div>
      <div class="analysis-metric"><strong>BMI:</strong> ${plan.bmi} (${plan.category})</div>
      <div class="analysis-metric"><strong>Daily Calorie Needs:</strong> ${plan.dailyCalories} kcal</div>
      <div class="analysis-metric"><strong>Suggested Intake:</strong> ${plan.suggestedCalories} kcal</div>
      <div class="analysis-metric"><strong>Protein Requirement:</strong> ${plan.protein} g/day</div>
      <div class="analysis-metric"><strong>Workout Plan:</strong> ${plan.workout}</div>
      <div class="analysis-metric"><strong>Diet Plan:</strong> ${plan.diet}</div>
    `;
  }

  function validateProfile(formData) {
    const required = ["name", "age", "height", "weight", "gender", "activityLevel", "goal", "workoutType", "duration", "caloriesBurned"];
    for (const field of required) {
      if (!formData[field]) return `Please enter ${field}.`;
    }
    if (Number(formData.age) < 12 || Number(formData.age) > 90) return "Age must be between 12 and 90.";
    if (Number(formData.height) < 100 || Number(formData.weight) < 30) return "Height or weight is outside expected range.";
    return "";
  }

  function saveInitialWorkout(profile) {
    const workouts = getStorage(STORAGE_KEYS.workouts, []);
    const exists = workouts.some((item) => item.type === profile.workoutType && item.date === new Date().toISOString().slice(0, 10));
    if (exists) return;
    const workout = {
      id: `W${Date.now()}`,
      type: profile.workoutType,
      duration: Number(profile.duration),
      calories: Number(profile.caloriesBurned),
      difficulty: 2,
      date: new Date().toISOString().slice(0, 10)
    };
    setStorage(STORAGE_KEYS.workouts, [workout, ...workouts]);
  }

  function initProfileForm() {
    const form = $("#profileForm");
    if (!form) return;

    const savedProfile = getStorage(STORAGE_KEYS.profile, null);
    if (savedProfile) {
      Object.entries(savedProfile).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (field) field.value = value;
      });
      renderAnalysis(savedProfile);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = Object.fromEntries(new FormData(form).entries());
      const message = validateProfile(formData);
      const formMessage = $("#formMessage");
      if (message) {
        formMessage.textContent = message;
        return;
      }

      const profile = {
        ...formData,
        age: Number(formData.age),
        height: Number(formData.height),
        weight: Number(formData.weight),
        duration: Number(formData.duration),
        caloriesBurned: Number(formData.caloriesBurned)
      };

      setStorage(STORAGE_KEYS.profile, profile);
      saveInitialWorkout(profile);
      renderAnalysis(profile);
      formMessage.textContent = "Profile saved and analysis updated.";
      updateHeroStats();
      if (window.dispatchEvent) window.dispatchEvent(new Event("fitness-data-updated"));
    });

    form.addEventListener("reset", () => {
      $("#formMessage").textContent = "Form reset.";
    });
  }

  function renderAnalysis(profile) {
    const result = $("#analysisResult");
    if (!result || !window.FitnessBMI) return;
    const plan = window.FitnessBMI.recommendPlan(profile);
    result.innerHTML = createAnalysisMarkup(plan, profile);
  }

  function calculateStreak(workouts) {
    const dates = new Set(workouts.map((item) => item.date));
    let streak = 0;
    const cursor = new Date();
    while (dates.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function updateHeroStats() {
    const workouts = getStorage(STORAGE_KEYS.workouts, []);
    const calories = workouts.reduce((sum, item) => sum + Number(item.calories || 0), 0);
    const streak = calculateStreak(workouts);
    [["#heroWorkoutCount", workouts.length], ["#heroCalories", calories], ["#heroStreak", streak]].forEach(([selector, value]) => {
      const node = $(selector);
      if (node) node.textContent = value;
    });
  }

  function initTheme() {
    const toggle = $("#themeToggle");
    const savedTheme = getStorage(STORAGE_KEYS.theme, "light");
    document.body.classList.toggle("dark-theme", savedTheme === "dark");
    if (!toggle) return;
    toggle.addEventListener("click", () => {
      const dark = document.body.classList.toggle("dark-theme");
      setStorage(STORAGE_KEYS.theme, dark ? "dark" : "light");
    });
  }

  function initNav() {
    const toggle = $(".nav-toggle");
    const links = $(".nav-links");
    if (!toggle || !links) return;
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      links.classList.toggle("open");
    });
  }

  function initWaterTracker() {
    const addWater = $("#addWater");
    const counter = $("#waterCount");
    const ring = document.querySelector(".water-ring");
    if (!addWater || !counter || !ring) return;
    let amount = getStorage(STORAGE_KEYS.water, 0);
    const render = () => {
      counter.textContent = amount;
      ring.style.setProperty("--water-fill", Math.min((amount / 8) * 100, 100));
    };
    render();
    addWater.addEventListener("click", () => {
      amount = (amount + 1) % 9;
      setStorage(STORAGE_KEYS.water, amount);
      render();
    });
  }

  function initTimer() {
    const display = $("#timerDisplay");
    const start = $("#startTimer");
    const reset = $("#resetTimer");
    if (!display || !start || !reset) return;
    let seconds = 0;
    let timerId = null;
    const render = () => {
      const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
      const secs = String(seconds % 60).padStart(2, "0");
      display.textContent = `${mins}:${secs}`;
    };
    start.addEventListener("click", () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        start.textContent = "Start";
      } else {
        start.textContent = "Pause";
        timerId = setInterval(() => {
          seconds += 1;
          render();
        }, 1000);
      }
    });
    reset.addEventListener("click", () => {
      seconds = 0;
      clearInterval(timerId);
      timerId = null;
      start.textContent = "Start";
      render();
    });
    render();
  }

  function initLeaderboard() {
    const list = $("#leaderboardList");
    if (!list) return;
    const workouts = getStorage(STORAGE_KEYS.workouts, []);
    const leaderboard = [
      { name: "Ava", calories: 2650 },
      { name: "Liam", calories: 2380 },
      { name: "Noah", calories: 2140 },
      { name: getStorage(STORAGE_KEYS.profile, { name: "You" }).name || "You", calories: workouts.reduce((sum, item) => sum + item.calories, 0) }
    ].sort((a, b) => b.calories - a.calories).slice(0, 4);
    list.innerHTML = leaderboard.map((item) => `<li>${item.name} <strong>${item.calories} kcal</strong></li>`).join("");
  }

  function initDietTargets() {
    const target = $("#dietTargets");
    if (!target || !window.FitnessBMI) return;
    const profile = getStorage(STORAGE_KEYS.profile, null);
    if (!profile) {
      target.innerHTML = "<p>Create a profile on the home page to see nutrition targets.</p>";
      return;
    }
    const plan = window.FitnessBMI.recommendPlan(profile);
    target.innerHTML = `
      <div class="analysis-metric"><strong>Goal:</strong> ${profile.goal}</div>
      <div class="analysis-metric"><strong>Calories:</strong> ${plan.suggestedCalories} kcal/day</div>
      <div class="analysis-metric"><strong>Protein:</strong> ${plan.protein} g/day</div>
      <div class="analysis-metric"><strong>BMI Category:</strong> ${plan.category}</div>
    `;
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNav();
    initProfileForm();
    updateHeroStats();
    initWaterTracker();
    initTimer();
    initLeaderboard();
    initDietTargets();
  });

  window.FitnessStorage = { getStorage, setStorage, STORAGE_KEYS };
})();

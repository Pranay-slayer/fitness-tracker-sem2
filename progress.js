(function () {
  function getWorkouts() {
    return (window.FitnessStorage && window.FitnessStorage.getStorage(window.FitnessStorage.STORAGE_KEYS.workouts, [])) || [];
  }

  function getProfile() {
    return (window.FitnessStorage && window.FitnessStorage.getStorage(window.FitnessStorage.STORAGE_KEYS.profile, null)) || null;
  }

  function recentWindow(workouts, days) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (days - 1));
    return workouts.filter((item) => new Date(item.date) >= cutoff);
  }

  function percentage(value, total) {
    return total ? Math.min(Math.round((value / total) * 100), 100) : 0;
  }

  function updateText(selector, text) {
    const node = document.querySelector(selector);
    if (node) node.textContent = text;
  }

  function setWidth(selector, value) {
    const node = document.querySelector(selector);
    if (node) node.style.width = `${value}%`;
  }

  function calculateWorkoutStreak(workouts) {
    const uniqueDates = new Set(workouts.map((item) => item.date));
    let streak = 0;
    const expected = new Date();
    while (uniqueDates.has(expected.toISOString().slice(0, 10))) {
      streak += 1;
      expected.setDate(expected.getDate() - 1);
    }
    return streak;
  }

  function renderStreakDots(streak) {
    const container = document.querySelector("#streakDots");
    if (!container) return;
    container.innerHTML = Array.from({ length: 7 }, (_, i) => `<span class="${i < Math.min(streak, 7) ? "active" : ""}"></span>`).join("");
  }

  function renderBarChart(values) {
    const container = document.querySelector("#barChart");
    if (!container) return;
    const max = Math.max(...values, 100);
    container.innerHTML = values.map((value, index) => `<div class="chart-bar" style="height:${Math.max(12, (value / max) * 100)}%" title="Day ${index + 1}: ${value} calories"></div>`).join("");
  }

  function renderStats(workouts, calories) {
    const node = document.querySelector("#statsDashboard");
    if (!node) return;
    const durations = workouts.reduce((sum, item) => sum + Number(item.duration || 0), 0);
    const avgCalories = workouts.length ? Math.round(calories / workouts.length) : 0;
    const categories = new Set(workouts.map((item) => item.type)).size;
    node.innerHTML = `
      <div class="stat-box"><strong>${workouts.length}</strong><span>Total Workouts</span></div>
      <div class="stat-box"><strong>${calories}</strong><span>Total Calories</span></div>
      <div class="stat-box"><strong>${durations} min</strong><span>Total Duration</span></div>
      <div class="stat-box"><strong>${avgCalories}</strong><span>Avg Calories</span></div>
      <div class="stat-box"><strong>${categories}</strong><span>Workout Types</span></div>
      <div class="stat-box"><strong>${percentage(workouts.length, 30)}%</strong><span>30 Day Activity</span></div>
    `;
  }

  function renderCalendar(monthly) {
    const node = document.querySelector("#calendarGrid");
    if (!node) return;
    const activeDates = new Set(monthly.map((item) => item.date));
    node.innerHTML = Array.from({ length: 28 }, (_, index) => {
      const day = new Date();
      day.setDate(day.getDate() - (27 - index));
      const iso = day.toISOString().slice(0, 10);
      return `<div class="calendar-cell ${activeDates.has(iso) ? "active" : ""}" title="${iso}"></div>`;
    }).join("");
  }

  function scoreWorkout(item, profile) {
    const goalWeight = profile?.goal === "lose" ? 1.2 : profile?.goal === "gain" ? 1.1 : 1;
    return Math.round(item.calories * goalWeight + item.difficulty * 40);
  }

  function renderPriority(profile) {
    const node = document.querySelector("#priorityWorkouts");
    if (!node || !window.FitnessStructures) return;
    const heap = new window.FitnessStructures.MaxHeap();
    const samples = [
      { name: "HIIT Sprint", calories: 520, difficulty: 3 },
      { name: "Upper Body Strength", calories: 430, difficulty: 2 },
      { name: "Cycling Endurance", calories: 480, difficulty: 2 },
      { name: "Mobility Recovery", calories: 180, difficulty: 1 }
    ];
    samples.forEach((item) => heap.insert(item, scoreWorkout(item, profile)));
    const top = [];
    while (heap.size() && top.length < 3) top.push(heap.extractMax());
    node.innerHTML = top.map((item) => `<div class="priority-item"><strong>${item.value.name}</strong><span>Priority score: ${item.priority}</span></div>`).join("");
  }

  function renderRecommendations(profile) {
    const node = document.querySelector("#dashboardRecommendations");
    if (!node || !window.FitnessBMI || !profile) {
      if (node) node.innerHTML = "<div class='recommendation-card'>Create a profile to see recommendations.</div>";
      return;
    }
    const plan = window.FitnessBMI.recommendPlan(profile);
    node.innerHTML = `
      <div class="recommendation-card"><strong>Workout Focus</strong><p>${plan.workout}</p></div>
      <div class="recommendation-card"><strong>Diet Focus</strong><p>${plan.diet}</p></div>
      <div class="recommendation-card"><strong>Suggested Calories</strong><p>${plan.suggestedCalories} kcal/day</p></div>
      <div class="recommendation-card"><strong>Protein Target</strong><p>${plan.protein} g/day</p></div>
    `;
  }

  function renderDashboard() {
    const barChart = document.querySelector("#barChart");
    if (!barChart) return;
    const workouts = getWorkouts();
    const profile = getProfile();
    const weekly = recentWindow(workouts, 7);
    const monthly = recentWindow(workouts, 30);
    const weeklyProgress = percentage(weekly.length, 5);
    const monthlyProgress = percentage(monthly.length, 20);
    const totalCalories = workouts.reduce((sum, item) => sum + Number(item.calories || 0), 0);
    const weeklyCalories = Array.from({ length: 7 }, (_, index) => {
      const day = new Date();
      day.setDate(day.getDate() - (6 - index));
      const iso = day.toISOString().slice(0, 10);
      return weekly.filter((item) => item.date === iso).reduce((sum, item) => sum + item.calories, 0);
    });

    updateText("#dashboardWelcome", profile ? `${profile.name}, ${profile.goal} goal` : "No profile saved");
    updateText("#weeklyProgressValue", `${weeklyProgress}%`);
    updateText("#monthlyProgressValue", `${monthlyProgress}%`);
    updateText("#weeklyProgressText", `${weekly.length} sessions completed this week.`);
    updateText("#monthlyProgressText", `${monthly.length} sessions completed in the last 30 days.`);
    const calorieTarget = profile && window.FitnessBMI ? window.FitnessBMI.recommendPlan(profile).suggestedCalories : 2000;
    updateText("#calorieGoalValue", `${Math.min(totalCalories, calorieTarget)} / ${calorieTarget}`);
    updateText("#calorieGoalText", `${totalCalories} total calories burned across all logs.`);
    setWidth("#weeklyProgressBar", weeklyProgress);
    setWidth("#monthlyProgressBar", monthlyProgress);
    setWidth("#calorieGoalBar", percentage(totalCalories, calorieTarget));
    const streak = calculateWorkoutStreak(workouts);
    updateText("#streakValue", `${streak} days`);
    updateText("#streakText", streak > 0 ? "Current consecutive workout streak." : "Start logging workouts to build a streak.");
    updateText("#consistencyValue", `Consistency: ${percentage(weekly.length, 7)}%`);
    renderStreakDots(streak);
    renderBarChart(weeklyCalories);
    renderStats(workouts, totalCalories);
    renderCalendar(monthly);
    renderPriority(profile);
    renderRecommendations(profile);
  }

  function renderQueue(queue) {
    const node = document.querySelector("#queueDisplay");
    if (!node) return;
    node.innerHTML = queue.toArray().map((item) => `<div class="queue-item">${item}</div>`).join("");
  }

  function renderHash(items) {
    const node = document.querySelector("#hashTableDisplay");
    if (!node || !window.FitnessStructures) return;
    const chaining = new window.FitnessStructures.HashTableChaining(7);
    const open = new window.FitnessStructures.HashTableOpenAddressing(11);
    items.slice(0, 6).forEach((item) => {
      chaining.set(item.id, item.type);
      open.set(item.id, `${item.calories} kcal`);
    });
    node.innerHTML = `
      <div class="hash-bucket"><strong>Separate Chaining</strong><pre>${JSON.stringify(chaining.table, null, 2)}</pre></div>
      <div class="hash-bucket"><strong>Open Addressing</strong><pre>${JSON.stringify(open.table, null, 2)}</pre></div>
    `;
  }

  function renderWorkoutPage() {
    const form = document.querySelector("#workoutForm");
    const list = document.querySelector("#workoutList");
    const undo = document.querySelector("#undoWorkout");
    if (!form || !list || !undo || !window.FitnessStorage || !window.FitnessStructures) return;

    const storage = window.FitnessStorage;
    const stack = new window.FitnessStructures.Stack();
    const linkedList = new window.FitnessStructures.LinkedList();
    const queue = new window.FitnessStructures.Queue();

    function getItems() {
      return storage.getStorage(storage.STORAGE_KEYS.workouts, []);
    }

    function saveItems(items) {
      storage.setStorage(storage.STORAGE_KEYS.workouts, items);
      window.dispatchEvent(new Event("fitness-data-updated"));
    }

    function syncStructures(items) {
      linkedList.clear();
      queue.clear();
      items.forEach((item) => {
        linkedList.append(item);
        queue.enqueue(`${item.type} (${item.duration}m)`);
      });
      renderQueue(queue);
      renderHash(items);
      console.log("Linked List Workout History:", linkedList.toArray());
      console.log("Queue Workout Schedule:", queue.toArray());
      console.log("Undo Stack Size:", stack.size());
    }

    function render() {
      const items = getItems();
      list.innerHTML = items.map((item) => `
        <article class="workout-item">
          <div>
            <strong>${item.type}</strong>
            <p>${item.duration} min • ${item.calories} kcal • ${item.date}</p>
          </div>
          <div class="item-actions">
            <button type="button" data-edit="${item.id}">Edit</button>
            <button type="button" data-delete="${item.id}">Delete</button>
          </div>
        </article>
      `).join("");
      syncStructures(items);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const type = document.querySelector("#logWorkoutType").value.trim();
      const duration = Number(document.querySelector("#logWorkoutDuration").value);
      const calories = Number(document.querySelector("#logWorkoutCalories").value);
      const difficulty = Number(document.querySelector("#logWorkoutDifficulty").value);
      if (!type || duration <= 0 || calories <= 0) {
        document.querySelector("#workoutMessage").textContent = "Enter valid workout details.";
        return;
      }
      const items = getItems();
      const workout = { id: `W${Date.now()}`, type, duration, calories, difficulty, date: new Date().toISOString().slice(0, 10) };
      stack.push({ action: "add", payload: workout });
      saveItems([workout, ...items]);
      form.reset();
      document.querySelector("#workoutMessage").textContent = "Workout added.";
      render();
    });

    list.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const items = getItems();
      const deleteId = target.getAttribute("data-delete");
      const editId = target.getAttribute("data-edit");
      if (deleteId) {
        const removed = items.find((item) => item.id === deleteId);
        stack.push({ action: "delete", payload: removed });
        saveItems(items.filter((item) => item.id !== deleteId));
        render();
      }
      if (editId) {
        const item = items.find((entry) => entry.id === editId);
        const original = { ...item };
        const newCalories = window.prompt("Update calories burned:", String(item.calories));
        if (!newCalories) return;
        item.calories = Number(newCalories);
        stack.push({ action: "edit", payload: original });
        saveItems([...items]);
        render();
      }
    });

    undo.addEventListener("click", () => {
      const last = stack.pop();
      const items = getItems();
      if (!last) {
        document.querySelector("#workoutMessage").textContent = "Nothing to undo.";
        return;
      }
      if (last.action === "add") saveItems(items.filter((item) => item.id !== last.payload.id));
      if (last.action === "delete") saveItems([last.payload, ...items]);
      if (last.action === "edit") saveItems(items.map((item) => item.id === last.payload.id ? { ...item, calories: last.payload.calories } : item));
      document.querySelector("#workoutMessage").textContent = "Last action undone.";
      render();
    });

    render();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderDashboard();
    renderWorkoutPage();
    window.addEventListener("fitness-data-updated", () => {
      renderDashboard();
    });
  });
})();

(function () {
  function fetchJson(url) {
    return fetch(url).then((response) => {
      if (!response.ok) throw new Error(`Unable to fetch ${url}`);
      return response.json();
    });
  }

  function getProfile() {
    return window.FitnessStorage.getStorage(window.FitnessStorage.STORAGE_KEYS.profile, null);
  }

  function renderCards(container, items, type) {
    container.innerHTML = items.map((item) => `
      <article class="recommendation-card">
        <strong>${item.name}</strong>
        <p>${item.description || item.meals?.join(", ")}</p>
        <p>${type === "diet" ? `${item.goal} goal • ${item.calories} kcal` : `${item.difficulty} difficulty • ${item.caloriesBurn} kcal burn`}</p>
      </article>
    `).join("");
  }

  function saveDietHistory(items) {
    window.FitnessStorage.setStorage(window.FitnessStorage.STORAGE_KEYS.dietHistory, items);
  }

  function initDietPage() {
    const dietButton = document.querySelector("#loadDietPlans");
    const exerciseButton = document.querySelector("#loadExercises");
    const container = document.querySelector("#dietPlanContainer");
    const history = document.querySelector("#dietHistory");
    if (!dietButton || !exerciseButton || !container || !history || !window.FitnessStorage) return;

    const renderHistory = () => {
      const items = window.FitnessStorage.getStorage(window.FitnessStorage.STORAGE_KEYS.dietHistory, []);
      history.innerHTML = items.length
        ? items.map((item) => `<article class="recommendation-card"><strong>${item.name}</strong><p>${item.meals.join(", ")}</p></article>`).join("")
        : "<article class='recommendation-card'>No diet history saved yet.</article>";
    };

    dietButton.addEventListener("click", () => {
      const profile = getProfile();
      fetchJson("data/diets.json")
        .then((items) => {
          const filtered = profile ? items.filter((item) => item.goal === profile.goal) : items;
          renderCards(container, filtered, "diet");
          saveDietHistory(filtered);
          renderHistory();
        })
        .catch((error) => {
          container.innerHTML = `<article class="recommendation-card">${error.message}</article>`;
        });
    });

    exerciseButton.addEventListener("click", () => {
      fetchJson("data/workouts.json")
        .then((items) => renderCards(container, items, "exercise"))
        .catch((error) => {
          container.innerHTML = `<article class="recommendation-card">${error.message}</article>`;
        });
    });

    renderHistory();
  }

  document.addEventListener("DOMContentLoaded", initDietPage);
})();

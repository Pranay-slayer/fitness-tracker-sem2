(function () {
  const workoutDatabase = ["Bench Press", "Burpees", "Cycling", "Deadlift", "Jump Rope", "Pilates", "Rowing", "Running", "Squats", "Swimming", "Yoga"];
  const foodDatabase = ["Almonds", "Banana", "Brown Rice", "Chicken Breast", "Eggs", "Greek Yogurt", "Oats", "Paneer", "Salmon", "Sweet Potato"];
  const exerciseDatabase = ["Bicep Curls", "Lunges", "Mountain Climbers", "Plank", "Pull Ups", "Push Ups", "Sit Ups", "Treadmill Walk"];

  function linearSearch(items, target) {
    // Linear search checks each item one by one until a match is found.
    for (let index = 0; index < items.length; index += 1) {
      if (items[index].toLowerCase() === target.toLowerCase()) return index;
    }
    return -1;
  }

  function binarySearch(items, target) {
    // Binary search repeatedly halves the sorted dataset to find the target efficiently.
    let low = 0;
    let high = items.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const value = items[mid].toLowerCase();
      const query = target.toLowerCase();
      if (value === query) return mid;
      if (value < query) low = mid + 1;
      else high = mid - 1;
    }
    return -1;
  }

  function bubbleSort(items) {
    // Bubble sort swaps adjacent values when out of order; largest values bubble to the end.
    const arr = [...items];
    const steps = [];
    for (let i = 0; i < arr.length; i += 1) {
      for (let j = 0; j < arr.length - i - 1; j += 1) {
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          steps.push([...arr]);
        }
      }
    }
    return steps;
  }

  function insertionSort(items) {
    // Insertion sort grows a sorted section by inserting each value into its correct place.
    const arr = [...items];
    const steps = [];
    for (let i = 1; i < arr.length; i += 1) {
      const key = arr[i];
      let j = i - 1;
      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        j -= 1;
        steps.push([...arr]);
      }
      arr[j + 1] = key;
      steps.push([...arr]);
    }
    return steps;
  }

  function selectionSort(items) {
    // Selection sort selects the minimum remaining value and places it at the current index.
    const arr = [...items];
    const steps = [];
    for (let i = 0; i < arr.length; i += 1) {
      let min = i;
      for (let j = i + 1; j < arr.length; j += 1) {
        if (arr[j] < arr[min]) min = j;
      }
      if (min !== i) {
        [arr[i], arr[min]] = [arr[min], arr[i]];
        steps.push([...arr]);
      }
    }
    return steps;
  }

  function mergeSort(items) {
    // Merge sort divides the array, sorts halves recursively, then merges sorted halves.
    const steps = [];
    function merge(left, right) {
      const output = [];
      const leftCopy = [...left];
      const rightCopy = [...right];
      while (leftCopy.length && rightCopy.length) {
        output.push(leftCopy[0] <= rightCopy[0] ? leftCopy.shift() : rightCopy.shift());
      }
      return [...output, ...leftCopy, ...rightCopy];
    }
    function sort(arr) {
      if (arr.length <= 1) return arr;
      const mid = Math.floor(arr.length / 2);
      const merged = merge(sort(arr.slice(0, mid)), sort(arr.slice(mid)));
      steps.push([...merged]);
      return merged;
    }
    sort([...items]);
    return steps;
  }

  function quickSort(items) {
    // Quick sort partitions values around a pivot, recursively sorting smaller and larger partitions.
    const steps = [];
    function sort(arr) {
      if (arr.length <= 1) return arr;
      const pivot = arr[arr.length - 1];
      const left = [];
      const right = [];
      for (let i = 0; i < arr.length - 1; i += 1) {
        if (arr[i] < pivot) left.push(arr[i]);
        else right.push(arr[i]);
      }
      const combined = [...sort(left), pivot, ...sort(right)];
      steps.push([...combined]);
      return combined;
    }
    sort([...items]);
    return steps;
  }

  function initSearch() {
    const button = document.querySelector("#runSearch");
    const result = document.querySelector("#searchResults");
    if (!button || !result) return;
    button.addEventListener("click", () => {
      const query = document.querySelector("#searchInput").value.trim();
      const type = document.querySelector("#searchType").value;
      const source = [...workoutDatabase, ...foodDatabase, ...exerciseDatabase].sort();
      if (!query) {
        result.innerHTML = "<div class='search-result'>Enter a search term.</div>";
        return;
      }
      const index = type === "binary" ? binarySearch(source, query) : linearSearch(source, query);
      result.innerHTML = index >= 0
        ? `<div class="search-result"><strong>${type} search result:</strong> ${source[index]} found at index ${index}.</div>`
        : `<div class="search-result">No match found for "${query}".</div>`;
    });
  }

  function randomArray() {
    return Array.from({ length: 18 }, () => Math.floor(Math.random() * 90) + 10);
  }

  function renderArray(values, active) {
    const visualizer = document.querySelector("#sortVisualizer");
    if (!visualizer) return;
    const max = Math.max(...values);
    visualizer.innerHTML = values.map((value) => `<div class="sort-bar ${active ? "active" : ""}" style="height:${(value / max) * 100}%;" title="${value}"></div>`).join("");
  }

  function initSortingVisualizer() {
    const visualizer = document.querySelector("#sortVisualizer");
    const start = document.querySelector("#startSort");
    const generate = document.querySelector("#generateArray");
    if (!visualizer || !start || !generate) return;
    let values = randomArray();
    renderArray(values);
    generate.addEventListener("click", () => {
      values = randomArray();
      renderArray(values);
    });
    start.addEventListener("click", async () => {
      const algorithm = document.querySelector("#sortType").value;
      const map = { bubble: bubbleSort, insertion: insertionSort, selection: selectionSort, merge: mergeSort, quick: quickSort };
      const steps = map[algorithm](values);
      for (const step of steps) {
        renderArray(step, true);
        await new Promise((resolve) => setTimeout(resolve, 180));
      }
      values = [...(steps.at(-1) || values)];
      renderArray(values);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSearch();
    initSortingVisualizer();
  });
})();

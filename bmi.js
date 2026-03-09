(function () {
  function calculateBMI(weight, heightCm) {
    const heightM = heightCm / 100;
    return +(weight / (heightM * heightM)).toFixed(1);
  }

  function getBMICategory(bmi) {
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Normal";
    if (bmi < 30) return "Overweight";
    return "Obese";
  }

  function calculateBMR(profile) {
    const { gender, weight, height, age } = profile;
    if (gender === "female") return 10 * weight + 6.25 * height - 5 * age - 161;
    return 10 * weight + 6.25 * height - 5 * age + 5;
  }

  function calculateCalorieNeeds(profile) {
    const bmr = calculateBMR(profile);
    const dailyCalories = Math.round(bmr * Number(profile.activityLevel || 1.2));
    let suggestedCalories = dailyCalories;
    if (profile.goal === "lose") suggestedCalories -= 400;
    if (profile.goal === "gain") suggestedCalories += 300;
    const protein = Math.round(profile.weight * (profile.goal === "gain" ? 2.1 : 1.6));
    return { dailyCalories, suggestedCalories, protein };
  }

  function recommendPlan(profile) {
    const bmi = calculateBMI(profile.weight, profile.height);
    const calories = calculateCalorieNeeds(profile);
    const goalMap = {
      lose: {
        workout: "4 days cardio + 2 days strength + daily steps goal",
        diet: "High fiber meals, lean protein, controlled carb timing"
      },
      gain: {
        workout: "5 day hypertrophy split with progressive overload",
        diet: "Calorie surplus, high protein, recovery-focused meals"
      },
      maintain: {
        workout: "3 days resistance + 2 days conditioning",
        diet: "Balanced plates with stable calorie intake"
      }
    };
    const selected = goalMap[profile.goal] || goalMap.maintain;
    return {
      bmi,
      category: getBMICategory(bmi),
      dailyCalories: calories.dailyCalories,
      suggestedCalories: calories.suggestedCalories,
      protein: calories.protein,
      workout: selected.workout,
      diet: selected.diet
    };
  }

  window.FitnessBMI = {
    calculateBMI,
    getBMICategory,
    calculateCalorieNeeds,
    recommendPlan
  };
})();

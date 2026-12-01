document.addEventListener("DOMContentLoaded", function () {
    const alertBox = document.getElementById("alert-box");

    function showAlert(message) {
        if (!alertBox) return;
        alertBox.textContent = message;
        alertBox.style.display = "block";
        setTimeout(() => {
            alertBox.style.display = "none";
        }, 3500);
    }

    const workoutStyle = document.createElement("style");
    workoutStyle.textContent = `
        #workout-checklist-mount .day-tabs {
            display: flex;
            align-items: center;
            gap: 6px;
            background-color: var(--bg-subtle);
            border: 1px solid var(--border-subtle);
            padding: 4px;
            border-radius: 8px;
            overflow-x: auto;
        }
        #workout-checklist-mount .day-tab {
            flex: 1;
            border: none;
            background: transparent;
            color: var(--text-muted);
            font-family: 'DM Sans', sans-serif;
            font-size: 0.75rem;
            font-weight: 500;
            padding: 6px 10px;
            border-radius: 6px;
            cursor: pointer;
            text-align: center;
            transition: background-color 0.2s, color 0.2s;
            white-space: nowrap;
        }
        #workout-checklist-mount .day-tab:hover {
            color: var(--text-primary);
        }
        #workout-checklist-mount .day-tab.active {
            background-color: #735340;
            color: #ffffff;
            font-weight: 600;
        }
        body.dark #workout-checklist-mount .day-tab.active {
            background-color: #8c6449;
            color: #ffffff;
        }
        #workout-checklist-mount .workout-list {
            border: 1px solid var(--border-main);
            border-radius: 8px;
            margin-top: 14px;
            overflow: hidden;
            background-color: var(--bg-card);
        }
        #workout-checklist-mount .workout-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            padding: 14px;
            border-bottom: 1px solid var(--border-main);
            background-color: var(--bg-card);
            transition: background-color 0.2s;
        }
        #workout-checklist-mount .workout-item:last-child {
            border-bottom: none;
        }
        #workout-checklist-mount .workout-item:hover {
            background-color: var(--bg-subtle);
        }
        #workout-checklist-mount .workout-item.completed {
            background-color: var(--bg-badge-primary);
        }
        #workout-checklist-mount .workout-details {
            flex: 1;
            min-width: 0;
        }
        #workout-checklist-mount .workout-details strong {
            display: block;
            font-family: 'Outfit', sans-serif;
            font-size: 0.9rem;
            font-weight: 600;
            color: var(--text-primary);
            margin-bottom: 3px;
        }
        #workout-checklist-mount .workout-details p {
            font-size: 0.75rem;
            color: var(--text-muted);
            font-variant-numeric: tabular-nums;
            margin: 0;
        }
        #workout-checklist-mount .workout-checkbox {
            appearance: none;
            -webkit-appearance: none;
            width: 20px;
            height: 20px;
            min-width: 20px;
            margin: 0;
            padding: 0;
            border: 1.5px solid var(--border-dashed);
            border-radius: 5px;
            background-color: var(--bg-subtle);
            cursor: pointer;
            display: inline-grid;
            place-content: center;
            flex-shrink: 0;
            transition: background-color 0.2s, border-color 0.2s;
        }
        #workout-checklist-mount .workout-checkbox:hover {
            border-color: var(--accent-primary);
        }
        #workout-checklist-mount .workout-checkbox:checked {
            background-color: var(--accent-primary);
            border-color: var(--accent-primary);
        }
        #workout-checklist-mount .workout-checkbox:checked::after {
            content: "✓";
            color: #ffffff;
            font-size: 13px;
            font-weight: 700;
        }
        #workout-checklist-mount .workout-checkbox:disabled {
            cursor: default;
            opacity: 0.7;
        }
        #workout-checklist-mount .rest-day {
            font-size: 0.75rem;
            font-weight: 600;
            color: var(--text-muted);
            background-color: var(--bg-badge);
            border: 1px solid var(--border-subtle);
            padding: 4px 10px;
            border-radius: 9999px;
        }
    `;
    document.head.appendChild(workoutStyle);

    async function loadProfile() {
        try {
            const res = await fetch("/api/profile");
            if (!res.ok) return;
            const data = await res.json();
            const user = data.user;

            const goal = document.getElementById("profile-goal");
            const gym = document.getElementById("profile-gym");
            const weight = document.getElementById("current-weight-display");

            if (goal) {
                goal.textContent = (user.goal || "").replace("_", " ").toUpperCase();
            }
            if (gym) {
                gym.textContent = user.gym_access ? "Gym Access" : "Home / Bodyweight";
            }
            if (weight) {
                weight.textContent = user.weight_kg + " kg";
            }
        } catch (error) {
            console.error("Profile loading error:", error);
        }
    }

    async function loadCalorieSummary() {
        try {
            const res = await fetch("/api/dashboard");
            if (!res.ok) return;
            const data = await res.json();

            const target = document.getElementById("target-kcal");
            const eaten = document.getElementById("eaten-kcal");
            const burned = document.getElementById("burned-kcal");
            const remaining = document.getElementById("remaining-kcal");

            if (target) target.textContent = Math.round(data.target) + " kcal";
            if (eaten) eaten.textContent = Math.round(data.eaten) + " kcal";
            if (burned) burned.textContent = Math.round(data.burned) + " kcal";
            if (remaining) remaining.textContent = Math.round(data.remaining) + " kcal";
        } catch (error) {
            console.error("Calorie summary error:", error);
        }
    }

    let weightChart = null;

    async function loadWeightChart() {
        const canvas = document.getElementById("weightProgressChart");
        if (!canvas || typeof Chart === "undefined") return;

        try {
            const res = await fetch("/api/logs");
            if (!res.ok) throw new Error("Could not load weight history.");

            const data = await res.json();
            const weights = data.weight_history || [];

            if (weightChart) {
                weightChart.destroy();
                weightChart = null;
            }

            if (weights.length === 0) {
                canvas.style.display = "none";
                return;
            }

            canvas.style.display = "block";

            const labels = weights.map(wt => (wt.logged_at ? wt.logged_at.split("T")[0] : ""));
            const values = weights.map(wt => Number(wt.weight_kg));

            weightChart = new Chart(canvas, {
                type: "line",
                data: {
                    labels: labels,
                    datasets: [{
                        label: "Weight (kg)",
                        data: values,
                        borderColor: "#2e7d5b",
                        backgroundColor: "rgba(46, 125, 91, 0.15)",
                        borderWidth: 2.5,
                        tension: 0.3,
                        fill: true,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: { display: true }
                    },
                    scales: {
                        y: { title: { display: true, text: "Weight (kg)" } },
                        x: { title: { display: true, text: "Date" } }
                    }
                }
            });
        } catch (error) {
            console.error("Weight chart error:", error);
        }
    }

    async function loadLogs() {
        try {
            const res = await fetch("/api/logs");
            if (!res.ok) return;
            const data = await res.json();

            const foodListEl = document.getElementById("food-log-list");
            if (foodListEl) {
                foodListEl.innerHTML = "";
                const foodLogs = data.food_logs || [];
                if (foodLogs.length === 0) {
                    foodListEl.innerHTML = "<li class='empty-item'>No meals logged yet.</li>";
                } else {
                    foodLogs.forEach(item => {
                        const li = document.createElement("li");
                        li.className = "log-item";

                        const name = document.createElement("span");
                        name.textContent = `${item.food_name} (${item.portion || "1 serving"})`;

                        const calories = document.createElement("strong");
                        calories.textContent = Math.round(item.calories) + " kcal";

                        li.appendChild(name);
                        li.appendChild(calories);
                        foodListEl.appendChild(li);
                    });
                }
            }

            const workoutListEl = document.getElementById("workout-log-list");
            if (workoutListEl) {
                workoutListEl.innerHTML = "";
                const workoutLogs = data.workout_logs || [];
                if (workoutLogs.length === 0) {
                    workoutListEl.innerHTML = "<li class='empty-item'>No workouts logged yet.</li>";
                } else {
                    workoutLogs.forEach(w => {
                        const li = document.createElement("li");
                        li.className = "log-item";

                        const name = document.createElement("span");
                        name.textContent = `${w.exercise_name} (${w.completed ? "Done" : "Pending"})`;

                        const calories = document.createElement("strong");
                        calories.textContent = Math.round(w.calories_burned) + " kcal";

                        li.appendChild(name);
                        li.appendChild(calories);
                        workoutListEl.appendChild(li);
                    });
                }
            }

            const weightListEl = document.getElementById("weight-history-list");
            if (weightListEl) {
                weightListEl.innerHTML = "";
                const weightHistory = data.weight_history || [];
                if (weightHistory.length === 0) {
                    weightListEl.innerHTML = "<li class='empty-item'>No weight entries yet.</li>";
                } else {
                    weightHistory.forEach(wt => {
                        const li = document.createElement("li");
                        li.className = "log-item";

                        const dateStr = wt.logged_at ? wt.logged_at.split("T")[0] : "";
                        const details = document.createElement("span");
                        details.textContent = `${dateStr} — ${wt.weight_kg} kg`;

                        const deleteButton = document.createElement("button");
                        deleteButton.textContent = "Delete";
                        deleteButton.type = "button";
                        deleteButton.style.padding = "4px 10px";
                        deleteButton.style.fontSize = "12px";
                        deleteButton.style.borderRadius = "6px";
                        deleteButton.style.width = "auto";
                        deleteButton.style.border = "1px solid var(--border-subtle)";
                        deleteButton.style.background = "var(--bg-subtle)";
                        deleteButton.style.color = "var(--text-muted)";
                        deleteButton.style.cursor = "pointer";

                        deleteButton.addEventListener("click", async function () {
                            const confirmed = confirm("Are you sure you want to delete this weight entry?");
                            if (!confirmed) return;

                            deleteButton.disabled = true;
                            try {
                                const deleteRes = await fetch(`/api/weight/${wt.id}`, {
                                    method: "DELETE"
                                });
                                const result = await deleteRes.json();
                                if (!deleteRes.ok) {
                                    throw new Error(result.message || "Could not delete weight entry.");
                                }
                                showAlert("Weight entry deleted successfully!");
                                await loadLogs();
                                await loadPrediction();
                                await loadProfile();
                                await loadWeightChart();
                            } catch (error) {
                                showAlert(error.message);
                                deleteButton.disabled = false;
                            }
                        });

                        li.appendChild(details);
                        li.appendChild(deleteButton);
                        weightListEl.appendChild(li);
                    });
                }
            }
        } catch (error) {
            console.error("Logs loading error:", error);
        }
    }

    async function getMealRecommendations() {
        const button = document.getElementById("get-meal-recommendations");
        const status = document.getElementById("meal-status");
        const mealBox = document.getElementById("meal-plan-box");
        const calorieInput = document.getElementById("meal-target-calories");

        if (!button || !status || !mealBox || !calorieInput) return;

        const targetCalories = parseFloat(calorieInput.value);
        if (!targetCalories || targetCalories <= 0) {
            status.textContent = "Please enter valid target calories.";
            return;
        }

        button.disabled = true;
        status.textContent = "Generating recommendations...";
        mealBox.innerHTML = "";

        try {
            const res = await fetch("/api/recommendations/meals", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ target_calories: targetCalories })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Could not get recommendations.");

            const sections = data.meal_sections;
            if (!sections) throw new Error("Meal sections not found.");

            const categories = [
                { key: "breakfast", title: "Breakfast", icon: "🌅" },
                { key: "lunch", title: "Lunch", icon: "☀️" },
                { key: "dinner", title: "Dinner", icon: "🌙" }
            ];

            categories.forEach(category => {
                const meals = sections[category.key] || [];
                const section = document.createElement("div");
                section.className = "meal-section";

                const heading = document.createElement("h3");
                heading.textContent = `${category.icon} ${category.title}`;
                section.appendChild(heading);

                if (meals.length === 0) {
                    const empty = document.createElement("p");
                    empty.textContent = "No meals available.";
                    section.appendChild(empty);
                } else {
                    meals.forEach((meal, index) => {
                        const item = document.createElement("div");
                        item.className = "log-item";

                        const name = document.createElement("span");
                        name.textContent = `${index + 1}. ${meal.meal_name}`;

                        const calories = document.createElement("strong");
                        calories.textContent = `${meal.meal_calories} kcal`;

                        item.appendChild(name);
                        item.appendChild(calories);
                        section.appendChild(item);

                        const score = document.createElement("small");
                        score.textContent = `AI Score: ${meal.score}%`;
                        section.appendChild(score);
                    });
                }

                mealBox.appendChild(section);
            });

            status.textContent = "Recommendations generated successfully!";
        } catch (error) {
            console.error("Meal recommendation error:", error);
            status.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    }

    async function loadWeeklyWorkouts() {
        const mount = document.getElementById("workout-checklist-mount");
        if (!mount) return;

        mount.textContent = "Loading weekly workouts...";

        try {
            const res = await fetch("/api/workout/weekly");
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Could not load workouts.");

            mount.innerHTML = "";
            const workouts = data.workouts || [];

            if (workouts.length === 0) {
                mount.textContent = "No workouts available.";
                await loadCalorieSummary();
                return;
            }

            const days = {};
            workouts.forEach(workout => {
                if (!days[workout.day_name]) {
                    days[workout.day_name] = [];
                }
                days[workout.day_name].push(workout);
            });

            const dayKeys = Object.keys(days);
            const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });
            let activeDay = dayKeys.find(d => d.toLowerCase() === todayName.toLowerCase()) || dayKeys[0];

            const tabsContainer = document.createElement("div");
            tabsContainer.className = "day-tabs";

            const listContainer = document.createElement("div");
            listContainer.className = "workout-list";

            function renderDayWorkouts(dayName) {
                listContainer.innerHTML = "";
                const dayWorkouts = days[dayName] || [];

                dayWorkouts.forEach(workout => {
                    const item = document.createElement("div");
                    item.className = "workout-item";

                    const details = document.createElement("div");
                    details.className = "workout-details";

                    const name = document.createElement("strong");
                    name.textContent = workout.exercise_name;
                    details.appendChild(name);

                    const info = document.createElement("p");
                    const durationText = workout.sets
                        ? `${workout.sets} sets × ${workout.reps} reps`
                        : `${workout.duration_minutes} min`;
                    info.textContent = `${durationText} · ~${Math.round(workout.estimated_calories)} kcal`;
                    details.appendChild(info);

                    item.appendChild(details);

                    if (workout.exercise_name === "Rest and Recovery") {
                        const rest = document.createElement("span");
                        rest.className = "rest-day";
                        rest.textContent = "Rest Day";
                        item.appendChild(rest);
                    } else {
                        const checkbox = document.createElement("input");
                        checkbox.type = "checkbox";
                        checkbox.className = "workout-checkbox";
                        checkbox.checked = Boolean(workout.completed);

                        if (checkbox.checked) {
                            item.classList.add("completed");
                        }

                        checkbox.addEventListener("change", async function () {
                            const newStatus = checkbox.checked;
                            checkbox.disabled = true;

                            try {
                                const completeRes = await fetch("/api/workout/complete", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                        workout_id: workout.id,
                                        completed: newStatus
                                    })
                                });
                                const result = await completeRes.json();
                                if (!completeRes.ok) {
                                    throw new Error(result.message || "Could not update workout.");
                                }

                                checkbox.checked = Boolean(result.workout.completed);
                                workout.completed = result.workout.completed;

                                if (workout.completed) {
                                    item.classList.add("completed");
                                    showAlert("Workout marked as completed!");
                                } else {
                                    item.classList.remove("completed");
                                    showAlert("Workout marked as incomplete!");
                                }

                                await loadCalorieSummary();
                                await loadLogs();
                            } catch (error) {
                                checkbox.checked = !newStatus;
                                item.classList.toggle("completed", checkbox.checked);
                                showAlert(error.message);
                            } finally {
                                checkbox.disabled = false;
                            }
                        });

                        item.appendChild(checkbox);
                    }

                    listContainer.appendChild(item);
                });
            }

            dayKeys.forEach(day => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "day-tab" + (day === activeDay ? " active" : "");
                btn.textContent = day.slice(0, 3);

                btn.addEventListener("click", function () {
                    activeDay = day;
                    tabsContainer.querySelectorAll(".day-tab").forEach(b => b.classList.remove("active"));
                    btn.classList.add("active");
                    renderDayWorkouts(activeDay);
                });

                tabsContainer.appendChild(btn);
            });

            mount.appendChild(tabsContainer);
            mount.appendChild(listContainer);
            renderDayWorkouts(activeDay);

            await loadCalorieSummary();
        } catch (error) {
            mount.textContent = error.message;
            showAlert(error.message);
        }
    }

    async function loadPrediction() {
        try {
            const res = await fetch("/api/predict/timeline");
            if (!res.ok) return;
            const data = await res.json();
            const predictionBox = document.getElementById("prediction-box");
            if (predictionBox && data.message) {
                predictionBox.textContent = data.message;
            }
        } catch (error) {
            console.log("Weight timeline could not load.");
        }
    }

    const weightForm = document.getElementById("weight-form");
    if (weightForm) {
        weightForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const weightInput = document.getElementById("new-weight-input");
            const weightVal = parseFloat(weightInput.value);

            if (!weightVal || weightVal <= 0) {
                showAlert("Please enter a valid weight.");
                return;
            }

            try {
                const res = await fetch("/api/weight", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ weight_kg: weightVal })
                });
                const data = await res.json();

                if (res.ok) {
                    weightInput.value = "";
                    await loadProfile();
                    await loadLogs();
                    await loadPrediction();
                    await loadWeightChart();
                    showAlert("Weight saved successfully!");
                } else {
                    showAlert(data.message || "Could not log weight.");
                }
            } catch (error) {
                showAlert("Something went wrong while saving weight.");
            }
        });
    }

    const foodUploadForm = document.getElementById("food-upload-form");
    if (foodUploadForm) {
        foodUploadForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const statusEl = document.getElementById("food-upload-status");
            if (!statusEl) return;

            const formData = new FormData(foodUploadForm);
            statusEl.textContent = "Analyzing food images...";

            try {
                const res = await fetch("/api/food/log", {
                    method: "POST",
                    body: formData
                });
                const data = await res.json();

                if (res.ok) {
                    statusEl.textContent = "Logged: " + data.food_name + " (" + data.calories + " kcal)";
                    foodUploadForm.reset();
                    await loadLogs();
                    await loadCalorieSummary();
                } else {
                    statusEl.textContent = data.message || "Recognition failed.";
                }
            } catch (error) {
                statusEl.textContent = "Food upload could not be completed.";
            }
        });
    }

    const stepsForm = document.getElementById("steps-form");
    if (stepsForm) {
        stepsForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const stepsInput = document.getElementById("steps-input");
            const stepsVal = parseInt(stepsInput.value, 10);

            if (isNaN(stepsVal) || stepsVal < 0) {
                showAlert("Please enter a valid number of steps.");
                return;
            }

            try {
                const res = await fetch("/api/steps", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ steps: stepsVal })
                });
                const result = await res.json();

                if (!res.ok) {
                    showAlert(result.message || "Steps could not be saved.");
                    return;
                }

                showAlert("Steps saved successfully!");
                stepsInput.value = "";
                await loadCalorieSummary();
            } catch (error) {
                console.error("Steps error:", error);
                showAlert("Something went wrong while saving steps.");
            }
        });
    }

    loadProfile();
    loadLogs();
    loadPrediction();
    loadWeightChart();
    loadWeeklyWorkouts();

    const mealButton = document.getElementById("get-meal-recommendations");
    if (mealButton) {
        mealButton.addEventListener("click", getMealRecommendations);
    }
});
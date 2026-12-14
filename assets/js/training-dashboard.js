(function () {
  const baseTemplates = {
    walk: {
      label: "Light walk",
      exercises: [{ name: "Walk", mode: "cardio" }],
    },
    stretch: {
      label: "Stretch",
      exercises: [{ name: "Mobility / Stretching", mode: "mobility" }],
    },
    run: {
      label: "Run",
      exercises: [{ name: "Run", mode: "cardio" }],
    },
    bike: {
      label: "Bike",
      exercises: [{ name: "Cycling", mode: "cardio" }],
    },
    swim: {
      label: "Swim",
      exercises: [{ name: "Swimming", mode: "cardio" }],
    },
    legs: {
      label: "Legs · Squat focus",
      exercises: [
        { name: "ATG Back Squat", mode: "strength", role: "compound" },
        {
          name: "Dumbbell Lunge",
          mode: "strength",
          sets: 2,
          reps: 10,
          note: "Each leg",
        },
        { name: "Leg Extension · Quads", mode: "strength" },
        { name: "Leg Curl · Hamstrings", mode: "strength" },
        {
          name: "Hip Adductor + Abductor · Machine",
          mode: "strength",
          sets: 4,
          reps: 12,
          note: "Sets 1–2 inward (adduction); sets 3–4 outward (abduction). Use the seated machines.",
        },
        { name: "Calf Raise", mode: "strength" },
      ],
    },
    chest_triceps: {
      label: "Bench · Chest · Triceps",
      exercises: [
        { name: "Bench Press", mode: "strength", role: "compound" },
        { name: "Incline Dumbbell Press", mode: "strength" },
        { name: "Seated Pec Fly · Machine", mode: "strength" },
        { name: "Triceps Pushdown", mode: "strength" },
        {
          name: "Seated Dumbbell Overhead Triceps Extension",
          mode: "strength",
        },
        { name: "Dumbbell Pullover", mode: "strength" },
      ],
    },
    shoulders_forearms: {
      label: "Shoulders · Forearms",
      exercises: [
        {
          name: "Standing Barbell Overhead Press",
          mode: "strength",
          role: "compound",
        },
        { name: "Lateral Raise · Machine", mode: "strength" },
        { name: "Cable Upright Row", mode: "strength" },
        { name: "Cable Face Pull", mode: "strength" },
        { name: "Reverse Cable Curl", mode: "strength" },
        { name: "Hammer Curl", mode: "strength", sets: 2 },
        { name: "Wrist Curl", mode: "strength", sets: 2 },
      ],
    },
    deadlift: {
      label: "Deadlift · Back · Grip",
      exercises: [
        { name: "Deadlift", mode: "strength", role: "compound" },
        { name: "Lat Pulldown", mode: "strength" },
        { name: "Seated Cable Row / Machine Row", mode: "strength", sets: 2 },
        { name: "Dumbbell Row", mode: "strength", sets: 2 },
        { name: "Weighted Back Extension · Hyperextension", mode: "strength" },
        { name: "Shrug · Optional", mode: "strength", sets: 3, reps: 10 },
      ],
    },
    rest: {
      label: "Rest · Recovery",
      exercises: [{ name: "Recovery / Mobility", mode: "recovery" }],
    },
    custom: {
      label: "Custom session",
      exercises: [{ name: "Exercise", mode: "strength" }],
    },
  };

  const baseWeeklySchedule = [
    { morning: "run", evening: "rest" },
    { morning: "walk", evening: "legs" },
    { morning: "walk", evening: "chest_triceps" },
    { morning: "run", evening: "shoulders_forearms" },
    { morning: "walk", evening: "bike" },
    { morning: "walk", evening: "deadlift" },
    { morning: "run", evening: "bike" },
  ];

  // Morning supports mobility, recovery, and aerobic work only. Strength
  // templates are available exclusively in the evening session picker.
  const baseTemplatesByPeriod = {
    morning: ["walk", "stretch", "run", "bike", "swim", "rest"],
    evening: [
      "legs",
      "chest_triceps",
      "shoulders_forearms",
      "run",
      "bike",
      "swim",
      "deadlift",
      "rest",
      "custom",
    ],
  };

  const modeFields = {
    stairs: [
      { key: "duration", label: "Duration", placeholder: "min", step: "0.1" },
      { key: "steps", label: "Steps", placeholder: "steps", step: "1" },
    ],
    strength: [
      { key: "weight", label: "Weight", placeholder: "lb", step: "0.1" },
      { key: "reps", label: "Reps", placeholder: "reps", step: "1" },
    ],
    cardio: [
      { key: "duration", label: "Duration", placeholder: "min", step: "1" },
      { key: "distance", label: "Distance", placeholder: "km", step: "0.1" },
    ],
    mobility: [
      { key: "duration", label: "Duration", placeholder: "min", step: "1" },
      { key: "rounds", label: "Rounds", placeholder: "rounds", step: "1" },
    ],
    recovery: [
      { key: "duration", label: "Duration", placeholder: "min", step: "1" },
      { key: "quality", label: "Quality", placeholder: "1–5", step: "1" },
    ],
  };

  const programWeeks = {
    0: {
      kicker: "WEEK 0 · RPE 5",
      title: "Deload and absorb the block",
      copy: "Light warm-up: bar × 10, 30% × 5, 40% × 3; then 3 × 5 at 50–55%. Keep the three accessory sets light and arrive fresh for the next wave.",
      compound: { sets: 6, reps: [10, 5, 3, 5, 5, 5] },
      accessory: { sets: 3, reps: [10, 10, 10] },
    },
    1: {
      kicker: "WEEK 1 · RPE 6",
      title: "Technique and repeatability",
      copy: "Warm up: bar × 10, 30% × 5, 40% × 3, then three ascending singles. After the top single, complete 3 × 5 at about 70%—four good reps still available.",
      compound: { sets: 9, reps: [10, 5, 3, 1, 1, 1, 5, 5, 5] },
      accessory: { sets: 3, reps: [10, 10, 10] },
    },
    2: {
      kicker: "WEEK 2 · RPE 7",
      title: "Add load without changing the lift",
      copy: "Warm up: bar × 10, 30% × 5, 40% × 3, then three ascending singles. After the top single, complete 3 × 5 at about 72.5%.",
      compound: { sets: 9, reps: [10, 5, 3, 1, 1, 1, 5, 5, 5] },
      accessory: { sets: 3, reps: [10, 10, 10] },
    },
    3: {
      kicker: "WEEK 3 · RPE 8",
      title: "Strength and specificity",
      copy: "Warm up: bar × 10, 30% × 5, 40% × 3, then three ascending singles. After the top single, complete 3 × 5 at about 75%.",
      compound: { sets: 9, reps: [10, 5, 3, 1, 1, 1, 5, 5, 5] },
      accessory: { sets: 3, reps: [10, 10, 10] },
    },
    4: {
      kicker: "WEEK 4 · RPE 9–10",
      title: "Peak and test",
      copy: "Use the seven-step warm-up ladder for the compound lift. After the top single or PR attempt, complete 3 × 5 at about 70% if form is stable. Keep all three accessory sets light and stop if technique changes.",
      compound: { sets: 10, reps: [10, 5, 3, 1, 1, 1, 1, 5, 5, 5] },
      accessory: { sets: 3, reps: [10, 10, 10] },
    },
  };

  // Calendar targets from the public September–December roadmap. These are
  // editable suggestions, not a command to force a lift on a bad day.
  const compoundTargetsByWeek = [
    { squat: 50, bench: 35, overhead: 22.5, deadlift: 70 },
    { squat: 60, bench: 42.5, overhead: 27.5, deadlift: 80 },
    { squat: 67.5, bench: 47.5, overhead: 30, deadlift: 90 },
    { squat: 77.5, bench: 55, overhead: 35, deadlift: 105 },
    { squat: 100, bench: 70, overhead: 45, deadlift: 135 },
    { squat: 55, bench: 37.5, overhead: 25, deadlift: 75 },
    { squat: 65, bench: 45, overhead: 30, deadlift: 85 },
    { squat: 75, bench: 50, overhead: 35, deadlift: 95 },
    { squat: 85, bench: 57.5, overhead: 40, deadlift: 110 },
    { squat: 110, bench: 75, overhead: 50, deadlift: 142.5 },
    { squat: 60, bench: 40, overhead: 27.5, deadlift: 77.5 },
    { squat: 72.5, bench: 47.5, overhead: 32.5, deadlift: 90 },
    { squat: 80, bench: 55, overhead: 37.5, deadlift: 100 },
    { squat: 92.5, bench: 62.5, overhead: 42.5, deadlift: 115 },
    { squat: 120, bench: 80, overhead: 55, deadlift: 150 },
    { squat: 65, bench: 45, overhead: 30, deadlift: 82.5 },
  ];

  const compoundTargetKeyByTemplate = {
    legs: "squat",
    chest_triceps: "bench",
    shoulders_forearms: "overhead",
    deadlift: "deadlift",
  };

  function roundToPlates(weight) {
    return Math.round(weight / 2.5) * 2.5;
  }

  const runningPlanByWeek = {
    0: {
      summary:
        "Wed easy 25 min · Sat easy 25–30 min · Sun easy long 35–40 min. Test 5 km only if your legs are recovered.",
      easy: "Deload easy run · 25–40 min, fully conversational.",
      fartlek: "Not scheduled in deload. Choose an easy run instead.",
      intervals: "Not scheduled in deload. Choose an easy run instead.",
      tempo: "Not scheduled in deload. Choose an easy run instead.",
      threshold: "Not scheduled in deload. Choose an easy run instead.",
      long: "Deload long run · 35–40 min, fully conversational.",
      benchmark:
        "5 km benchmark only if legs feel recovered; otherwise move it to the following Sunday.",
    },
    1: {
      summary:
        "Wed fartlek 8 × 1 min quick / 90 s easy · Sat tempo 2 × 8 min / 3 min easy · Sun long 45 min.",
      easy: "Easy recovery run · 25–35 min, conversational.",
      fartlek: "8 × 1 min quick with 90 s easy jog or walk between efforts.",
      intervals:
        "Use the scheduled fartlek this week; keep any intervals short and controlled.",
      tempo: "2 × 8 min steady tempo with 3 min easy between blocks.",
      threshold:
        "Use the scheduled tempo this week; threshold work begins in Week 3.",
      long: "Easy long run · 45 min, conversational throughout.",
      benchmark: "No 5 km test this week—save it for a deload week.",
    },
    2: {
      summary:
        "Wed 6 × 2 min at 5 km effort / 2 min easy · Sat continuous tempo 20 min · Sun long 50 min.",
      easy: "Easy recovery run · 25–35 min, conversational.",
      fartlek: "Optional alternative: 8 × 1 min quick with 90 s easy.",
      intervals:
        "6 × 2 min at current 5 km effort with 2 min easy jog between reps.",
      tempo: "Continuous tempo · 20 min steady and controlled.",
      threshold:
        "Use the scheduled tempo this week; threshold work begins in Week 3.",
      long: "Easy long run · 50 min, conversational throughout.",
      benchmark: "No 5 km test this week—save it for a deload week.",
    },
    3: {
      summary:
        "Wed 5 × 3 min at 5 km effort / 2 min jog · Sat threshold 3 × 8 min / 2 min easy · Sun long 55 min.",
      easy: "Easy recovery run · 25–35 min, conversational.",
      fartlek: "Optional alternative: 6–8 × 1 min quick with 90 s easy.",
      intervals:
        "5 × 3 min at current 5 km effort with 2 min easy jog between reps.",
      tempo: "Optional alternative: 20 min steady tempo, not a race.",
      threshold:
        "3 × 8 min at threshold effort with 2 min easy between blocks.",
      long: "Easy long run · 55 min, conversational throughout.",
      benchmark: "No 5 km test this week—save it for a deload week.",
    },
    4: {
      summary:
        "Wed 6 × 1 min quick / 90 s easy · Sat controlled tempo 15 min · Sun easy long 40–45 min.",
      easy: "Easy recovery run · 20–30 min, conversational.",
      fartlek: "6 × 1 min quick with 90 s easy jog or walk between efforts.",
      intervals:
        "Keep it short: 6 × 1 min quick with 90 s easy; do not chase fatigue.",
      tempo:
        "Controlled tempo · 15 min. Finish feeling like you could do more.",
      threshold:
        "Use the shorter tempo this peak week instead of threshold work.",
      long: "Easy long run · 40–45 min, conversational throughout.",
      benchmark: "No 5 km test this week—protect the peak lifts.",
    },
  };

  function easternCalendarDate(value = new Date()) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const part = (type) => parts.find((item) => item.type === type)?.value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  }

  function repairUtcSessionDates(sessions) {
    return sessions.map((session) => {
      const localDate = easternCalendarDate(session.created_at);
      const utcDate = session.created_at?.slice(0, 10);
      return localDate &&
        utcDate &&
        session.date === utcDate &&
        localDate !== utcDate
        ? { ...session, date: localDate }
        : session;
    });
  }

  function safeRead(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(value)) return [];
      const repaired = repairUtcSessionDates(value);
      if (JSON.stringify(repaired) !== JSON.stringify(value))
        localStorage.setItem(key, JSON.stringify(repaired));
      return repaired;
    } catch {
      return [];
    }
  }

  function safeWrite(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function numberValue(input) {
    const value = Number(input?.value);
    return Number.isFinite(value) && input.value !== "" ? value : null;
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(`${value}T12:00:00`));
  }

  function initDashboard() {
    const root = document.getElementById("training-dashboard");
    if (!root || !root.dataset.userId || root.dataset.initialized === "true")
      return;
    root.dataset.initialized = "true";

    const profile = root.trainingProfile || {};
    const beginner = profile.plan === "beginner-machines";
    const templates = structuredClone(baseTemplates);
    const weeklySchedule = structuredClone(baseWeeklySchedule);
    const templatesByPeriod = structuredClone(baseTemplatesByPeriod);
    if (beginner) {
      root.classList.add("training-beginner-dashboard");
      const lift = (name, extra = {}) => ({
        name,
        mode: "strength",
        sets: 3,
        reps: 10,
        ...extra,
      });
      const walk = {
        name: "Post-lift walk",
        mode: "cardio",
        duration: 10,
        sets: 1,
      };
      const stairReference = profile.stairs_baseline;
      const stairs = {
        name: "Stair Machine",
        mode: "stairs",
        duration: stairReference?.duration_minutes ?? 10,
        sets: 1,
        runDescription: stairReference
          ? `Recent reference: ${stairReference.duration_minutes} min, ${stairReference.steps} steps, machine speed ${stairReference.speed}. Use a comfortable pace; machine speed scales vary.`
          : "Comfortable stairs after strength. Record minutes and steps; put the machine speed in the note.",
        recordedNote: stairReference
          ? `Machine speed: ${stairReference.speed} (adjust as needed)`
          : "",
      };
      templates.legs = {
        label: "Legs",
        exercises: [
          lift("Leg Press", {
            sets: 4,
            warmupFirst: true,
            baselineKey: "leg_press",
          }),
          lift("Leg Extension"),
          lift("Dumbbell Romanian Deadlift", {
            baselineKey: "romanian_deadlift",
            note: "Weight per dumbbell / per hand. Controlled hip hinge.",
          }),
          lift("Lying Leg Curl · Hamstrings", {
            note: "Choose a lying-curl load separately from the seated-curl reference.",
          }),
          lift("Glute Kickback", { note: "10–12 reps each side." }),
          lift("Hip Adductor + Abductor", {
            sets: 4,
            baselineKey: "hip_adductor",
            note: "Sets 1–2: inward / adduction. Sets 3–4: outward / abduction; select that load separately.",
          }),
          lift("Calf Raise · Machine"),
        ],
      };
      templates.chest_triceps = {
        label: "Chest · Triceps",
        exercises: [
          lift("Machine Chest Press"),
          lift("Pec Fly · Machine"),
          lift("Cable Triceps Pushdown"),
          lift("Dumbbell Pullover"),
          {
            ...walk,
            name: "Incline Walk",
            duration: 15,
            runDescription:
              "Comfortable incline walk after chest. No stairs today.",
          },
        ],
      };
      templates.deadlift = {
        label: "Back",
        exercises: [
          lift("Deadlift", {
            sets: 4,
            warmupFirst: true,
            emptyBarWarmup: true,
            note: "First set: empty bar and technique practice. Then 3 × 10–12 at a manageable load; no max attempt.",
          }),
          lift("Lat Pulldown"),
          lift("Seated Row · Machine"),
          lift("Dumbbell Row", {
            note: "Weight per dumbbell; 10–12 reps each side.",
          }),
          lift("Hyperextension", {
            note: "Start with body weight; add load only with controlled technique.",
          }),
          stairs,
        ],
      };
      templates.shoulders_forearms = {
        label: "Shoulders · Arms",
        exercises: [
          lift("Machine Shoulder Press"),
          lift("Lateral Raise · Machine"),
          lift("Cable Upright Row"),
          lift("Cable Face Pull"),
          lift("Dumbbell Biceps Curl", {
            note: "Weight per dumbbell / per hand.",
          }),
          lift("Hammer Curl", {
            note: "Weight per dumbbell / per hand; select a comfortable load.",
          }),
          lift("Wrist Curl"),
          stairs,
          {
            ...walk,
            name: "Normal Walk",
            runDescription:
              "Easy flat walk after shoulders and stairs; shorten if tired.",
          },
        ],
      };
      templates.core = {
        label: "Core",
        exercises: [
          lift("Machine Abdominal Crunch"),
          lift("Chair Leg Raise / Lying Leg Raise", {
            note: "Use the chair if controlled; otherwise lying leg raises. Body weight is fine.",
          }),
          lift("Russian Twist", {
            note: "10–12 controlled reps each side. Begin unweighted; avoid forcing the lower back.",
          }),
          stairs,
          {
            ...walk,
            name: "Incline Walk",
            duration: 15,
            runDescription:
              "Comfortable incline walk; adjust duration after stairs.",
          },
        ],
      };
      templates.stairs = {
        label: "Stairs",
        exercises: [stairs],
      };
      const baselineKeys = {
        "Leg Extension": "leg_extension",
        "Glute Kickback": "glute_kickback",
        "Lat Pulldown": "lat_pulldown",
        "Machine Shoulder Press": "shoulder_press",
        "Lateral Raise · Machine": "lateral_raise",
        "Cable Upright Row": "upright_row",
        "Cable Face Pull": "face_pull",
        "Dumbbell Biceps Curl": "biceps_curl",
      };
      for (const template of Object.values(templates)) {
        for (const exercise of template.exercises) {
          const entry =
            profile.exercise_baselines?.[
              exercise.baselineKey || baselineKeys[exercise.name]
            ];
          if (entry) {
            const kg =
              entry.unit === "lb" ? entry.weight * 0.45359237 : entry.weight;
            exercise.weights = Array(exercise.sets || 3).fill(kg);
            if (exercise.warmupFirst)
              exercise.weights[0] = Math.round(kg * 0.5 * 10) / 10;
            if (exercise.name === "Hip Adductor + Abductor")
              exercise.weights = [kg, kg, undefined, undefined];
          }
        }
      }
      weeklySchedule.splice(
        0,
        7,
        { morning: "core", evening: "rest" },
        { morning: "walk", evening: "legs" },
        { morning: "walk", evening: "chest_triceps" },
        { morning: "walk", evening: "rest" },
        { morning: "walk", evening: "deadlift" },
        { morning: "walk", evening: "shoulders_forearms" },
        { morning: "rest", evening: "rest" },
      );
      templatesByPeriod.morning = [
        "legs",
        "chest_triceps",
        "deadlift",
        "shoulders_forearms",
        "core",
      ];
      templatesByPeriod.evening = [...templatesByPeriod.morning];
      root.querySelector("h1").textContent = profile.name
        ? `${profile.name}’s training`
        : "Your training";
      root.querySelector("#training-body-weight").dataset.defaultKg = String(
        profile.body_weight_kg || 82,
      );
      root.querySelector("#training-cycle-week").closest("label").hidden = true;
      root
        .querySelector("#training-cycle-week")
        .closest("label").style.display = "none";
      root.querySelector("#training-period").closest("label").style.display =
        "none";
      root.querySelector("#training-plan").placeholder =
        "Controlled reps, comfortable loads, and a steady finish.";
      root.querySelector(
        ".training-dashboard-week-plan .training-panel-heading > p",
      ).textContent = "Your five workouts, recovery days, and cardio finish.";
      root.querySelector(
        "#training-warmup-complete",
      ).nextElementSibling.innerHTML =
        "<strong>Warm-up completed</strong>Gentle movement and joint preparation, then the first exercise’s light warm-up set. Sunday core is planned around noon.";
    }

    const storageKey = root.dataset.storageKey;
    const draftStorageKey = `${storageKey}-draft`;
    const form = root.querySelector("#training-session-form");
    const cycleWeekSelect = root.querySelector("#training-cycle-week");
    const periodSelect = root.querySelector("#training-period");
    const templateSelect = root.querySelector("#training-template");
    const weightUnitSelect = root.querySelector("#training-weight-unit");
    const bodyWeightInput = root.querySelector("#training-body-weight");
    const runTypeField = root.querySelector("#training-run-type-field");
    const runTypeSelect = root.querySelector("#training-run-type");
    const exerciseContainer = root.querySelector("#training-exercises");
    const extraExerciseModeSelect = root.querySelector(
      "#training-extra-exercise-mode",
    );
    const addExerciseButton = root.querySelector("#training-add-exercise");
    const historyContainer = root.querySelector("#training-history");
    const saveStatus = root.querySelector("#training-save-status");
    const draftStatus = root.querySelector("#training-draft-status");
    const weekStrength = root.querySelector("#training-week-strength");
    const weekRunning = root.querySelector("#training-week-running");
    const weekSchedule = root.querySelector("#training-week-schedule");
    const showAllButton = root.querySelector("#training-show-all");
    const editingSessionId = new URLSearchParams(window.location.search).get(
      "edit",
    );
    let weightUnit = weightUnitSelect.value || "lb";
    let showingAllSessions = false;
    let sessionDateForContext = new Date();
    let editSessionLoaded = false;
    let draftTimer;
    let restoringDraft = false;

    const kilogramsPerPound = 0.45359237;
    const roundWeight = (value) => Math.round(value * 10) / 10;
    const toKilograms = (value, unit) =>
      unit === "lb" ? value * kilogramsPerPound : value;
    const fromKilograms = (value, unit) =>
      unit === "lb" ? value / kilogramsPerPound : value;
    const displayWeight = (value) =>
      Number.isFinite(value) ? `${roundWeight(value)}` : "";

    function fieldsForMode(mode) {
      return modeFields[mode].map((field) =>
        field.key === "weight"
          ? {
              ...field,
              label: `Weight (${weightUnit})`,
              placeholder: weightUnit,
              step: "0.1",
            }
          : field,
      );
    }

    function setWeightUnit(nextUnit, convertExisting = true) {
      const previousUnit = weightUnit;
      weightUnit = nextUnit;
      if (convertExisting && previousUnit !== nextUnit) {
        root
          .querySelectorAll(
            '.training-exercise-card[data-mode="strength"] [data-field="weight"]',
          )
          .forEach((input) => {
            const value = numberValue(input);
            if (value !== null)
              input.value = displayWeight(
                fromKilograms(toKilograms(value, previousUnit), nextUnit),
              );
            input.placeholder = nextUnit;
          });
      }
      root.querySelectorAll(".training-set-labels").forEach((labels) => {
        if (
          labels.closest(".training-exercise-card")?.dataset.mode !== "strength"
        )
          return;
        const weightLabel = labels.children[1];
        if (weightLabel) weightLabel.textContent = `Weight (${nextUnit})`;
      });
    }

    function populateTemplateOptions(period, selectedTemplate) {
      const availableTemplates = templatesByPeriod[period];
      templateSelect.replaceChildren();
      availableTemplates.forEach((value) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = templates[value].label;
        templateSelect.appendChild(option);
      });
      templateSelect.value = availableTemplates.includes(selectedTemplate)
        ? selectedTemplate
        : availableTemplates[0];
    }

    const today = new Date();
    const planStart = new Date("2026-09-21T12:00:00");
    const elapsedWeeks = Math.floor(
      (today.getTime() - planStart.getTime()) / 604800000,
    );
    const cycleSequence = ["0", "1", "2", "3", "4"];
    const programWeekIndex = Math.max(0, elapsedWeeks);
    cycleWeekSelect.value =
      elapsedWeeks < 0
        ? "4"
        : cycleSequence[elapsedWeeks % cycleSequence.length];
    periodSelect.value = today.getHours() < 14 ? "morning" : "evening";
    populateTemplateOptions(
      periodSelect.value,
      weeklySchedule[today.getDay()][periodSelect.value],
    );
    root.querySelector("#training-date").textContent = new Intl.DateTimeFormat(
      "en-US",
      { weekday: "long", month: "long", day: "numeric" },
    ).format(today);
    let bodyWeightTouched = false;
    bodyWeightInput.addEventListener("input", () => {
      bodyWeightTouched = true;
    });
    function latestBodyWeight() {
      const latest = safeRead(storageKey)
        .filter(
          (session) =>
            Number(session.body_weight) > 0 &&
            (beginner || session.date >= "2026-12-14"),
        )
        .sort(
          (a, b) =>
            String(b.date).localeCompare(String(a.date)) ||
            String(b.created_at || "").localeCompare(
              String(a.created_at || ""),
            ),
        )[0];
      return latest
        ? toKilograms(
            Number(latest.body_weight),
            latest.body_weight_unit || latest.weight_unit || "kg",
          )
        : beginner
          ? Number(bodyWeightInput.dataset.defaultKg || 74)
          : 78;
    }
    bodyWeightInput.value = displayWeight(latestBodyWeight());
    const todayInNewYork = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(today);
    const todaysLegPlan = !beginner && todayInNewYork === "2026-12-14";
    if (todaysLegPlan && !editingSessionId) {
      periodSelect.value = "evening";
      populateTemplateOptions("evening", "legs");
    }

    function createSetRow(setNumber, fields, data = {}, options = {}) {
      const row = document.createElement("div");
      row.className = "training-set-row";
      const firstField = options.emptyBar
        ? '<span class="training-empty-bar">Empty bar</span>'
        : `<label><span class="sr-only">${fields[0].label}</span><input data-field="${fields[0].key}" type="number" min="0" step="${fields[0].step}" inputmode="decimal" placeholder="${fields[0].placeholder}" value="${data[fields[0].key] ?? ""}"></label>`;
      row.innerHTML = `
        <span class="training-set-number">${setNumber}</span>
        ${firstField}
        <label><span class="sr-only">${fields[1].label}</span><input data-field="${fields[1].key}" type="number" min="0" step="${fields[1].step}" inputmode="decimal" placeholder="${fields[1].placeholder}" value="${data[fields[1].key] ?? ""}"></label>
        <label><span class="sr-only">RPE</span><input data-field="rpe" type="number" min="1" max="10" step="0.5" inputmode="decimal" placeholder="RPE" value="${data.rpe ?? ""}"></label>
        <button class="training-remove-set" type="button" aria-label="Remove set"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`;
      row
        .querySelector(".training-remove-set")
        .addEventListener("click", () => {
          const group = row.parentElement;
          row.remove();
          [...group.querySelectorAll(".training-set-number")].forEach(
            (element, index) => (element.textContent = index + 1),
          );
        });
      return row;
    }

    function exercisePrescription(exercise) {
      if (exercise.todayPlan) return exercise.todayPlan;
      if (beginner && exercise.mode === "strength") {
        const sets = exercise.sets ?? 3;
        return {
          sets,
          reps: Array(sets).fill(exercise.reps ?? 10),
          weights: exercise.weights,
          description: `${exercise.warmupFirst ? "1 light warm-up set + 3 working sets" : `${sets} working sets`} · 10–12 reps · leave 2–3 good reps available. Rest 90–120 seconds. ${exercise.note || ""}`,
        };
      }
      const week = programWeeks[cycleWeekSelect.value];
      if (exercise.mode === "strength") {
        const baseScheme =
          exercise.role === "compound" ? week.compound : week.accessory;
        const scheme =
          exercise.role === "compound"
            ? baseScheme
            : {
                sets: exercise.sets ?? baseScheme.sets,
                reps: Array.from(
                  { length: exercise.sets ?? baseScheme.sets },
                  () => exercise.reps ?? baseScheme.reps[0],
                ),
              };
        const description =
          exercise.role === "compound"
            ? week.copy
            : cycleWeekSelect.value === "4"
              ? `${scheme.sets} light accessory sets · no failure before a PR attempt.`
              : cycleWeekSelect.value === "0"
                ? `${scheme.sets} easy accessory sets · recovery is the objective.`
                : `Accessory work · ${scheme.sets} sets of ${exercise.reps ?? "10–12"} · finish with 2–4 reps available.`;
        return {
          ...scheme,
          weights: exercise.weights,
          description: `${description}${exercise.note ? ` ${exercise.note}.` : ""}`,
        };
      }
      const cardioCopy = {
        1: "Base week · comfortable aerobic work or short controlled intervals.",
        2: "Build week · add a little duration or one interval.",
        3: "Quality week · the strongest aerobic stimulus of the block.",
        4: "Peak week · reduce duration by roughly 35–40%.",
        0: "Deload week · easy movement, recovery cycling, or the scheduled 5 km benchmark.",
      };
      const runPrescription =
        exercise.runType &&
        runningPlanByWeek[cycleWeekSelect.value][exercise.runType];
      return {
        sets: exercise.sets ?? 1,
        reps: [],
        description:
          exercise.runDescription ||
          runPrescription ||
          (exercise.mode === "cardio"
            ? cardioCopy[cycleWeekSelect.value]
            : "Keep this restorative and pain-free."),
      };
    }

    function createExercise(exercise) {
      const { name, mode = "strength", baseline } = exercise;
      const fields = fieldsForMode(mode);
      const recordedSets = Array.isArray(exercise.recordedSets)
        ? exercise.recordedSets
        : null;
      const prescription = recordedSets
        ? {
            sets: recordedSets.length,
            reps: recordedSets.map((set) => set.reps),
            weights: recordedSets.map((set) => set.weight),
            description:
              "Recorded session — edit any field, then save to update it.",
          }
        : exercisePrescription({ ...exercise, mode });
      const card = document.createElement("article");
      card.className = "training-exercise-card";
      card.dataset.exercise = name;
      card.dataset.mode = mode;
      card.dataset.role = exercise.role || "accessory";
      card.dataset.warmupFirst = String(
        Boolean(exercise.warmupFirst || exercise.warmup_first),
      );
      card.dataset.emptyBarWarmup = String(
        Boolean(exercise.emptyBarWarmup || exercise.empty_bar_warmup),
      );
      card.innerHTML = `
        <div class="training-exercise-heading">
          <div><span>EXERCISE</span><input class="training-exercise-name" value="${name}" aria-label="Exercise name"></div>
          <button class="training-add-set" type="button"><i class="fa-solid fa-plus" aria-hidden="true"></i> Set</button>
        </div>
        <p class="training-exercise-prescription">${prescription.description}${baseline ? ` <b>Baseline: ${baseline}.</b>` : ""}</p>
        <div class="training-set-labels" aria-hidden="true"><span>Set</span><span>${fields[0].label}</span><span>${fields[1].label}</span><span>RPE</span><span></span></div>
        <div class="training-set-list"></div>
        <label class="training-exercise-note"><span class="sr-only">Exercise note</span><textarea rows="2" aria-label="Exercise note" placeholder="Add a note about technique, pain, or progression…"></textarea></label>
        <p class="training-previous-exercise" hidden></p>`;
      const list = card.querySelector(".training-set-list");
      for (let index = 1; index <= prescription.sets; index += 1) {
        const sourceSet = recordedSets?.[index - 1];
        const data = sourceSet
          ? {
              ...sourceSet,
              weight:
                mode === "strength" && sourceSet.weight !== null
                  ? displayWeight(
                      fromKilograms(
                        toKilograms(
                          sourceSet.weight,
                          exercise.recordedWeightUnit || "kg",
                        ),
                        weightUnit,
                      ),
                    )
                  : sourceSet.weight,
            }
          : mode === "strength"
            ? {
                reps: prescription.reps[index - 1],
                weight:
                  prescription.weights?.[index - 1] === undefined
                    ? undefined
                    : displayWeight(
                        fromKilograms(
                          prescription.weights[index - 1],
                          weightUnit,
                        ),
                      ),
              }
            : {
                duration: exercise.duration,
                distance: exercise.distance,
                steps: exercise.steps,
                rpe: exercise.rpe,
              };
        list.appendChild(
          createSetRow(
            card.dataset.warmupFirst === "true"
              ? index === 1
                ? "W"
                : index - 1
              : index,
            fields,
            data,
            {
              emptyBar:
                mode === "strength" &&
                (exercise.role === "compound" ||
                  card.dataset.emptyBarWarmup === "true") &&
                index === 1,
            },
          ),
        );
      }
      card.querySelector(".training-add-set").addEventListener("click", () => {
        list.appendChild(createSetRow(list.children.length + 1, fields));
      });
      card.querySelector(".training-exercise-note textarea").value =
        exercise.recordedNote || "";
      renderPreviousExercise(card, name);
      return card;
    }

    function renderPreviousExercise(card, name) {
      const summary = card.querySelector(".training-previous-exercise");
      summary.textContent = "";
      summary.hidden = true;
      const normalizedName = normalizeExerciseName;
      const exerciseName = normalizedName(name);
      if (!exerciseName) return;
      const previous = previousExerciseSession(name);
      if (!previous) return;
      const exercise = previous.exercises.find(
        (item) => normalizedName(item.name) === exerciseName,
      );
      const unit = previous.weight_unit || "kg";
      const heading = document.createElement("strong");
      heading.textContent = `Last session · ${formatDate(previous.date)}`;
      summary.appendChild(document.createElement("br"));
      summary.appendChild(heading);
      (exercise.sets || []).forEach((set, index) => {
        const pieces = [];
        if (set.weight !== null && set.weight !== undefined)
          pieces.push(`${set.weight} ${unit}`);
        if (set.reps !== null && set.reps !== undefined)
          pieces.push(`${set.reps} reps`);
        if (set.duration !== null && set.duration !== undefined)
          pieces.push(`${set.duration} min`);
        if (set.distance !== null && set.distance !== undefined)
          pieces.push(`${set.distance} km`);
        if (set.rpe !== null && set.rpe !== undefined)
          pieces.push(`RPE ${set.rpe}`);
        const line = document.createElement("span");
        line.className = "training-previous-set";
        line.textContent = `Set ${index + 1} · ${pieces.join(" · ") || "recorded"}`;
        summary.appendChild(document.createElement("br"));
        summary.appendChild(line);
      });
      if (exercise.note) {
        const note = document.createElement("span");
        note.className = "training-previous-set";
        note.textContent = exercise.note;
        summary.appendChild(document.createElement("br"));
        summary.appendChild(note);
      }
      summary.hidden = false;
    }

    function normalizeExerciseName(value) {
      const normalized = String(value || "")
        .toLowerCase()
        .replace(/dumbell/g, "dumbbell")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
      // Old combined labels described alternatives; the owner confirmed
      // those records were lunges and the seated hip machines.
      if (normalized === "bulgarian split squat dumbbell lunge")
        return "dumbbell lunge";
      if (
        [
          "hip abductor adductor weighted glute bridge",
          "hip adductor abductor machine",
        ].includes(normalized)
      )
        return "hip adductor abductor machine";
      return normalized;
    }

    function previousExerciseSession(name) {
      const exerciseName = normalizeExerciseName(name);
      return safeRead(storageKey)
        .filter((session) => {
          if (String(session.id) === String(editingSessionId)) return false;
          const exercise = session.exercises?.find(
            (item) => normalizeExerciseName(item.name) === exerciseName,
          );
          return Boolean(exercise);
        })
        .sort(
          (a, b) =>
            new Date(b.updated_at || b.created_at).getTime() -
            new Date(a.updated_at || a.created_at).getTime(),
        )[0];
    }

    /* Historical loads are suggestions, never completed readings or RPE. */
    function accessoryWeights(exercise) {
      const previous = previousExerciseSession(exercise.name);
      if (!previous) return exercise;
      const last = previous.exercises.find(
        (item) =>
          normalizeExerciseName(item.name) ===
          normalizeExerciseName(exercise.name),
      );
      return {
        ...exercise,
        weights: (last.sets || []).map((set) =>
          set.weight == null
            ? undefined
            : toKilograms(Number(set.weight), previous.weight_unit || "kg"),
        ),
      };
    }

    function refreshPreviousExerciseSummaries() {
      exerciseContainer
        .querySelectorAll(".training-exercise-card")
        .forEach((card) =>
          renderPreviousExercise(
            card,
            card.querySelector(".training-exercise-name").value.trim(),
          ),
        );
    }

    function compoundWeightPlan(topWeight) {
      const cycleWeek = cycleWeekSelect.value;
      if (cycleWeek === "0") {
        return [
          undefined,
          roundToPlates(topWeight * 0.6),
          roundToPlates(topWeight * 0.8),
          topWeight,
          topWeight,
          topWeight,
        ];
      }
      if (cycleWeek === "4") {
        return [
          undefined,
          roundToPlates(topWeight * 0.5),
          roundToPlates(topWeight * 0.65),
          roundToPlates(topWeight * 0.75),
          roundToPlates(topWeight * 0.875),
          roundToPlates(topWeight * 0.95),
          topWeight,
          roundToPlates(topWeight * 0.7),
          roundToPlates(topWeight * 0.7),
          roundToPlates(topWeight * 0.7),
        ];
      }
      const backoffRatio = { 1: 0.7, 2: 0.725, 3: 0.75 }[cycleWeek];
      return [
        undefined,
        roundToPlates(topWeight * 0.3),
        roundToPlates(topWeight * 0.4),
        roundToPlates(topWeight * 0.5),
        roundToPlates(topWeight * 0.6),
        roundToPlates(topWeight * 0.7),
        roundToPlates(topWeight * backoffRatio),
        roundToPlates(topWeight * backoffRatio),
        roundToPlates(topWeight * backoffRatio),
      ];
    }

    function runSessionExercises(runType) {
      const week = cycleWeekSelect.value;
      const cardio = (name, sets, duration, rpe, runDescription, distance) => ({
        name,
        mode: "cardio",
        sets,
        duration,
        distance,
        rpe,
        runDescription,
      });
      const warmup = cardio(
        "Easy jog warm-up",
        1,
        10,
        3,
        "Easy jog plus a few drills before the quality work.",
      );
      const cooldown = cardio(
        "Easy jog cooldown",
        1,
        10,
        2,
        "Easy downshift; finish with the cooldown and stretch checklist.",
      );

      if (runType === "easy") {
        const duration = { 0: 25, 1: 30, 2: 30, 3: 30, 4: 25 }[week];
        return [
          cardio("Easy Run", 1, duration, 4, runningPlanByWeek[week].easy),
        ];
      }
      if (runType === "long") {
        const duration = { 0: 38, 1: 45, 2: 50, 3: 55, 4: 43 }[week];
        return [
          cardio("Long Easy Run", 1, duration, 4, runningPlanByWeek[week].long),
        ];
      }
      if (runType === "benchmark") {
        return [
          warmup,
          cardio(
            "5 km Benchmark",
            1,
            undefined,
            9,
            runningPlanByWeek[week].benchmark,
            5,
          ),
          cooldown,
        ];
      }
      if (runType === "fartlek") {
        const reps = week === "4" ? 6 : 8;
        return [
          warmup,
          cardio(
            "Quick Fartlek Rep",
            reps,
            1,
            7,
            runningPlanByWeek[week].fartlek,
          ),
          cardio(
            "Easy Recovery",
            reps,
            1.5,
            3,
            "Jog or walk easily between quick reps.",
          ),
          cooldown,
        ];
      }
      if (runType === "intervals") {
        const isWeek3 = week === "3";
        const reps = isWeek3 ? 5 : 6;
        const work = isWeek3 ? 3 : 2;
        return [
          warmup,
          cardio(
            "5 km-Effort Interval",
            reps,
            work,
            8,
            runningPlanByWeek[week].intervals,
          ),
          cardio(
            "Easy Jog Recovery",
            reps,
            2,
            3,
            "Easy jog between interval reps.",
          ),
          cooldown,
        ];
      }
      if (runType === "tempo") {
        const isWeek1 = week === "1";
        const duration = isWeek1 ? 8 : week === "4" ? 15 : 20;
        const sets = isWeek1 ? 2 : 1;
        return [
          warmup,
          cardio(
            "Tempo Block",
            sets,
            duration,
            7,
            runningPlanByWeek[week].tempo,
          ),
          ...(isWeek1
            ? [
                cardio(
                  "Easy Recovery",
                  2,
                  3,
                  3,
                  "Easy jog between tempo blocks.",
                ),
              ]
            : []),
          cooldown,
        ];
      }
      const sets = week === "3" ? 3 : 2;
      const duration = week === "3" ? 8 : 8;
      return [
        warmup,
        cardio(
          "Threshold Block",
          sets,
          duration,
          7.5,
          runningPlanByWeek[week].threshold,
        ),
        cardio(
          "Easy Recovery",
          sets,
          2,
          3,
          "Easy jog between threshold blocks.",
        ),
        cooldown,
      ];
    }

    function renderTemplate() {
      exerciseContainer.replaceChildren();
      const isRun = templateSelect.value === "run";
      runTypeField.hidden = !isRun;
      runTypeField.classList.toggle("is-visible", isRun);
      const exercises = isRun
        ? runSessionExercises(runTypeSelect.value)
        : templates[templateSelect.value].exercises;
      const targetKey = compoundTargetKeyByTemplate[templateSelect.value];
      const topWeight = targetKey
        ? compoundTargetsByWeek[
            Math.min(programWeekIndex, compoundTargetsByWeek.length - 1)
          ][targetKey]
        : undefined;
      const strengthExercises = beginner
        ? exercises.filter((exercise) => exercise.mode === "strength")
        : exercises;
      strengthExercises.forEach((exercise) => {
        let prescribedExercise =
          exercise.role === "compound" && topWeight
            ? { ...exercise, weights: compoundWeightPlan(topWeight) }
            : exercise;
        if (
          !beginner &&
          exercise.mode === "strength" &&
          exercise.role !== "compound"
        )
          prescribedExercise = accessoryWeights(exercise);
        if (
          todaysLegPlan &&
          templateSelect.value === "legs" &&
          exercise.role === "compound"
        ) {
          prescribedExercise = {
            ...exercise,
            todayPlan: {
              sets: 10,
              reps: [10, 5, 3, 1, 1, 1, 1, 5, 5, 5],
              weights: [
                undefined,
                95,
                135,
                165,
                185,
                205,
                225,
                185,
                185,
                185,
              ].map((value) =>
                value === undefined ? undefined : toKilograms(value, "lb"),
              ),
              description:
                "December 14 plan · bar × 10; 95 lb × 5; 135 lb × 3; singles at 165, 185, 205, then up to 225 lb; back-off 185 lb × 5 × 3. Top single is optional: reduce or stop if form or readiness is off.",
            },
          };
        }
        exerciseContainer.appendChild(createExercise(prescribedExercise));
      });
      if (beginner) {
        const cardioExercises = exercises.filter(
          (exercise) => exercise.mode !== "strength",
        );
        if (!cardioExercises.length) return;
        const finish = document.createElement("section");
        finish.className = "training-cardio-finish";
        const heading = document.createElement("h3");
        heading.textContent = "Cardio finish";
        const choices = document.createElement("div");
        choices.className = "training-input-grid";
        const label = document.createElement("label");
        label.textContent = "After strength";
        const picker = document.createElement("select");
        picker.setAttribute("aria-label", "Cardio finish");
        const addOption = (value, text) => {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = text;
          picker.appendChild(option);
        };
        addOption(
          "all",
          cardioExercises.map((exercise) => exercise.name).join(" + "),
        );
        if (cardioExercises.length > 1)
          cardioExercises.forEach((exercise, index) =>
            addOption(String(index), exercise.name),
          );
        addOption("none", "Skip cardio today");
        label.appendChild(picker);
        choices.appendChild(label);
        const cards = document.createElement("div");
        cards.className = "training-exercises";
        const renderFinish = () => {
          cards.replaceChildren();
          const selected =
            picker.value === "none"
              ? []
              : picker.value === "all"
                ? cardioExercises
                : [cardioExercises[Number(picker.value)]];
          selected.forEach((exercise) =>
            cards.appendChild(createExercise(exercise)),
          );
        };
        picker.addEventListener("change", renderFinish);
        finish.append(heading, choices, cards);
        exerciseContainer.appendChild(finish);
        renderFinish();
      }
    }

    function loadSessionForEdit(session) {
      if (!session) return;
      editSessionLoaded = true;
      sessionDateForContext = new Date(`${session.date}T12:00:00`);
      const savedUnit = session.weight_unit || "kg";
      weightUnitSelect.value = savedUnit;
      setWeightUnit(savedUnit, false);
      cycleWeekSelect.value = String(session.cycle_week ?? 0);
      periodSelect.value = session.period || "evening";
      populateTemplateOptions(periodSelect.value, session.template);
      templateSelect.value = session.template;
      runTypeSelect.value = session.run_type || "easy";
      runTypeField.hidden = templateSelect.value !== "run";
      runTypeField.classList.toggle(
        "is-visible",
        templateSelect.value === "run",
      );
      bodyWeightInput.value =
        session.body_weight === null || session.body_weight === undefined
          ? ""
          : displayWeight(
              toKilograms(
                session.body_weight,
                session.body_weight_unit || savedUnit,
              ),
            );
      root.querySelector("#training-sleep").value = session.sleep_hours ?? "";
      root.querySelector("#training-readiness").value = session.readiness ?? "";
      root.querySelector("#training-warmup-complete").checked = Boolean(
        session.warmup_completed,
      );
      root.querySelector("#training-cooldown-complete").checked = Boolean(
        session.cooldown_completed,
      );
      root.querySelector("#training-plan").value = session.plan || "";
      root.querySelector("#training-duration").value =
        session.duration_minutes ?? "";
      root.querySelector("#training-session-rpe").value =
        session.session_rpe ?? "";
      root.querySelector("#training-notes").value = session.notes || "";
      exerciseContainer.replaceChildren();
      session.exercises.forEach((exercise) =>
        exerciseContainer.appendChild(
          createExercise({
            ...exercise,
            recordedSets: exercise.sets,
            recordedWeightUnit: savedUnit,
            recordedNote: exercise.note,
          }),
        ),
      );
      root.querySelector(".training-save-button").innerHTML =
        '<i class="fa-solid fa-pen" aria-hidden="true"></i> Update workout';
      saveStatus.textContent =
        "Editing saved session. Update when you are done.";
    }

    function addExtraExercise() {
      const mode = extraExerciseModeSelect.value;
      const names = {
        strength: "Additional strength exercise",
        cardio: "Additional cardio activity",
        mobility: "Additional mobility work",
      };
      const card = createExercise({ name: names[mode], mode });
      exerciseContainer.appendChild(card);
      card.querySelector(".training-exercise-name").focus();
      card.querySelector(".training-exercise-name").select();
    }

    function setDraftStatus(text, saved = false) {
      draftStatus.textContent = text;
      draftStatus.classList.toggle("is-saved", saved);
    }

    function readDraft() {
      try {
        const draft = JSON.parse(
          localStorage.getItem(draftStorageKey) || "null",
        );
        return draft?.version === 1 ? draft : null;
      } catch {
        return null;
      }
    }

    function clearDraft() {
      window.clearTimeout(draftTimer);
      localStorage.removeItem(draftStorageKey);
      setDraftStatus("");
    }

    function draftExercise(card) {
      const fields = fieldsForMode(card.dataset.mode);
      return {
        name: card.querySelector(".training-exercise-name").value,
        mode: card.dataset.mode,
        warmup_first: card.dataset.warmupFirst === "true",
        empty_bar_warmup: card.dataset.emptyBarWarmup === "true",
        role: card.dataset.role,
        note: card.querySelector(".training-exercise-note textarea").value,
        sets: [...card.querySelectorAll(".training-set-row")].map((row) => ({
          [fields[0].key]:
            row.querySelector(`[data-field="${fields[0].key}"]`)?.value ?? null,
          [fields[1].key]:
            row.querySelector(`[data-field="${fields[1].key}"]`)?.value ?? null,
          rpe: row.querySelector('[data-field="rpe"]')?.value ?? null,
        })),
      };
    }

    function writeDraft() {
      if (restoringDraft || editingSessionId) return;
      const draft = {
        version: 1,
        saved_at: new Date().toISOString(),
        cycle_week: cycleWeekSelect.value,
        period: periodSelect.value,
        template: templateSelect.value,
        weight_unit: weightUnit,
        body_weight: bodyWeightInput.value,
        body_weight_unit: "kg",
        sleep: root.querySelector("#training-sleep").value,
        readiness: root.querySelector("#training-readiness").value,
        warmup_completed: root.querySelector("#training-warmup-complete")
          .checked,
        cooldown_completed: root.querySelector("#training-cooldown-complete")
          .checked,
        plan: root.querySelector("#training-plan").value,
        duration: root.querySelector("#training-duration").value,
        session_rpe: root.querySelector("#training-session-rpe").value,
        notes: root.querySelector("#training-notes").value,
        run_type: runTypeSelect.value,
        exercises: [
          ...exerciseContainer.querySelectorAll(".training-exercise-card"),
        ].map(draftExercise),
      };
      localStorage.setItem(draftStorageKey, JSON.stringify(draft));
      setDraftStatus("Draft saved on this device", true);
    }

    function scheduleDraft() {
      if (restoringDraft || editingSessionId) return;
      form.dataset.touched = "true";
      window.clearTimeout(draftTimer);
      draftTimer = window.setTimeout(writeDraft, 450);
    }

    function restoreDraft(draft) {
      if (!draft || editingSessionId) return;
      restoringDraft = true;
      cycleWeekSelect.value = draft.cycle_week || cycleWeekSelect.value;
      periodSelect.value = draft.period || periodSelect.value;
      populateTemplateOptions(periodSelect.value, draft.template);
      templateSelect.value = draft.template || templateSelect.value;
      runTypeSelect.value = draft.run_type || runTypeSelect.value;
      weightUnitSelect.value = draft.weight_unit || weightUnit;
      setWeightUnit(weightUnitSelect.value, false);
      bodyWeightInput.value =
        draft.body_weight === undefined || draft.body_weight === null
          ? ""
          : displayWeight(
              toKilograms(
                Number(draft.body_weight),
                draft.body_weight_unit || draft.weight_unit || "kg",
              ),
            );
      root.querySelector("#training-sleep").value = draft.sleep ?? "";
      root.querySelector("#training-readiness").value = draft.readiness ?? "";
      root.querySelector("#training-warmup-complete").checked = Boolean(
        draft.warmup_completed,
      );
      root.querySelector("#training-cooldown-complete").checked = Boolean(
        draft.cooldown_completed,
      );
      root.querySelector("#training-plan").value = draft.plan || "";
      root.querySelector("#training-duration").value = draft.duration ?? "";
      root.querySelector("#training-session-rpe").value =
        draft.session_rpe ?? "";
      root.querySelector("#training-notes").value = draft.notes || "";
      runTypeField.hidden = templateSelect.value !== "run";
      runTypeField.classList.toggle(
        "is-visible",
        templateSelect.value === "run",
      );
      exerciseContainer.replaceChildren();
      (draft.exercises || []).forEach((exercise) => {
        exerciseContainer.appendChild(
          createExercise({
            ...exercise,
            recordedSets: exercise.sets,
            recordedWeightUnit: weightUnit,
            recordedNote: exercise.note,
          }),
        );
      });
      restoringDraft = false;
      setDraftStatus("Restored unsaved draft", true);
    }

    function renderProgramFocus() {
      if (beginner) {
        root.querySelector("#training-cycle-kicker").textContent =
          "BEGINNER · MACHINES";
        root.querySelector("#training-cycle-title").textContent =
          "Build confidence and consistency";
        root.querySelector("#training-cycle-copy").textContent =
          "Three working sets of 10–12 reps. Leg press and deadlift begin with one extra light warm-up set (W). Keep 2–3 reps available, and increase load only after reaching 12 controlled reps on all working sets. No max attempts.";
        return;
      }
      const week = programWeeks[cycleWeekSelect.value];
      root.querySelector("#training-cycle-kicker").textContent = week.kicker;
      root.querySelector("#training-cycle-title").textContent = week.title;
      root.querySelector("#training-cycle-copy").textContent = week.copy;
    }

    function renderWeeklyPlan() {
      const week = programWeeks[cycleWeekSelect.value];
      const running = runningPlanByWeek[cycleWeekSelect.value];
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      weekStrength.textContent = beginner
        ? "Mon legs · Tue chest/triceps · Wed rest · Thu back/deadlift · Fri shoulders/arms · Sat rest · Sun core around noon. Three working sets of 10–12 reps; leg press/deadlift have an extra warm-up set. Hip machine: two sets inward + two outward."
        : `Compound lifts · ${week.copy}`;
      weekRunning.textContent = beginner
        ? `Legs: no extra cardio. Chest: incline walk only. Back: stairs. Shoulders: stairs and a normal walk. Sunday: core, stairs, incline walk.${profile.target_weight_kg ? ` Body-weight goal: ${profile.target_weight_kg} kg.` : ""}`
        : `Running plan · ${running.summary}`;
      weekSchedule.replaceChildren();
      weeklySchedule.forEach((day, index) => {
        const item = document.createElement("div");
        item.innerHTML = beginner
          ? `<strong>${days[index]}</strong><span>${index === 0 ? `${templates.core.label} · noon` : templates[day.evening].label}</span>`
          : `<strong>${days[index]}</strong><span>AM · ${templates[day.morning].label}</span><span>PM · ${templates[day.evening].label}</span>`;
        weekSchedule.appendChild(item);
      });
    }

    function collectExercises() {
      return [...exerciseContainer.querySelectorAll(".training-exercise-card")]
        .map((card) => {
          const fields = fieldsForMode(card.dataset.mode);
          return {
            name: card.querySelector(".training-exercise-name").value.trim(),
            mode: card.dataset.mode,
            warmup_first: card.dataset.warmupFirst === "true",
            empty_bar_warmup: card.dataset.emptyBarWarmup === "true",
            note: card
              .querySelector(".training-exercise-note textarea")
              .value.trim(),
            sets: [...card.querySelectorAll(".training-set-row")]
              .map((row) => ({
                [fields[0].key]: numberValue(
                  row.querySelector(`[data-field="${fields[0].key}"]`),
                ),
                [fields[1].key]: numberValue(
                  row.querySelector(`[data-field="${fields[1].key}"]`),
                ),
                rpe: numberValue(row.querySelector('[data-field="rpe"]')),
              }))
              .filter((set) =>
                Object.values(set).some((value) => value !== null),
              ),
          };
        })
        .filter((exercise) => exercise.name && exercise.sets.length);
    }

    function sessionVolume(session) {
      const unit = session.weight_unit || "kg";
      return session.exercises.reduce(
        (total, exercise) =>
          total +
          exercise.sets.reduce(
            (sum, set) =>
              sum + toKilograms(set.weight || 0, unit) * (set.reps || 0),
            0,
          ),
        0,
      );
    }

    function renderHistory() {
      const sessions = safeRead(storageKey);
      root.querySelector("#training-session-count").textContent =
        sessions.length;
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const weekVolume = sessions
        .filter((session) => new Date(session.created_at).getTime() >= weekAgo)
        .reduce((sum, session) => sum + sessionVolume(session), 0);
      root.querySelector("#training-week-volume").textContent =
        `${Math.round(weekVolume).toLocaleString()} kg`;
      const latestSessionWithWeight = sessions.find(
        (session) => session.body_weight !== null,
      );
      const latestWeight = latestSessionWithWeight?.body_weight;
      root.querySelector("#training-latest-weight").textContent = latestWeight
        ? `${displayWeight(
            toKilograms(
              latestWeight,
              latestSessionWithWeight.body_weight_unit ||
                latestSessionWithWeight.weight_unit ||
                "kg",
            ),
          )} kg`
        : "—";

      historyContainer.replaceChildren();
      if (!sessions.length) {
        historyContainer.innerHTML =
          '<div class="training-empty-state"><i class="fa-solid fa-chart-simple" aria-hidden="true"></i><strong>No sessions yet</strong><span>Your first completed workout will appear here.</span></div>';
        return;
      }

      showAllButton.hidden = false;
      showAllButton.disabled = sessions.length <= 6;
      showAllButton.textContent = showingAllSessions
        ? "Show recent sessions"
        : sessions.length <= 6
          ? `Showing all ${sessions.length} sessions`
          : `Show all ${sessions.length} sessions`;
      (showingAllSessions ? sessions : sessions.slice(0, 6)).forEach(
        (session) => {
          const item = document.createElement("article");
          item.className = "training-history-item";
          const setCount = session.exercises.reduce(
            (sum, exercise) => sum + exercise.sets.length,
            0,
          );
          item.innerHTML = `
          <time>${beginner ? "" : `<span>${session.period === "morning" ? "AM" : "PM"}</span>`}${formatDate(session.date)}</time>
          <div class="training-history-copy"><strong>${session.template_label}</strong><span>${!beginner && session.cycle_week !== undefined && session.cycle_week !== null ? `Week ${session.cycle_week} · ` : ""}${session.exercises.length} exercises · ${setCount} logged sets${session.session_rpe ? ` · RPE ${session.session_rpe}` : ""}</span></div>
          <div class="training-history-metric"><strong>${Math.round(sessionVolume(session)).toLocaleString()}</strong><span>kg volume</span></div>
          <a class="training-session-link" href="/training/session/?id=${encodeURIComponent(session.id)}"><span>Open</span><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>`;
          historyContainer.appendChild(item);
        },
      );
    }

    periodSelect.addEventListener("change", () => {
      populateTemplateOptions(
        periodSelect.value,
        weeklySchedule[today.getDay()][periodSelect.value],
      );
      renderTemplate();
    });
    weightUnitSelect.addEventListener("change", () =>
      setWeightUnit(weightUnitSelect.value),
    );
    cycleWeekSelect.addEventListener("change", () => {
      renderProgramFocus();
      renderWeeklyPlan();
      renderTemplate();
    });
    templateSelect.addEventListener("change", renderTemplate);
    runTypeSelect.addEventListener("change", renderTemplate);
    addExerciseButton.addEventListener("click", () => {
      addExtraExercise();
      scheduleDraft();
    });
    const poundsInput = root.querySelector("#training-pounds");
    const kilogramsInput = root.querySelector("#training-kilograms");
    poundsInput.addEventListener("input", () => {
      const pounds = numberValue(poundsInput);
      kilogramsInput.value =
        pounds === null ? "" : (pounds * 0.45359237).toFixed(1);
    });
    kilogramsInput.addEventListener("input", () => {
      const kilograms = numberValue(kilogramsInput);
      poundsInput.value =
        kilograms === null ? "" : (kilograms / 0.45359237).toFixed(1);
    });
    form.addEventListener("input", scheduleDraft);
    form.addEventListener("change", scheduleDraft);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const exercises = collectExercises();
      if (!exercises.length) {
        saveStatus.textContent = "Enter at least one completed set.";
        return;
      }
      const now = new Date();
      const savedSessions = safeRead(storageKey);
      const existingSession = editingSessionId
        ? savedSessions.find((session) => session.id === editingSessionId)
        : null;
      const session = {
        id: existingSession?.id || `${now.getTime()}`,
        created_at: existingSession?.created_at || now.toISOString(),
        updated_at: now.toISOString(),
        date: existingSession?.date || easternCalendarDate(now),
        cycle_week: Number(cycleWeekSelect.value),
        period: periodSelect.value,
        template: templateSelect.value,
        template_label: templates[templateSelect.value].label,
        training_plan: profile.plan || "owner-strength",
        weight_unit: weightUnit,
        body_weight: numberValue(root.querySelector("#training-body-weight")),
        body_weight_unit: "kg",
        sleep_hours: numberValue(root.querySelector("#training-sleep")),
        readiness: numberValue(root.querySelector("#training-readiness")),
        warmup_completed: root.querySelector("#training-warmup-complete")
          .checked,
        cooldown_completed: root.querySelector("#training-cooldown-complete")
          .checked,
        plan: root.querySelector("#training-plan").value.trim(),
        duration_minutes: numberValue(root.querySelector("#training-duration")),
        session_rpe: numberValue(root.querySelector("#training-session-rpe")),
        notes: root.querySelector("#training-notes").value.trim(),
        run_type: templateSelect.value === "run" ? runTypeSelect.value : null,
        exercises,
      };
      const sessions = existingSession
        ? savedSessions.map((item) => (item.id === session.id ? session : item))
        : [session, ...savedSessions];
      safeWrite(storageKey, sessions);
      clearDraft();
      saveStatus.textContent = existingSession
        ? "Workout updated. Syncing your private copy…"
        : "Workout saved. Syncing your private copy…";
      window.dispatchEvent(
        new CustomEvent("training:session-saved", { detail: session }),
      );
      renderHistory();
      const destination = existingSession
        ? `/training/session/?id=${encodeURIComponent(session.id)}`
        : "/training/dashboard/";
      window.setTimeout(() => window.location.assign(destination), 700);
    });

    root.querySelector("#training-export").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(safeRead(storageKey), null, 2)], {
        type: "application/json",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `training-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
    });

    showAllButton.addEventListener("click", () => {
      showingAllSessions = !showingAllSessions;
      renderHistory();
    });

    root.querySelector("#training-clear").addEventListener("click", () => {
      if (!window.confirm("Delete every locally saved workout on this device?"))
        return;
      localStorage.removeItem(storageKey);
      clearDraft();
      saveStatus.textContent = "Local workout data cleared.";
      renderHistory();
    });

    renderProgramFocus();
    renderWeeklyPlan();
    renderTemplate();
    if (editingSessionId)
      loadSessionForEdit(
        safeRead(storageKey).find((session) => session.id === editingSessionId),
      );
    else restoreDraft(readDraft());
    if (todaysLegPlan && !editingSessionId) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-sm btn-outline-primary";
      button.textContent = "Load today’s leg plan · 225 lb top single";
      button.addEventListener("click", () => {
        if (
          readDraft() &&
          !window.confirm(
            "Replace the exercise fields in your unsaved draft with today’s leg plan?",
          )
        )
          return;
        periodSelect.value = "evening";
        populateTemplateOptions("evening", "legs");
        renderTemplate();
        bodyWeightInput.value = displayWeight(latestBodyWeight());
        scheduleDraft();
      });
      exerciseContainer.before(button);
    }
    renderHistory();
    window.addEventListener("training:cloud-synced", () => {
      if (editingSessionId && !editSessionLoaded) {
        loadSessionForEdit(
          safeRead(storageKey).find(
            (session) => String(session.id) === String(editingSessionId),
          ),
        );
      }
      renderHistory();
      refreshPreviousExerciseSummaries();
      if (!editingSessionId && !bodyWeightTouched && !readDraft())
        bodyWeightInput.value = displayWeight(latestBodyWeight());
      if (!editingSessionId && !readDraft() && !form.dataset.touched)
        renderTemplate();
    });
  }

  document.addEventListener("DOMContentLoaded", initDashboard);
  document.addEventListener("seamless:load", initDashboard);
  window.addEventListener("training:account-ready", initDashboard);
  initDashboard();
})();

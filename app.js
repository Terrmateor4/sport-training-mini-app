
const API_URL = "https://sport-training-api.onrender.com";

const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();

  try {
    tg.setHeaderColor("#101a22");
    tg.setBackgroundColor("#101a22");
  } catch (_) {}
}

// -------------------------------------
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// -------------------------------------

function getElement(id) {
  return document.getElementById(id);
}

function showMessage(id, text) {
  const element = getElement(id);
  if (element) element.textContent = text;
}

// -------------------------------------
// TELEGRAM-ПРОФИЛЬ
// -------------------------------------

function loadTelegramProfile() {
  const user = tg?.initDataUnsafe?.user;

  if (!user) return;

  const fullName = [
    user.first_name,
    user.last_name
  ].filter(Boolean).join(" ");

  getElement("profile-name").textContent =
    fullName || "Пользователь";

  getElement("profile-username").textContent =
    user.username ? "@" + user.username : "Telegram";

  getElement("profile-avatar").textContent =
    (user.first_name || "ST").slice(0, 2).toUpperCase();
}

loadTelegramProfile();

// -------------------------------------
// ЗАПРОСЫ К СЕРВЕРУ
// -------------------------------------

async function apiRequest(path, options = {}) {
  if (!tg?.initData) {
    throw new Error("Открой приложение через Telegram.");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Telegram-Init-Data": tg.initData,
      ...options.headers
    }
  });

  let data;

  try {
    data = await response.json();
  } catch (_) {
    throw new Error("Сервер вернул некорректный ответ.");
  }

  if (!response.ok) {
    throw new Error(data.error || "Ошибка сервера.");
  }

  return data;
}

// -------------------------------------
// ПРОФИЛЬ: ЗАГРУЗКА
// -------------------------------------

async function loadProfile() {
  try {
    const data = await apiRequest("/api/profile");

    if (!data.profile) return;

    getElement("profile-age").value =
      data.profile.age ?? "";

    getElement("profile-gender").value =
      data.profile.gender ?? "";

  } catch (error) {
    console.error("Ошибка загрузки профиля:", error);
  }
}

// -------------------------------------
// ПРОФИЛЬ: СОХРАНЕНИЕ
// -------------------------------------

getElement("save-profile").addEventListener("click", async () => {
  const age = Number(getElement("profile-age").value);
  const gender = getElement("profile-gender").value;

  const button = getElement("save-profile");

  if (!Number.isInteger(age) || age < 13 || age > 100) {
    showMessage("profile-message", "Укажи корректный возраст.");
    return;
  }

  if (!["male", "female"].includes(gender)) {
    showMessage("profile-message", "Выбери пол.");
    return;
  }

  button.disabled = true;
  showMessage("profile-message", "Сохраняем профиль...");

  try {
    await apiRequest("/api/profile", {
      method: "POST",
      body: JSON.stringify({
        age,
        gender
      })
    });

    showMessage("profile-message", "Профиль успешно сохранён! ✓");

  } catch (error) {
    showMessage(
      "profile-message",
      "Ошибка сохранения: " + error.message
    );
  } finally {
    button.disabled = false;
  }
});

// -------------------------------------
// ПРОГРАММА НА 8 НЕДЕЛЬ
// -------------------------------------

const program = {
  1: {
    title: "Знакомство с нагрузкой",
    description: "Начинаем спокойно и оцениваем привычный уровень.",
    workouts: [
      {
        day: "Понедельник — лёгкий бег",
        items: [
          "Разминка: 5–10 минут ходьбы.",
          "Чередуй спокойный бег и ходьбу 15–20 минут.",
          "Заверши занятие спокойной ходьбой."
        ]
      },
      {
        day: "Среда — подтягивания",
        items: [
          "Разминка плеч и рук.",
          "Выполни 2–3 лёгких подхода подтягиваний или облегчённого варианта.",
          "Добавь лёгкие упражнения на корпус.",
          "Не работай до отказа."
        ]
      },
      {
        day: "Суббота — выносливость",
        items: [
          "Разминка ходьбой.",
          "Спокойная ходьба или бег по самочувствию 20 минут.",
          "Заминка."
        ]
      }
    ]
  },

  2: {
    title: "Формирование привычки",
    description: "Закрепляем регулярность занятий.",
    workouts: [
      {
        day: "Понедельник — бег",
        items: [
          "Разминка 5–10 минут.",
          "Чередуй бег и ходьбу 20 минут.",
          "Сохраняй комфортный темп."
        ]
      },
      {
        day: "Среда — силовая подготовка",
        items: [
          "Разминка плеч и спины.",
          "2–3 подхода подтягиваний с запасом сил.",
          "Лёгкие упражнения на корпус.",
          "Заминка."
        ]
      },
      {
        day: "Суббота — выносливость",
        items: [
          "20–25 минут спокойной активности.",
          "При хорошем самочувствии увеличь время лёгкого бега.",
          "Заминка и отдых."
        ]
      }
    ]
  },

  3: {
    title: "Развитие выносливости",
    description: "Постепенно увеличиваем продолжительность комфортной работы.",
    workouts: [
      {
        day: "Понедельник — бег",
        items: [
          "Разминка.",
          "20–25 минут лёгкого бега или чередования бега и ходьбы.",
          "Не ускоряйся через усталость."
        ]
      },
      {
        day: "Среда — подтягивания",
        items: [
          "Разминка.",
          "3 подхода подтягиваний с запасом сил.",
          "Облегчённые варианты, если обычные пока сложны.",
          "Упражнения на корпус."
        ]
      },
      {
        day: "Суббота — спокойный бег",
        items: [
          "Разминка.",
          "25 минут спокойного бега или ходьбы с бегом.",
          "Заминка."
        ]
      }
    ]
  },

  4: {
    title: "Закрепление результата",
    description: "Поддерживаем нагрузку и следим за восстановлением.",
    workouts: [
      {
        day: "Понедельник — бег",
        items: [
          "Разминка.",
          "20–25 минут комфортного бега.",
          "Несколько расслабленных ускорений только при хорошем самочувствии."
        ]
      },
      {
        day: "Среда — силовая подготовка",
        items: [
          "Разминка.",
          "2–3 подхода подтягиваний с запасом сил.",
          "Лёгкая работа на спину и корпус."
        ]
      },
      {
        day: "Суббота — выносливость",
        items: [
          "25–30 минут спокойной активности.",
          "Не стремись к максимальной скорости.",
          "Заминка."
        ]
      }
    ]
  },

  5: {
    title: "Развитие специальной подготовки",
    description: "Продолжаем развивать беговую и силовую выносливость.",
    workouts: [
      {
        day: "Понедельник — бег",
        items: [
          "Разминка.",
          "20–25 минут лёгкого бега.",
          "При хорошем самочувствии добавь несколько коротких ускорений в расслабленном темпе."
        ]
      },
      {
        day: "Среда — подтягивания",
        items: [
          "Разминка плеч и рук.",
          "3 подхода подтягиваний с комфортным количеством повторений.",
          "Лёгкие упражнения на корпус."
        ]
      },
      {
        day: "Суббота — длительная активность",
        items: [
          "25–30 минут спокойного бега или чередования бега и ходьбы.",
          "Следи за дыханием и самочувствием.",
          "Заминка."
        ]
      }
    ]
  },

  6: {
    title: "Закрепление техники",
    description: "Сохраняем качество движений и не увеличиваем нагрузку резко.",
    workouts: [
      {
        day: "Понедельник — бег",
        items: [
          "Разминка.",
          "25 минут спокойного бега.",
          "Сохраняй ровное дыхание."
        ]
      },
      {
        day: "Среда — силовая подготовка",
        items: [
          "Разминка.",
          "2–3 подхода подтягиваний с запасом сил.",
          "Упражнения на корпус и спину."
        ]
      },
      {
        day: "Суббота — выносливость",
        items: [
          "25–30 минут комфортной активности.",
          "Не пытайся установить рекорд.",
          "Заминка."
        ]
      }
    ]
  },

  7: {
    title: "Снижение нагрузки",
    description: "Даём организму восстановиться перед контрольной неделей.",
    workouts: [
      {
        day: "Понедельник — лёгкий бег",
        items: [
          "Разминка.",
          "15–20 минут спокойного бега.",
          "Заминка."
        ]
      },
      {
        day: "Среда — лёгкая силовая",
        items: [
          "Разминка.",
          "1–2 лёгких подхода подтягиваний.",
          "Лёгкие упражнения на корпус."
        ]
      },
      {
        day: "Суббота — восстановление",
        items: [
          "20 минут ходьбы или очень лёгкого бега.",
          "Лёгкая подвижность.",
          "Отдых."
        ]
      }
    ]
  },

  8: {
    title: "Контрольная неделя",
    description: "Оцениваем прогресс без попыток тренироваться через усталость.",
    workouts: [
      {
        day: "Понедельник — лёгкий бег",
        items: [
          "15–20 минут спокойного бега.",
          "Разминка и заминка.",
          "Не перегружайся."
        ]
      },
      {
        day: "Среда — лёгкая силовая",
        items: [
          "Разминка.",
          "Лёгкие подтягивания с запасом сил.",
          "Отдых и восстановление."
        ]
      },
      {
        day: "Суббота — оценка прогресса",
        items: [
          "Если чувствуешь себя хорошо, оцени комфортный бег на привычной дистанции.",
          "Запиши результат в разделе статистики.",
          "Подтягивания оценивай только при хорошем самочувствии и с правильной техникой.",
          "Не выполняй максимальные попытки без необходимости."
        ]
      }
    ]
  }
};

// -------------------------------------
// ОТОБРАЖЕНИЕ ПРОГРАММЫ
// -------------------------------------

function renderProgram(weekNumber) {
  const week = program[weekNumber];
  const container = getElement("program-content");

  if (!week || !container) return;

  const heading = document.createElement("h3");
  heading.textContent = week.title;

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent = week.description;

  container.replaceChildren(heading, description);

  week.workouts.forEach(workout => {
    const card = document.createElement("div");
    card.className = "profile-info";

    const title = document.createElement("h3");
    title.textContent = workout.day;
    card.appendChild(title);

    const list = document.createElement("ul");

    workout.items.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });

    card.appendChild(list);
    container.appendChild(card);
  });
}

getElement("program-week").addEventListener("change", event => {
  renderProgram(Number(event.target.value));
});

renderProgram(1);

// -------------------------------------
// ПЛАНЫ ТРЕНИРОВОК
// -------------------------------------

const plans = {
  monday: {
    title: "Понедельник — бег и техника",
    items: [
      "Разминка: 5–10 минут ходьбы и лёгких движений.",
      "Спокойный бег или чередование ходьбы и бега.",
      "Не ускоряйся через усталость.",
      "Заминка: спокойная ходьба."
    ]
  },

  wednesday: {
    title: "Среда — силовая подготовка",
    items: [
      "Разминка плеч, рук и корпуса.",
      "Подтягивания с подходящим уровнем помощи.",
      "Оставляй запас сил в каждом подходе.",
      "Лёгкие упражнения на корпус и спину.",
      "Заминка."
    ]
  },

  saturday: {
    title: "Суббота — выносливость",
    items: [
      "Разминка: ходьба и лёгкая суставная гимнастика.",
      "Спокойный бег или интервалы ходьбы и бега.",
      "Сохраняй темп, при котором можешь говорить короткими фразами.",
      "Заминка и отдых."
    ]
  }
};

// -------------------------------------
// ОКНО ТРЕНИРОВКИ
// -------------------------------------

const modal = getElement("workout-modal");
const modalTitle = getElement("modal-title");
const modalContent = getElement("modal-content");

let selectedWorkout = null;

document.querySelectorAll("[data-workout]").forEach(button => {
  button.addEventListener("click", () => {
    selectedWorkout = button.dataset.workout;

    const plan = plans[selectedWorkout];
    if (!plan) return;

    modalTitle.textContent = plan.title;
    modalContent.replaceChildren();

    const list = document.createElement("ul");

    plan.items.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });

    modalContent.appendChild(list);
    modal.hidden = false;
  });
});

getElement("modal-close").addEventListener("click", () => {
  modal.hidden = true;
});

modal.addEventListener("click", event => {
  if (event.target === modal) {
    modal.hidden = true;
  }
});

// -------------------------------------
// ОТМЕТКА ВЫПОЛНЕННОЙ ТРЕНИРОВКИ
// -------------------------------------


getElement("complete-workout").addEventListener("click", () => {
  if (!selectedWorkout) return;

  const key = "sport-training-completed";

  const completed = JSON.parse(
    localStorage.getItem(key) || "[]"
  );

  completed.push({
    id: selectedWorkout,
    date: new Date().toISOString()
  });

  localStorage.setItem(key, JSON.stringify(completed));

  // Обновляем календарь
  renderCalendar();
  renderStatistics(savedResultsCache);

  const button = getElement("complete-workout");

  button.textContent = "Выполнение отмечено ✓";

  setTimeout(() => {
    modal.hidden = true;
    button.textContent = "Отметить выполненной";
  }, 700);
});


// -------------------------------------
// ПРОВЕРКА ВРЕМЕНИ
// -------------------------------------

function validTime(value) {
  if (!/^\d{1,2}:\d{2}$/.test(value)) {
    return false;
  }

  const [minutes, seconds] = value.split(":").map(Number);

  return minutes >= 0 && seconds >= 0 && seconds < 60;
}

// -------------------------------------
// СОХРАНЕНИЕ РЕЗУЛЬТАТОВ
// -------------------------------------

getElement("save-result").addEventListener("click", async () => {
  const run = getElement("run-time").value.trim();
  const pull = getElement("pull-count").value.trim();

  const message = getElement("save-message");
  const button = getElement("save-result");

  if (run && !validTime(run)) {
    message.textContent =
      "Время укажи в формате минуты:секунды, например 15:30.";
    return;
  }

  if (
    pull &&
    (!Number.isInteger(Number(pull)) ||
      Number(pull) < 0 ||
      Number(pull) > 100)
  ) {
    message.textContent = "Проверь количество подтягиваний.";
    return;
  }

  if (!run && !pull) {
    message.textContent = "Введи хотя бы один результат.";
    return;
  }

  button.disabled = true;
  message.textContent = "Сохраняем результат...";

  try {
    if (run) {
      await apiRequest("/api/results", {
        method: "POST",
        body: JSON.stringify({
          exercise: "run",
          result: run
        })
      });
    }

    if (pull !== "") {
      await apiRequest("/api/results", {
        method: "POST",
        body: JSON.stringify({
          exercise: "pullups",
          result: Number(pull)
        })
      });
    }

    await loadResults();

    message.textContent = "Результат успешно сохранён! ✓";

    getElement("run-time").value = "";
    getElement("pull-count").value = "";

  } catch (error) {
    message.textContent =
      "Не удалось сохранить: " + error.message;
  } finally {
    button.disabled = false;
  }
});


// -------------------------------------
// СТАТИСТИКА ТРЕНИРОВОК
// -------------------------------------

let savedResultsCache = [];

function parseRunTime(value) {
  const match = String(value || "").match(/^(\d{1,2}):([0-5]\d)$/);
  if (!match) return null;

  return Number(match[1]) * 60 + Number(match[2]);
}

function formatRunTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function renderStatistics(results = savedResultsCache) {
  const section = getElement("results");
  if (!section) return;

  let container = getElement("training-statistics");

  if (!container) {
    container = document.createElement("div");
    container.id = "training-statistics";
    container.className = "record-card";
    container.style.marginTop = "18px";
    section.appendChild(container);
  }

  container.replaceChildren();

  const heading = document.createElement("h3");
  heading.textContent = "Статистика";
  container.appendChild(heading);

  const workouts = getCompletedWorkouts();
  const now = new Date();

  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - (now.getDay() + 6) % 7);

  const nextMonday = new Date(monday);
  nextMonday.setDate(monday.getDate() + 7);

  const weekCount = workouts.filter(item => {
    const date = new Date(item.date);
    return !Number.isNaN(date.getTime()) &&
      date >= monday && date < nextMonday;
  }).length;

  const monthCount = workouts.filter(item => {
    const date = new Date(item.date);
    return !Number.isNaN(date.getTime()) &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();
  }).length;

  const counts = document.createElement("div");
  counts.style.display = "grid";
  counts.style.gridTemplateColumns = "repeat(2, 1fr)";
  counts.style.gap = "10px";

  [
    ["За неделю", weekCount],
    ["За месяц", monthCount]
  ].forEach(([label, value]) => {
    const card = document.createElement("div");
    card.className = "profile-info";

    const number = document.createElement("strong");
    number.textContent = value;
    number.style.fontSize = "25px";
    number.style.display = "block";

    const text = document.createElement("span");
    text.textContent = label;
    text.style.color = "#91a5b0";

    card.append(number, text);
    counts.appendChild(card);
  });

  container.appendChild(counts);

  const progressTitle = document.createElement("h3");
  progressTitle.textContent = "Прогресс результатов";
  progressTitle.style.marginTop = "20px";
  container.appendChild(progressTitle);

  function addProgress(title, exercise, formatter, lowerIsBetter) {
  const block = document.createElement("div");
  block.style.marginTop = "22px";

  const heading = document.createElement("h4");
  heading.textContent = title;
  heading.style.marginBottom = "12px";
  block.appendChild(heading);

  const entries = results
    .filter(item => item.exercise === exercise)
    .map(item => ({
      value: exercise === "run"
        ? parseRunTime(item.result)
        : Number(item.result),
      date: item.created_at
    }))
    .filter(item => Number.isFinite(item.value) && item.value >= 0)
    .reverse()
    .slice(-10);

  if (entries.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Пока нет сохранённых результатов.";
    block.appendChild(empty);
    container.appendChild(block);
    return;
  }

  const chart = document.createElement("div");
  chart.style.background = "#182833";
  chart.style.border = "1px solid #293d49";
  chart.style.borderRadius = "14px";
  chart.style.padding = "14px";
  chart.style.marginTop = "10px";

  const values = entries.map(item => item.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");

  svg.setAttribute("viewBox", "0 0 320 170");
  svg.setAttribute("width", "100%");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `График: ${title}`);
  svg.style.display = "block";
  svg.style.overflow = "visible";

  // Горизонтальные линии сетки
  [35, 75, 115].forEach(y => {
    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", "12");
    line.setAttribute("x2", "308");
    line.setAttribute("y1", String(y));
    line.setAttribute("y2", String(y));
    line.setAttribute("stroke", "#344b58");
    line.setAttribute("stroke-dasharray", "4 5");
    svg.appendChild(line);
  });

  const points = entries.map((item, index) => {
    const x = entries.length === 1
      ? 160
      : 16 + index * 288 / (entries.length - 1);

    let normalized = (item.value - min) / range;
    if (lowerIsBetter) normalized = 1 - normalized;

    const y = 125 - normalized * 85;

    return { x, y, item };
  });

  // Линия графика
  if (points.length > 1) {
    const path = document.createElementNS(svgNS, "path");
    const pathData = points
      .map((point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
      )
      .join(" ");

    path.setAttribute("d", pathData);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#27c99a");
    path.setAttribute("stroke-width", "3");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
  }

  // Точки результатов
  points.forEach(point => {
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", String(point.x));
    circle.setAttribute("cy", String(point.y));
    circle.setAttribute("r", "5");
    circle.setAttribute("fill", "#27c99a");
    circle.setAttribute("stroke", "#ffffff");
    circle.setAttribute("stroke-width", "2");
    svg.appendChild(circle);
  });

  chart.appendChild(svg);

  const latest = entries[entries.length - 1];
  const first = entries[0];

  const summary = document.createElement("div");
  summary.style.display = "flex";
  summary.style.justifyContent = "space-between";
  summary.style.flexWrap = "wrap";
  summary.style.gap = "8px";
  summary.style.marginTop = "8px";

  const firstText = document.createElement("span");
  firstText.style.color = "#91a5b0";
  firstText.style.fontSize = "12px";
  firstText.textContent = `Первый: ${formatter(first.value)}`;

  const latestText = document.createElement("strong");
  latestText.style.color = "#27c99a";
  latestText.textContent = `Последний: ${formatter(latest.value)}`;

  summary.append(firstText, latestText);
  chart.appendChild(summary);

  const dates = document.createElement("div");
  dates.style.display = "flex";
  dates.style.justifyContent = "space-between";
  dates.style.gap = "8px";
  dates.style.marginTop = "8px";
  dates.style.color = "#91a5b0";
  dates.style.fontSize = "11px";

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(
      value.includes("T") ? value : value.replace(" ", "T") + "Z"
    );

    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "2-digit"
        });
  }

  const firstDate = document.createElement("span");
  firstDate.textContent = formatDate(first.date);

  const lastDate = document.createElement("span");
  lastDate.textContent = formatDate(latest.date);

  dates.append(firstDate, lastDate);
  chart.appendChild(dates);

  block.appendChild(chart);

  if (entries.length >= 2) {
    const improved = lowerIsBetter
      ? latest.value < first.value
      : latest.value > first.value;

    const note = document.createElement("p");
    note.className = "muted";
    note.style.marginTop = "10px";
    note.textContent = latest.value === first.value
      ? "Результат пока не изменился."
      : improved
        ? "Есть улучшение по сравнению с первой записью!"
        : "Результат изменился. Продолжай постепенно.";

    block.appendChild(note);
  }

  container.appendChild(block);
}

    const max = Math.max(...entries.map(item => item.value), 1);

    entries.forEach(item => {
      const row = document.createElement("div");
      row.style.marginTop = "10px";

      const label = document.createElement("div");
      label.style.display = "flex";
      label.style.justifyContent = "space-between";

      const date = document.createElement("span");
      date.className = "muted";
      date.textContent = item.date
        ? new Date(item.date.replace(" ", "T") + "Z")
            .toLocaleDateString("ru-RU")
        : "Результат";

      const value = document.createElement("strong");
      value.textContent = formatter(item.value);

      label.append(date, value);

      const track = document.createElement("div");
      track.style.height = "8px";
      track.style.background = "#293d49";
      track.style.borderRadius = "10px";
      track.style.marginTop = "5px";
      track.style.overflow = "hidden";

      const bar = document.createElement("div");
      bar.style.height = "100%";
      bar.style.width = `${Math.max(8, item.value / max * 100)}%`;
      bar.style.background = "#27c99a";

      track.appendChild(bar);
      row.append(label, track);
      block.appendChild(row);
    });

    if (entries.length >= 2) {
      const first = entries[0].value;
      const last = entries[entries.length - 1].value;
      const improved = lowerIsBetter ? last < first : last > first;

      const note = document.createElement("p");
      note.className = "muted";
      note.textContent = last === first
        ? "Результат пока не изменился."
        : improved
          ? "Есть улучшение по сравнению с первой записью!"
          : "Результат изменился. Продолжай постепенно.";

      block.appendChild(note);
    }

    container.appendChild(block);
  }

    addProgress("Бег на 3 км", "run", formatRunTime, true);
  addProgress("Подтягивания", "pullups", value => `${value} раз`, false);
}

renderStatistics();
// -------------------------------------
// ЗАГРУЗКА РЕЗУЛЬТАТОВ
// -------------------------------------

async function loadResults() {
  try {
    const data = await apiRequest("/api/results");
    const results = data.results || [];
    savedResultsCache = results;
renderStatistics(results);

    const latestRun = results.find(
      item => item.exercise === "run"
    );

    const latestPull = results.find(
      item => item.exercise === "pullups"
    );

    getElement("run-result").textContent =
      latestRun ? latestRun.result : "—";

    getElement("pull-result").textContent =
      latestPull ? latestPull.result + " раз" : "—";

  } catch (error) {
    console.error("Ошибка загрузки результатов:", error);
  }
}

// -------------------------------------
// НАВИГАЦИЯ
// -------------------------------------

document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", event => {
    event.preventDefault();

    const targetId = item.getAttribute("href");
    const target = document.querySelector(targetId);

    if (!target) return;

    document.querySelectorAll(".nav-item").forEach(nav => {
      nav.classList.remove("active");
    });

    item.classList.add("active");

    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
});

// -------------------------------------
// ЗАПУСК ПРИЛОЖЕНИЯ
// -------------------------------------

async function startApp() {
  await Promise.all([
    loadProfile(),
    loadResults()
  ]);
}

startApp();


// -------------------------------------
// КАЛЕНДАРЬ ТРЕНИРОВОК
// -------------------------------------

let calendarDate = new Date();

const monthNames = [
  "Январь", "Февраль", "Март", "Апрель",
  "Май", "Июнь", "Июль", "Август",
  "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function getCompletedWorkouts() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("sport-training-completed") || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Не удалось прочитать историю тренировок:", error);
    return [];
  }
}

function getDateKey(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function renderCalendar() {
  const grid = getElement("calendar-grid");
  const monthTitle = getElement("calendar-month");
  const summary = getElement("calendar-summary");
  const history = getElement("workout-history");

  // Если календарь отсутствует в HTML, приложение продолжит работать.
  if (!grid || !monthTitle || !summary || !history) {
    console.warn("Календарь: проверь ID элементов в index.html.");
    return;
  }

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  monthTitle.textContent = `${monthNames[month]} ${year}`;
  grid.replaceChildren();

  weekDays.forEach(day => {
    const element = document.createElement("div");
    element.className = "calendar-weekday";
    element.textContent = day;
    grid.appendChild(element);
  });

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Неделя начинается с понедельника.
  const offset = (firstDay.getDay() + 6) % 7;

  for (let i = 0; i < offset; i++) {
    const empty = document.createElement("div");
    empty.className = "calendar-empty";
    grid.appendChild(empty);
  }

  const completed = getCompletedWorkouts();

  const validCompleted = completed.filter(item => {
    return item && item.date &&
      !Number.isNaN(new Date(item.date).getTime());
  });

  const completedDates = new Set(
    validCompleted.map(item => getDateKey(new Date(item.date)))
  );

  const todayKey = getDateKey(new Date());

  for (let day = 1; day <= lastDay.getDate(); day++) {
    const date = new Date(year, month, day);
    const dateKey = getDateKey(date);

    const cell = document.createElement("div");
    cell.className = "calendar-day";
    cell.textContent = String(day);

    if (completedDates.has(dateKey)) {
      cell.classList.add("completed");
      cell.title = "Есть выполненная тренировка";
    }

    if (dateKey === todayKey) {
      cell.classList.add("today");
    }

    grid.appendChild(cell);
  }

  summary.textContent =
    `Всего выполнено тренировок: ${validCompleted.length}`;

  history.replaceChildren();

  const sorted = [...validCompleted].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (sorted.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "muted";
    emptyMessage.textContent = "Пока нет выполненных тренировок.";
    history.appendChild(emptyMessage);
    return;
  }

  const workoutNames = {
    monday: "Бег + техника",
    wednesday: "Силовая подготовка",
    saturday: "Бег на выносливость"
  };

  sorted.forEach(item => {
    const entry = document.createElement("div");
    entry.className = "history-item";

    const name = document.createElement("strong");
    name.textContent = workoutNames[item.id] || "Тренировка";

    const date = document.createElement("p");
    date.className = "muted";
    date.textContent = new Date(item.date).toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    entry.append(name, date);
    history.appendChild(entry);
  });
}

// Обработчики кнопок календаря.
const calendarPrevButton = getElement("calendar-prev");
const calendarNextButton = getElement("calendar-next");

if (calendarPrevButton) {
  calendarPrevButton.addEventListener("click", () => {
    calendarDate = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth() - 1,
      1
    );
    renderCalendar();
  });
}

if (calendarNextButton) {
  calendarNextButton.addEventListener("click", () => {
    calendarDate = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth() + 1,
      1
    );
    renderCalendar();
  });
}

// Первое отображение календаря при загрузке приложения.
renderCalendar();

let currentUser = null;

// ================= Data Storage =================
function getStudents() {
  return JSON.parse(localStorage.getItem("students")) || {};
}
function saveStudents(students) {
  localStorage.setItem("students", JSON.stringify(students));
}

// ================= Login =================
function login() {
  const username = document.getElementById("username").value.trim();
  const studentClass = document.getElementById("class-select").value;
  if (!username) return alert("Enter a name!");

  let students = getStudents();
  if (!students[username]) {
    students[username] = { class: studentClass, subjects: {}, points: 0 };
  }
  saveStudents(students);

  currentUser = username;
  document.getElementById("student-name").innerText = username;
  showStudentDashboard();
  showProgress();
  showStudentLeaderboard();
}

function adminLogin() {
  currentUser = "admin";
  document.getElementById("admin-dashboard").classList.add("active");
  document.getElementById("login").classList.remove("active");
  showAdminRecords();
  showAdminLeaderboard();
}

function logout() {
  currentUser = null;
  document.querySelectorAll("section").forEach(sec => sec.classList.remove("active"));
  document.getElementById("login").classList.add("active");
}

// ================= UI Sections =================
function showStudentDashboard() {
  document.getElementById("login").classList.remove("active");
  document.getElementById("admin-dashboard").classList.remove("active");
  document.getElementById("student-dashboard").classList.add("active");
  showSection("games");
}

function showSection(id) {
  document.querySelectorAll("#student-dashboard .content section").forEach(sec => sec.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// ================= Quiz Data =================
let questions = {
  math: [{ q: "12 × 8 = ?", options: ["96", "82", "108"], answer: 0 }],
  english: [{ q: "Plural of 'child'?", options: ["childs", "children"], answer: 1 }],
  gk: [{ q: "How many states in India?", options: ["28", "29"], answer: 0 }],
  science: [
    { q: "Which planet is the Red Planet?", options: ["Venus", "Mars"], answer: 1 },
    { q: "What is the chemical symbol for Sodium?", options: ["Na", "So", "Sn"], answer: 0 },
    { q: "Which organelle is the powerhouse of the cell?", options: ["Nucleus", "Mitochondria", "Ribosome"], answer: 1 },
    { q: "What is Newton’s 3rd Law?", options: ["F=ma", "Every action has equal opposite reaction", "Energy = mc²"], answer: 1 },
    { q: "What is the speed of light in vacuum?", options: ["3×10^8 m/s", "1.5×10^8 m/s", "3×10^6 m/s"], answer: 0 }
  ]
};

let currentQ = 0, score = 0, currentSubject = "";

// ================= Start Game =================
function startGame(subject) {
  currentSubject = subject;
  currentQ = 0;
  score = 0;
  renderQuestion();
}

function renderQuestion() {
  const q = questions[currentSubject][currentQ];
  const area = document.getElementById("game-area");
  area.innerHTML = `
    <div class="quiz-question"><b>${q.q}</b></div>
    ${q.options.map((opt, i) => `<button onclick="checkAnswer(${i})">${opt}</button>`).join("")}
  `;
}

function checkAnswer(i) {
  if (i === questions[currentSubject][currentQ].answer) {
    score += 10;
    alert("✅ Correct!");
  } else {
    alert("❌ Wrong!");
  }
  currentQ++;
  if (currentQ < questions[currentSubject].length) {
    renderQuestion();
  } else {
    alert(`Quiz Finished! Score: ${score}`);
    saveProgress(currentSubject, score);
    showProgress();
    showStudentLeaderboard();
    showAdminLeaderboard();
  }
}

// ================= Memory Puzzle =================
function startMemoryGame() {
  const symbols = ["🍎","🍌","🍎","🍌","🌟","🌟"];
  let shuffled = symbols.sort(() => Math.random() - 0.5);
  let area = document.getElementById("game-area");
  area.innerHTML = shuffled.map((s, i) => `<button id="card${i}" onclick="flipCard(${i},'${s}')">❓</button>`).join(" ");
  window.first = null; window.second = null;
}

function flipCard(i, sym) {
  const btn = document.getElementById("card"+i);
  if (!btn.innerText.includes("❓")) return;
  btn.innerText = sym;
  if (!window.first) {
    window.first = {i, sym};
  } else {
    window.second = {i, sym};
    setTimeout(() => {
      if (window.first.sym !== window.second.sym) {
        document.getElementById("card"+window.first.i).innerText = "❓";
        document.getElementById("card"+window.second.i).innerText = "❓";
      } else {
        alert("✅ Match!");
        updatePoints(5);
      }
      window.first = null; window.second = null;
    }, 600);
  }
}

// ================= Progress =================
function saveProgress(subject, points) {
  let students = getStudents();
  if (!students[currentUser].subjects[subject]) students[currentUser].subjects[subject] = 0;
  students[currentUser].subjects[subject] += points;
  students[currentUser].points += points;
  saveStudents(students);
}

function updatePoints(points) {
  let students = getStudents();
  students[currentUser].points += points;
  saveStudents(students);
  showProgress();
  showStudentLeaderboard();
  showAdminLeaderboard();
}

function showProgress() {
  let students = getStudents();
  let student = students[currentUser];
  const ctx = document.getElementById("progress-chart").getContext("2d");

  if (window.progressChart) window.progressChart.destroy();

  const subjects = Object.keys(student.subjects);
  const points = Object.values(student.subjects);

  // Gradient color effect
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, "#42a5f5");
  gradient.addColorStop(1, "#66bb6a");

  window.progressChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: subjects.length ? subjects.map(s => s.toUpperCase()) : ["No Subjects"],
      datasets: [{
        label: "Points Earned",
        data: points.length ? points : [0],
        backgroundColor: gradient,
        borderRadius: 10
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: `Progress of ${currentUser} (Total: ${student.points} pts)`,
          font: { size: 18 }
        },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.parsed.y} points`
          }
        }
      },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 10 } }
      }
    }
  });
}
function showTeacherAnalytics() {
  const filter = document.getElementById("teacher-subject-filter").value;
  renderClassAverageChart(filter);
  renderTopStudentsChart(filter);
}

function renderClassAverageChart(filter="all") {
  const ctx = document.getElementById("class-average-chart").getContext("2d");
  if (window.classChart) window.classChart.destroy();

  let students = getStudents();
  let classData = {};

  for (let [name, data] of Object.entries(students)) {
    if (!classData[data.class]) classData[data.class] = [];
    let points;
    if (filter === "all") {
      points = data.points;
    } else {
      points = data.subjects[filter] || 0;
    }
    classData[data.class].push(points);
  }

  let labels = Object.keys(classData).map(c => "Class " + c);
  let averages = Object.values(classData).map(points => 
    (points.reduce((a, b) => a + b, 0) / points.length).toFixed(1)
  );

  window.classChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: filter === "all" ? "Average Points (All Subjects)" : `Average Points (${filter.toUpperCase()})`,
        data: averages,
        borderColor: "#ef5350",
        backgroundColor: "rgba(239,83,80,0.2)",
        fill: true,
        tension: 0.3,
        borderWidth: 3,
        pointRadius: 6,
        pointBackgroundColor: "#ef5350"
      }]
    },
    options: {
      plugins: {
        title: { 
          display: true, 
          text: `📈 Class Average Performance (${filter === "all" ? "All Subjects" : filter.toUpperCase()})`, 
          font: { size: 18 } 
        }
      },
      scales: { y: { beginAtZero: true } }
    }
  });
}
function renderTopStudentsChart(filter="all") {
  const ctx = document.getElementById("top-students-chart").getContext("2d");
  if (window.topChart) window.topChart.destroy();

  let students = getStudents();
  let leaderboard = [];

  for (let [name, data] of Object.entries(students)) {
    let points = filter === "all" ? data.points : (data.subjects[filter] || 0);
    leaderboard.push({ name, points });
  }

  leaderboard.sort((a, b) => b.points - a.points);
  leaderboard = leaderboard.slice(0, 5); // Top 5

  let labels = leaderboard.map(s => s.name);
  let points = leaderboard.map(s => s.points);

  window.topChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        label: "Points",
        data: points,
        backgroundColor: ["#42a5f5","#66bb6a","#ffca28","#ab47bc","#ef5350"],
        borderWidth: 2
      }]
    },
    options: {
      plugins: {
        title: { 
          display: true, 
          text: `🏆 Top 5 Students (${filter === "all" ? "All Subjects" : filter.toUpperCase()})`, 
          font: { size: 18 } 
        },
        legend: { position: "right" }
      }
    }
  });
}


// ================= Leaderboard =================
function getLeaderboard() {
  let students = getStudents();
  return Object.entries(students)
    .map(([name, data]) => ({ name, points: data.points, class: data.class }))
    .sort((a, b) => b.points - a.points);
}

function showStudentLeaderboard() {
  const list = document.getElementById("student-leaderboard-list");
  let leaderboard = getLeaderboard();
  list.innerHTML = leaderboard.map(s => `<li>${s.name} (Class ${s.class}) - ${s.points} pts</li>`).join("");
}

function showAdminLeaderboard() {
  const list = document.getElementById("admin-leaderboard");
  let leaderboard = getLeaderboard();
  list.innerHTML = leaderboard.map(s => `<li>${s.name} (Class ${s.class}) - ${s.points} pts</li>`).join("");
}

// ================= Admin Panel =================
function showAdminRecords() {
  let students = getStudents();
  const div = document.getElementById("admin-progress");
  div.innerHTML = Object.entries(students).map(([name, data]) => `
    <div><b>${name}</b> (Class ${data.class}) → ${data.points} pts
      <br>${Object.entries(data.subjects).map(([s, p]) => `${s}: ${p} pts`).join(", ")}
    </div><hr>
  `).join("");
}

function addQuestion() {
  const subject = document.getElementById("admin-subject").value;
  const q = document.getElementById("admin-question").value;
  const opts = document.getElementById("admin-options").value.split(",");
  const ans = parseInt(document.getElementById("admin-answer").value);

  if (q && opts.length > 1) {
    questions[subject].push({ q, options: opts, answer: ans });
    alert("✅ Question added to " + subject);
  }
}

setInterval(() => { 
  if (currentUser==="admin") { 
    showAdminRecords(); 
    showAdminLeaderboard();
    showTeacherAnalytics();
  }
}, 5000);

// ✅ Simple AI Chatbot Simulation (replace with real API later)
// function sendChat() {
//   const input = document.getElementById("chat-input");
//   const message = input.value.trim();
//   if (!message) return;

//   const chatWindow = document.getElementById("chat-window");

//   // Add user message
//   const userMsg = document.createElement("div");
//   userMsg.className = "chat-message chat-user";
//   userMsg.innerText = "🧑: " + message;
//   chatWindow.appendChild(userMsg);

//   // Clear input
//   input.value = "";

//   // Simulated AI response (basic)
//   setTimeout(() => {
//     const botMsg = document.createElement("div");
//     botMsg.className = "chat-message chat-bot";

//     // ✅ Dummy responses — you can later connect to an AI API
//     let response = "I'm still learning. Can you try rephrasing?";
//     if (message.toLowerCase().includes("photosynthesis")) {
//       response = "🌱 Photosynthesis is the process by which plants make food using sunlight, water, and carbon dioxide.";
//     } else if (message.toLowerCase().includes("pi")) {
//       response = "π (pi) is a mathematical constant approximately equal to 3.14159.";
//     } else if (message.toLowerCase().includes("electricity")) {
//       response = "⚡ Electricity is the flow of electric charge, usually through conductors like wires.";
//     }

//     botMsg.innerText = "🤖: " + response;
//     chatWindow.appendChild(botMsg);

//     // Auto-scroll
//     chatWindow.scrollTop = chatWindow.scrollHeight;
//   }, 500);
// }

async function sendChat() {
  const input = document.getElementById("chat-input");
  const message = input.value.trim();
  if (!message) return;

  const chatWindow = document.getElementById("chat-window");

  // Add user message
  const userMsg = document.createElement("div");
  userMsg.className = "chat-message chat-user";
  userMsg.innerText = "🧑: " + message;
  chatWindow.appendChild(userMsg);
  input.value = "";

  // Loading message
  const botMsg = document.createElement("div");
  botMsg.className = "chat-message chat-bot";
  botMsg.innerText = "🤖: Thinking...";
  chatWindow.appendChild(botMsg);

  // Call backend AI API
  try {
    const res = await fetch("http://localhost:5000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: message })
    });
    const data = await res.json();
    botMsg.innerText = "🤖: " + (data.answer || "Sorry, I couldn't find an answer.");
  } catch (err) {
    botMsg.innerText = "❌ Error: Could not connect to AI server.";
  }

  // Auto-scroll
  chatWindow.scrollTop = chatWindow.scrollHeight;
}
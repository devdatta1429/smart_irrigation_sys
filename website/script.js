import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  onValue,
  set
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// =====================================================
// FIREBASE CONFIGURATION
// Project: smart-irrigation-75b21
// =====================================================
const firebaseConfig = {
  apiKey: "AIzaSyBxOgb-v8_NMsQpdGUEIZ1oyhm52-R8Vd4",
  authDomain: "smart-irrigation-75b21.firebaseapp.com",
  databaseURL: "https://smart-irrigation-75b21-default-rtdb.firebaseio.com",
  projectId: "smart-irrigation-75b21",
  storageBucket: "smart-irrigation-75b21.firebasestorage.app",
  messagingSenderId: "106625463373",
  appId: "1:106625463373:web:5c72202abc61f1853ed804",
  measurementId: "G-2PK4ML6655"
};

let db = null;
let firebaseReady = false;

// =====================================================
// APPLICATION STATE
// =====================================================
const state = {
  isDeviceOnline: false,
  isManualMode: false,
  motorReportedState: false,
  moisturePercent: null,
  moistureRaw: null,
  temperature: null,
  humidity: null,
  lastHeartbeat: 0,
  chart: null,
  chartInitialized: false
};

// =====================================================
// DOM ELEMENT REFERENCES
// =====================================================
const dom = {};

function getElements() {
  const ids = [
    "deviceBadge",
    "deviceStatusText",
    "moistureVal",
    "moistureBar",
    "moistureStatus",
    "motorStateVal",
    "pipeBar",
    "pumpSymbol",
    "motorModeSub",
    "btnManual",
    "btnAuto",
    "controlModeDescription",
    "motorStateText",
    "offlineAlert",
    "motorToggleBtn",
    "motorBtnText",
    "spinner",
    "confirmModal",
    "confirmActionBtn",
    "chartTimeLabel",
    "toast",
    "tempCard",
    "tempVal",
    "tempStatus",
    "humidityCard",
    "humidityVal",
    "humidityStatus"
  ];

  ids.forEach(id => {
    dom[id] = document.getElementById(id);
  });
}

function setText(id, value) {
  if (dom[id]) {
    dom[id].textContent = value;
  }
}

function showElement(id) {
  if (dom[id]) {
    dom[id].classList.remove("hidden");
  }
}

function hideElement(id) {
  if (dom[id]) {
    dom[id].classList.add("hidden");
  }
}

// =====================================================
// NOTIFICATIONS
// =====================================================
function showToast(message) {
  if (!dom.toast) {
    console.log("[Toast]", message);
    return;
  }

  dom.toast.textContent = message;
  dom.toast.classList.remove("hidden");

  setTimeout(() => {
    dom.toast?.classList.add("hidden");
  }, 3500);
}

// =====================================================
// CHART
// =====================================================
function initChart() {
  const canvas = document.getElementById("moistureChart");
  if (!canvas || typeof Chart === "undefined") {
    return;
  }

  state.chart = new Chart(canvas, {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: "Soil Moisture (%)",
        data: [],
        borderColor: "#2ecc71",
        backgroundColor: "rgba(46, 204, 113, 0.12)",
        fill: true,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: 3,
        pointBackgroundColor: "#27ae60"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          grid: { color: "rgba(0,0,0,0.06)" },
          ticks: { color: "#526655", callback: v => v + "%" }
        },
        x: {
          grid: { display: false },
          ticks: { color: "#526655", maxTicksLimit: 6 }
        }
      }
    }
  });

  state.chartInitialized = true;
}

function pushChart(percent) {
  if (!state.chart) return;

  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  state.chart.data.labels.push(now);
  state.chart.data.datasets[0].data.push(percent);

  // Keep last 15 points
  if (state.chart.data.labels.length > 15) {
    state.chart.data.labels.shift();
    state.chart.data.datasets[0].data.shift();
  }

  state.chart.update("none");
}

// =====================================================
// SENSOR TELEMETRY HANDLERS
// =====================================================
function handleMoisture(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    console.warn("Invalid moisture value:", value);
    return;
  }

  const percent = Math.max(0, Math.min(100, Math.round(number)));
  state.moisturePercent = percent;

  setText("moistureVal", percent);

  if (dom.moistureBar) {
    dom.moistureBar.style.width = percent + "%";
    if (percent < 30) {
      dom.moistureBar.style.background = "#e74c3c";
    } else if (percent < 60) {
      dom.moistureBar.style.background = "#f39c12";
    } else {
      dom.moistureBar.style.background = "#2ecc71";
    }
  }

  if (percent < 30) {
    setText("moistureStatus", "Soil is dry — needs watering");
  } else if (percent < 60) {
    setText("moistureStatus", "Moisture is adequate");
  } else {
    setText("moistureStatus", "Soil is well hydrated");
  }

  setText("chartTimeLabel", "Last update: " + new Date().toLocaleTimeString());

  pushChart(percent);
  recordHeartbeat();
}

function handleTemperature(value) {
  const val = Number(value);
  if (!Number.isFinite(val)) return;

  state.temperature = val;
  setText("tempVal", val.toFixed(1));
  if (dom.tempVal) dom.tempVal.classList.remove("muted");
  if (dom.tempCard) dom.tempCard.classList.remove("inactive");
  setText("tempStatus", "Ambient Field Temp");
  recordHeartbeat();
}

function handleHumidity(value) {
  const val = Number(value);
  if (!Number.isFinite(val)) return;

  state.humidity = val;
  setText("humidityVal", Math.round(val));
  if (dom.humidityVal) dom.humidityVal.classList.remove("muted");
  if (dom.humidityCard) dom.humidityCard.classList.remove("inactive");
  setText("humidityStatus", "Relative Humidity");
  recordHeartbeat();
}

// =====================================================
// DEVICE STATUS / HEARTBEAT
// =====================================================
function recordHeartbeat() {
  state.lastHeartbeat = Date.now();
  setOnline(true);
}

function setOnline(online) {
  state.isDeviceOnline = online;

  if (online) {
    if (dom.deviceBadge) {
      dom.deviceBadge.className = "status-badge online";
    }
    setText("deviceStatusText", "Online");
    hideElement("offlineAlert");
  } else {
    if (dom.deviceBadge) {
      dom.deviceBadge.className = "status-badge offline";
    }
    setText("deviceStatusText", "Offline");
    showElement("offlineAlert");
  }

  renderMode();
}

// =====================================================
// MOTOR & CONTROL MODE DISPLAY
// =====================================================
function renderMotor(isOn) {
  state.motorReportedState = isOn;
  hideElement("spinner");

  setText("motorStateVal", isOn ? "ON" : "OFF");
  setText("motorStateText", isOn ? "ON" : "OFF");
  setText("motorBtnText", isOn ? "Turn OFF" : "Turn ON");

  if (dom.motorStateVal) {
    dom.motorStateVal.classList.toggle("active", isOn);
  }
  if (dom.pipeBar) {
    dom.pipeBar.classList.toggle("active", isOn);
  }
  if (dom.pumpSymbol) {
    dom.pumpSymbol.classList.toggle("spinning", isOn);
  }
  if (dom.motorStateText) {
    dom.motorStateText.className = isOn ? "on" : "off";
  }
  if (dom.motorToggleBtn) {
    dom.motorToggleBtn.className = isOn ? "btn-motor btn-off" : "btn-motor";
  }

  renderMode();
}

function renderMode() {
  if (dom.btnManual) {
    dom.btnManual.classList.toggle("active", state.isManualMode);
  }
  if (dom.btnAuto) {
    dom.btnAuto.classList.toggle("active", !state.isManualMode);
  }

  setText(
    "motorModeSub",
    state.isManualMode ? "Manual Mode" : "Automatic Mode"
  );

  setText(
    "controlModeDescription",
    state.isManualMode
      ? "Manual mode: You have direct control of the pump."
      : "Automatic mode: NodeMCU controls watering based on soil moisture."
  );

  if (dom.motorToggleBtn) {
    dom.motorToggleBtn.disabled = !state.isDeviceOnline || !state.isManualMode;
  }
}

// =====================================================
// CONTROL ACTIONS (Exposed to HTML window.app)
// =====================================================
window.app = {
  async setMode(isManual) {
    if (!firebaseReady || !db) {
      showToast("Firebase is not connected.");
      return;
    }

    if (!state.isDeviceOnline) {
      showToast("Device is offline. Check NodeMCU Wi-Fi.");
      return;
    }

    try {
      await set(ref(db, "control/manual_control"), Boolean(isManual));
      showToast(isManual ? "Switched to Manual Mode." : "Switched to Automatic Mode.");
    } catch (error) {
      console.error("Mode update failed:", error);
      showToast("Failed to switch mode: " + error.message);
    }
  },

  toggleMotor() {
    if (!state.isDeviceOnline || !state.isManualMode) {
      showToast("Pump control is unavailable.");
      return;
    }

    const nextState = !state.motorReportedState;

    if (nextState && dom.confirmModal) {
      showElement("confirmModal");
      if (dom.confirmActionBtn) {
        dom.confirmActionBtn.onclick = () => {
          this.closeModal();
          this.executeCommand(true);
        };
      }
    } else {
      this.executeCommand(false);
    }
  },

  async executeCommand(isOn) {
    if (!firebaseReady || !db) {
      showToast("Firebase is not connected.");
      return;
    }

    if (!state.isDeviceOnline || !state.isManualMode) {
      showToast("Pump control is unavailable.");
      return;
    }

    showElement("spinner");
    if (dom.motorToggleBtn) {
      dom.motorToggleBtn.disabled = true;
    }

    try {
      await set(ref(db, "control/motor_state"), Boolean(isOn));
      showToast(isOn ? "Starting pump..." : "Stopping pump...");
    } catch (error) {
      console.error("Motor command failed:", error);
      showToast("Command failed: " + error.message);
      hideElement("spinner");
    } finally {
      renderMode();
    }
  },

  closeModal() {
    hideElement("confirmModal");
  }
};

// =====================================================
// FIREBASE LISTENERS
// =====================================================
function setupFirebase() {
  try {
    const app = initializeApp(firebaseConfig);
    db = getDatabase(app);
    firebaseReady = true;
    console.log("Firebase connected successfully to RTDB.");
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    setOnline(false);
    showToast("Firebase connection failed: " + error.message);
    return;
  }

  // 1. Live Soil Moisture Percentage
  onValue(
    ref(db, "sensors/moisture"),
    snapshot => {
      const value = snapshot.val();
      if (value !== null && value !== undefined) {
        handleMoisture(value);
      }
    },
    error => {
      console.error("Moisture read failed:", error);
      showToast("Database Permission Denied! Check Firebase Rules.");
    }
  );

  // 2. Temperature (if DHT11 connected)
  onValue(
    ref(db, "sensors/temperature"),
    snapshot => {
      const val = snapshot.val();
      if (val !== null && val !== undefined) {
        handleTemperature(val);
      }
    }
  );

  // 3. Humidity (if DHT11 connected)
  onValue(
    ref(db, "sensors/humidity"),
    snapshot => {
      const val = snapshot.val();
      if (val !== null && val !== undefined) {
        handleHumidity(val);
      }
    }
  );

  // 4. Manual / Automatic Mode
  onValue(
    ref(db, "control/manual_control"),
    snapshot => {
      state.isManualMode = snapshot.val() === true;
      renderMode();
    }
  );

  // 5. Motor Reported State (checks device actual state or requested state)
  onValue(
    ref(db, "device/motor_state"),
    snapshot => {
      const value = snapshot.val();
      if (typeof value === "boolean") {
        renderMotor(value);
        recordHeartbeat();
      }
    }
  );

  // Fallback listener for control/motor_state
  onValue(
    ref(db, "control/motor_state"),
    snapshot => {
      const value = snapshot.val();
      if (typeof value === "boolean" && !state.motorReportedState) {
        renderMotor(value);
      }
    }
  );

  // 6. Device Online Status
  onValue(
    ref(db, "device/status"),
    snapshot => {
      const status = snapshot.val();
      if (status === "online") {
        recordHeartbeat();
      } else if (status === "offline") {
        setOnline(false);
      }
    }
  );

  // Watchdog: If no data arrives for 25 seconds, mark device offline
  setInterval(() => {
    if (state.lastHeartbeat > 0 && Date.now() - state.lastHeartbeat > 25000) {
      setOnline(false);
    }
  }, 5000);
}

// =====================================================
// INITIALIZATION
// =====================================================
function startApp() {
  getElements();
  initChart();
  setupFirebase();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startApp);
} else {
  startApp();
}


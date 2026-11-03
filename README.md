# Smart Irrigation System 🌱

An IoT-based smart irrigation and farm monitoring system using NodeMCU ESP8266, Firebase Realtime Database and a web dashboard.

---

## 1. Project Overview

The Smart Irrigation System continuously monitors soil moisture, air temperature, and relative humidity. It allows farmers to monitor their crop fields in real time, control a water pump manually through a responsive web application, and supports automated soil moisture-based irrigation.

---

## 2. Technologies Used

- **Hardware Microcontroller:** NodeMCU ESP8266 (Wi-Fi enabled)
- **Development Environment:** Arduino IDE (C++ / Arduino framework)
- **Cloud Database:** Google Firebase Realtime Database
- **Cloud Hosting:** Firebase Hosting
- **Web Frontend:** HTML5, CSS3, JavaScript (ES6 Modules, Chart.js)

---

## 3. Hardware Components

- NodeMCU ESP8266 Module
- YL-69 Soil Moisture Sensor (Analog probe + LM393 comparator)
- DHT11 Temperature and Humidity Sensor
- 1-Channel 5V Optocoupler Relay Module
- Submersible Mini DC Water Pump
- External DC Power Supply (for pump)
- Breadboard & Jumper wires

---

## 4. Main Features

- **Real-time Soil Moisture Telemetry:** Proportional percentage conversion with live progress bar and status warnings.
- **Microclimate Tracking:** Ambient temperature and air humidity readings from DHT11.
- **Manual Motor Control:** Real-time ON/OFF pump control directly from the web dashboard with confirmation safety modals.
- **Automatic Irrigation Mode:** NodeMCU monitors soil dryness thresholds and activates watering automatically.
- **Live Device Heartbeat:** Detects and indicates when NodeMCU is online or offline.
- **Historical Monitoring:** Interactive Chart.js trend lines tracking soil hydration history.

---

## 5. Project Structure

```
Smart-Irrigation-System/
├── docs/
│   ├── PROJECT_REPORT.md     # Full comprehensive technical project report
│   ├── PROJECT_URLS.md       # Project links, Firebase paths and endpoints
│   ├── CONNECTIONS.md        # Hardware wiring and pinout instructions
│   ├── COMPONENTS.md         # Component bill of materials and specifications
│   └── LIBRARIES.md          # Required Arduino libraries list
├── firmware/
│   ├── SmartIrrigation.ino   # NodeMCU Arduino firmware source code
│   └── secrets.example.h     # Template for private credentials
├── website/                  # Website source directory
│   ├── index.html            # Dashboard markup
│   ├── style.css             # Light-theme agricultural styles
│   ├── script.js             # Firebase real-time state machine
│   └── firebase-config.js    # Firebase web configuration
├── firebase/
│   ├── database.rules.json   # Realtime Database security rules
│   ├── firebase.json         # Firebase Hosting deployment config
│   └── .firebaserc           # Firebase project link
├── README.md                 # Project documentation
├── LICENSE                   # MIT License
└── .gitignore                # Git ignore rules for credentials and build files
```

---

## 6. Firebase Integration

Firebase Realtime Database stores live sensor readings, device status, and bidirectional pump control commands:

- **Live Website:** [https://smart-irrigation-75b21.web.app/](https://smart-irrigation-75b21.web.app/)
- **Database Endpoint:** [https://smart-irrigation-75b21-default-rtdb.firebaseio.com/](https://smart-irrigation-75b21-default-rtdb.firebaseio.com/)
- **Firebase Console:** [https://console.firebase.google.com/project/smart-irrigation-75b21/](https://console.firebase.google.com/project/smart-irrigation-75b21/)

---

## 7. How to Run

### Step 1: Hardware Wiring
Connect all sensors and relay to the NodeMCU according to [docs/CONNECTIONS.md](docs/CONNECTIONS.md).

### Step 2: Upload Firmware
1. Open `firmware/SmartIrrigation.ino` in Arduino IDE.
2. Select Board: **NodeMCU 1.0 (ESP8266 Module)** and your COM port.
3. Verify that the required libraries from [docs/LIBRARIES.md](docs/LIBRARIES.md) are installed.
4. Click **Upload** and open Serial Monitor at **115200 baud**.

### Step 3: Deploy Website
Navigate to the `firebase/` directory in your terminal and deploy:
```bash
cd firebase
firebase deploy
```
*(Alternatively, from the project root: `firebase deploy --config firebase/firebase.json`)*.

Open [https://smart-irrigation-75b21.web.app/](https://smart-irrigation-75b21.web.app/) to view the live dashboard.

---

## 8. Safety & Operational Precautions

- Power the DC pump from a separate power source; do not draw motor operating current through the NodeMCU 3.3V rail.
- Ensure the relay module is rated appropriately for your motor voltage and current.
- Always check that water supply is connected before engaging the pump manually.

---

## 9. License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

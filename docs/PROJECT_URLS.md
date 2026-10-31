# Smart Irrigation System – Project URLs & Configuration

## Project Information

**Project Name:** Smart Irrigation System

**Firebase Project ID:** `smart-irrigation-75b21`

---

## Important URLs

| Service                    | URL                                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Live Website               | [https://smart-irrigation-75b21.web.app/](https://smart-irrigation-75b21.web.app/)                                                                       |
| Firebase Realtime Database | [https://smart-irrigation-75b21-default-rtdb.firebaseio.com/](https://smart-irrigation-75b21-default-rtdb.firebaseio.com/)                               |
| Firebase Console           | [https://console.firebase.google.com/project/smart-irrigation-75b21/](https://console.firebase.google.com/project/smart-irrigation-75b21/)               |
| Firebase Hosting           | [https://console.firebase.google.com/project/smart-irrigation-75b21/hosting](https://console.firebase.google.com/project/smart-irrigation-75b21/hosting) |

---

## Project Directory Organization

All configurations and source files are modularized:

- **`firmware/`**: Contains the NodeMCU sketch (`SmartIrrigation.ino`) and credentials template (`secrets.example.h`).
- **`website/`**: Contains the web dashboard (`index.html`, `style.css`, `script.js`, `firebase-config.js`).
- **`firebase/`**: Contains Firebase Hosting and RTDB configurations (`firebase.json`, `database.rules.json`, `.firebaserc`).
- **`docs/`**: Technical documentation, wiring diagrams, BOM, and URLs.

---

## Firebase Database Structure

```
/
├── control/
│   ├── manual_control      (boolean: true = manual, false = auto)
│   └── motor_state         (boolean: true = ON, false = OFF)
│
├── device/
│   ├── status              (string: "online" / "offline")
│   ├── last_seen           (integer: timestamp/uptime)
│   ├── dht_status          (string: "connected" / "error")
│   └── motor_state         (boolean: actual relay status)
│
└── sensors/
    ├── moisture            (integer: 0 - 100 %)
    ├── moisture_raw        (integer: 0 - 1023 ADC)
    ├── humidity            (float: relative humidity %)
    └── temperature         (float: degrees Celsius)
```

---

## Deployment Command

To deploy hosting and database rules from the `firebase/` directory:

```bash
cd firebase
firebase deploy
```

*(Or from the project root directory: `firebase deploy --config firebase/firebase.json`)*.

---

**Note:** Never store Wi-Fi passwords, Firebase database secrets, or private credentials in this document or a public repository.

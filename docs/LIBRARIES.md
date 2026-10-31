# Required Arduino Libraries

This document details the Arduino libraries required to compile and run the firmware on the NodeMCU ESP8266.

---

## 1. Libraries List

Install the following libraries via the **Arduino IDE Library Manager** (`Sketch` -> `Include Library` -> `Manage Libraries...`) or download them from their official GitHub repositories:

| Library Name | Author / Maintainer | Version Recommended | Purpose |
| :--- | :--- | :--- | :--- |
| **ESP8266WiFi** | ESP8266 Community | Built-in with board package | Handles 802.11 b/g/n Wi-Fi connections & reconnection |
| **FirebaseESP8266** | Mobizt | v4.4.14 or later | Fast, lightweight Firebase Realtime Database client for ESP8266 |
| **DHT sensor library** | Adafruit | v1.4.4 or later | Reads temperature and relative humidity from DHT11 / DHT22 |
| **Adafruit Unified Sensor** | Adafruit | v1.1.9 or later | Sensor driver dependency required by Adafruit DHT library |

---

## 2. ESP8266 Board Package Installation

If you haven't installed the ESP8266 core board package in Arduino IDE:

1. Open Arduino IDE.
2. Go to **File** $\rightarrow$ **Preferences**.
3. In **Additional Boards Manager URLs**, paste:
   ```
   http://arduino.esp8266.com/stable/package_esp8266com_index.json
   ```
4. Open **Tools** $\rightarrow$ **Board** $\rightarrow$ **Boards Manager**.
5. Search for `esp8266` and click **Install** (by *ESP8266 Community*).
6. Under **Tools** $\rightarrow$ **Board**, select **NodeMCU 1.0 (ESP8266 Module)**.


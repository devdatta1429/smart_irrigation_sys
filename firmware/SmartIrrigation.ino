#include <DHT.h>
#include <ESP8266WiFi.h>
#include <FirebaseESP8266.h>
#include <math.h>

// ==================================================
// 1. WI-FI CONFIGURATION
// ==================================================
#define WIFI_SSID "Thorat"
#define WIFI_PASSWORD "15012006"

// ==================================================
// 2. FIREBASE CONFIGURATION
// ==================================================
#define FIREBASE_HOST "smart-irrigation-75b21-default-rtdb.firebaseio.com"
#define FIREBASE_AUTH "fHIUgmEgeOzCqws9GEnLEec47WGSW6Z2IHvx17FK"

// ==================================================
// 3. HARDWARE PINS
// ==================================================
#define MOISTURE_PIN A0
#define RELAY_PIN D1 // Check: D1 or D3 depending on your relay wire
#define DHT_PIN D2
#define DHT_TYPE DHT11

// Relay logic (Most 5V modules are active-LOW)
#define RELAY_ON LOW
#define RELAY_OFF HIGH

// ==================================================
// 4. SOIL MOISTURE CALIBRATION
// ==================================================
// In air / dry soil: ~850-1023
// In wet water/soil: ~350-450
#define DRY_RAW 850
#define WET_RAW 400

// ==================================================
// 5. TIMING CONSTANTS (millis)
// ==================================================
const unsigned long SENSOR_INTERVAL = 2000;  // Read sensors every 2s
const unsigned long CONTROL_INTERVAL = 1000; // Check web command every 1s
const unsigned long UPLOAD_INTERVAL = 3000;  // Upload to Firebase every 3s
const unsigned long WIFI_RETRY_INTERVAL = 8000;

// ==================================================
// 6. OBJECTS
// ==================================================
DHT dht(DHT_PIN, DHT_TYPE);
FirebaseData fbdo;
FirebaseConfig config;
FirebaseAuth auth;

// ==================================================
// 7. VARIABLES
// ==================================================
float humidity = NAN;
float temperature = NAN;
int moistureRaw = 0;
int moisturePercent = 0;

bool pumpState = false;
bool manualMode = false;
bool webCommandPump = false;

unsigned long lastSensorRead = 0;
unsigned long lastControlRead = 0;
unsigned long lastUpload = 0;
unsigned long lastWiFiRetry = 0;

// ==================================================
// 8. SOIL MOISTURE CALCULATION
// ==================================================
int getMoisturePercent(int raw) {
  if (DRY_RAW <= WET_RAW)
    return 0;
  float percent = (float)(DRY_RAW - raw) * 100.0f / (float)(DRY_RAW - WET_RAW);
  return constrain((int)roundf(percent), 0, 100);
}

// ==================================================
// 9. PUMP CONTROL
// ==================================================
void setPump(bool turnOn) {
  if (pumpState == turnOn)
    return;

  pumpState = turnOn;
  digitalWrite(RELAY_PIN, turnOn ? RELAY_ON : RELAY_OFF);

  Serial.print("Pump state changed: ");
  Serial.println(turnOn ? "ON" : "OFF");
}

// ==================================================
// 10. WIFI CONNECTION
// ==================================================
void startWiFi() {
  Serial.print("Connecting to Wi-Fi: ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.persistent(false);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 25) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWiFi not connected yet, will retry in background.");
  }
}

void checkWiFi() {
  if (WiFi.status() == WL_CONNECTED)
    return;

  unsigned long now = millis();
  if (now - lastWiFiRetry >= WIFI_RETRY_INTERVAL) {
    lastWiFiRetry = now;
    Serial.println("Wi-Fi dropped. Reconnecting...");
    WiFi.reconnect();
  }
}

// ==================================================
// 11. READ SENSORS
// ==================================================
void readSensors() {
  // Soil moisture
  moistureRaw = analogRead(MOISTURE_PIN);
  moisturePercent = getMoisturePercent(moistureRaw);

  // DHT11
  float newH = dht.readHumidity();
  float newT = dht.readTemperature();

  if (!isnan(newH) && !isnan(newT)) {
    humidity = newH;
    temperature = newT;
  }

  // Serial Monitor output
  Serial.println("-----------------------------");
  Serial.print("Soil Raw: ");
  Serial.print(moistureRaw);
  Serial.print(" | Moisture: ");
  Serial.print(moisturePercent);
  Serial.println("%");

  if (!isnan(temperature)) {
    Serial.print("Temp: ");
    Serial.print(temperature);
    Serial.print(" C | Humidity: ");
    Serial.print(humidity);
    Serial.println("%");
  }

  Serial.print("Pump: ");
  Serial.println(pumpState ? "ON" : "OFF");
  Serial.println("-----------------------------");
}

// ==================================================
// 12. READ WEBSITE COMMANDS (CONTROL)
// ==================================================
void readWebsiteCommand() {
  if (WiFi.status() != WL_CONNECTED || !Firebase.ready())
    return;

  // 1. Check if user enabled manual control on the website
  if (Firebase.getBool(fbdo, "/control/manual_control")) {
    manualMode = fbdo.boolData();
  }

  // 2. Control logic
  if (manualMode) {
    // MANUAL MODE: obey website pump button
    if (Firebase.getBool(fbdo, "/control/motor_state")) {
      webCommandPump = fbdo.boolData();
      setPump(webCommandPump);
    }
  } else {
    // AUTOMATIC MODE: water if soil is dry (< 30%)
    if (moisturePercent < 30) {
      setPump(true);
    } else if (moisturePercent > 55) {
      setPump(false);
    }
  }
}

// ==================================================
// 13. UPLOAD DATA TO FIREBASE
// ==================================================
void uploadData() {
  if (WiFi.status() != WL_CONNECTED || !Firebase.ready()) {
    Serial.println("Firebase not ready. Skipping upload.");
    return;
  }

  // 1. Upload Soil Moisture (percentage for web display)
  if (Firebase.setInt(fbdo, "/sensors/moisture", moisturePercent)) {
    Serial.println("-> Uploaded moisture percentage.");
  } else {
    Serial.print("Moisture upload error: ");
    Serial.println(fbdo.errorReason());
  }

  // 2. Upload Raw Sensor Value
  Firebase.setInt(fbdo, "/sensors/moisture_raw", moistureRaw);

  // 3. Upload DHT11 if available
  if (!isnan(humidity)) {
    Firebase.setFloat(fbdo, "/sensors/humidity", humidity);
  }
  if (!isnan(temperature)) {
    Firebase.setFloat(fbdo, "/sensors/temperature", temperature);
  }

  // 4. Upload actual pump state
  Firebase.setBool(fbdo, "/device/motor_state", pumpState);

  // 5. Always update heartbeat & online status
  Firebase.setString(fbdo, "/device/status", "online");
  Firebase.setInt(fbdo, "/device/last_seen", (int)(millis() / 1000));

  Serial.println("-> Telemetry & Heartbeat updated successfully.");
}

// ==================================================
// 14. SETUP
// ==================================================
void setup() {
  Serial.begin(115200);
  delay(300);

  Serial.println("\n==================================");
  Serial.println("   SMART IRRIGATION SYSTEM       ");
  Serial.println("==================================");

  // Relay initialization (ensure OFF initially)
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, RELAY_OFF);

  // Start DHT
  dht.begin();

  // Connect Wi-Fi
  startWiFi();

  // Configure Firebase
  config.host = FIREBASE_HOST;
  config.signer.tokens.legacy_token = FIREBASE_AUTH;

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  fbdo.setResponseSize(1024);

  Serial.println("NodeMCU Setup Complete.");
}

// ==================================================
// 15. MAIN LOOP
// ==================================================
void loop() {
  unsigned long now = millis();

  // Wi-Fi check
  checkWiFi();
  if (WiFi.status() != WL_CONNECTED) {
    delay(20);
    return;
  }

  // 1. Read local sensors
  if (now - lastSensorRead >= SENSOR_INTERVAL) {
    lastSensorRead = now;
    readSensors();
  }

  // 2. Read website control commands
  if (now - lastControlRead >= CONTROL_INTERVAL) {
    lastControlRead = now;
    readWebsiteCommand();
  }

  // 3. Upload data to Firebase
  if (now - lastUpload >= UPLOAD_INTERVAL) {
    lastUpload = now;
    uploadData();
  }

  delay(20);
}


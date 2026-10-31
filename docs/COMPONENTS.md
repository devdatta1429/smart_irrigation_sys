# Components & Technical Specifications

This document lists all hardware components, modules, and parts used in the Smart Irrigation System.

---

## 1. Bill of Materials (BOM)

| No. | Component | Quantity | Key Specifications | Function in System |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **NodeMCU ESP8266** (v1.0 / v2 / v3) | 1 | 80/160 MHz Tensilica L106, 4MB Flash, 2.4GHz Wi-Fi (802.11 b/g/n) | Main microcontroller & IoT cloud gateway |
| 2 | **Soil Moisture Sensor** (YL-69 + LM393) | 1 | Operating voltage: 3.3V - 5V, Analog output: 0V - 3.3V | Measures volumetric water content in soil |
| 3 | **DHT11 Sensor** | 1 | Humidity range: 20-90% RH (±5%), Temp range: 0-50°C (±2°C) | Measures ambient temperature & relative humidity |
| 4 | **Single-Channel 5V Relay Module** | 1 | Optocoupler isolated, Max load: AC 250V/10A, DC 30V/10A | Electronically switches high-current DC water pump |
| 5 | **Mini Submersible DC Water Pump** | 1 | Operating Voltage: 3V - 6V / 12V DC, Flow rate: 80 - 120 L/H | Delivers irrigation water to plant roots |
| 6 | **Silicone Flexible Tubing** | 1 meter | Inner diameter: ~6-8mm | Conveys water from container to crop soil |
| 7 | **External Power Supply** | 1 | 5V / 2A Micro-USB adapter (for NodeMCU) + separate DC source for pump | Supplies stable electrical power to logic and actuators |
| 8 | **Breadboard & Jumper Wires** | 1 set | Male-to-Male, Male-to-Female jumper cables | Interconnects sensors and modules to NodeMCU |

---

## 2. Component Pinout Diagrams & Details

### NodeMCU ESP8266
- **Operating Voltage:** 3.3V logic (Vin accepts 5V via USB).
- **ADC Pin (A0):** Reads analog voltage between 0V and 1.0V (attenuated internally to 0V - 3.3V on NodeMCU boards).
- **GPIO Pins:** D1 (GPIO5), D2 (GPIO4), D3 (GPIO0).

### Soil Moisture Sensor
- Dual-prong probe inserted into soil.
- LM393 comparator board provides both digital output (potentiometer threshold) and analog output (`A0`). In this system, the analog output is used for proportional percentage calculations.

### DHT11 Sensor
- Single-bus digital interface for temperature and relative humidity telemetry.
- Sampling rate: ~1 Hz (1 reading per second).


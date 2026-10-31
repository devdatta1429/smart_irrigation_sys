# Hardware Connections & Wiring Guide

This document describes the exact pin connections for the Smart Irrigation System using the NodeMCU ESP8266 microcontroller.

---

## 1. NodeMCU Pin Mapping Overview

| Component | Component Pin | NodeMCU Pin | GPIO | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Soil Moisture Sensor** | VCC | 3.3V / 3V3 | - | Power supply |
| | GND | GND | - | Ground reference |
| | A0 (Analog Out) | A0 (ADC0) | ADC0 | Analog moisture reading (0 - 1023) |
| **DHT11 Sensor** | VCC (+) | 3.3V / 3V3 | - | Power supply |
| | GND (-) | GND | - | Ground reference |
| | DATA (Out) | D2 | GPIO4 | Digital temperature & humidity data |
| **5V Relay Module** | VCC | Vin (5V) | - | Powered from 5V USB rail |
| | GND | GND | - | Common ground |
| | IN (Signal) | D1 | GPIO5 | Active-LOW control signal |
| **DC Water Pump** | Positive (+) | Relay NO (Normally Open) | - | Switched through relay contact |
| | Negative (-) | Power Supply (-) | - | Return ground to external DC source |
| **External DC Source** | Positive (+) | Relay COM (Common) | - | DC power supply for pump |

---

## 2. Detailed Wiring Instructions

### A. Soil Moisture Sensor (YL-69 Probe + Comparator Module)
1. Connect the two probe pins to the sensor amplifier module pins using jumper wires.
2. Connect **VCC** on the module to **3V3** on the NodeMCU.
3. Connect **GND** on the module to **GND** on the NodeMCU.
4. Connect **A0** (analog pin) on the module to **A0** on the NodeMCU.

### B. DHT11 Temperature & Humidity Sensor
1. Connect **VCC** / pin 1 to **3V3** on the NodeMCU.
2. Connect **DATA** / pin 2 to **D2** (GPIO4) on the NodeMCU.
3. Connect **GND** / pin 4 to **GND** on the NodeMCU.
*(Note: If using a 4-pin DHT11 bare sensor without a breakout board, place a 10kΩ pull-up resistor between VCC and DATA).*

### C. 5V Relay Module & DC Submersible Pump
1. Connect **VCC** on the relay to **Vin** (5V from micro-USB) on the NodeMCU.
2. Connect **GND** on the relay to **GND** on the NodeMCU.
3. Connect **IN** on the relay to **D1** (GPIO5) on the NodeMCU.
4. For the DC water pump circuit:
   - Connect the **COM** (Common) terminal of the relay to the Positive terminal of your pump power supply (e.g. 5V/9V/12V DC adapter or battery).
   - Connect the **NO** (Normally Open) terminal of the relay to the Red/Positive wire of the DC pump.
   - Connect the Black/Negative wire of the DC pump directly to the Negative terminal of the external pump power supply.

---

## 3. Power Safety Guidelines

- **Separate Pump Power**: Never power the DC motor directly from the 3.3V pin of the NodeMCU. Motors draw inductive surge currents and electrical noise that can cause the ESP8266 to crash or reset.
- **Common Ground**: Ensure grounds between the external supply and NodeMCU are tied together if sharing signal lines.
- **Relay Logic**: The relay is active-LOW (`digitalWrite(RELAY_PIN, LOW)` engages the pump; `HIGH` turns it OFF).


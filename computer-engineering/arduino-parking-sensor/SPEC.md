# Arduino Ultrasonic Parking Sensor — CAD + Firmware Teaching Asset

**For computer-engineering students.** A CAD model of a real embedded prototype: an
**Arduino Uno** wired on a **solderless breadboard** as an **ultrasonic parking /
obstacle sensor**. The interactive viewer **simulates the firmware** — a
`distance_cm` control (or the *Obstacle approaching* animation) lights the correct
LED and buzzer, so the model behaves like the running code.

> ⚠️ **Scope:** Educational **visualization** model. External component forms are
> representative and recognizable; PCB copper traces, internal silicon, exact pin
> geometry, and electrically-continuous wire routing are simplified. Not a
> manufacturable PCB/netlist or certified design. *(`$step-parts` has an Arduino
> Uno R4/Q but no breadboard or through-hole parts, so the breadboard, Uno R3,
> HC-SR04, LEDs, resistors and buzzer are modeled as documented envelopes.)*

---

## 1. What it does (the use case)

A car parking sensor: the **HC-SR04** ultrasonic sensor pings an obstacle and
times the echo; the Arduino converts that to a distance and drives a three-stage
indicator — like the beeper that speeds up as you back toward a wall.

```
 HC-SR04  --Trig/Echo-->  Arduino Uno  -->  GREEN / YELLOW / RED LEDs  +  BUZZER
 (sense)                  (compute)         (actuate / warn)
```

| Distance | Indicator |
|---|---|
| **> 60 cm** | 🟢 Green — clear |
| **25–60 cm** | 🟡 Yellow — caution |
| **< 25 cm** | 🔴 Red + 🔊 buzzer — stop |

---

## 2. Wiring / pin map

| Arduino pin | Connects to | Net |
|---|---|---|
| 5V | Breadboard **+** rail → HC-SR04 VCC | red jumper |
| GND | Breadboard **−** rail → HC-SR04 GND, LED cathodes, buzzer | black jumper |
| **D9** | HC-SR04 **Trig** | signal |
| **D10** | HC-SR04 **Echo** | signal |
| **D2** | Green LED (via 220 Ω) | signal |
| **D3** | Yellow LED (via 220 Ω) | signal |
| **D4** | Red LED (via 220 Ω) | signal |
| **D5** | Piezo buzzer | signal |

Each LED uses a **220 Ω** current-limiting resistor (≈ (5 V − 2 V) / 220 Ω ≈ 14 mA).

---

## 3. Firmware logic (what the sidecar simulates)

```c
long readDistanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH);     // round-trip time
  return us / 58;                    // µs -> cm (speed of sound)
}

void loop() {
  long d = readDistanceCm();
  bool g = d > 60, y = (d > 25 && d <= 60), r = (d <= 25);
  digitalWrite(LED_G, g); digitalWrite(LED_Y, y); digitalWrite(LED_R, r);
  digitalWrite(BUZZER, r);           // sound only in the stop zone
  delay(60);
}
```

The viewer's `distance_cm` parameter and *approach* animation run exactly these
thresholds against the LED/buzzer geometry.

---

## 4. Bill of materials (components modeled)

| Qty | Part (STEP label) | Notes |
|---|---|---|
| 1 | `breadboard` | Full-size 830-tie-point solderless breadboard |
| 1 | `arduino_pcb` + `arduino_usb` + `arduino_components` | Arduino Uno R3 (PCB, USB-B/jack, headers/MCU) |
| 1 | `hc_sr04_pcb` + `hc_sr04_eyes` | HC-SR04 ultrasonic sensor (dual transducers) |
| 3 | `led_green` / `led_yellow` / `led_red` | 5 mm through-hole LEDs |
| 3 | `resistors` | 220 Ω axial resistors |
| 1 | `buzzer` | Piezo buzzer |
| ~8 | `jumpers_red` / `jumpers_black` / `jumpers_signal` | Jumper wires by net |

---

## 5. Computer-engineering learning points

- **Digital I/O (GPIO):** `pinMode` / `digitalWrite` driving LEDs and the buzzer.
- **Timing & pulse measurement:** `pulseIn`, microsecond delays, echo round-trip.
- **Sensor interfacing:** trigger/echo handshake; converting time → distance.
- **Threshold / state logic:** mapping a continuous reading to discrete warnings.
- **Breadboard prototyping:** power rails, tie-point columns, the centre ravine,
  and current-limiting resistors.

---

## 6. Files

| File | Purpose |
|---|---|
| `arduino_parking_sensor.py` | Parametric build123d generator (source of truth) |
| `arduino_parking_sensor.step` | Labeled STEP assembly (primary CAD artifact) |
| `.arduino_parking_sensor.step.js` | Firmware-simulation sidecar (hidden file) |
| `arduino_parking_sensor.glb` / `.stl` | Web / 3D-print exports |
| `snapshot-job.json` + `render/` | Render job + images (incl. green/yellow/red states) |

Tunable at the top of the generator (board/component sizes, positions) and the
sidecar (`NEAR_CM` / `FAR_CM` thresholds).

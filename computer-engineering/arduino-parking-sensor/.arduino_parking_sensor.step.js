// Interactive viewer sidecar for the Arduino ultrasonic parking sensor.
//
// This sidecar SIMULATES THE FIRMWARE so the CAD model behaves like the running
// code: a `distance_cm` control (or the "approach" animation) lights the correct
// LED and the buzzer using the real threshold logic:
//
//     distance > 60 cm   -> GREEN  (clear)
//     25-60 cm           -> YELLOW (caution)
//     distance < 25 cm   -> RED + BUZZER (stop)
//
// Feature refs captured from `inspect refs arduino_parking_sensor.step '#o1.N'`
// (occurrence order matches AssemblyHelper.add() order in the generator).

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

const LED_COLOR = {
  led_green: "#27c736",
  led_yellow: "#f5cf1a",
  led_red: "#dc2222",
};

const NEAR_CM = 25; // red + buzzer below this
const FAR_CM = 60;  // green above this

export default {
  manifest: {
    schemaVersion: 1,
    units: { length: "cm", time: "s" },
    step: { path: "computer-engineering/arduino-parking-sensor/arduino_parking_sensor.step" },

    features: {
      led_green: { ref: "#o1.7", label: "Green LED",
        description: "Lit when the obstacle is clear (> 60 cm)." },
      led_yellow: { ref: "#o1.8", label: "Yellow LED",
        description: "Lit on caution (25-60 cm)." },
      led_red: { ref: "#o1.9", label: "Red LED",
        description: "Lit when too close (< 25 cm)." },
      buzzer: { ref: "#o1.11", label: "Piezo buzzer",
        description: "Sounds (glows here) when the red 'stop' zone is reached." },
    },

    parameters: {
      distance_cm: {
        type: "number", label: "Obstacle distance", unit: "cm",
        default: 120, min: 0, max: 200, step: 1,
        description: "Simulated HC-SR04 reading. Drives which LED/buzzer is active.",
      },
    },

    animations: {
      approach: {
        label: "Obstacle approaching",
        duration: 7,
        loop: true,
        // Sweeps distance 200 -> 0 -> 200 (derived from time in update()).
      },
    },
  },

  update(ctx) {
    const { params, effects, time } = ctx;

    // Distance: animation clock when playing, otherwise the manual slider.
    let d = num(params.distance_cm, 120);
    if (time && time.playing) {
      d = 200 * Math.abs(1 - 2 * (num(time.cycle, 0) % 1)); // ping-pong 200->0->200
    }

    const on = {
      led_green: d > FAR_CM,
      led_yellow: d > NEAR_CM && d <= FAR_CM,
      led_red: d <= NEAR_CM,
    };

    for (const led of ["led_green", "led_yellow", "led_red"]) {
      effects.style(led, on[led]
        ? { emissive: LED_COLOR[led], emissiveIntensity: 1.9 }
        : { emissive: "#000000", emissiveIntensity: 0, opacity: 0.55 });
    }

    // Buzzer sounds (shown as a glow) in the red "stop" zone.
    effects.style("buzzer", on.led_red
      ? { emissive: "#dc2222", emissiveIntensity: 1.3 }
      : { emissive: "#000000", emissiveIntensity: 0 });
  },
};

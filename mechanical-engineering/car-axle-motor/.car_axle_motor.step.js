// Interactive viewer sidecar for the driven rear-axle ("axle motor") assembly.
//
// Educational controls for mechanical-engineering students:
//   - "Drive" animation: the road wheels (half-shaft + brake disc + hub) turn
//     about the axle (Y) axis; the pinion turns about its own (X) axis FASTER,
//     by the final-drive ratio - the speed reduction a rear axle provides.
//   - "Wheel angle" slider: manually index the wheels.
//   - "Exploded view" slider: separate every component along sensible axes.
//
// Feature refs captured from `inspect refs car_axle_motor.step '#o1.N'`
// (occurrence order matches AssemblyHelper.add() order in car_axle_motor.py).

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

const FINAL_DRIVE_RATIO = 3.55; // pinion turns 3.55x the wheel (typical rear axle)

// Parts that rotate with the road wheels (about the Y axle axis).
const WHEEL_PARTS = [
  "half_shaft_right", "half_shaft_left",
  "brake_disc_right", "brake_disc_left",
  "wheel_hub_right", "wheel_hub_left",
];

// Exploded-view displacement per feature (mm at explode = 1).
const EXPLODE = {
  diff_cover: [-200, 0, 0],
  drive_motor: [240, 0, 0],
  pinion_input: [120, 0, 0],
  axle_tube_right: [0, 130, 0],
  axle_tube_left: [0, -130, 0],
  half_shaft_right: [0, 330, 0],
  half_shaft_left: [0, -330, 0],
  brake_disc_right: [0, 450, 0],
  brake_disc_left: [0, -450, 0],
  wheel_hub_right: [0, 560, 0],
  wheel_hub_left: [0, -560, 0],
  spring_perch_right: [0, 0, -150],
  spring_perch_left: [0, 0, -150],
  // diff_housing stays fixed at the centre as the reference body
};

export default {
  manifest: {
    schemaVersion: 1,
    units: { length: "mm", angle: "deg", time: "s" },
    step: { path: "mechanical-engineering/car-axle-motor/car_axle_motor.step" },

    features: {
      diff_housing: { ref: "#o1.1", label: "Differential housing (pumpkin)",
        description: "Carrier holding the crown wheel & differential; splits drive torque to both wheels." },
      diff_cover: { ref: "#o1.2", label: "Differential cover",
        description: "Bolt-on rear cover; inspection/oil access to the diff." },
      drive_motor: { ref: "#o1.3", label: "Drive motor",
        description: "Electric drive motor coupled to the pinion - the 'axle motor'." },
      pinion_input: { ref: "#o1.4", label: "Pinion input shaft",
        description: "Drives the crown wheel; turns faster than the wheels by the final-drive ratio." },
      axle_tube_right: { ref: "#o1.5", label: "Axle tube (R)",
        description: "Beam tube enclosing the right half-shaft." },
      axle_tube_left: { ref: "#o1.6", label: "Axle tube (L)",
        description: "Beam tube enclosing the left half-shaft." },
      half_shaft_right: { ref: "#o1.7", label: "Half-shaft (R)",
        description: "Transmits torque from the diff to the right wheel hub." },
      half_shaft_left: { ref: "#o1.8", label: "Half-shaft (L)",
        description: "Transmits torque from the diff to the left wheel hub." },
      brake_disc_right: { ref: "#o1.9", label: "Brake disc (R)",
        description: "Rotates with the right wheel." },
      brake_disc_left: { ref: "#o1.10", label: "Brake disc (L)",
        description: "Rotates with the left wheel." },
      wheel_hub_right: { ref: "#o1.11", label: "Wheel hub (R)",
        description: "5-stud flange the road wheel bolts to (right)." },
      wheel_hub_left: { ref: "#o1.12", label: "Wheel hub (L)",
        description: "5-stud flange the road wheel bolts to (left)." },
      spring_perch_right: { ref: "#o1.13", label: "Spring perch (R)",
        description: "Suspension seat on the right tube." },
      spring_perch_left: { ref: "#o1.14", label: "Spring perch (L)",
        description: "Suspension seat on the left tube." },
    },

    parameters: {
      wheel_angle_deg: {
        type: "number", label: "Wheel angle", unit: "deg",
        default: 0, min: 0, max: 360, step: 1,
        description: "Manually index the road wheels about the axle axis.",
      },
      explode: {
        type: "number", label: "Exploded view",
        default: 0, min: 0, max: 1, step: 0.01,
        description: "0 = assembled, 1 = fully separated for component identification.",
      },
    },

    animations: {
      drive: {
        label: "Drive (wheels + pinion)",
        duration: 6,
        loop: true,
        // Advances `time`; rotation derived in update() from time.cycle.
      },
    },
  },

  update(ctx) {
    const { params, effects, time } = ctx;

    const manual = num(params.wheel_angle_deg, 0);
    const spin = time ? ((num(time.cycle, 0) % 1) * 360) : 0;
    const wheelAngle = manual + spin;
    const pinionAngle = wheelAngle * FINAL_DRIVE_RATIO;

    // Road wheels rotate about the axle (Y) axis.
    for (const feat of WHEEL_PARTS) {
      effects.transform(feat, {
        transforms: [{ rotate: { axis: [0, 1, 0], origin: [0, 0, 0], angleDeg: wheelAngle } }],
      });
    }
    // Pinion rotates about its own (X) axis, faster by the final-drive ratio.
    effects.transform("pinion_input", {
      transforms: [{ rotate: { axis: [1, 0, 0], origin: [0, 0, 0], angleDeg: pinionAngle } }],
    });

    // Exploded view: translate each component outward (composites with rotate).
    const e = clamp(num(params.explode, 0), 0, 1);
    if (e > 0) {
      for (const [feat, v] of Object.entries(EXPLODE)) {
        effects.transform(feat, {
          transforms: [{ translate: [v[0] * e, v[1] * e, v[2] * e] }],
        });
      }
    }
  },
};

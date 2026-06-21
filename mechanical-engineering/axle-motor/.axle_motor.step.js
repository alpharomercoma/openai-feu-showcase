// Interactive viewer sidecar for the IEC 90L axle-motor assembly.
//
// Educational controls for mechanical-engineering students:
//   - "Spin shaft" animation: rotates the rotating subset (output shaft +
//     cooling fan) about the world X-axis (the shaft centreline).
//   - "Shaft angle" slider: manually index the rotor to any angle.
//   - "Exploded view" slider: separate every component along sensible axes so
//     each part of the motor anatomy can be identified.
//
// Feature refs were captured from `inspect refs axle_motor.step '#o1.N'`
// (occurrence order matches the AssemblyHelper.add() order in axle_motor.py).

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

// Exploded-view displacement per feature (mm at explode = 1).
const EXPLODE = {
  output_shaft: [170, 0, 0],
  drive_end_shield: [95, 0, 0],
  nondrive_end_shield: [-75, 0, 0],
  cooling_fan: [-130, 0, 0],
  fan_cover: [-185, 0, 0],
  terminal_box: [0, 0, 95],
  terminal_box_lid: [0, 0, 150],
  eye_bolt: [0, 0, 55],
  nameplate: [0, 95, 0],
  // stator_housing stays fixed at the centre as the reference body
};

export default {
  manifest: {
    schemaVersion: 1,
    units: { length: "mm", angle: "deg", time: "s" },
    step: { path: "mechanical-engineering/axle-motor/axle_motor.step" },

    features: {
      stator_housing: { ref: "#o1.1", label: "Stator housing",
        description: "Finned frame holding the stator core/windings; foot-mounted base." },
      drive_end_shield: { ref: "#o1.2", label: "Drive-end shield",
        description: "DE bearing housing; supports the shaft where it exits." },
      nondrive_end_shield: { ref: "#o1.3", label: "Non-drive-end shield",
        description: "NDE bearing housing at the fan end." },
      output_shaft: { ref: "#o1.4", label: "Output shaft (axle)",
        description: "Ø24 shaft with DIN 6885 keyway; transmits torque to the load." },
      cooling_fan: { ref: "#o1.5", label: "Cooling fan",
        description: "Shaft-mounted fan (TEFC/IC411) that draws air over the fins." },
      fan_cover: { ref: "#o1.6", label: "Fan cover",
        description: "Vented cowl that directs cooling air along the housing." },
      terminal_box: { ref: "#o1.7", label: "Terminal box",
        description: "Junction box housing the 3-phase power terminals." },
      terminal_box_lid: { ref: "#o1.8", label: "Terminal box lid",
        description: "Removable cover for wiring access." },
      eye_bolt: { ref: "#o1.9", label: "Lifting eye",
        description: "Lifting lug for safe handling of the machine." },
      nameplate: { ref: "#o1.10", label: "Rating nameplate",
        description: "Carries rated power, voltage, speed, frame and IP class." },
    },

    parameters: {
      shaft_angle_deg: {
        type: "number", label: "Shaft angle", unit: "deg",
        default: 0, min: 0, max: 360, step: 1,
        description: "Manually index the rotor (shaft + fan) about the shaft axis.",
      },
      explode: {
        type: "number", label: "Exploded view",
        default: 0, min: 0, max: 1, step: 0.01,
        description: "0 = assembled, 1 = fully separated for component identification.",
      },
    },

    animations: {
      spin: {
        label: "Spin shaft",
        duration: 4,
        loop: true,
        // Advances `time`; the rotation is derived in update() from time.cycle.
      },
    },
  },

  update(ctx) {
    const { params, effects, time } = ctx;
    const axis = [1, 0, 0];
    const origin = [0, 0, 0];

    // Rotor angle = manual index + continuous spin from the animation clock.
    const manual = num(params.shaft_angle_deg, 0);
    const spin = time ? ((num(time.cycle, 0) % 1) * 360) : 0;
    const angle = manual + spin;

    // Rotate the rotating subset about the shaft centreline.
    for (const feat of ["output_shaft", "cooling_fan"]) {
      effects.transform(feat, {
        transforms: [{ rotate: { axis, origin, angleDeg: angle } }],
      });
    }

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

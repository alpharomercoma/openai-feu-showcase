# Car Axle Motor — Driven Solid Rear Axle

**Teaching CAD asset for mechanical-engineering students.** A model of a
conventional **beam / live rear axle** driven by a central motor: an electric
drive motor turns a pinion into the differential "pumpkin", which splits torque
through the differential to two half-shafts running inside the axle tubes out to
the wheel-hub flanges. Delivered as a labeled STEP assembly with an interactive
viewer — spin the wheels (and watch the pinion turn faster by the final-drive
ratio) and explode the model to identify each component.

> ⚠️ **Scope:** Educational **visualization / familiarization** model, not a
> manufacturing or certified design. External anatomy is representative; the
> crown-wheel & pinion gears, differential internals (spider/side gears),
> bearings, splines, oil seals and fits are **simplified or omitted**. Not for
> procurement, FEA sign-off, or production drawings.

---

## 1. Power flow (what students should trace)

```
 drive motor → pinion → crown wheel → differential → half-shafts → wheel hubs → wheels
   (fast)        (fast)     (slow)        (splits L/R)    (Y axis)
```

The **final-drive ratio** is the speed reduction / torque multiplication between
the pinion and the wheels. Modeled value: **3.55 : 1** (pinion turns 3.55× the
wheel). The differential lets the two wheels turn at different speeds in a
corner while still delivering torque to both.

In the viewer's **Drive** animation the wheels rotate about the axle (Y) axis and
the pinion rotates about its own (X) axis 3.55× faster — a live illustration of
the reduction.

---

## 2. Representative specification

| Property | Value |
|---|---|
| Axle type | Solid / beam **live rear axle**, motor-driven |
| Drive | Central electric **drive motor** → hypoid pinion |
| Final-drive ratio | **3.55 : 1** |
| Track (wheel face to wheel face) | ≈ **1620 mm** |
| Wheel mounting | **5 × 114.3 mm** stud pattern (5 studs) |
| Brakes | Rear disc (rotor modeled) |
| Suspension interface | Leaf-spring perches on the tubes |
| Differential | Open differential in cast carrier (pumpkin) + bolt-on cover |

---

## 3. Dimensions (modeled, mm)

Named parameters at the top of [`car_axle_motor.py`](car_axle_motor.py).

| Feature | Value |
|---|---|
| Overall envelope (X×Y×Z) | 643 × **1618** × 290 |
| Track half (centre → wheel face) | 760 |
| Differential carrier ball Ø | 290 |
| Axle tube Ø | 72 |
| Half-shaft Ø | 34 |
| Brake disc Ø | 260 |
| Wheel hub flange Ø | 156 |
| Wheel stud circle (PCD) | 114.3 (5 studs) |
| Drive motor Ø × length | ~160 × 200 |

---

## 4. Component anatomy (assembly parts)

Each is a labeled occurrence in the STEP assembly and a named feature in the
viewer sidecar. Explode the model to separate them.

| # | Part (STEP label) | Function |
|---|---|---|
| 1 | `diff_housing` | Cast carrier ("pumpkin") holding the crown wheel & differential; pinion snout at the front. |
| 2 | `diff_cover` | Bolt-on rear cover; inspection / oil access. |
| 3 | `drive_motor` | Electric drive motor coupled to the pinion — the "axle motor". |
| 4 | `pinion_input` | Pinion input shaft + drive yoke; turns the crown wheel (faster than the wheels). |
| 5–6 | `axle_tube_right/left` | Beam tubes enclosing and protecting the half-shafts. |
| 7–8 | `half_shaft_right/left` | Transmit torque from the differential to each wheel hub. |
| 9–10 | `brake_disc_right/left` | Rear brake rotors; rotate with the wheels. |
| 11–12 | `wheel_hub_right/left` | 5-stud flanges the road wheels bolt to. |
| 13–14 | `spring_perch_right/left` | Suspension (leaf-spring) seats on the tubes. |

*Not modeled (internal):* crown wheel & pinion teeth, differential spider/side
gears, carrier & pinion bearings, axle splines and seals.

---

## 5. How AI generated this asset (for the classroom)

1. **Parametric source** — [`car_axle_motor.py`](car_axle_motor.py): every
   dimension is a named variable; `gen_step()` builds each part and assembles
   them with `cadpy.assembly` (axle along Y, pinion along X).
2. **STEP generation** — `scripts/step` → `car_axle_motor.step` (+ `.glb`, `.stl`).
3. **Deterministic validation** — `scripts/inspect` confirmed **14 labeled parts**
   and the key dimensions (≈1620 mm track, 5×114.3 hub, tube/shaft/disc sizes).
4. **Interactivity** — [`.car_axle_motor.step.js`](.car_axle_motor.step.js): a
   "Drive" animation (wheels + pinion at the 3.55:1 ratio), a wheel-angle slider,
   and an exploded-view slider.
5. **Visual review** — `scripts/snapshot` produced the [render/](render) views.

**Try it:** change `final_drive_ratio`, `track_half`, `stud_pcd`, or
`motor_len` at the top of `car_axle_motor.py` and regenerate.

---

## 6. Files

| File | Purpose |
|---|---|
| `car_axle_motor.py` | Parametric build123d generator (source of truth) |
| `car_axle_motor.step` | Labeled STEP assembly (primary CAD artifact) |
| `.car_axle_motor.step.js` | Interactive viewer sidecar (drive + explode) — hidden file |
| `car_axle_motor.glb` / `car_axle_motor.stl` | Web-shareable / 3D-printable exports |
| `snapshot-job.json` + `render/` | Render job and review images |

---

## 7. References

- Automotive drivetrain fundamentals — final drive, hypoid crown-wheel & pinion,
  open differential operation.
- Common passenger-car wheel fixing **5 × 114.3 mm** (5×4.5″) stud pattern.

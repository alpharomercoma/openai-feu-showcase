# Axle Motor — IEC 90L Three-Phase Induction Motor

**Teaching CAD asset for mechanical-engineering students.** A standards-referenced
parametric model of a small industrial electric motor with an output shaft (the
"axle"), generated with build123d and delivered as a labeled STEP assembly with an
interactive viewer (spin the shaft, explode to identify each component).

> ⚠️ **Scope:** This is an educational **visualization / familiarization** model, not a
> manufacturing or certified design. The external anatomy and frame dimensions follow
> published standards (IEC 60072, DIN 6885); internal rotor bars, windings, bearing
> internals, tolerances, and fits are **simplified or omitted**. Do not use for
> procurement, FEA sign-off, or production drawings.

---

## 1. Performance specification (representative)

| Property | Value |
|---|---|
| Type | 3-phase AC squirrel-cage **induction motor** |
| Frame (IEC) | **90L**, foot-mounted (mounting **B3**) |
| Rated power | **1.5 kW** (2.0 HP) |
| Poles / sync speed | 4-pole / 1500 rpm @ 50 Hz |
| Rated speed | ~**1450 rpm** (≈3.3 % slip) |
| Rated torque | ≈ **9.9 N·m** (T = 9550·P[kW]/n[rpm]) |
| Voltage | 400 V Δ / 690 V Y, 50 Hz |
| Rated current | ≈ 3.4 A (400 V) |
| Enclosure / cooling | **IP55**, **TEFC** (IC411 — totally enclosed, fan-cooled) |
| Insulation class | **F** (155 °C), temp rise class B |
| Efficiency class | IE2/IE3 (≈ 80–85 % at full load) |
| Duty | S1 (continuous) |

*Torque check:* 9550 × 1.5 / 1450 = **9.88 N·m**.

---

## 2. Frame & shaft dimensions (modeled, mm)

Per IEC 60072 frame **90** and DIN 6885 keyway. These are the named parameters at the
top of [`axle_motor.py`](axle_motor.py).

| Symbol | Feature | Value |
|---|---|---|
| H | Centre height (mounting plane → shaft axis) | **90** |
| D | Output shaft diameter | **24** |
| E | Shaft extension (usable length) | **50** |
| A | Foot hole spacing, side-to-side (Y) | **140** |
| B | Foot hole spacing, front-to-back (X) | **125** |
| K | Foot mounting-hole diameter (M8 clearance) | **10** |
| — | Stator housing OD (over fins) | ~138 |
| — | Stator core length | 150 |
| — | Cooling fins | 12 longitudinal |
| — | Overall envelope (L×W×H) | **292 × 164 × 206** |

### Shaft keyway — DIN 6885 / ISO 773 (24 mm shaft)
| Parameter | Value |
|---|---|
| Key width × height (b × h) | **8 × 7 mm** |
| Keyway depth in shaft (t₁) | **4.0 mm** |
| Keyway length (modeled) | 36 mm |

---

## 3. Component anatomy (assembly parts)

Each is a labeled occurrence in the STEP assembly and a named feature in the viewer
sidecar. Explode the model in CAD Viewer to separate them.

| # | Part (STEP label) | Function |
|---|---|---|
| 1 | `stator_housing` | Finned frame carrying the stator core/windings; cooling fins shed heat; cast feet bolt the machine down. |
| 2 | `drive_end_shield` | Drive-end (DE) bearing housing; locates the shaft where it exits to the load. |
| 3 | `nondrive_end_shield` | Non-drive-end (NDE) bearing housing at the fan end. |
| 4 | `output_shaft` | The "axle": Ø24 shaft with keyway; transmits torque to a coupling, pulley, or gearbox. |
| 5 | `cooling_fan` | Shaft-mounted fan that draws air over the housing fins (the "FC" in TEFC). |
| 6 | `fan_cover` | Vented cowl that directs the cooling airflow along the frame. |
| 7 | `terminal_box` | Junction box enclosing the 3-phase power terminals. |
| 8 | `terminal_box_lid` | Removable cover for wiring access. |
| 9 | `eye_bolt` | Lifting lug for safe handling/installation. |
| 10 | `nameplate` | Rating plate (power, voltage, speed, frame, IP/insulation class). |

*Not modeled (internal):* rotor squirrel cage, stator windings, bearings, shaft seals,
and bearing fits — representative external geometry only.

---

## 4. How AI generated this asset (for the classroom)

This entire asset was produced from a natural-language request via a parametric pipeline:

1. **Research** — frame/keyway dimensions pulled from IEC 60072 and DIN 6885 references.
2. **Parametric source** — [`axle_motor.py`](axle_motor.py): every dimension is a named
   variable; `gen_step()` builds each part and assembles them with `cadpy.assembly`.
3. **STEP generation** — `scripts/step` → `axle_motor.step` (+ `axle_motor.glb`,
   `axle_motor.stl`).
4. **Deterministic validation** — `scripts/inspect` confirmed 10 labeled parts and the
   spec-critical dimensions (Ø24 shaft, 50 mm extension, 90 mm centre height,
   140 × 125 foot pattern).
5. **Interactivity** — [`.axle_motor.step.js`](.axle_motor.step.js) adds a "Spin shaft"
   animation, a shaft-angle slider, and an exploded-view slider in CAD Viewer.
6. **Visual review** — `scripts/snapshot` produced the [render/](render) views.

**Try it:** change `H`, `D`, `n_fins`, or the power label at the top of `axle_motor.py`
and regenerate to retarget the model (e.g., to an IEC 100/112 frame).

---

## 5. Files

| File | Purpose |
|---|---|
| `axle_motor.py` | Parametric build123d generator (source of truth) |
| `axle_motor.step` | Labeled STEP assembly (primary CAD artifact) |
| `.axle_motor.step.js` | Interactive viewer sidecar (spin + explode) — hidden file |
| `axle_motor.glb` | Web/shareable 3D (glTF) |
| `axle_motor.stl` | 3D-printable mesh |
| `snapshot-job.json` | Snapshot render job |
| `render/` | Review images (iso, front, right, top, exploded) |

---

## 6. Standards referenced

- **IEC 60072-1** — Dimensions and output series for rotating electrical machines
  (frame/centre-height/shaft series).
- **DIN 6885-1 / ISO 773** — Parallel keys and keyway dimensions.
- **IEC 60034** family — rating, IP enclosure (IP55), cooling (IC411), insulation class F.

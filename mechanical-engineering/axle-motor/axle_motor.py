"""IEC 90L foot-mounted 3-phase induction "axle motor" - teaching assembly.

An educational, standards-referenced CAD model of a small industrial electric
motor with an output shaft (the "axle"), built as a labeled STEP assembly so
mechanical-engineering students can identify each component, spin the shaft, and
explode the model in CAD Viewer.

Reference frame: IEC 90L, 4-pole, ~1.5 kW (IEC 60072 frame dimensions, DIN 6885
shaft keyway). See SPEC.md for the full specification.

Coordinate convention
---------------------
Origin: on the shaft rotational axis, at the axial mid-plane of the stator.
+X : shaft / rotational axis. Drive end (DE, output shaft) at +X; non-drive end
     (NDE, cooling fan) at -X.
+Z : up. The feet underside sits at Z = -H (centre height), so the shaft axis is
     H above the mounting plane, per IEC convention.
+Y : right.

Rotating subset (output_shaft + cooling_fan) spins about the world X-axis through
the origin; the .step.js sidecar animates this and drives an exploded view.

The external anatomy is faithful; internal rotor bars, windings and bearing
internals are simplified/representative (teaching model, not a certified design).
"""

from build123d import (
    Axis,
    Box,
    BuildPart,
    Color,
    Cylinder,
    GeomType,
    Hole,
    Locations,
    Mode,
    PolarLocations,
    Pos,
    Rot,
    Torus,
    chamfer,
    fillet,
)
from cadpy.assembly import AssemblyHelper

# ===========================================================================
# Parameters (mm) - IEC 90L frame, all primary dims named and documented
# ===========================================================================

# Frame / mounting (IEC 60072)
H = 90.0                  # centre height: mounting plane -> shaft axis
A = 140.0                 # foot mounting-hole spacing, side-to-side (Y)
B = 125.0                 # foot mounting-hole spacing, front-to-back (X)
K = 10.0                  # foot mounting-hole diameter (M8 clearance)

# Stator housing (frame body)
housing_r = 62.0         # housing core outer radius
core_len = 150.0         # stator core/body length along X
fin_h = 14.0             # cooling fin radial height
fin_t = 3.0              # cooling fin thickness (tangential)
fin_embed = 6.0          # how far the fin root sinks into the housing
n_fins = 12              # number of longitudinal cooling fins

# Mounting plinth / feet
plinth_len = 132.0       # plinth extent along X
plinth_w = A + 24.0      # plinth width along Y (carries foot holes at +/- A/2)
plinth_top_z = -52.0     # plinth top (overlaps housing -> fuses)
foot_slot_w = 78.0       # underside slot width (splits plinth into two feet)
foot_slot_h = 22.0       # underside slot height

# End shields (bearing bells)
shield_r = 56.0          # end-shield outer radius
shield_len = 20.0        # end-shield axial length
de_hub_r = 24.0          # drive-end hub boss radius (around shaft)
de_hub_len = 14.0        # drive-end hub boss length
nde_hub_r = 22.0         # non-drive-end hub boss radius
nde_hub_len = 10.0

# Output shaft (axle) + DIN 6885 keyway
D = 24.0                 # shaft diameter
shaft_r = D / 2.0
E = 50.0                 # shaft extension beyond DE hub face
key_w = 8.0              # parallel key width  (DIN 6885, 22-30 mm shaft)
key_depth = 4.0          # keyway depth in shaft (t1)
key_len = 36.0           # keyway length

# Cooling fan + cover (TEFC, IC411)
fan_hub_r = 16.0
fan_w = 12.0             # fan axial width
n_blades = 7
blade_h = 30.0           # blade radial height
blade_t = 2.5
cover_r = 72.0           # fan-cover outer radius
cover_len = 40.0         # fan-cover axial length
cover_wall = 4.0
n_vents = 8              # vent slots in fan cover end

# Terminal (junction) box on top
tb_len = 100.0           # along X
tb_w = 70.0              # along Y
tb_h = 52.0              # along Z (body)
tb_lid_h = 8.0           # removable lid height

# Nameplate
np_w = 60.0              # along X
np_h = 32.0              # along Z
np_t = 1.5

# --- Derived axial stations (X) -------------------------------------------
core_x0 = -core_len / 2.0           # -75
core_x1 = core_len / 2.0            # +75
de_shield_x = core_x1 + shield_len / 2.0          # DE shield centre
nde_shield_x = core_x0 - shield_len / 2.0         # NDE shield centre
de_hub_face_x = core_x1 + shield_len + de_hub_len  # DE hub outer face
shaft_de_end = de_hub_face_x + E                   # shaft output end
shaft_nde_end = core_x0 - shield_len - nde_hub_len - fan_w - 10.0
shaft_len = shaft_de_end - shaft_nde_end
shaft_center_x = (shaft_de_end + shaft_nde_end) / 2.0
fan_x = core_x0 - shield_len - nde_hub_len - fan_w / 2.0 - 2.0
cover_x0 = core_x0 - shield_len - 2.0
key_center_x = shaft_de_end - E / 2.0              # keyway centred on extension

# Colors (educational part distinction; these are the model's own colors)
C_HOUSING = Color(0.32, 0.45, 0.60)
C_SHIELD = Color(0.46, 0.49, 0.53)
C_SHAFT = Color(0.78, 0.79, 0.81)
C_FAN = Color(0.13, 0.13, 0.16)
C_COVER = Color(0.36, 0.38, 0.41)
C_TBOX = Color(0.24, 0.24, 0.27)
C_LID = Color(0.30, 0.30, 0.33)
C_EYE = Color(0.60, 0.61, 0.63)
C_PLATE = Color(0.86, 0.86, 0.90)


# ===========================================================================
# Part builders (each returns a build123d solid positioned in world coords)
# ===========================================================================

def make_stator_housing():
    """Finned cylindrical frame fused to the foot-mounting plinth."""
    # Core cylinder + longitudinal fins, built along local Z then rotated to X.
    with BuildPart() as core:
        Cylinder(radius=housing_r, height=core_len)
        with PolarLocations(housing_r + fin_h / 2.0 - fin_embed, n_fins):
            Box(fin_h, fin_t, core_len)
    body = Rot(0, 90, 0) * core.part   # axis Z -> X

    # Mounting plinth with underside slot (two feet) and 4 bolt holes.
    with BuildPart() as plinth:
        with Locations((0, 0, (plinth_top_z + (-H)) / 2.0)):
            Box(plinth_len, plinth_w, plinth_top_z - (-H))
        # underside slot -> splits into two feet
        with Locations((0, 0, -H + foot_slot_h / 2.0 - 0.01)):
            Box(plinth_len + 2, foot_slot_w, foot_slot_h, mode=Mode.SUBTRACT)
        # mounting bolt holes (drilled -Z from the plinth top, through the feet)
        with Locations(
            (B / 2.0, A / 2.0, plinth_top_z),
            (-B / 2.0, A / 2.0, plinth_top_z),
            (B / 2.0, -A / 2.0, plinth_top_z),
            (-B / 2.0, -A / 2.0, plinth_top_z),
        ):
            Hole(radius=K / 2.0, depth=plinth_top_z + H + 1.0)

    housing = body + plinth.part
    housing.label = "stator_housing"
    housing.color = C_HOUSING
    return housing


def _end_shield(center_x, hub_r, hub_len, hub_dir):
    """A bearing end-shield: disc bell + central hub boss with shaft bore.

    Built along local Z (outward = +Z), then rotated so +Z -> +X and translated
    to center_x. hub_dir = +1 (DE, outward +X) or -1 (NDE, outward -X).
    """
    with BuildPart() as part:
        Cylinder(radius=shield_r, height=shield_len)
        with Locations((0, 0, hub_dir * (shield_len / 2.0 + hub_len / 2.0))):
            Cylinder(radius=hub_r, height=hub_len)
        # shaft clearance bore straight through along the local Z (-> X) axis
        Cylinder(radius=shaft_r + 0.6, height=400.0, mode=Mode.SUBTRACT)
    return Pos(center_x, 0, 0) * Rot(0, 90, 0) * part.part


def make_drive_end_shield():
    s = _end_shield(de_shield_x, de_hub_r, de_hub_len, +1)
    s.label = "drive_end_shield"
    s.color = C_SHIELD
    return s


def make_nondrive_end_shield():
    s = _end_shield(nde_shield_x, nde_hub_r, nde_hub_len, -1)
    s.label = "nondrive_end_shield"
    s.color = C_SHIELD
    return s


def make_output_shaft():
    """Ø24 shaft along X with a DIN 6885 parallel keyway on the extension."""
    shaft = Pos(shaft_center_x, 0, 0) * Rot(0, 90, 0) * Cylinder(
        radius=shaft_r, height=shaft_len
    )
    # keyway: rectangular slot, 4 mm deep into the top (+Z) of the extension
    key_cut = Pos(key_center_x, 0, shaft_r) * Box(key_len, key_w, key_depth * 2.0)
    shaft = shaft - key_cut
    shaft.label = "output_shaft"
    shaft.color = C_SHAFT
    return shaft


def make_cooling_fan():
    """Hub + radial blades, mounted on the shaft at the NDE."""
    with BuildPart() as fan:
        Cylinder(radius=fan_hub_r, height=fan_w)
        with PolarLocations(fan_hub_r + blade_h / 2.0 - 3.0, n_blades):
            Box(blade_h, blade_t, fan_w)
    solid = Pos(fan_x, 0, 0) * Rot(0, 90, 0) * fan.part
    # bore for the shaft
    bore = Pos(fan_x, 0, 0) * Rot(0, 90, 0) * Cylinder(radius=shaft_r + 0.2, height=fan_w + 4)
    solid = solid - bore
    solid.label = "cooling_fan"
    solid.color = C_FAN
    return solid


def make_fan_cover():
    """Cup-shaped cover over the fan with vent slots in the end face.

    Built along local Z: open end at +Z (faces the motor, -> +X), closed end
    wall at -Z (outward, -> -X). Centred on the fan.
    """
    with BuildPart() as cover:
        Cylinder(radius=cover_r, height=cover_len)
        # hollow toward +Z, leaving the -Z (outward) end wall
        with Locations((0, 0, cover_wall)):
            Cylinder(radius=cover_r - cover_wall, height=cover_len,
                     mode=Mode.SUBTRACT)
        # vent slots through the outward end wall
        with Locations((0, 0, -cover_len / 2.0)):
            with PolarLocations(cover_r - 18.0, n_vents):
                Box(26.0, 7.0, cover_wall * 4.0, mode=Mode.SUBTRACT)
    solid = Pos(fan_x, 0, 0) * Rot(0, 90, 0) * cover.part
    solid.label = "fan_cover"
    solid.color = C_COVER
    return solid


def make_terminal_box():
    """Junction box body on top of the housing."""
    cz = housing_r - 6.0 + tb_h / 2.0
    with BuildPart() as box:
        with Locations((0, 0, cz)):
            Box(tb_len, tb_w, tb_h)
        top = box.edges().filter_by(GeomType.LINE).group_by(Axis.Z)[-1]
        fillet(top, radius=4.0)
    solid = box.part
    solid.label = "terminal_box"
    solid.color = C_TBOX
    return solid


def make_terminal_box_lid():
    cz = housing_r - 6.0 + tb_h + tb_lid_h / 2.0
    with BuildPart() as lid:
        with Locations((0, 0, cz)):
            Box(tb_len - 6.0, tb_w - 6.0, tb_lid_h)
        chamfer(lid.edges().filter_by(GeomType.LINE).group_by(Axis.Z)[-1],
                length=2.0)
    solid = lid.part
    solid.label = "terminal_box_lid"
    solid.color = C_LID
    return solid


def make_eye_bolt():
    """Lifting eye on top of the housing (NDE side)."""
    post_x = core_x0 + 28.0
    post = Pos(post_x, 0, housing_r + 8.0) * Cylinder(radius=6.0, height=22.0)
    ring = Pos(post_x, 0, housing_r + 24.0) * Rot(90, 0, 0) * Torus(13.0, 3.5)
    solid = post + ring
    solid.label = "eye_bolt"
    solid.color = C_EYE
    return solid


def make_nameplate():
    """Rating plate on the +Y side of the terminal box."""
    y_face = tb_w / 2.0
    cz = housing_r - 6.0 + tb_h / 2.0
    plate = Pos(0, y_face + np_t / 2.0, cz) * Box(np_w, np_t, np_h)
    plate.label = "nameplate"
    plate.color = C_PLATE
    return plate


# ===========================================================================
# Assembly
# ===========================================================================

def gen_step():
    """Return the labeled IEC 90L motor assembly (STEP-ready compound)."""
    asm = AssemblyHelper("iec_90l_axle_motor")
    asm.add(make_stator_housing(), "stator_housing", color=C_HOUSING)
    asm.add(make_drive_end_shield(), "drive_end_shield", color=C_SHIELD)
    asm.add(make_nondrive_end_shield(), "nondrive_end_shield", color=C_SHIELD)
    asm.add(make_output_shaft(), "output_shaft", color=C_SHAFT)
    asm.add(make_cooling_fan(), "cooling_fan", color=C_FAN)
    asm.add(make_fan_cover(), "fan_cover", color=C_COVER)
    asm.add(make_terminal_box(), "terminal_box", color=C_TBOX)
    asm.add(make_terminal_box_lid(), "terminal_box_lid", color=C_LID)
    asm.add(make_eye_bolt(), "eye_bolt", color=C_EYE)
    asm.add(make_nameplate(), "nameplate", color=C_PLATE)
    return asm.build()


if __name__ == "__main__":
    gen_step()

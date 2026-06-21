"""Driven solid rear axle ("axle motor") of a car - teaching assembly.

An educational CAD model of a conventional beam/live rear axle driven by a
central motor: an electric drive motor turns a pinion into the differential
"pumpkin", which splits torque through the differential to two half-shafts
running inside the axle tubes out to the wheel-hub flanges.

Built as a labeled STEP assembly so mechanical-engineering students can identify
each component, spin the wheels (and watch the pinion turn faster by the final-
drive ratio), and explode the model in CAD Viewer. See SPEC.md.

Coordinate convention
---------------------
Origin: centre of the differential.
+Y : axle / track axis (the road wheels turn about Y). Right wheel at +Y.
+X : forward (vehicle travel). The pinion and drive motor point +X; the diff
     cover faces -X (rear).
+Z : up.

Rotating subsets:
  - road wheels: half_shaft + brake_disc + wheel_hub (each side) about the Y axis.
  - pinion_input: about the X axis, at the final-drive ratio (faster).

This is an educational visualization model: external anatomy is representative;
ring/pinion gears, differential internals, bearings, splines and seals are
simplified or omitted (not a certified or manufacturable design).
"""

import math

from build123d import (
    Box,
    BuildPart,
    Color,
    Cylinder,
    Locations,
    PolarLocations,
    Pos,
    Rot,
    Sphere,
)
from cadpy.assembly import AssemblyHelper

# ===========================================================================
# Parameters (mm)
# ===========================================================================

# Track / overall
track_half = 760.0          # diff centre -> wheel mounting face (Y)

# Differential housing ("pumpkin")
sphere_r = 145.0            # main carrier ball radius
snout_r = 55.0             # pinion snout (nose) radius
snout_len = 120.0
snout_cx = 150.0           # snout centre, X
nose_r = 38.0
nose_len = 44.0
nose_cx = 222.0
cover_boss_r = 132.0       # rear cover mounting boss
cover_boss_len = 24.0
cover_boss_cx = -150.0

# Differential cover (rear)
cover_r = 138.0
cover_t = 22.0
cover_x = -172.0
n_cover_bolts = 10
cover_bolt_pcd = 120.0

# Drive motor (the "axle motor") on the pinion input, pointing +X
motor_r = 78.0
motor_len = 200.0
motor_cx = 350.0           # X[250, 450]
n_motor_fins = 10
fin_h = 9.0
fin_t = 2.5
coupling_r = 30.0
coupling_len = 26.0

# Pinion input shaft + drive yoke/flange (rotates about X)
pin_shaft_r = 18.0
pin_shaft_x0 = 70.0        # inside the carrier
pin_shaft_x1 = 252.0       # into the coupling
yoke_r = 46.0
yoke_t = 22.0
yoke_x = 238.0

# Axle tubes (Y)
tube_r = 36.0
tube_y0 = 128.0            # near the carrier
tube_y1 = 700.0           # near the wheel end

# Half-shafts (Y) - run inside the tubes, exposed at the flange
hs_r = 17.0
hs_y0 = 50.0
hs_y1 = 776.0

# Brake disc (rotates with the wheel)
disc_r = 130.0
disc_t = 12.0
disc_y = 724.0

# Wheel hub flange + studs
hub_r = 78.0
hub_t = 22.0
hub_y = 760.0
hub_boss_r = 30.0
hub_boss_len = 38.0
n_studs = 5
stud_pcd = 114.3 / 2.0     # 5 x 114.3 bolt circle -> radius
stud_r = 6.0
stud_len = 34.0

# Spring perch (leaf-spring seat) under each tube
perch_x = 70.0
perch_y_size = 90.0
perch_z = 26.0
perch_cy = 470.0

# Final-drive ratio (display + animation: pinion turns this many x the wheel)
final_drive_ratio = 3.55

# Colors
C_HOUSING = Color(0.30, 0.30, 0.33)
C_COVER = Color(0.40, 0.36, 0.31)
C_MOTOR = Color(0.20, 0.36, 0.56)
C_PINION = Color(0.76, 0.77, 0.79)
C_TUBE = Color(0.24, 0.26, 0.29)
C_SHAFT = Color(0.72, 0.73, 0.76)
C_DISC = Color(0.55, 0.56, 0.58)
C_HUB = Color(0.62, 0.63, 0.66)
C_PERCH = Color(0.12, 0.12, 0.14)


# ===========================================================================
# Helpers
# ===========================================================================

_ROT = {"x": Rot(0, 90, 0), "y": Rot(-90, 0, 0), "z": Rot(0, 0, 0)}


def cyl(center, axis, r, length):
    """Cylinder of radius r/length, centred at `center`, axis along x/y/z."""
    return Pos(*center) * _ROT[axis] * Cylinder(radius=r, height=length)


def ring(center, axis, pcd, n, r, length, angle0=0.0):
    """n cylinders on a bolt circle (pcd) in the plane perpendicular to axis."""
    cx, cy, cz = center
    solid = None
    for i in range(n):
        a = angle0 + 2.0 * math.pi * i / n
        u, v = pcd * math.cos(a), pcd * math.sin(a)
        if axis == "x":
            pos = (cx, cy + u, cz + v)
        elif axis == "y":
            pos = (cx + u, cy, cz + v)
        else:
            pos = (cx + u, cy + v, cz)
        c = Pos(*pos) * _ROT[axis] * Cylinder(radius=r, height=length)
        solid = c if solid is None else solid + c
    return solid


# ===========================================================================
# Part builders
# ===========================================================================

def make_diff_housing():
    """Carrier ball ('pumpkin') + pinion snout/nose + rear cover boss."""
    body = Sphere(radius=sphere_r)
    body += cyl((snout_cx, 0, 0), "x", snout_r, snout_len)
    body += cyl((nose_cx, 0, 0), "x", nose_r, nose_len)
    body += cyl((cover_boss_cx, 0, 0), "x", cover_boss_r, cover_boss_len)
    # short tube stubs so the carrier visually meets the axle tubes
    body += cyl((0, tube_y0 - 30, 0), "y", tube_r + 8, 80)
    body += cyl((0, -(tube_y0 - 30), 0), "y", tube_r + 8, 80)
    body.label = "diff_housing"
    body.color = C_HOUSING
    return body


def make_diff_cover():
    """Dished rear inspection cover with a ring of bolt heads."""
    cover = cyl((cover_x, 0, 0), "x", cover_r, cover_t)
    cover += ring((cover_x - cover_t / 2.0 - 4.0, 0, 0), "x",
                  cover_bolt_pcd, n_cover_bolts, 6.0, 12.0)
    cover.label = "diff_cover"
    cover.color = C_COVER
    return cover


def make_drive_motor():
    """Finned electric drive motor coupled to the pinion (the 'axle motor')."""
    with BuildPart() as m:
        Cylinder(radius=motor_r, height=motor_len)
        with PolarLocations(motor_r + fin_h / 2.0 - 3.0, n_motor_fins):
            Box(fin_h, fin_t, motor_len)
    solid = Pos(motor_cx, 0, 0) * Rot(0, 90, 0) * m.part
    # coupling stub toward the pinion (-X end of the motor)
    solid += cyl((motor_cx - motor_len / 2.0 - coupling_len / 2.0, 0, 0),
                 "x", coupling_r, coupling_len)
    solid.label = "drive_motor"
    solid.color = C_MOTOR
    return solid


def make_pinion_input():
    """Pinion input shaft + drive yoke (rotates about X)."""
    shaft = cyl(((pin_shaft_x0 + pin_shaft_x1) / 2.0, 0, 0), "x",
                pin_shaft_r, pin_shaft_x1 - pin_shaft_x0)
    shaft += cyl((yoke_x, 0, 0), "x", yoke_r, yoke_t)
    shaft.label = "pinion_input"
    shaft.color = C_PINION
    return shaft


def _along_y(side, y_abs):
    return side * y_abs


def make_axle_tube(side, name):
    tube = cyl((0, _along_y(side, (tube_y0 + tube_y1) / 2.0), 0), "y",
               tube_r, tube_y1 - tube_y0)
    tube.label = name
    tube.color = C_TUBE
    return tube


def make_half_shaft(side, name):
    shaft = cyl((0, _along_y(side, (hs_y0 + hs_y1) / 2.0), 0), "y",
                hs_r, hs_y1 - hs_y0)
    shaft.label = name
    shaft.color = C_SHAFT
    return shaft


def make_brake_disc(side, name):
    disc = cyl((0, _along_y(side, disc_y), 0), "y", disc_r, disc_t)
    # hat / center bore
    disc -= cyl((0, _along_y(side, disc_y), 0), "y", 45.0, disc_t + 4)
    disc += cyl((0, _along_y(side, disc_y), 0), "y", 45.0, disc_t + 30)
    disc -= cyl((0, _along_y(side, disc_y), 0), "y", hs_r + 1.5, disc_t + 40)
    disc.label = name
    disc.color = C_DISC
    return disc


def make_wheel_hub(side, name):
    flange = cyl((0, _along_y(side, hub_y), 0), "y", hub_r, hub_t)
    boss = cyl((0, _along_y(side, hub_y + hub_t / 2.0 + hub_boss_len / 2.0), 0),
               "y", hub_boss_r, hub_boss_len)
    studs = ring((0, _along_y(side, hub_y + hub_t / 2.0 + stud_len / 2.0), 0),
                 "y", stud_pcd, n_studs, stud_r, stud_len)
    hub = flange + boss + studs
    hub.label = name
    hub.color = C_HUB
    return hub


def make_spring_perch(side, name):
    perch = Pos(0, _along_y(side, perch_cy), -(tube_r + perch_z / 2.0 - 4.0)) * Box(
        perch_x, perch_y_size, perch_z)
    perch.label = name
    perch.color = C_PERCH
    return perch


# ===========================================================================
# Assembly
# ===========================================================================

def gen_step():
    """Return the labeled driven rear-axle assembly (STEP-ready compound)."""
    asm = AssemblyHelper("car_rear_axle_motor")
    asm.add(make_diff_housing(), "diff_housing", color=C_HOUSING)
    asm.add(make_diff_cover(), "diff_cover", color=C_COVER)
    asm.add(make_drive_motor(), "drive_motor", color=C_MOTOR)
    asm.add(make_pinion_input(), "pinion_input", color=C_PINION)
    asm.add(make_axle_tube(+1, "axle_tube_right"), "axle_tube_right", color=C_TUBE)
    asm.add(make_axle_tube(-1, "axle_tube_left"), "axle_tube_left", color=C_TUBE)
    asm.add(make_half_shaft(+1, "half_shaft_right"), "half_shaft_right", color=C_SHAFT)
    asm.add(make_half_shaft(-1, "half_shaft_left"), "half_shaft_left", color=C_SHAFT)
    asm.add(make_brake_disc(+1, "brake_disc_right"), "brake_disc_right", color=C_DISC)
    asm.add(make_brake_disc(-1, "brake_disc_left"), "brake_disc_left", color=C_DISC)
    asm.add(make_wheel_hub(+1, "wheel_hub_right"), "wheel_hub_right", color=C_HUB)
    asm.add(make_wheel_hub(-1, "wheel_hub_left"), "wheel_hub_left", color=C_HUB)
    asm.add(make_spring_perch(+1, "spring_perch_right"), "spring_perch_right", color=C_PERCH)
    asm.add(make_spring_perch(-1, "spring_perch_left"), "spring_perch_left", color=C_PERCH)
    return asm.build()


if __name__ == "__main__":
    gen_step()

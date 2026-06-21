"""Arduino Uno + breadboard ultrasonic parking sensor - CompE teaching assembly.

An educational CAD model of a real embedded prototype: an Arduino Uno wired on a
solderless breadboard as an ULTRASONIC PARKING / OBSTACLE SENSOR.

    HC-SR04 ultrasonic sensor  ->  Arduino Uno  ->  green/yellow/red LEDs + buzzer

The Arduino reads the distance to an obstacle and lights green (clear), yellow
(caution) or red (stop, + buzzer) - exactly like a car parking sensor.

Delivered as a labeled STEP assembly. The interactive viewer sidecar
(.arduino_parking_sensor.step.js) SIMULATES the firmware: a `distance_cm` control
lights the correct LED + buzzer, so the model behaves like the running code.

Coordinate convention
---------------------
Table plane at Z = 0; everything sits on top (+Z). +X = right, +Y = back.
Breadboard centred at the origin; Arduino Uno to the left (-X). Through-hole parts
plug into the breadboard top (Z = 10); jumper wires arch between them.

Educational visualization model: external forms are representative and
recognizable; PCB traces, internal silicon, exact pin geometry and true wire
routing are simplified. Not a manufacturable PCB/netlist. $step-parts has an
Arduino Uno R4/Q but no breadboard or through-hole parts, so these are modeled
as documented envelopes (see SPEC.md).
"""

from build123d import (
    Align,
    Axis,
    Box,
    BuildPart,
    BuildSketch,
    Circle,
    Color,
    Cylinder,
    GridLocations,
    Locations,
    Mode,
    Pos,
    Rot,
    Sphere,
    extrude,
)
from cadpy.assembly import AssemblyHelper

# ===========================================================================
# Parameters (mm)
# ===========================================================================

BOARD_TOP = 10.0           # breadboard top surface Z (parts plug in here)

# Breadboard
bb_l = 165.0               # X
bb_w = 55.0                # Y
bb_h = 10.0                # Z
pitch = 2.54               # tie-point pitch (0.1")
n_cols = 63
bank_off = 7.62            # +/- Y offset of the two 5-row tie-point banks

# Arduino Uno (representative R3 envelope, 68.6 x 53.4 x 1.6 mm)
ARD_CX = -130.0
ARD_CY = 0.0
PCB_T = 1.6
ard_l = 68.6
ard_w = 53.4

# HC-SR04 (stands vertically at the right end, eyes facing -Y)
HC_CX = 58.0
HC_CY = 4.0

# LEDs
LED_R = 2.5
LED_BODY_H = 6.0
led_y = 7.6                # Y row for the LEDs (upper bank)
led_x = {"green": -34.0, "yellow": -22.0, "red": -10.0}

# Colors
C_BB = Color(0.92, 0.92, 0.88)
C_ARD_PCB = Color(0.00, 0.48, 0.42)
C_ARD_USB = Color(0.74, 0.75, 0.77)
C_ARD_BLK = Color(0.09, 0.09, 0.11)
C_HC_PCB = Color(0.12, 0.22, 0.62)
C_HC_EYE = Color(0.72, 0.73, 0.75)
C_LED = {"green": Color(0.16, 0.78, 0.22),
         "yellow": Color(0.96, 0.81, 0.10),
         "red": Color(0.86, 0.13, 0.13)}
C_RES = Color(0.80, 0.68, 0.45)
C_BUZ = Color(0.06, 0.06, 0.07)
C_J_RED = Color(0.86, 0.13, 0.13)
C_J_BLK = Color(0.05, 0.05, 0.06)
C_J_SIG = Color(0.13, 0.55, 0.86)


# ===========================================================================
# Primitive helpers
# ===========================================================================

_ROT = {"x": Rot(0, 90, 0), "y": Rot(-90, 0, 0), "z": Rot(0, 0, 0)}


def boxc(cx, cy, cz, sx, sy, sz):
    return Pos(cx, cy, cz) * Box(sx, sy, sz)


def cyl(center, axis, r, length):
    return Pos(*center) * _ROT[axis] * Cylinder(radius=r, height=length)


def _seg(p, q, r):
    dx, dy, dz = q[0] - p[0], q[1] - p[1], q[2] - p[2]
    c = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2)
    if abs(dx) >= abs(dy) and abs(dx) >= abs(dz):
        axis, L = "x", abs(dx)
    elif abs(dy) >= abs(dz):
        axis, L = "y", abs(dy)
    else:
        axis, L = "z", abs(dz)
    return cyl(c, axis, r, L + r)


def route(pts, r):
    """Axis-aligned wire through pts, with rounded joints."""
    solid = None
    for p, q in zip(pts, pts[1:]):
        s = _seg(p, q, r)
        solid = s if solid is None else solid + s
    for v in pts[1:-1]:
        solid += Pos(*v) * Sphere(r)
    return solid


def jumper(src, dst, r=0.65, arch=24.0):
    """A jumper wire arching from src to dst (3D points at plug height)."""
    sx, sy, sz = src
    dx, dy, dz = dst
    pts = [src, (sx, sy, arch), (dx, sy, arch), (dx, dy, arch), dst]
    return route(pts, r)


# ===========================================================================
# Part builders
# ===========================================================================

def make_breadboard():
    with BuildPart() as bb:
        Box(bb_l, bb_w, bb_h)
        top = bb.faces().sort_by(Axis.Z)[-1]
        with BuildSketch(top) as _:
            with Locations((0, -bank_off), (0, bank_off)):
                with GridLocations(pitch, pitch, n_cols, 5):
                    Circle(radius=0.5)   # round tie-point holes (lighter than square)
        extrude(amount=-2.6, mode=Mode.SUBTRACT)
    board = Pos(0, 0, BOARD_TOP - bb_h / 2) * bb.part
    # centre ravine + power-rail grooves (cut from the top in world coords)
    board -= boxc(0, 0, BOARD_TOP - 1.5, bb_l + 2, 3.0, 3.2)
    for ry in (-23.0, -25.0, 23.0, 25.0):
        board -= boxc(0, ry, BOARD_TOP - 0.8, bb_l - 10, 1.1, 1.8)
    board.label = "breadboard"
    board.color = C_BB
    return board


def make_arduino_pcb():
    pcb = boxc(ARD_CX, ARD_CY, PCB_T / 2, ard_l, ard_w, PCB_T)
    pcb.label = "arduino_pcb"
    pcb.color = C_ARD_PCB
    return pcb


def make_arduino_usb():
    usb = boxc(ARD_CX - 28, ARD_CY + 15, PCB_T + 5.5, 16, 12, 11)
    jack = boxc(ARD_CX - 28, ARD_CY - 13, PCB_T + 5.5, 12, 11, 11)
    s = usb + jack
    s.label = "arduino_usb"
    s.color = C_ARD_USB
    return s


def make_arduino_components():
    htop = boxc(ARD_CX + 3, ARD_CY + 24, PCB_T + 4.5, 52, 2.6, 9)
    hbot = boxc(ARD_CX + 3, ARD_CY - 24, PCB_T + 4.5, 52, 2.6, 9)
    atmega = boxc(ARD_CX + 12, ARD_CY, PCB_T + 2.0, 35, 10, 4)
    crystal = boxc(ARD_CX - 6, ARD_CY - 8, PCB_T + 1.75, 11, 4.5, 3.5)
    reset = boxc(ARD_CX - 26, ARD_CY + 17, PCB_T + 1.75, 6, 6, 3.5)
    s = htop + hbot + atmega + crystal + reset
    s.label = "arduino_components"
    s.color = C_ARD_BLK
    return s


def make_hc_pcb():
    pcb = boxc(HC_CX, HC_CY, BOARD_TOP + 10.0, 45, 1.5, 20)
    # 4 header pins down into the board
    for dx in (-9, -3, 3, 9):
        pcb += cyl((HC_CX + dx, HC_CY, BOARD_TOP - 2.5), "z", 0.4, 7.0)
    pcb.label = "hc_sr04_pcb"
    pcb.color = C_HC_PCB
    return pcb


def make_hc_eyes():
    eye_y = HC_CY - 0.75 - 6.0
    e1 = cyl((HC_CX - 11, eye_y, BOARD_TOP + 11.0), "y", 8.0, 12.0)
    e2 = cyl((HC_CX + 11, eye_y, BOARD_TOP + 11.0), "y", 8.0, 12.0)
    can = cyl((HC_CX, HC_CY + 0.75 + 3.0, BOARD_TOP + 6.0), "y", 3.0, 6.0)
    s = e1 + e2 + can
    s.label = "hc_sr04_eyes"
    s.color = C_HC_EYE
    return s


def make_led(name):
    cx, cy = led_x[name], led_y
    z0 = BOARD_TOP
    body = cyl((cx, cy, z0 + LED_BODY_H / 2), "z", LED_R, LED_BODY_H)
    dome = Pos(cx, cy, z0 + LED_BODY_H) * Sphere(LED_R)
    flange = cyl((cx, cy, z0 + 0.5), "z", LED_R + 0.5, 1.0)
    legs = (cyl((cx - 1.2, cy, z0 - 3), "z", 0.3, 6.0)
            + cyl((cx + 1.2, cy, z0 - 3), "z", 0.3, 6.0))
    led = body + dome + flange + legs
    led.label = "led_" + name
    led.color = C_LED[name]
    return led


def make_resistors():
    s = None
    for cx in (led_x["green"], led_x["yellow"], led_x["red"]):
        y0, y1, zc = 13.8, 22.2, 12.0
        body = cyl((cx, (y0 + y1) / 2, zc), "y", 2.0, y1 - y0)
        leg1 = cyl((cx, y0, (zc + 5) / 2), "z", 0.35, zc - 5)
        leg2 = cyl((cx, y1, (zc + 5) / 2), "z", 0.35, zc - 5)
        r = body + leg1 + leg2
        s = r if s is None else s + r
    s.label = "resistors"
    s.color = C_RES
    return s


def make_buzzer():
    cx, cy = 18.0, 7.6
    z0 = BOARD_TOP
    can = cyl((cx, cy, z0 + 4.5), "z", 6.0, 9.0)
    can -= cyl((cx, cy, z0 + 9.0), "z", 1.2, 2.0)
    legs = (cyl((cx - 2, cy, z0 - 3), "z", 0.3, 6.0)
            + cyl((cx + 2, cy, z0 - 3), "z", 0.3, 6.0))
    s = can + legs
    s.label = "buzzer"
    s.color = C_BUZ
    return s


# Jumper endpoints: Arduino header pins (back edge) -> breadboard holes.
A_Z = PCB_T + 9.0          # top of Arduino headers
B_Z = BOARD_TOP            # breadboard top
A_Y = ARD_CY + 24.0


def make_jumpers_red():
    s = jumper((ARD_CX + 28, A_Y, A_Z), (-74, -23, B_Z))   # 5V -> + rail
    s.label = "jumpers_red"
    s.color = C_J_RED
    return s


def make_jumpers_black():
    s = jumper((ARD_CX + 24, A_Y, A_Z), (-68, -25, B_Z))   # GND -> - rail
    s.label = "jumpers_black"
    s.color = C_J_BLK
    return s


def make_jumpers_signal():
    routes = [
        ((ARD_CX + 8, A_Y, A_Z), (52, 11, B_Z)),     # D9  -> HC trig row
        ((ARD_CX + 12, A_Y, A_Z), (64, 11, B_Z)),    # D10 -> HC echo row
        ((ARD_CX - 4, A_Y, A_Z), (led_x["green"], 11, B_Z)),   # D2 -> green
        ((ARD_CX, A_Y, A_Z), (led_x["yellow"], 11, B_Z)),      # D3 -> yellow
        ((ARD_CX + 4, A_Y, A_Z), (led_x["red"], 11, B_Z)),     # D4 -> red
        ((ARD_CX + 16, A_Y, A_Z), (18, 11, B_Z)),    # D5 -> buzzer
    ]
    s = None
    for a, b in routes:
        w = jumper(a, b)
        s = w if s is None else s + w
    s.label = "jumpers_signal"
    s.color = C_J_SIG
    return s


# ===========================================================================
# Assembly
# ===========================================================================

def gen_step():
    """Return the labeled Arduino-breadboard parking-sensor assembly."""
    asm = AssemblyHelper("arduino_parking_sensor")
    asm.add(make_breadboard(), "breadboard", color=C_BB)
    asm.add(make_arduino_pcb(), "arduino_pcb", color=C_ARD_PCB)
    asm.add(make_arduino_usb(), "arduino_usb", color=C_ARD_USB)
    asm.add(make_arduino_components(), "arduino_components", color=C_ARD_BLK)
    asm.add(make_hc_pcb(), "hc_sr04_pcb", color=C_HC_PCB)
    asm.add(make_hc_eyes(), "hc_sr04_eyes", color=C_HC_EYE)
    asm.add(make_led("green"), "led_green", color=C_LED["green"])
    asm.add(make_led("yellow"), "led_yellow", color=C_LED["yellow"])
    asm.add(make_led("red"), "led_red", color=C_LED["red"])
    asm.add(make_resistors(), "resistors", color=C_RES)
    asm.add(make_buzzer(), "buzzer", color=C_BUZ)
    asm.add(make_jumpers_red(), "jumpers_red", color=C_J_RED)
    asm.add(make_jumpers_black(), "jumpers_black", color=C_J_BLK)
    asm.add(make_jumpers_signal(), "jumpers_signal", color=C_J_SIG)
    return asm.build()


if __name__ == "__main__":
    gen_step()

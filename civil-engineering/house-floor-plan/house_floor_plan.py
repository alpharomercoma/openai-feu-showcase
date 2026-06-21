"""Ground-floor plan of a single-storey 3-bedroom family house (~120 m gross).

Standalone 2D DXF drafting source for the cad:dxf skill: defines gen_dxf()
returning an ezdxf document. Units are millimetres; geometry is 1:1 in
modelspace; the title block annotates the intended print scale (1:100).

Coordinate system: origin (0,0) at the bottom-left OUTER corner of the
building. +X = east/right, +Y = north/up. Entrance is on the south (bottom)
face; the garden / living zone faces north (top).

VIEWER COMPATIBILITY: the target CAD Viewer's DXF loader only supports LINE,
ARC, CIRCLE and LWPOLYLINE entities. So this drawing avoids HATCH, TEXT, MTEXT
and DIMENSION entities entirely:
  - walls are drawn as OUTLINED polyline bands (the standard double-line wall),
  - all annotation text is converted to polyline outlines via text2path,
  - dimensions are drawn manually as extension/dimension lines + ticks + a
    stroked numeric value.
This stays a fully annotated plan that also opens correctly in any CAD tool.

Layout (north up):
    +-------------------+--------+----------------------------+
    |  MASTER  |ENSUITE | C      |        LIVING / DINING     |
    |  BEDROOM |        | O      |                            |
    +----------+--------+ R      +------+------+--------+------+
    |                   | R   .  | BED  | KIT  | UTIL          |
    |   BEDROOM 2       | hall   |  3   | CHEN +--------+      |
    |                   | (entry)|      |      | BATH          |
    +-------------------+--------+------+------+---------------+
"""

import math

import ezdxf
from ezdxf.math import Matrix44
from ezdxf.enums import TextEntityAlignment as TA
from ezdxf.addons import text2path
from ezdxf.fonts.fonts import FontFace


# ---------------------------------------------------------------------------
# Parameters (all millimetres unless noted)
# ---------------------------------------------------------------------------

EXT_W = 200.0          # external wall thickness
INT_W = 100.0          # internal partition thickness
H = EXT_W / 2.0        # external wall half-thickness  (100)
h = INT_W / 2.0        # internal wall half-thickness  (50)

OUT_W = 13500.0        # overall width  (X, east-west)
OUT_D = 9000.0         # overall depth  (Y, north-south)

# --- Construction grid: wall CENTRELINES ---------------------------------
XW = H                 # A  west external wall            (100)
XA = 3950.0            # B  left block | corridor
XB = 5550.0            # C  corridor | right block
XC = 8650.0            # D  bedroom 3 | kitchen
XD = 11050.0           # E  kitchen | utility/bathroom
XE = OUT_W - H         # F  east external wall            (13400)

YS = H                 # 1  south external wall           (100)
YM = 4500.0            # 2  mid spine
YN = OUT_D - H         # 3  north external wall           (8900)

Y_SE = 2400.0          # bathroom (S) | utility (N) split, east of XD
X_ENS = 2100.0         # ensuite west wall (carved from master SE)
Y_ENS = 6550.0         # ensuite north wall

# Door / window widths
DR_ENTRY = 1000.0
DR_STD = 800.0
DR_GARDEN = 1800.0
WIN_BED = 1200.0
WIN_LIVING = 2400.0
WIN_KITCHEN = 1200.0
WIN_WET = 600.0

# Annotation sizing (model mm, tuned for a 1:100 print)
TXT_ROOM = 300.0
TXT = 260.0
TXT_DIM = 240.0
TXT_SMALL = 190.0

FONT = FontFace(family="DejaVu Sans")


# ---------------------------------------------------------------------------
# Layers
# ---------------------------------------------------------------------------

LAYERS = [
    ("WALLS",      7),
    ("DOORS",      3),
    ("WINDOWS",    5),
    ("FIXTURES",   8),
    ("DIMENSIONS", 1),
    ("TEXT",       2),
    ("TITLEBLOCK", 7),
    ("GRID",       6),
    ("ANNOTATION", 4),
]


def setup_layers(doc):
    doc.units = ezdxf.units.MM
    for name, color in LAYERS:
        if name not in doc.layers:
            doc.layers.add(name, color=color)


# ---------------------------------------------------------------------------
# Primitive helpers (LINE / ARC / CIRCLE / LWPOLYLINE only)
# ---------------------------------------------------------------------------

def _line(msp, p1, p2, layer):
    msp.add_line(p1, p2, dxfattribs={"layer": layer})


def _rect(msp, x1, y1, x2, y2, layer):
    msp.add_lwpolyline(
        [(x1, y1), (x2, y1), (x2, y2), (x1, y2)],
        close=True, dxfattribs={"layer": layer})


def _circle(msp, cx, cy, r, layer):
    msp.add_circle((cx, cy), r, dxfattribs={"layer": layer})


def stroke_text(msp, x, y, s, height, layer, rot=0.0, anchor=TA.MIDDLE_CENTER):
    """Render a single line of text as polyline outlines at (x, y)."""
    s = s.replace("\t", " ")
    if not s.strip():
        return
    m = Matrix44.chain(Matrix44.z_rotate(math.radians(rot)),
                       Matrix44.translate(x, y, 0))
    paths = text2path.make_paths_from_str(s, FONT, size=height, align=anchor, m=m)
    dist = max(1.5, height / 50.0)
    for p in paths:
        pts = [(v.x, v.y) for v in p.flattening(dist)]
        if len(pts) >= 2:
            msp.add_lwpolyline(pts, dxfattribs={"layer": layer})


def stroke_block(msp, x, y, lines, height, layer, rot=0.0, gap=None,
                 anchor=TA.MIDDLE_CENTER):
    """Render stacked lines of text, centred about (x, y), with optional rot."""
    if gap is None:
        gap = height * 1.5
    n = len(lines)
    rad = math.radians(rot)
    for i, line in enumerate(lines):
        oy = (n - 1) / 2.0 * gap - i * gap        # local vertical offset
        wx = x + (-oy * math.sin(rad))
        wy = y + (oy * math.cos(rad))
        stroke_text(msp, wx, wy, line, height, layer, rot=rot, anchor=anchor)


# ---------------------------------------------------------------------------
# Walls (outlined polyline bands) + openings
# ---------------------------------------------------------------------------

def add_wall(msp, p1, p2, thickness, openings=None):
    """Outlined wall band centred on axis-aligned segment p1->p2, with gaps.

    Each solid run between openings becomes a closed rectangle outline; the run
    ends form the door/window jambs.
    """
    openings = sorted(openings or [])
    x1, y1 = p1
    x2, y2 = p2
    t = thickness / 2.0

    if abs(y1 - y2) < 1e-6:                       # horizontal
        lo, hi = sorted((x1, x2))
        cuts = [lo]
        for s, e in openings:
            cuts += [s, e]
        cuts.append(hi)
        for i in range(0, len(cuts) - 1, 2):
            a, b = cuts[i], cuts[i + 1]
            if b - a > 1e-6:
                _rect(msp, a, y1 - t, b, y1 + t, "WALLS")
    elif abs(x1 - x2) < 1e-6:                     # vertical
        lo, hi = sorted((y1, y2))
        cuts = [lo]
        for s, e in openings:
            cuts += [s, e]
        cuts.append(hi)
        for i in range(0, len(cuts) - 1, 2):
            a, b = cuts[i], cuts[i + 1]
            if b - a > 1e-6:
                _rect(msp, x1 - t, a, x1 + t, b, "WALLS")
    else:
        raise ValueError("axis-aligned walls only")


def add_door(msp, hinge, along, into, width):
    """Single-leaf door drawn OPEN: leaf line + 90-degree swing arc."""
    hx, hy = hinge
    ix, iy = into
    _line(msp, hinge, (hx + ix * width, hy + iy * width), "DOORS")
    a_closed = math.degrees(math.atan2(along[1], along[0])) % 360.0
    a_open = math.degrees(math.atan2(iy, ix)) % 360.0
    delta = (a_open - a_closed) % 360.0
    start, end = (a_closed, a_open) if abs(delta - 90.0) < 1.0 else (a_open, a_closed)
    msp.add_arc(center=hinge, radius=width, start_angle=start, end_angle=end,
                dxfattribs={"layer": "DOORS"})


def add_window(msp, rect):
    """3-line glazing symbol inside an opening rectangle (x1,y1,x2,y2)."""
    x1, y1, x2, y2 = rect
    if (x2 - x1) >= (y2 - y1):                     # horizontal wall
        ym = (y1 + y2) / 2.0
        for yy in (y1, ym, y2):
            _line(msp, (x1, yy), (x2, yy), "WINDOWS")
        for xx in (x1, x2):
            _line(msp, (xx, y1), (xx, y2), "WINDOWS")
    else:                                          # vertical wall
        xm = (x1 + x2) / 2.0
        for xx in (x1, xm, x2):
            _line(msp, (xx, y1), (xx, y2), "WINDOWS")
        for yy in (y1, y2):
            _line(msp, (x1, yy), (x2, yy), "WINDOWS")


# ---------------------------------------------------------------------------
# Rooms
# ---------------------------------------------------------------------------

class Room:
    def __init__(self, name, x1, y1, x2, y2, net_area=None, lx=None, ly=None,
                 rot=0.0):
        self.name = name
        self.x1, self.y1, self.x2, self.y2 = x1, y1, x2, y2
        self._net = net_area
        self.lx = lx
        self.ly = ly
        self.rot = rot

    @property
    def area_m2(self):
        if self._net is not None:
            return self._net
        return abs((self.x2 - self.x1) * (self.y2 - self.y1)) / 1e6

    @property
    def cx(self):
        return self.lx if self.lx is not None else (self.x1 + self.x2) / 2.0

    @property
    def cy(self):
        return self.ly if self.ly is not None else (self.y1 + self.y2) / 2.0


def build_rooms():
    ens_area = (XA - h - X_ENS) * (Y_ENS - (YM + h)) / 1e6
    master_full = (XA - h - (XW + H)) * ((YN - H) - (YM + h)) / 1e6
    rooms = [
        Room("MASTER BEDROOM", XW + H, YM + h, XA - h, YN - H,
             net_area=master_full - ens_area, lx=1750, ly=7650),
        Room("ENSUITE", X_ENS + h, YM + h, XA - h, Y_ENS - h, lx=3000, ly=5550),
        Room("BEDROOM 2", XW + H, YS + H, XA - h, YM - h),
        Room("HALL / CORRIDOR", XA + h, YS + H, XB - h, YN - H,
             lx=4750, ly=3100, rot=90.0),
        Room("LIVING / DINING", XB + h, YM + h, XE - H, YN - H),
        Room("BEDROOM 3", XB + h, YS + H, XC - h, YM - h),
        Room("KITCHEN", XC + h, YS + H, XD - h, YM - h),
        Room("UTILITY", XD + h, Y_SE + h, XE - H, YM - h),
        Room("BATHROOM", XD + h, YS + H, XE - H, Y_SE - h),
    ]
    return rooms


# ---------------------------------------------------------------------------
# Walls + openings assembly
# ---------------------------------------------------------------------------

def add_all_walls(msp):
    windows = []

    # South wall
    entry_c = (XA + XB) / 2.0
    s_bed2 = (1450, 2650)
    s_entry = (entry_c - DR_ENTRY / 2, entry_c + DR_ENTRY / 2)
    s_bed3 = (6500, 7700)
    s_kit = (9250, 10450)
    s_bath = (11900, 12500)
    add_wall(msp, (XW, YS), (XE, YS), EXT_W,
             [s_bed2, s_entry, s_bed3, s_kit, s_bath])
    for s, e in (s_bed2, s_bed3, s_kit, s_bath):
        windows.append((s, YS - H, e, YS + H))

    # North wall
    n_master = (1450, 2650)
    n_living = (5800, 8200)
    garden_c = 11000.0
    n_garden = (garden_c - DR_GARDEN / 2, garden_c + DR_GARDEN / 2)
    add_wall(msp, (XW, YN), (XE, YN), EXT_W, [n_master, n_living, n_garden])
    for s, e in (n_master, n_living):
        windows.append((s, YN - H, e, YN + H))

    # West wall
    w_bed2 = (1725, 2925)
    w_master = (6025, 7225)
    add_wall(msp, (XW, YS), (XW, YN), EXT_W, [w_bed2, w_master])
    for s, e in (w_bed2, w_master):
        windows.append((XW - H, s, XW + H, e))

    # East wall
    e_living = (5425, 7825)
    e_util = (3150, 3750)
    add_wall(msp, (XE, YS), (XE, YN), EXT_W, [e_living, e_util])
    for s, e in (e_living, e_util):
        windows.append((XE - H, s, XE + H, e))

    # Internal partitions
    add_wall(msp, (XW, YM), (XA, YM), INT_W, [])
    add_wall(msp, (XB, YM), (XE, YM), INT_W, [(9100, 10600)])      # kitchen<->living
    add_wall(msp, (XA, YS), (XA, YN), INT_W, [(3450, 4250), (7000, 7800)])
    add_wall(msp, (XB, YS), (XB, YN), INT_W, [(600, 1400), (6900, 7700)])
    add_wall(msp, (XC, YS), (XC, YM), INT_W, [])
    add_wall(msp, (XD, YS), (XD, YM), INT_W, [(700, 1500), (2650, 3450)])
    add_wall(msp, (XD, Y_SE), (XE, Y_SE), INT_W, [])
    add_wall(msp, (X_ENS, YM), (X_ENS, Y_ENS), INT_W, [(4650, 5450)])
    add_wall(msp, (X_ENS, Y_ENS), (XA, Y_ENS), INT_W, [])

    return windows


def add_doors(msp):
    DOWN, UP = (0, -1), (0, 1)
    WEST, EAST = (-1, 0), (1, 0)
    entry_c = (XA + XB) / 2.0
    add_door(msp, (entry_c - DR_ENTRY / 2, YS), EAST, UP, DR_ENTRY)   # entrance
    add_door(msp, (XA, 4250), DOWN, WEST, DR_STD)                     # bedroom 2
    add_door(msp, (XA, 7800), DOWN, WEST, DR_STD)                     # master
    add_door(msp, (XB, 1400), DOWN, EAST, DR_STD)                     # bedroom 3
    add_door(msp, (XB, 7700), DOWN, EAST, DR_STD)                     # living
    add_door(msp, (XD, 1500), DOWN, EAST, DR_STD)                     # bathroom
    add_door(msp, (XD, 3450), DOWN, EAST, DR_STD)                     # utility
    add_door(msp, (X_ENS, 5450), DOWN, EAST, DR_STD)                  # ensuite
    half = DR_GARDEN / 2.0
    add_door(msp, (11000 - half, YN), EAST, DOWN, half)              # garden L
    add_door(msp, (11000 + half, YN), WEST, DOWN, half)              # garden R


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

def add_fixtures(msp):
    L = "FIXTURES"

    def box(x1, y1, x2, y2):
        _rect(msp, x1, y1, x2, y2, L)

    def circ(cx, cy, r):
        _circle(msp, cx, cy, r, L)

    # Kitchen
    box(XC + h, YM - h - 600, XD - h, YM - h)
    box(XC + h, YS + H, XC + h + 600, YM - h)
    circ(9850, YM - h - 300, 220)
    box(10100, YM - h - 520, 10700, YM - h - 80)
    box(10400, YS + H + 60, 10900, YS + H + 560)
    stroke_text(msp, 10650, YS + H + 310, "FR", TXT_SMALL, L)

    # Utility
    box(XD + h, YM - h - 600, XE - H, YM - h)
    circ(11500, 2800, 250)
    circ(12100, 2800, 250)

    # Bathroom
    box(11160, 260, 12860, 960)
    circ(13100, 1300, 170)
    box(12940, 1400, 13260, 1760)
    box(11160, 1800, 11660, 2200)

    # Ensuite
    box(2160, 5790, 2860, 6490)
    _line(msp, (2160, 5790), (2860, 6490), L)
    circ(3600, 4900, 170)
    box(3440, 4600, 3760, 4900)
    box(2160, 4600, 2620, 4960)


# ---------------------------------------------------------------------------
# Annotation
# ---------------------------------------------------------------------------

def add_room_labels(msp, rooms):
    for r in rooms:
        stroke_block(msp, r.cx, r.cy,
                     [r.name, "{:.1f} m2".format(r.area_m2)],
                     TXT_ROOM, "TEXT", rot=r.rot)


def _tick(msp, x, y):
    t = 90.0
    _line(msp, (x - t, y - t), (x + t, y + t), "DIMENSIONS")


def dim_h(msp, x1, x2, y_obj, y_dim):
    d = 1 if y_dim >= y_obj else -1
    for X in (x1, x2):
        _line(msp, (X, y_obj), (X, y_dim + d * 120), "DIMENSIONS")
    _line(msp, (x1, y_dim), (x2, y_dim), "DIMENSIONS")
    _tick(msp, x1, y_dim)
    _tick(msp, x2, y_dim)
    stroke_text(msp, (x1 + x2) / 2.0, y_dim + d * (TXT_DIM * 0.8),
                str(int(round(abs(x2 - x1)))), TXT_DIM, "DIMENSIONS")


def dim_v(msp, y1, y2, x_obj, x_dim):
    d = 1 if x_dim >= x_obj else -1
    for Y in (y1, y2):
        _line(msp, (x_obj, Y), (x_dim + d * 120, Y), "DIMENSIONS")
    _line(msp, (x_dim, y1), (x_dim, y2), "DIMENSIONS")
    _tick(msp, x_dim, y1)
    _tick(msp, x_dim, y2)
    stroke_text(msp, x_dim + d * (TXT_DIM * 0.8), (y1 + y2) / 2.0,
                str(int(round(abs(y2 - y1)))), TXT_DIM, "DIMENSIONS", rot=90)


def add_dimensions(msp):
    dim_h(msp, 0, OUT_W, 0, -1600)
    dim_v(msp, 0, OUT_D, 0, -1600)
    xs = [0, XA, XB, XC, XD, OUT_W]
    for a, b in zip(xs[:-1], xs[1:]):
        dim_h(msp, a, b, 0, -800)
    ys = [0, YM, OUT_D]
    for a, b in zip(ys[:-1], ys[1:]):
        dim_v(msp, a, b, 0, -800)


def add_grid(msp):
    ext = 2400.0
    cols = [("A", XW), ("B", XA), ("C", XB), ("D", XC), ("E", XD), ("F", XE)]
    rows = [("1", YS), ("2", YM), ("3", YN)]
    for name, x in cols:
        _line(msp, (x, OUT_D), (x, OUT_D + ext), "GRID")
        _circle(msp, x, OUT_D + ext + 250, 250, "GRID")
        stroke_text(msp, x, OUT_D + ext + 250, name, TXT, "GRID")
    for name, y in rows:
        _line(msp, (-ext, y), (0, y), "GRID")
        _circle(msp, -ext - 250, y, 250, "GRID")
        stroke_text(msp, -ext - 250, y, name, TXT, "GRID")


def add_north_arrow(msp):
    cx, cy, r = OUT_W + 2200, OUT_D - 600, 500
    _circle(msp, cx, cy, r, "ANNOTATION")
    msp.add_lwpolyline(
        [(cx, cy + r), (cx - 180, cy - 130), (cx, cy + 70), (cx + 180, cy - 130)],
        close=True, dxfattribs={"layer": "ANNOTATION"})
    stroke_text(msp, cx, cy + r + 380, "N", TXT, "ANNOTATION")


def add_scale_bar(msp):
    x0, y0, seg = 5200.0, -3650.0, 1000.0
    _rect(msp, x0, y0, x0 + 5 * seg, y0 + 150, "ANNOTATION")
    for i in range(1, 5):
        _line(msp, (x0 + i * seg, y0), (x0 + i * seg, y0 + 150), "ANNOTATION")
    for i in range(6):
        stroke_text(msp, x0 + i * seg, y0 - 170, str(i), TXT_SMALL, "ANNOTATION")
    stroke_text(msp, x0 + 2500, y0 + 400, "SCALE 1:100", TXT, "ANNOTATION")


def add_titleblock(msp):
    bx1, by1 = -3000.0, -4200.0
    bx2, by2 = OUT_W + 4200.0, OUT_D + 3200.0
    _rect(msp, bx1, by1, bx2, by2, "TITLEBLOCK")
    _rect(msp, bx1 + 90, by1 + 90, bx2 - 90, by2 - 90, "TITLEBLOCK")

    tx2, ty1 = bx2 - 90, by1 + 90
    tw, th = 6400.0, 2100.0
    tx1 = tx2 - tw
    _rect(msp, tx1, ty1, tx2, ty1 + th, "TITLEBLOCK")
    rows = th / 5.0
    for i in range(1, 5):
        _line(msp, (tx1, ty1 + i * rows), (tx2, ty1 + i * rows), "TITLEBLOCK")

    def cell(row, text, hgt=TXT_SMALL):
        stroke_text(msp, tx1 + 160, ty1 + (row + 0.5) * rows, text, hgt,
                    "TITLEBLOCK", anchor=TA.MIDDLE_LEFT)

    cell(4, "PROJECT:  3-BED FAMILY HOUSE", 210)
    cell(3, "DRAWING:  GROUND FLOOR PLAN", 210)
    cell(2, "SCALE 1:100     UNITS: mm")
    cell(1, "DATE 2026-06-19   DWG A-101   REV A")
    cell(0, "GROSS FLOOR AREA: 121.5 m2")

    notes = [
        "GENERAL NOTES:",
        "1. All dimensions in millimetres. Do not scale off drawing.",
        "2. External walls 200 thk; internal partitions 100 thk.",
        "3. Schematic architectural layout - NOT certified to any",
        "   building code (egress, fire, structure not verified).",
    ]
    for i, line in enumerate(notes):
        stroke_text(msp, bx1 + 350, -2100 - i * 360, line, TXT_SMALL, "TEXT",
                    anchor=TA.MIDDLE_LEFT)


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def gen_dxf():
    doc = ezdxf.new(setup="yes")
    setup_layers(doc)
    msp = doc.modelspace()

    rooms = build_rooms()
    windows = add_all_walls(msp)
    add_doors(msp)
    for rect in windows:
        add_window(msp, rect)

    add_fixtures(msp)
    add_room_labels(msp, rooms)
    add_dimensions(msp)
    add_grid(msp)
    add_north_arrow(msp)
    add_scale_bar(msp)
    add_titleblock(msp)
    return doc


if __name__ == "__main__":
    gen_dxf().saveas("house_floor_plan.dxf")
    print("wrote house_floor_plan.dxf")

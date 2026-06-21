"""Deterministic ezdxf validation for house_floor_plan.dxf.

Checks viewer compatibility (only LINE/ARC/CIRCLE/LWPOLYLINE), drawing extents,
per-layer geometry presence/counts, and that the room rectangles tile the
footprint without overlap (excluding the known master/ensuite nesting).
Reports only checks that actually ran.
"""

import sys

import ezdxf
from ezdxf.bbox import extents

import house_floor_plan as P

TOL = 1.0
SUPPORTED = {"LINE", "ARC", "CIRCLE", "LWPOLYLINE"}
results = []


def check(name, ok, detail=""):
    results.append(("PASS" if ok else "FAIL", name, detail))


def rects_overlap(a, b):
    return (min(a[2], b[2]) - max(a[0], b[0]) > TOL and
            min(a[3], b[3]) - max(a[1], b[1]) > TOL)


def main(path):
    doc = ezdxf.readfile(path)
    msp = doc.modelspace()

    check("units == MM", doc.units == ezdxf.units.MM, "units=%s" % doc.units)

    # --- VIEWER COMPATIBILITY: only supported entity types present ---
    types = {}
    for e in msp:
        types[e.dxftype()] = types.get(e.dxftype(), 0) + 1
    unsupported = {t: n for t, n in types.items() if t not in SUPPORTED}
    check("only LINE/ARC/CIRCLE/LWPOLYLINE (viewer-safe)",
          not unsupported, "unsupported=%s" % (unsupported or "none"))
    check("entity histogram", True, str(types))

    # --- extents ---
    bb = extents(msp)
    check("envelope width covers 13500mm", bb.size.x >= P.OUT_W - TOL,
          "bbox width=%.0f" % bb.size.x)
    check("envelope height covers 9000mm", bb.size.y >= P.OUT_D - TOL,
          "bbox height=%.0f" % bb.size.y)

    # --- layers ---
    for layer, _ in P.LAYERS:
        check("layer '%s' exists" % layer, layer in doc.layers)

    def count(q):
        return len(msp.query(q))

    # walls now outlined polyline bands
    wall_bands = count('LWPOLYLINE[layer=="WALLS"]')
    check("WALLS polyline bands present", wall_bands >= 20,
          "bands=%d" % wall_bands)
    check("all WALLS polylines closed",
          all(p.closed for p in msp.query('LWPOLYLINE[layer=="WALLS"]')),
          "n=%d" % wall_bands)

    door_arcs = count('ARC[layer=="DOORS"]')
    check("DOORS swing arcs == 10", door_arcs == 10, "arcs=%d" % door_arcs)

    win_lines = count('LINE[layer=="WINDOWS"]')
    check("WINDOWS symbols == 10 (50 lines)", win_lines == 50,
          "lines=%d" % win_lines)

    text_geo = count('LWPOLYLINE[layer=="TEXT"]')
    check("room-label stroked text present", text_geo > 50,
          "TEXT polylines=%d" % text_geo)

    dim_lines = count('LINE[layer=="DIMENSIONS"]')
    check("dimension geometry present", dim_lines >= 30,
          "DIM lines=%d" % dim_lines)

    grid_bubbles = count('CIRCLE[layer=="GRID"]')
    check("grid bubbles == 9 (6 cols + 3 rows)", grid_bubbles == 9,
          "bubbles=%d" % grid_bubbles)

    # --- rooms tile footprint, no overlap (except master/ensuite) ---
    rooms = P.build_rooms()
    overlaps = []
    for i in range(len(rooms)):
        for j in range(i + 1, len(rooms)):
            a, b = rooms[i], rooms[j]
            if {a.name, b.name} == {"MASTER BEDROOM", "ENSUITE"}:
                continue
            if rects_overlap((a.x1, a.y1, a.x2, a.y2),
                             (b.x1, b.y1, b.x2, b.y2)):
                overlaps.append((a.name, b.name))
    check("no room rectangles overlap (excl. master/ensuite)",
          not overlaps, "overlaps=%s" % overlaps)

    net = sum(r.area_m2 for r in rooms)
    gross = P.OUT_W * P.OUT_D / 1e6
    check("net area plausible, walls 8-16 m2",
          0 < net < gross and 8 <= gross - net <= 16,
          "net=%.1f gross=%.1f walls=%.1f" % (net, gross, gross - net))

    # --- report ---
    print("\n=== house_floor_plan.dxf validation ===")
    for status, name, detail in results:
        print("[%s] %s%s" % (status, name, ("   (%s)" % detail if detail else "")))
    n_fail = sum(1 for s, _, _ in results if s == "FAIL")
    print("\n%d checks, %d passed, %d failed"
          % (len(results), len(results) - n_fail, n_fail))

    print("\n--- room schedule (computed areas) ---")
    for r in rooms:
        print("  %-18s %6.1f m2" % (r.name, r.area_m2))
    print("  %-18s %6.1f m2" % ("NET TOTAL", net))
    print("  %-18s %6.1f m2" % ("GROSS FOOTPRINT", gross))
    return 1 if n_fail else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "house_floor_plan.dxf"))

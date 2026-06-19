"""Centered 100 x 60 x 20 mm block with four 8 mm vertical through-holes.

Only the top outer perimeter carries a 2 mm chamfer.

Coordinate convention
---------------------
Origin: block centroid (the block is centered on the origin in all axes).
XY:     base plane.
+Z:     up / through-hole axis.

With centering, the block spans:
    X in [-50, +50], Y in [-30, +30], Z in [-10, +10]
so the top (chamfered) face lies at Z = +10 and the bottom at Z = -10.
"""

from build123d import (
    Axis,
    Box,
    BuildPart,
    GeomType,
    Hole,
    Locations,
    chamfer,
)

# --- Parameters -----------------------------------------------------------
length = 100.0          # block extent along X (mm)
width = 60.0            # block extent along Y (mm)
height = 20.0          # block extent along Z (mm)

hole_diameter = 8.0    # vertical through-hole diameter (mm)
hole_inset_x = 15.0    # hole-center inset from each X edge (mm)
hole_inset_y = 10.0    # hole-center inset from each Y edge (mm)

chamfer_size = 2.0     # 2 mm x 45 deg chamfer on the top outer perimeter (mm)

# Hole-center coordinates (symmetric rectangular pattern about the origin).
hole_x = length / 2.0 - hole_inset_x   # = 35.0
hole_y = width / 2.0 - hole_inset_y    # = 20.0


def gen_step():
    """Return the STEP-ready labeled solid for the centered block."""
    with BuildPart() as block:
        # Base solid: centered on the origin by default.
        Box(length, width, height)

        # Four vertical through-holes (depth=None -> through-all along -Z).
        with Locations(
            (hole_x, hole_y, 0.0),
            (-hole_x, hole_y, 0.0),
            (hole_x, -hole_y, 0.0),
            (-hole_x, -hole_y, 0.0),
        ):
            Hole(radius=hole_diameter / 2.0)

        # Chamfer ONLY the top outer perimeter: the four straight (LINE) edges
        # of the +Z face. filter_by(GeomType.LINE) drops the circular hole
        # edges; group_by(Axis.Z)[-1] keeps the topmost group (z = +10),
        # excluding the bottom perimeter and the vertical edges.
        top_perimeter = (
            block.edges().filter_by(GeomType.LINE).group_by(Axis.Z)[-1]
        )
        chamfer(top_perimeter, length=chamfer_size)

    result = block.part
    result.label = "centered_block"
    return result


if __name__ == "__main__":
    gen_step()

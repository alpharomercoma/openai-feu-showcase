"""Render house_floor_plan.dxf to a PNG for visual review.

Uses a WHITE background policy so ACI colour 7 (walls, title block) maps to
black instead of white-on-white.
"""
import sys
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import ezdxf
from ezdxf.addons.drawing import RenderContext, Frontend
from ezdxf.addons.drawing.matplotlib import MatplotlibBackend
from ezdxf.addons.drawing.config import Configuration, BackgroundPolicy

src = sys.argv[1] if len(sys.argv) > 1 else "house_floor_plan.dxf"
out = sys.argv[2] if len(sys.argv) > 2 else "house_floor_plan.png"
dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 130

doc = ezdxf.readfile(src)
msp = doc.modelspace()

fig = plt.figure(figsize=(24, 18), dpi=dpi)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_axis_off()
ax.set_facecolor("white")

cfg = Configuration(background_policy=BackgroundPolicy.WHITE)
ctx = RenderContext(doc)
backend = MatplotlibBackend(ax)
Frontend(ctx, backend, config=cfg).draw_layout(msp, finalize=True)

fig.savefig(out, dpi=dpi, facecolor="white")
print("wrote", out)

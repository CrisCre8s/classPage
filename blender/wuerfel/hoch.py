# Hochformat-Kamera für Handys: gleicher Raum, eigener Bildausschnitt
import bpy, math
from mathutils import Euler, Vector
def hochformat(S, z=1.12, y=-0.30, pitch=34, lens=24, shift=0.0):
    cam = S.camera
    cam.location = (0.0, y, z)
    cam.rotation_euler = Euler((math.radians(90 - pitch), 0, 0))
    cam.data.lens = lens
    cam.data.shift_y = shift
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36
    cam.data.dof.focus_distance = (Vector((0, 0.10, 0.785)) - cam.location).length
    S.render.resolution_x, S.render.resolution_y = 640, 1088

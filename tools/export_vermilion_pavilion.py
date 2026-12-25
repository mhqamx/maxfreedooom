#!/usr/bin/env python3
"""按朱楼原工程的构件和屋面采样网格生成街景远景 GLB。"""

import argparse
import json
from collections import defaultdict
from math import cos, pi, sin, tan
from pathlib import Path
import sys

import bpy
from mathutils import Vector

Z = Vector((0, 0, 1))
K = tan(pi / 8)


def part(collection, prefix):
    return next(obj for obj in collection.objects if obj.name.startswith(prefix))


def octagon(r, z):
    return [Vector((r * (sin(a) - K * cos(a)), -r * (cos(a) + K * sin(a)), z))
            for a in (i * pi / 4 for i in range(8))]


class Landmark:
    def __init__(self):
        self.vertices = []
        self.faces = []
        self.materials = []
        self.indices = []

    def row(self, points):
        start = len(self.vertices)
        self.vertices.extend(points)
        return list(range(start, len(self.vertices)))

    def face(self, indices, material):
        if material not in self.materials:
            self.materials.append(material)
        self.indices.append(self.materials.index(material))
        self.faces.append(tuple(indices))

    def join(self, lower, upper, material):
        for i in range(len(lower)):
            self.face((lower[i-1], lower[i], upper[i], upper[i-1]), material)

    def loft(self, rows):
        # 相邻截面共用顶点，封闭上下端。细柱、平座不参与全楼的边折叠。
        last = None
        for points, material in rows:
            current = self.row(points)
            if last is None:
                self.face(reversed(current), material)
            else:
                self.join(last, current, material)
            last = current
        self.face(last, material)

    def body(self, profile):
        self.loft((octagon(r, z), mat) for z, r, mat in profile)

    def box(self, points, mat):
        self.loft([(points[:4], mat), (points[4:], mat)])

    def build(self):
        mesh = bpy.data.meshes.new("VermilionPavilionMesh")
        mesh.from_pydata(self.vertices, [], self.faces)
        for prefix in self.materials:
            mesh.materials.append(next(m for m in bpy.data.materials if m.name.startswith(prefix)))
        mesh.polygons.foreach_set("material_index", self.indices)
        if mesh.validate():
            raise ValueError("朱楼网格存在无效面")
        mesh.update()
        obj = bpy.data.objects.new("VermilionPavilion", mesh)
        bpy.context.scene.collection.objects.link(obj)
        return obj


def roof(model, obj, top):
    # 原工程每坡依次保存瓦面和望板两张网格，按原曲率取样，在起翘处加密。
    vertices = obj.data.vertices
    width = next(i for i, v in enumerate(vertices) if v.co.y != vertices[0].co.y)
    height, remainder = divmod(len(vertices), 8 * 2 * width)
    if remainder or height < 5:
        raise ValueError(f"无法识别屋面网格 {obj.name}")
    steps = 9 if top else 4
    columns = [round((width - 1) * u) for u in (0, .1, .25, .5, .75, .9)]
    grid = []
    for k in range(steps + 1):
        base = round(k * (height - 1) / steps) * width
        grid.append([obj.matrix_world @ vertices[side * 2 * height * width + base + j].co
                     for side in range(8) for j in columns])

    # 八坡共用脊线。沿瓦面到檐口，包住檐边后沿板底返回，仰视也不露空。
    outer = [model.row(row) for row in grid]
    inner = [model.row([p - Z * .25 for p in row]) for row in grid]
    for k in range(steps):
        model.join(outer[k+1], outer[k], "仰瓦")
        model.join(inner[k], inner[k+1], "檐下")
    model.join(inner[-1], outer[-1], "明朱")
    model.join(outer[0], inner[0], "檐下")

    for i in range(0, len(grid[0]), len(columns)):
        path = [row[i] for row in grid]
        direction = Vector((path[-1].x, path[-1].y, 0)).normalized()
        side = Z.cross(direction)
        path.append(path[-1] + direction * .2 + Z * .32)
        ridge = []
        for j, p in enumerate(path):
            w = .035 if j == len(path) - 1 else .14
            ridge.append(([p - side * w - Z * .12, p + side * w - Z * .12, p + Z * .19], "脊瓦"))
        model.loft(ridge)


def boxes(obj, material, min_height=0):
    # 格扇、栏板和踏步在原工程内是成批的六面体，按底面识别并保留完整构件。
    mesh = obj.data
    for poly in mesh.polygons:
        if len(poly.vertices) != 4 or poly.normal.z > -.999:
            continue
        if not mesh.materials[poly.material_index].name.startswith(material):
            continue
        start = min(poly.vertices)
        points = [obj.matrix_world @ mesh.vertices[start+i].co for i in range(8)]
        if points[4].z - points[0].z >= min_height:
            yield points


def columns(model, obj, bottom, ceiling):
    # 圆柱保留原中心及柱径，沿圆周降采样，柱身向下延伸到楼板以替代柱础。
    mesh = obj.data
    for face in mesh.polygons:
        if len(face.vertices) < 12 or face.normal.z > -.99:
            continue
        if not mesh.materials[face.material_index].name.startswith("丹漆"):
            continue
        ring = [obj.matrix_world @ mesh.vertices[j].co for j in reversed(face.vertices)]
        if min(p.z for p in ring) > bottom + .4:
            continue
        section = [ring[round(j * len(ring) / 6)] for j in range(6)]
        model.loft(([Vector((p.x, p.y, z)) for p in section], "丹漆")
                   for z in (bottom - .025, ceiling))


def floor(model, collection, level, eave_z):
    bottom = part(collection, "01 墙体").parent.location.z
    frames = part(collection, "07 彩画")
    head = min((frames.matrix_world @ v.co).z for v in frames.data.vertices)
    beam = frames.dimensions.x / 2
    windows = list(boxes(part(collection, "02 格扇"), "窗纱"))
    wall = max(p.x for box in windows for p in box) - .05

    # 串起额枋、斗拱和层间围护。顶层没有上层平座，降低围护避免穿过攒尖屋面。
    cap = eave_z + (.36 if level == 4 else 1.42)
    model.body([
        (bottom - .06, wall, "赭红"), (head + .12, wall, "赭红"),
        (head + .12, beam, "栗壳"), (head + .24, beam, "明朱"),
        (head + .62, beam, "群青"), (head + .74, beam + .25, "丹漆"),
        (eave_z - .24, beam + 1.05, "檐下"), (eave_z + .09, beam + 1.05, "群青"),
        (eave_z + .09, wall + .1, "檐下"), (cap, wall + .1, "檐下"),
    ])
    for box in windows:
        model.box(box, "窗纱")
    columns(model, part(collection, "05 圆柱"), bottom, head + .68)
    if level == 1:
        model.body([(head + .49, 7.8, "栗壳"), (head + .72, 7.8, "丹漆")])
        # 将内退的正门和门楣贴合简化后的墙身。
        for box in boxes(part(collection, "01 墙体"), "赭红", 2.9):
            if abs(box[0].x) < 1.15 and box[0].y > -4:
                for p in box:
                    p.y -= 2.1
                model.box(box, "栗壳")
        for box in boxes(part(collection, "06 门楣"), "群青"):
            for p in box:
                p.y += .25
            model.box(box, "群青")
        return

    deck = part(collection, "00 平座").dimensions.x / 2
    model.body([(bottom - .69, deck - .42, "檐下"), (bottom - .33, deck, "赭红"),
                (bottom - .15, deck, "明朱"), (bottom, deck, "栗壳")])
    for box in boxes(part(collection, "04 平座"), "丹漆", 1):
        box[:4] = [p - Z * .04 for p in box[:4]]
        model.box(box, "丹漆")
    # 扶手和横栏各用一个连续八角环，避免短栏端面重叠。
    for z, thickness in ((bottom + .31, .14), (bottom + .96, .15)):
        radius = deck - .148
        rings = [model.row(octagon(radius + dr, z + dz)) for dr, dz in
                 ((.09, 0), (.09, thickness), (-.09, thickness), (-.09, 0))]
        for i in range(4):
            model.join(rings[i-1], rings[i], "明朱")


def base(model, collection):
    plinth = part(collection, "01 石台")
    profile = []
    for start in range(0, len(plinth.data.vertices), 16):
        for j in (0, 8):
            p = plinth.matrix_world @ plinth.data.vertices[start + j].co
            z = profile[-1][0] if j == 0 and profile else p.z
            profile.append((z, -p.y, "须弥座" if start != 48 else "石刻"))
    model.body(profile)
    # 每列踏步共用一条锯齿轮廓，移除相邻台阶间的内部端面。
    flights = defaultdict(list)
    for box in boxes(part(collection, "04 如意"), "须弥座"):
        flights[(box[0].x, box[1].x)].append(box)
    for (left, right), steps in flights.items():
        steps.sort(key=lambda step: step[0].y)
        back = steps[-1][2].y
        outline = [(steps[0][0].y, 0), (steps[-2][0].y, 0), (back, .15)]
        for step in reversed(steps):
            front, height = step[0].y, step[4].z
            outline.extend([(back, height), (front, height)])
            back = front
        # 以靠墙底角为扇心，避免自动三角化连接共线的踏步拐点。
        outline = outline[2:] + outline[:2]
        sides = [model.row([Vector((x, y, z)) for y, z in outline]) for x in (left, right)]
        model.join(*sides, "须弥座")
        for side, right_side in zip(sides, (False, True)):
            for i in range(1, len(side) - 1):
                tri = (side[0], side[i], side[i+1])
                model.face(tri if right_side else reversed(tri), "须弥座")
    rail = part(collection, "03 勾栏")
    for box in boxes(rail, "石栏", .9):
        box[:4] = [p - Z * .04 for p in box[:4]]
        model.box(box, "石栏")
    for box in boxes(rail, "须弥座", .35):
        # 缩短栏板，两端仍嵌入望柱，去掉柱内重复的端面。
        center = sum(box, Vector()) / 8
        for p in box:
            p.x += (center.x - p.x) * .09
            p.y += (center.y - p.y) * .09
        model.box(box, "须弥座")


def finial(model, obj):
    height = max((obj.matrix_world @ v.co).z for v in obj.data.vertices)
    profile = [(28.81, .71), (29.24, .85), (29.53, .64), (29.85, .84), (30.24, .42),
               (30.54, .55), (30.72, .52), (31.11, .62), (31.54, .47), (31.75, .17), (height, .025)]
    model.loft(([Vector((r*cos(i*pi/6), r*sin(i*pi/6), z)) for i in range(12)],
                "群青" if z < 29.8 else "鎏金") for z, r in profile)


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Export lightweight Vermilion Pavilion GLB")
    parser.add_argument("--blend", required=True, help="Input .blend file path")
    parser.add_argument(
        "--output",
        default="rainy-store/assets/models/vermilion-pavilion.glb",
        help="Output .glb file path",
    )
    return parser.parse_args(argv)


def clean_materials() -> None:
    for mat in list(bpy.data.materials):
        if not getattr(mat, "node_tree", None):
            continue
        tree = mat.node_tree
        bsdf = tree.nodes.get("Principled BSDF")
        output = tree.nodes.get("Material Output")
        if bsdf is None or output is None:
            continue
        for node in list(tree.nodes):
            if node not in (bsdf, output):
                tree.nodes.remove(node)
        for link in list(tree.links):
            tree.links.remove(link)
        tree.links.new(bsdf.outputs["BSDF"], output.inputs["Surface"])
        bsdf.inputs["Base Color"].default_value = tuple(mat.diffuse_color)

        if "窗纱" in mat.name:
            bsdf.inputs["Base Color"].default_value = (0.30, 0.18, 0.07, 1.0)
            bsdf.inputs["Roughness"].default_value = 0.45
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (0.86, 0.56, 0.21, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = 1.0


def export_lightweight_glb(blend_path, output_path):
    bpy.ops.wm.open_mainfile(filepath=str(blend_path), use_scripts=False)
    bpy.context.view_layer.update()
    clean_materials()
    model = Landmark()
    collections = list(bpy.context.scene.collection.children)
    base(model, next(c for c in collections if c.name.startswith("00 ")))
    for level in range(1, 5):
        tiles = next(c for c in collections if c.name.startswith(f"屋面 {level} "))
        storey = next(c for c in collections if c.name.startswith(f"{level:02d} "))
        panel = part(tiles, "01 望板")
        floor(model, storey, level, panel.parent.location.z)
        roof(model, panel, level == 4)
        if level == 4:
            finial(model, part(tiles, "06 宝顶"))

    obj = model.build()
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    output_path.parent.mkdir(parents=True, exist_ok=True)
    # 远景使用平面法线，避免硬边逐面拆点导致资源体积膨胀。
    bpy.ops.export_scene.gltf(
        filepath=str(output_path), export_format="GLB", use_selection=True,
        export_texcoords=False, export_normals=False, export_animations=False,
        export_cameras=False, export_lights=False,
    )
    print("RESULT", json.dumps({"triangles": len(obj.data.loop_triangles), "bytes": output_path.stat().st_size}))


def main() -> int:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    args = parse_args(argv)
    blend_path = Path(args.blend).resolve()
    output_path = Path(args.output).resolve()
    if not blend_path.is_file():
        raise FileNotFoundError(f"Input blend file not found: {blend_path}")
    export_lightweight_glb(blend_path, output_path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

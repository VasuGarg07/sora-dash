extends SceneTree

const TALL := 50.0
const LEVELS := 17
const ORANGE := Color(0.82, 0.13, 0.035)
const WHITE := Color(0.86, 0.84, 0.8)

var beams: Array[Dictionary] = []


func _initialize() -> void:
	var corners: Array[Array] = []
	for k in LEVELS + 1:
		var high := TALL * (1.0 - pow(1.0 - float(k) / LEVELS, 1.25))
		var half := 0.65 + 10.2 * pow(1.0 - high / TALL, 2.1)
		corners.append([Vector3(-half, high, -half), Vector3(half, high, -half), Vector3(half, high, half), Vector3(-half, high, half)])
	for k in LEVELS:
		var tone := WHITE if k in [4, 5, 10, 11, 15] else ORANGE
		var thick := lerpf(0.62, 0.2, float(k) / LEVELS)
		for side in 4:
			var next := (side + 1) % 4
			beam(corners[k][side], corners[k + 1][side], thick, tone)
			beam(corners[k + 1][side], corners[k + 1][next], thick * 0.5, tone)
			if k == 0:
				continue
			var parts := 2 if k < 6 else 1
			for p in parts:
				var a := float(p) / parts
				var b := float(p + 1) / parts
				var low: Array = [(corners[k][side] as Vector3).lerp(corners[k][next], a), (corners[k][side] as Vector3).lerp(corners[k][next], b)]
				var high: Array = [(corners[k + 1][side] as Vector3).lerp(corners[k + 1][next], a), (corners[k + 1][side] as Vector3).lerp(corners[k + 1][next], b)]
				beam(low[0], high[1], thick * 0.38, tone)
				beam(low[1], high[0], thick * 0.38, tone)
	for deck: Array in [[19.6, 3.6, 2.0], [21.6, 3.1, 0.5], [37.2, 1.7, 1.2]]:
		beam(Vector3(0, deck[0], 0), Vector3(0, deck[0] + deck[2], 0), deck[1] * 2.0, Color(0.9, 0.88, 0.84, 0.0 if deck[2] < 1.0 else 1.0))
	for part: Array in [[50.0, 54.0, 0.8, ORANGE], [54.0, 57.0, 0.5, WHITE], [57.0, 60.5, 0.26, ORANGE]]:
		beam(Vector3(0, part[0], 0), Vector3(0, part[1], 0), part[2], part[3])
	beams.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a.from.z + a.to.z < b.from.z + b.to.z)
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for item in beams:
		raise(tool, item.from, item.to, item.thick, item.tone)
	tool.generate_normals()
	print("tower ", error_string(ResourceSaver.save(tool.commit(), "res://assets/cities/tokyo/tower.res", ResourceSaver.FLAG_COMPRESS)))
	quit()


func beam(from: Vector3, to: Vector3, thick: float, tone: Color) -> void:
	if tone.a == 1.0 and thick < 3.0:
		tone.a = 0.0
	beams.append({ "from": from, "to": to, "thick": thick, "tone": tone })


func raise(tool: SurfaceTool, from: Vector3, to: Vector3, thick: float, tone: Color) -> void:
	var along := (to - from).normalized()
	var side := along.cross(Vector3.BACK if absf(along.z) < 0.9 else Vector3.RIGHT).normalized() * thick * 0.5
	var other := along.cross(side).normalized() * thick * 0.5
	var ring: Array[Vector3] = [side + other, side - other, -side - other, -side + other]
	tool.set_color(tone)
	tool.set_smooth_group(-1)
	for k in 4:
		var a := ring[k]
		var b := ring[(k + 1) % 4]
		for corner: Vector3 in [from + a, to + b, to + a, from + a, from + b, to + b]:
			tool.add_vertex(corner)
	for end: Array in [[to, 1], [from, -1]]:
		var order := [0, 1, 2, 0, 2, 3] if end[1] == 1 else [0, 2, 1, 0, 3, 2]
		for k: int in order:
			tool.add_vertex(end[0] + ring[k])

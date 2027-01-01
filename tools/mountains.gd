extends SceneTree

const CELL := 1.1
const WIDE := 470.0
const DEEP := 44.0
const BACK := -198.0
const PEAKS: Array[Vector3] = [
	Vector3(-205, 44, -4), Vector3(-148, 37, -8), Vector3(-88, 33, -3), Vector3(-44, 43, -7), Vector3(-12, 55, -2), Vector3(20, 40, -9),
	Vector3(60, 49, -4), Vector3(106, 37, -8), Vector3(154, 43, -3), Vector3(208, 47, -6),
]

var ridges := FastNoiseLite.new()
var rough := FastNoiseLite.new()


func _initialize() -> void:
	ridges.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	ridges.fractal_type = FastNoiseLite.FRACTAL_RIDGED
	ridges.frequency = 0.022
	ridges.fractal_octaves = 5
	rough.frequency = 0.09
	rough.fractal_octaves = 3
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	var columns := int(WIDE / CELL)
	var rows := int(DEEP / CELL)
	for j in rows + 1:
		for i in columns + 1:
			var x := i * CELL - WIDE / 2.0
			var z := BACK + j * CELL
			tool.add_vertex(Vector3(x, height(x, z), z))
	for j in rows:
		for i in columns:
			var a := j * (columns + 1) + i
			for index: int in [a, a + 1, a + columns + 1, a + 1, a + columns + 2, a + columns + 1]:
				tool.add_index(index)
	tool.generate_normals()
	print("mountains ", error_string(ResourceSaver.save(tool.commit(), "res://assets/cities/hokkaido/mountains.res", ResourceSaver.FLAG_COMPRESS)))
	var clear := Image.create(16, 8, false, Image.FORMAT_RGBA8)
	clear.save_png("res://assets/cities/hokkaido/horizon.png")
	quit()


func height(x: float, z: float) -> float:
	var top := 3.0
	for peak in PEAKS:
		var away := Vector2(x - peak.x, (z - BACK + peak.z) * 1.15).length()
		top = maxf(top, peak.y - pow(away, 0.96) * 1.12)
	var share := clampf(top / 40.0, 0.0, 1.0)
	var front := smoothstep(0.0, 9.0, BACK + DEEP - z)
	return (top + ridges.get_noise_2d(x, z * 1.4) * 9.0 * (0.25 + share) + rough.get_noise_2d(x, z) * 2.2) * front - 0.8

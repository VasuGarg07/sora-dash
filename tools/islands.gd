extends SceneTree

const CELL := 1.3
const ISLANDS: Array[Dictionary] = [
	{ "at": Vector2(-88, -158), "size": Vector2(98, 34), "tall": 20.0 },
	{ "at": Vector2(-190, -182), "size": Vector2(150, 30), "tall": 34.0 },
	{ "at": Vector2(104, -176), "size": Vector2(36, 18), "tall": 11.0 },
	{ "at": Vector2(168, -186), "size": Vector2(44, 16), "tall": 15.0 },
	{ "at": Vector2(66, -192), "size": Vector2(13, 8), "tall": 5.0 },
]

var ridges := FastNoiseLite.new()
var crowns := FastNoiseLite.new()
var tones := FastNoiseLite.new()


func _initialize() -> void:
	ridges.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	ridges.fractal_type = FastNoiseLite.FRACTAL_RIDGED
	ridges.frequency = 0.011
	ridges.fractal_octaves = 4
	crowns.noise_type = FastNoiseLite.TYPE_CELLULAR
	crowns.cellular_return_type = FastNoiseLite.RETURN_DISTANCE
	crowns.fractal_type = FastNoiseLite.FRACTAL_NONE
	crowns.frequency = 0.23
	tones.noise_type = FastNoiseLite.TYPE_CELLULAR
	tones.cellular_return_type = FastNoiseLite.RETURN_CELL_VALUE
	tones.fractal_type = FastNoiseLite.FRACTAL_NONE
	tones.frequency = 0.23
	var mesh := ArrayMesh.new()
	for island in ISLANDS:
		raise(mesh, island)
	print("islands ", error_string(ResourceSaver.save(mesh, "res://assets/cities/okinawa/islands.res", ResourceSaver.FLAG_COMPRESS)))
	quit()


func land(spot: Vector2, island: Dictionary) -> float:
	var off: Vector2 = (spot - island.at) / island.size
	var inside := 1.0 - off.length_squared() + ridges.get_noise_2d(spot.x * 2.0, spot.y * 2.0) * 0.16
	if inside <= 0.0:
		return inside * 6.0
	return pow(inside, 0.75) * island.tall * (0.62 + 0.5 * ridges.get_noise_2d(spot.x, spot.y))


func raise(mesh: ArrayMesh, island: Dictionary) -> void:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	var half: Vector2 = island.size * 1.12
	var columns := int(half.x * 2.0 / CELL)
	var rows := int(half.y * 2.0 / CELL)
	for j in rows + 1:
		for i in columns + 1:
			var spot: Vector2 = island.at + Vector2(i * CELL - half.x, j * CELL - half.y)
			var ground := land(spot, island)
			var woods := smoothstep(1.2, 3.2, ground)
			var dome := clampf(1.0 - (crowns.get_noise_2d(spot.x, spot.y) + 1.0) * 1.15, 0.0, 1.0)
			var tone := tones.get_noise_2d(spot.x, spot.y)
			tool.set_color(Color(woods, sqrt(dome), tone * 0.5 + 0.5, clampf(ground / 24.0, 0.0, 1.0)))
			tool.add_vertex(Vector3(spot.x, ground + woods * (sqrt(dome) * 2.4 + tone * 0.9) - 0.5, spot.y))
	for j in rows:
		for i in columns:
			var a := j * (columns + 1) + i
			for index: int in [a, a + 1, a + columns + 1, a + 1, a + columns + 2, a + columns + 1]:
				tool.add_index(index)
	tool.generate_normals()
	tool.commit(mesh)

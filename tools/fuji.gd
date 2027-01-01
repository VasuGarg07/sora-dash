extends SceneTree

const TURNS := 300
const RINGS := 110
const WIDE := 135.0
const TALL := 54.0

var gullies := FastNoiseLite.new()
var rough := FastNoiseLite.new()


func _initialize() -> void:
	gullies.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	gullies.fractal_type = FastNoiseLite.FRACTAL_RIDGED
	gullies.fractal_octaves = 3
	gullies.frequency = 0.055
	rough.frequency = 0.05
	rough.fractal_octaves = 4
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for j in RINGS + 1:
		for i in TURNS + 1:
			tool.add_vertex(slope(float(i) / TURNS * PI, pow(float(j) / RINGS, 1.35)))
	for j in RINGS:
		for i in TURNS:
			var a := j * (TURNS + 1) + i
			for index: int in [a, a + TURNS + 1, a + 1, a + 1, a + TURNS + 1, a + TURNS + 2]:
				tool.add_index(index)
	tool.generate_normals()
	var arrays := tool.commit_to_arrays()
	var places: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	for i in places.size():
		places[i].z = (places[i].z / WIDE - 1.0) * 28.0
	arrays[Mesh.ARRAY_VERTEX] = places
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	print("fuji ", error_string(ResourceSaver.save(mesh, "res://assets/cities/tokyo/fuji.res", ResourceSaver.FLAG_COMPRESS)))
	quit()


func slope(turn: float, far: float) -> Vector3:
	var high := pow(1.0 - far, 2.15)
	var groove := gullies.get_noise_2d(cos(turn) * 90.0 + 200.0, sin(turn) * 90.0 + far * 9.0)
	var carve := smoothstep(0.03, 0.14, far) * (1.0 - smoothstep(0.45, 0.95, far))
	var top := TALL * high + groove * 2.1 * carve + rough.get_noise_2d(cos(turn) * far * 300.0, sin(turn) * far * 300.0) * 2.4 * smoothstep(0.1, 0.6, far)
	var rim := TALL * 0.9 + rough.get_noise_1d(turn * 160.0) * 1.6
	return Vector3(cos(turn) * far * WIDE, minf(top, rim), sin(turn) * far * WIDE)

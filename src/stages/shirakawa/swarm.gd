extends MultiMeshInstance3D

const STRIDE := 16

var count := 0
var reach := 62.0
var homes := PackedVector3Array()
var phases := PackedFloat32Array()
var buffer := PackedFloat32Array()


func gather(mesh: Mesh, shader: Shader, total: int, tones: Array[String], across: Vector2, high: Vector2, far: float) -> void:
	count = total
	reach = far
	buffer.resize(total * STRIDE)
	for i in total:
		var side := -1.0 if randf() < 0.5 else 1.0
		homes.append(Vector3(side * randf_range(across.x, across.y), randf_range(high.x, high.y), -randf() * far))
		phases.append(randf() * 60.0)
		var tone := Color(tones.pick_random() as String).srgb_to_linear()
		for k in 4:
			buffer[i * STRIDE + 12 + k] = tone[k]
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_colors = true
	multimesh.mesh = mesh
	multimesh.instance_count = total
	var skin := ShaderMaterial.new()
	skin.shader = shader
	material_override = skin
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	custom_aabb = AABB(Vector3(-90, -5, -100), Vector3(180, 50, 120))


func carry(i: int, move: float) -> Vector3:
	var home := homes[i]
	home.z += move
	if home.z > 5.0:
		home.z -= reach
	homes[i] = home
	return home


func place(i: int, at: Vector3, turn: Basis, size: Vector3) -> void:
	var k := i * STRIDE
	for row in 3:
		buffer[k] = turn.x[row] * size.x
		buffer[k + 1] = turn.y[row] * size.y
		buffer[k + 2] = turn.z[row] * size.z
		buffer[k + 3] = at[row]
		k += 4


func show_all() -> void:
	multimesh.buffer = buffer

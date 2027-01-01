extends MultiMeshInstance3D

const COUNT := 7

var ink := ShaderMaterial.new()
var places := PackedFloat32Array()


func build(bird: Mesh) -> void:
	ink.shader = load("res://src/stages/hokkaido/crane.gdshader")
	material_override = ink
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.mesh = bird
	multimesh.instance_count = COUNT
	places.resize(COUNT * 12)
	custom_aabb = AABB(Vector3(-80, 5, -65), Vector3(160, 25, 40))
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func fly(time: float, sun_power: float) -> void:
	ink.set_shader_parameter(&"level", 0.3 + 0.7 * minf(1.0, sun_power / 1.7))
	var along := fmod(time * 2.4 + 30.0, 110.0) - 55.0
	for i in COUNT:
		var row := ceilf(i / 2.0)
		var side := 1.0 if i % 2 else -1.0
		var at := i * 12
		places[at + 2] = -1.5
		places[at + 3] = along - row * 1.9
		places[at + 5] = 0.6 + sin(time * 4.2 + i * 0.7) * 3.6
		places[at + 7] = 17.0 + sin(time * 0.6 + i) * 0.4
		places[at + 8] = 1.5
		places[at + 11] = -46.0 + side * row * 1.7
	multimesh.buffer = places

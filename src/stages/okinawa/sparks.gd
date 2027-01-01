extends MultiMeshInstance3D

var material := ShaderMaterial.new()
var travelled := 0.0


func _init(shader: Shader, count: int) -> void:
	var quad := QuadMesh.new()
	material.shader = shader
	material.render_priority = 4
	quad.material = material
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_custom_data = true
	multimesh.mesh = quad
	multimesh.instance_count = count
	for i in count:
		multimesh.set_instance_transform(i, Transform3D.IDENTITY)
		multimesh.set_instance_custom_data(i, Color(randf(), randf(), randf()))
	custom_aabb = AABB(Vector3(-13, -2, -68), Vector3(28, 12, 76))
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func drift(move: float, color: Vector3, strength: float) -> void:
	travelled = fmod(travelled + move, 8640.0)
	visible = strength > 0.001
	material.set_shader_parameter(&"travelled", travelled)
	material.set_shader_parameter(&"color", color)
	material.set_shader_parameter(&"strength", strength)

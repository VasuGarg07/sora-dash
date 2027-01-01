extends MeshInstance3D

var curtain := ShaderMaterial.new()


func _init() -> void:
	var quad := QuadMesh.new()
	quad.size = Vector2(620, 230)
	curtain.shader = load("res://src/stages/hokkaido/aurora.gdshader")
	curtain.render_priority = -98
	quad.material = curtain
	mesh = quad
	position = Vector3(0, 122, -198.5)
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func show_light(stars: float) -> void:
	var power := 0.85 * smoothstep(0.25, 0.95, stars)
	visible = power > 0.001
	curtain.set_shader_parameter(&"power", power)

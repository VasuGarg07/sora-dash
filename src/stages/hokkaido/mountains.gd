extends MeshInstance3D


func _init() -> void:
	var cover := ShaderMaterial.new()
	cover.shader = load("res://src/stages/hokkaido/mountains.gdshader")
	cover.set_shader_parameter(&"rock_map", load("res://assets/materials/concrete_wall_008/diffuse.jpg"))
	cover.render_priority = -95
	mesh = load("res://assets/cities/hokkaido/mountains.res")
	material_override = cover
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

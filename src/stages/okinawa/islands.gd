extends MeshInstance3D


func _init() -> void:
	var skin := ShaderMaterial.new()
	skin.shader = load("res://src/stages/okinawa/islands.gdshader")
	skin.set_shader_parameter(&"rock_map", load("res://assets/materials/concrete_wall_008/diffuse.jpg"))
	skin.set_shader_parameter(&"rock_normal", load("res://assets/materials/concrete_wall_008/normal.jpg"))
	skin.render_priority = -95
	mesh = load("res://assets/cities/okinawa/islands.res")
	material_override = skin
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

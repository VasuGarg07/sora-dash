extends CityLife


func build(_stage: Stage) -> void:
	stand("fuji", Vector3(-5, 0, -199), -98)
	stand("tower", Vector3(17.6, 2.5, -185), -97)


func stand(landmark: String, at: Vector3, order: int) -> void:
	var cover := ShaderMaterial.new()
	cover.shader = load("res://src/stages/tokyo/%s.gdshader" % landmark)
	cover.render_priority = order
	var model := MeshInstance3D.new()
	model.mesh = load("res://assets/cities/tokyo/%s.res" % landmark)
	model.material_override = cover
	model.position = at
	model.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(model)

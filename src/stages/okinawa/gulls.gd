extends MultiMeshInstance3D


func _init(wings: Mesh, count: int) -> void:
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_custom_data = true
	multimesh.mesh = wings
	multimesh.instance_count = count
	for i in count:
		multimesh.set_instance_transform(i, Transform3D(Basis(), Vector3(randf_range(9, 24), randf_range(6, 12), -randf_range(18, 75))))
		multimesh.set_instance_custom_data(i, Color(i * 1.7, randf_range(0.35, 0.6), randf_range(3, 8)))
	var material := ShaderMaterial.new()
	material.shader = preload("gulls.gdshader")
	material_override = material
	custom_aabb = AABB(Vector3(-2, 0, -90), Vector3(40, 20, 90))
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

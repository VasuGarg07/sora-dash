class_name Prefab
extends Resource

@export var solid: ArrayMesh
@export var bare: ArrayMesh
@export var steams := false


func spawn() -> Node3D:
	var node := Node3D.new()
	for mesh: ArrayMesh in [solid, bare]:
		if not mesh:
			continue
		var part := MeshInstance3D.new()
		part.mesh = mesh
		part.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if mesh == solid else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		node.add_child(part)
	return node

class_name AvatarFace
extends RefCounted

const BLINK_SECONDS := 0.14

var _mesh: MeshInstance3D
var _blink_in := 2.0


func _init(mesh: MeshInstance3D) -> void:
	_mesh = mesh


func update(mode: StringName, dt: float) -> void:
	_blink_in -= dt
	if _blink_in < -BLINK_SECONDS:
		_blink_in = randf_range(1.5, 4.5)
	var closed := sin(-_blink_in / BLINK_SECONDS * PI) if _blink_in < 0.0 else 0.0
	_mesh.set_blend_shape_value(0, 0.9 if mode == &"crash" else closed)
	_mesh.set_blend_shape_value(1, 0.55 if mode == &"idle" else 0.0)
	_mesh.set_blend_shape_value(2, 0.8 if mode == &"crash" else 0.0)
	_mesh.set_blend_shape_value(3, 0.35 if mode == &"jump" else 0.0)

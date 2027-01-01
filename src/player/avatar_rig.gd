class_name AvatarRig
extends Resource

@export var bones: Dictionary[StringName, int]
@export var parents: PackedInt32Array
@export var rests: PackedVector3Array
@export var moves_with_body: bool
@export var spring_bones: PackedInt32Array
@export var spring_children: PackedInt32Array
@export var spring_tails: PackedVector3Array
@export var spring_settings: PackedVector4Array
@export var spring_hair: PackedByteArray
@export var spring_shields: PackedInt32Array
@export var shields: Array[PackedInt32Array]
@export var ball_bones: PackedInt32Array
@export var balls: PackedVector4Array

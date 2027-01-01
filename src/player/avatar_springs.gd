class_name AvatarSprings
extends RefCounted

const HAIR_WEIGHT := 0.55
const CLOTH_WEIGHT := 0.12

var _rig: AvatarRig
var _skeleton: Skeleton3D
var _count: int
var _anchor_bones: PackedInt32Array
var _parents: PackedInt32Array
var _axes: PackedVector3Array
var _rests: PackedVector3Array
var _worlds: Array[Transform3D]
var _tails: PackedVector3Array
var _last_tails: PackedVector3Array
var _tips: PackedVector3Array
var _ball_places: PackedVector3Array


func _init(rig: AvatarRig, skeleton: Skeleton3D) -> void:
	_rig = rig
	_skeleton = skeleton
	_count = rig.spring_bones.size()
	_tails.resize(_count)
	_last_tails.resize(_count)
	_tips.resize(_count)
	_ball_places.resize(rig.balls.size())
	for i in _count:
		var bone := rig.spring_bones[i]
		var parent := rig.parents[bone]
		var spring := rig.spring_bones.find(parent)
		if spring < 0 and not _anchor_bones.has(parent):
			_anchor_bones.append(parent)
		_parents.append(spring if spring >= 0 else _count + _anchor_bones.find(parent))
		_axes.append(rig.spring_tails[i].normalized())
		_rests.append(rig.rests[bone])
	_worlds.resize(_count + _anchor_bones.size())


func reset() -> void:
	_read_body(_skeleton.global_transform)
	var inward := _skeleton.global_transform.affine_inverse()
	for i in _count:
		var world := _worlds[_parents[i]].translated_local(_rests[i])
		_skeleton.set_bone_pose_rotation(_rig.spring_bones[i], Quaternion.IDENTITY)
		_worlds[i] = world
		_tips[i] = world * _rig.spring_tails[i]
		_tails[i] = inward * _tips[i] if _rig.moves_with_body else _tips[i]
		_last_tails[i] = _tails[i]


func update(time: float, wind: float, dt: float) -> void:
	if dt <= 0.0:
		return
	var body := _skeleton.global_transform
	var inward := body.affine_inverse()
	var inside := _rig.moves_with_body
	var pull := Vector3.DOWN.lerp(Vector3(sin(time * 9.0) * 0.25, -0.35 + sin(time * 13.0) * 0.2, 1.0), minf(1.0, wind)).normalized() * dt
	_read_body(body)
	for i in _count:
		var parent := _worlds[_parents[i]]
		var settings := _rig.spring_settings[i]
		var origin := parent * _rests[i]
		var tail := _rig.spring_tails[i]
		var length := origin.distance_to(_tips[i]) if _rig.spring_children[i] >= 0 else (parent.basis * tail).length()
		var now := _tails[i]
		var next := now + (now - _last_tails[i]) * settings.y
		if inside:
			next = body * next
		next += (parent.basis * _axes[i]).normalized() * (settings.x * dt)
		next += pull * lerpf(settings.w, HAIR_WEIGHT if _rig.spring_hair[i] else CLOTH_WEIGHT, wind)
		next = origin + (next - origin).normalized() * length
		var shields := _rig.spring_shields[i]
		if shields >= 0:
			next = _push_out(next, origin, length, settings.z, _rig.shields[shields])
		_last_tails[i] = now
		_tails[i] = inward * next if inside else next
		var rotation := Quaternion(_axes[i], (parent.basis.inverse() * (next - origin)).normalized())
		_skeleton.set_bone_pose_rotation(_rig.spring_bones[i], rotation)
		var world := Transform3D(parent.basis * Basis(rotation), origin)
		_worlds[i] = world
		_tips[i] = world * tail


func _push_out(tail: Vector3, origin: Vector3, length: float, radius: float, balls: PackedInt32Array) -> Vector3:
	for ball in balls:
		var away := tail - _ball_places[ball]
		var reach := _rig.balls[ball].w + radius
		if away.length_squared() < reach * reach:
			var distance := away.length()
			tail += away * ((reach - distance) / distance)
			tail = origin + (tail - origin).normalized() * length
	return tail


func _read_body(body: Transform3D) -> void:
	for i in _anchor_bones.size():
		_worlds[_count + i] = body * _skeleton.get_bone_global_pose(_anchor_bones[i])
	for i in _ball_places.size():
		var ball := _rig.balls[i]
		_ball_places[i] = body * (_skeleton.get_bone_global_pose(_rig.ball_bones[i]) * Vector3(ball.x, ball.y, ball.z))

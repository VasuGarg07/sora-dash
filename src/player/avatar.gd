class_name Avatar
extends Node3D

const SMOOTH := 22.0
const LONGEST_STEP := 0.033
const CORE: Array[StringName] = [&"hips", &"spine", &"chest", &"neck", &"head"]
const SIDE: Array[String] = ["UpperLeg", "LowerLeg", "Foot", "UpperArm", "LowerArm", "Hand", "IndexProximal", "IndexIntermediate", "MiddleProximal", "MiddleIntermediate", "RingProximal", "RingIntermediate", "LittleProximal", "LittleIntermediate"]
const FIRST_FINGER := 6

static var _worn: Dictionary[String, Avatar]

@export var rig: AvatarRig
@export var skeleton: Skeleton3D
@export var face: MeshInstance3D

var _pose := AvatarPose.new()
var _springs: AvatarSprings
var _expression: AvatarFace
var _bones: PackedInt32Array
var _goals: PackedVector3Array
var _height := 0.0
var _blend := 0.0


static func _path(id: String) -> String:
	return "res://assets/avatars/%s.scn" % id


static func request(id: String) -> void:
	if not _worn.has(id) and ResourceLoader.load_threaded_get_status(_path(id)) == ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
		ResourceLoader.load_threaded_request(_path(id), "PackedScene", true)


static func is_ready(id: String) -> bool:
	return _worn.has(id) or ResourceLoader.load_threaded_get_status(_path(id)) == ResourceLoader.THREAD_LOAD_LOADED


static func fetch(id: String) -> Avatar:
	if not _worn.has(id):
		request(id)
		_worn[id] = (ResourceLoader.load_threaded_get(_path(id)) as PackedScene).instantiate()
	return _worn[id]


func _ready() -> void:
	for bone in CORE:
		_bones.append(rig.bones[bone])
	for side: String in ["left", "right"]:
		for bone in SIDE:
			_bones.append(rig.bones[StringName(side + bone)])
	_goals.resize(_bones.size())
	_springs = AvatarSprings.new(rig, skeleton)
	_expression = AvatarFace.new(face)
	reset_springs()


func reset_springs() -> void:
	_springs.reset()


func animate(mode: StringName, time: float, dt: float) -> void:
	_blend = 1.0 - exp(-SMOOTH * dt)
	_pose.take(mode, time)
	_turn_body()
	_turn_side(CORE.size(), 1.0, false, mode, _pose.hip.x, _pose.knee.x, _pose.foot.x, _pose.arm.x, _pose.elbow.x)
	_turn_side(CORE.size() + SIDE.size(), -1.0, _pose.waves, mode, _pose.hip.y, _pose.knee.y, _pose.foot.y, _pose.arm.y, _pose.elbow.y)
	_expression.update(mode, dt)
	_springs.update(time, _pose.wind, minf(dt, LONGEST_STEP))


func _turn_body() -> void:
	_height = lerpf(_height, _pose.lift, _blend)
	var rest := rig.rests[_bones[0]]
	skeleton.set_bone_pose_position(_bones[0], Vector3(rest.x, rest.y * (1.0 + _height), rest.z))
	_turn(0, Vector3(_pose.lean * 0.6, _pose.turn, _pose.tilt))
	_turn(1, Vector3(_pose.lean * 0.25, _pose.turn * -0.8, _pose.tilt * -0.6))
	_turn(2, Vector3(_pose.lean * 0.15, _pose.turn * -0.9, _pose.tilt * -0.4))
	_turn(3, Vector3(_pose.lean * -0.4, _pose.turn * 0.4, 0.05 if _pose.waves else 0.0))
	_turn(4, Vector3(_pose.lean * -0.45, _pose.turn * 0.3, 0.06 if _pose.waves else 0.0))


func _turn_side(at: int, side: float, waves: bool, mode: StringName, hip: float, knee: float, foot: float, arm: float, elbow: float) -> void:
	_turn(at, Vector3(hip, 0.0, side * -0.02))
	_turn(at + 1, Vector3(knee, 0.0, 0.0))
	_turn(at + 2, Vector3(foot, 0.0, 0.0))
	_turn(at + 3, Vector3(0.2, 0.2, 0.15) if waves else Vector3(arm, 0.0, side * _pose.spread))
	_turn(at + 4, Vector3(0.0, 0.35, 1.3 + _pose.wave * 0.25) if waves else Vector3(0.0, -side * elbow, 0.0))
	_turn(at + 5, Vector3(0.0, 0.0, _pose.wave * 0.15) if waves else Vector3.ZERO)
	var curl := 0.05 if waves else 0.35 if mode == &"idle" else 1.1
	for finger in range(at + FIRST_FINGER, at + SIDE.size()):
		_turn(finger, Vector3(0.0, 0.0, side * curl))


func _turn(slot: int, goal: Vector3) -> void:
	_goals[slot] = _goals[slot].lerp(goal, _blend)
	skeleton.set_bone_pose_rotation(_bones[slot], Basis.from_euler(_goals[slot], EULER_ORDER_XYZ).get_rotation_quaternion())

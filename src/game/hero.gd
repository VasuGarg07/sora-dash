class_name Hero
extends Node3D

const GRAVITY := 36.0
const JUMP := 13.0
const SUPER_JUMP := 17.5
const CAR_ROOF := 2.6
const SLIDE_SECONDS := 0.65
const STEPS_PER_SECOND := 13 / PI
const DODGE_SECONDS := 0.42

var effects: Effects
var weather: Weather
var avatar: Avatar
var wanted := ""
var super_jump := false
var lane := 0
var left_lane := 0
var since_dash := 9.0
var velocity := 0.0
var slide := 0.0
var squash := 0.0
var time := 0.0

@onready var bubble := Bubble.new()


func _ready() -> void:
	add_child(bubble)


func wear(id: String) -> bool:
	wanted = id
	Avatar.request(id)
	while not Avatar.is_ready(id):
		await get_tree().process_frame
	if wanted != id:
		return false
	var next := Avatar.fetch(id)
	if next != avatar:
		if avatar:
			remove_child(avatar)
		avatar = next
		add_child(avatar)
		avatar.reset_springs()
	return true


func lean() -> float:
	return position.x - lane * GameConfig.LANE


func just_dodged(x: float) -> bool:
	return since_dash < DODGE_SECONDS and absf(x - left_lane * GameConfig.LANE) < 0.1


func reset() -> void:
	lane = 0
	left_lane = 0
	velocity = 0
	slide = 0
	since_dash = 9
	super_jump = false
	position = Vector3.ZERO
	scale = Vector3.ONE
	bubble.hide()


func act(action: StringName) -> void:
	match action:
		&"left": _change_lane(-1)
		&"right": _change_lane(1)
		&"jump": _jump()
		&"slide": _slide()


func update(dt: float) -> void:
	var stride := floori(time * STEPS_PER_SECOND)
	time += dt
	since_dash += dt
	_squash(dt)
	_leave_trail(floori(time * STEPS_PER_SECOND) > stride)
	var offset := lane * GameConfig.LANE - position.x
	position.x += offset * minf(1, dt * 16)
	rotation.z = GameConfig.damp(rotation.z, -offset * 0.12, 18, dt)
	rotation.y = GameConfig.damp(rotation.y, -offset * 0.18, 12, dt)
	_fall(dt)
	slide = maxf(0, slide - dt)
	_pose(&"jump" if position.y > 0 else &"slide" if slide > 0 else &"run", dt)


func is_hit_by(kind: StringName) -> bool:
	if kind != &"low" and position.y > CAR_ROOF:
		return false
	if kind == &"low":
		return position.y < 0.85
	if kind == &"high":
		return slide == 0 or position.y > 0.3
	return true


func pose_for_menu(dt: float) -> void:
	time += dt
	_pose(&"idle", dt)
	rotation.y = PI + sin(time * 0.7) * 0.25


func pose_crashed(dt: float) -> void:
	_pose(&"crash", dt)


func _pose(mode: StringName, dt: float) -> void:
	if avatar:
		avatar.animate(mode, time, dt)


func _change_lane(direction: int) -> void:
	if absi(lane + direction) > 1:
		return
	left_lane = lane
	since_dash = 0
	lane += direction
	Audio.play(&"move", direction * 0.4)
	Comic.dash(position, direction)
	effects.dust(position, 4, 0.8)


func _jump() -> void:
	if position.y > 0:
		return
	velocity = SUPER_JUMP if super_jump else JUMP
	slide = 0
	squash = -0.22
	Audio.play(&"jump")
	Comic.jump(position)


func _slide() -> void:
	slide = SLIDE_SECONDS
	if position.y > 0:
		velocity = -18
	else:
		Comic.slide(position)
	Audio.play(&"slide")


func _squash(dt: float) -> void:
	squash = GameConfig.damp(squash, 0, 11, dt)
	scale = Vector3(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6)


func _leave_trail(stepped: bool) -> void:
	if position.y > 0:
		return
	if slide > 0:
		effects.sparks(position, 2)
		effects.dust(position, 1, 0.8)
	elif stepped:
		Audio.play(&"step")
		effects.dust(position, 1, 0.6)
		weather.kick(position, 1)


func _fall(dt: float) -> void:
	var was_airborne := position.y > 0
	velocity -= GRAVITY * dt
	position.y = maxf(0, position.y + velocity * dt)
	if position.y > 0:
		return
	velocity = 0
	if was_airborne:
		Comic.land(position)
		effects.dust(position, 10, 1.1)
		weather.kick(position, 9)
		Audio.play(&"land")
		squash = 0.24

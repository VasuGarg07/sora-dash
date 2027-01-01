class_name AvatarPose
extends RefCounted

var hip: Vector2
var knee: Vector2
var foot: Vector2
var arm: Vector2
var elbow: Vector2
var spread: float
var lean: float
var lift: float
var turn: float
var tilt: float
var wind: float
var wave: float
var waves: bool


func take(mode: StringName, time: float) -> void:
	waves = mode == &"idle"
	match mode:
		&"jump":
			_legs(Vector2(1.35, -0.35), Vector2(-1.6, -0.75), Vector2(-0.3, -0.6))
			_arms(Vector2(-0.9, 2.3), Vector2(0.8, 0.35), 1.0)
			_body(-0.12, 0.0, -0.2, 0.0, 1.2)
		&"slide":
			_legs(Vector2(0.75, 1.35), Vector2(-0.12, -1.75), Vector2(0.1, 0.0))
			_arms(Vector2(-0.9, 0.6), Vector2(0.35, 0.9), 0.85)
			_body(0.72, -0.62, -0.95, 0.0, 1.0)
		&"crash":
			_legs(Vector2(0.5, 0.9), Vector2(-0.5, -1.0), Vector2.ZERO)
			_arms(Vector2(1.6, 1.2), Vector2(0.4, 0.6), 0.7)
			_body(1.1, -0.58, 0.2, 0.1, 0.0)
		&"idle":
			_legs(Vector2(0.04, -0.05), Vector2(-0.05, -0.1), Vector2(0.02, 0.08))
			_arms(Vector2(0.05, 0.1), Vector2(0.2, 0.25), 1.28)
			_body(0.0, sin(time * 2.0) * 0.006, 0.0, 0.035, 0.0)
			wave = sin(time * 7.0)
		_:
			_run(time * 13.0)


func _run(phase: float) -> void:
	var swing := Vector2(sin(phase), -sin(phase))
	_legs(
		swing * 0.92 + Vector2(0.28, 0.28),
		Vector2(_kick(phase), _kick(phase + PI)),
		Vector2(_step(phase), _step(phase + PI)))
	_arms(swing * -0.85 - Vector2(0.15, 0.15), swing * 0.25 + Vector2(1.55, 1.55), 1.22)
	_body(-0.2, absf(cos(phase)) * 0.06 - 0.03, sin(phase) * 0.14, cos(phase) * 0.05, 1.0)


func _kick(phase: float) -> float:
	return -0.2 - 1.55 * pow(maxf(0.0, cos(phase + 0.15)), 1.2)


func _step(phase: float) -> float:
	return 0.15 - 0.55 * maxf(0.0, sin(phase + 2.6))


func _legs(hips: Vector2, knees: Vector2, feet: Vector2) -> void:
	hip = hips
	knee = knees
	foot = feet


func _arms(arms: Vector2, elbows: Vector2, apart: float) -> void:
	arm = arms
	elbow = elbows
	spread = apart


func _body(leaning: float, lifting: float, turning: float, tilting: float, windy: float) -> void:
	lean = leaning
	lift = lifting
	turn = turning
	tilt = tilting
	wind = windy

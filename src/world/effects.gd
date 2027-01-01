class_name Effects
extends Node

var cloud: ParticleCloud
var dust_tint: Color
var spark_tint := _strong("#ffb040", 3, 1)
var steam_tint := _strong("#fff1e4", 1, 0.5)
var mote_tint := _strong("#ffd9a0", 1.6, 0.75)
var motes_due := 0.0


static func _strong(hex: String, strength: float, alpha: float) -> Color:
	var color := GameConfig.linear(hex) * strength
	color.a = alpha
	return color


func set_dust(color: Color) -> void:
	dust_tint = color.srgb_to_linear()
	dust_tint.a = 0.42


func burst(at: Vector3, color: Color, count := 10) -> void:
	for i in count:
		cloud.emit(at, Vector3(randf_range(-4, 4), randf_range(1, 6), randf_range(-4, 1)), randf_range(0.3, 0.6), randf_range(0.07, 0.15), color, 1, 9)


func dust(at: Vector3, count: int, force := 1.0) -> void:
	for i in count:
		cloud.emit(at + Vector3(randf_range(-0.2, 0.2), 0.08, randf_range(-0.1, 0.3)),
			Vector3(randf_range(-1.2, 1.2) * force, randf_range(0.3, 1.2) * force, randf_range(0, 1)),
			randf_range(0.35, 0.8), randf_range(0.18, 0.4) * force, dust_tint, 0, 0, 1.1, 2.5)


func sparks(at: Vector3, count: int) -> void:
	for i in count:
		cloud.emit(at + Vector3(randf_range(-0.1, 0.25), 0.06, -0.3),
			Vector3(randf_range(-2, 2), randf_range(0.6, 3.2), randf_range(-1, 4)),
			randf_range(0.18, 0.45), randf_range(0.05, 0.1), spark_tint, 1, 9)


func update(dt: float, move: float, steaming: Array[TrackThing]) -> void:
	motes_due += dt * 26
	while motes_due > 1:
		motes_due -= 1
		_mote()
	for source in steaming:
		if randf() < dt * 26:
			_steam(source.at)
	cloud.update(dt, move)


func _steam(at: Vector3) -> void:
	cloud.emit(Vector3(at.x + randf_range(-0.4, 0.3), 1.9, at.z + randf_range(-0.2, 0.4)), Vector3(randf_range(0.1, 0.4), randf_range(0.7, 1.1), 0),
		randf_range(1.1, 1.9), randf_range(0.25, 0.4), steam_tint, 0, 0, 0.55, 0.4)


func _mote() -> void:
	cloud.emit(Vector3(randf_range(-7, 7), randf_range(0.4, 5.5), randf_range(-32, -3)), Vector3(randf_range(-0.2, 0.5), randf_range(-0.1, 0.2), 0),
		randf_range(2, 4), randf_range(0.03, 0.065), mote_tint, 1)

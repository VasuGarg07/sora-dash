extends Node

const CLUMP := { "grow": 0.35, "tint": Color("#d8e4f6"), "alpha": 0.7, "gravity": 6.0, "drag": 0.6 }
const POWDER := { "grow": 0.6, "tint": Color("#dce8fa"), "alpha": 0.32, "gravity": 0.5, "drag": 0.3 }
const BREATH := { "grow": 0.7, "tint": Color("#e8f0ff"), "alpha": 0.2, "drag": 1.5 }

var drop_in := 2.0
var breath_in := 1.0


func blow(dt: float, move: float, runner: Vector3) -> void:
	breath_in -= dt
	if breath_in < 0.0 and move > 0.0:
		breath_in = 1.1
		breathe(runner)
	drop_in -= dt
	if drop_in > 0.0:
		return
	drop_in = randf_range(0.8, 2.0)
	drop_snow()
	blow_powder()


func emit(at: Vector3, velocity: Vector3, life: float, size: float, options: Dictionary) -> void:
	get_tree().call_group(&"particles", &"emit_with", at, velocity, life, size, options)


func around(x: float, y: float, z: float) -> Vector3:
	return Vector3(randf_range(-x, x), randf_range(-y, y), randf_range(-z, z))


func drop_snow() -> void:
	var from := Vector3(randf_range(7.0, 8.4) * [-1, 1].pick_random(), randf_range(3.6, 5.0), -randf_range(9.0, 34.0))
	for i in 16:
		emit(from + around(0.5, 0.35, 0.6), Vector3(randf_range(-0.3, 0.3), randf_range(-0.6, 0.2), 0.0), randf_range(0.9, 1.5), randf_range(0.12, 0.45), CLUMP)


func blow_powder() -> void:
	var side: int = [-1, 1].pick_random()
	var z := -randf_range(10.0, 40.0)
	for i in 12:
		emit(Vector3(side * randf_range(6.6, 8.0), randf_range(7.5, 10.0), z + randf_range(-2.0, 2.0)), Vector3(randf_range(1.2, 2.6), randf_range(-0.5, 0.4), randf_range(-0.4, 0.4)), randf_range(1.4, 2.4), randf_range(0.1, 0.5), POWDER)


func breathe(runner: Vector3) -> void:
	for i in 3:
		emit(runner + Vector3(randf_range(-0.05, 0.12), 1.5, -0.3), Vector3(randf_range(0.1, 0.5), randf_range(0.2, 0.5), randf_range(0.6, 1.6)), randf_range(0.4, 0.7), randf_range(0.1, 0.18), BREATH)

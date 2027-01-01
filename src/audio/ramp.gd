class_name Ramp

var value: float
var _step := 0.0
var _goal: float


func _init(start: float) -> void:
	value = start
	_goal = start


func aim(goal: float, seconds: float) -> void:
	_goal = goal
	_step = absf(goal - value) / seconds


func advance(seconds: float) -> void:
	value = move_toward(value, _goal, _step * seconds)

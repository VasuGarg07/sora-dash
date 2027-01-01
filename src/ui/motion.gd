class_name UiMotion

const EASE := [0.25, 0.1, 0.25, 1.0]
const EASE_IN := [0.42, 0.0, 1.0, 1.0]
const EASE_OUT := [0.0, 0.0, 0.58, 1.0]
const EASE_BOTH := [0.42, 0.0, 0.58, 1.0]


static func curve(x: float, bend: Array) -> float:
	if x <= 0.0 or x >= 1.0:
		return clampf(x, 0.0, 1.0)
	var low := 0.0
	var high := 1.0
	for i in 18:
		var middle := (low + high) * 0.5
		if bezier_interpolate(0.0, bend[0], bend[2], 1.0, middle) < x:
			low = middle
		else:
			high = middle
	return bezier_interpolate(0.0, bend[1], bend[3], 1.0, (low + high) * 0.5)


static func calm() -> bool:
	return DisplayServer.accessibility_should_reduce_animation() == 1


static func run(node: Node, seconds: float, bend: Array, step: Callable, wait := 0.0) -> Tween:
	step.call(0.0)
	var tween := node.create_tween()
	tween.tween_method(func(x: float) -> void: step.call(curve(x, bend)), 0.0, 1.0, seconds).set_delay(wait)
	return tween

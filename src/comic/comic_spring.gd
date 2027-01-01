class_name ComicSpring

var value: float
var speed := 0.0
var goal := 1.0
var stiffness: float
var damping: float


func _init(start: float, k: float, d: float) -> void:
	value = start
	stiffness = k
	damping = d


func step(dt: float) -> float:
	var count := ceili(dt / 0.008)
	for i in count:
		speed += (-stiffness * (value - goal) - damping * speed) * dt / count
		value += speed * dt / count
	return value

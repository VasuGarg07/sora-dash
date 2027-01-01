extends Node3D

var tail: Node3D
var legs: Array[Node3D] = []


func build(source: Dictionary) -> void:
	position = source.position
	scale = Vector3.ONE * 1.25
	var parts: Array = source.children
	for i in parts.size():
		var part := (parts[i].prefab as Prefab).spawn()
		part.position = parts[i].position
		add_child(part)
		if i == 1:
			tail = part
		elif i > 1:
			legs.append(part)


func trot(time: float, dt: float, move: float) -> void:
	position.z += move - dt * 6.0
	if position.z > 9.0:
		position = Vector3(5.8 * [-1, 1].pick_random(), 0.2, -randf_range(90.0, 220.0))
	position.y = 0.22 + absf(sin(time * 9.0)) * 0.12
	for i in legs.size():
		legs[i].rotation.x = sin(time * 18.0 + (0.0 if i < 2 else 2.4) + (i % 2) * 0.5) * 0.75
	tail.rotation = Vector3(-0.2 + sin(time * 9.0) * 0.15, sin(time * 5.0) * 0.25, 0.0)

class_name Wrecks
extends Node

var pool: PrefabPool
var flying: Array[TrackThing] = []


func toss(thing: TrackThing, away_from: float) -> void:
	var side := signf(thing.at.x - away_from)
	if side == 0.0:
		side = 1.0 if randf() < 0.5 else -1.0
	thing.velocity = Vector3(side * randf_range(5, 12), randf_range(11, 17), -randf_range(22, 34))
	thing.spin = randf_range(5, 11)
	flying.append(thing)


func update(dt: float, move: float) -> void:
	for i in range(flying.size() - 1, -1, -1):
		var wreck := flying[i]
		wreck.velocity.y -= 26 * dt
		wreck.at += wreck.velocity * dt
		wreck.at.z += move * 0.4
		wreck.node.position = wreck.at
		wreck.node.rotation += Vector3(-wreck.spin, 0, wreck.spin * 0.6) * dt
		if wreck.at.y < -5:
			pool.give(wreck.prefab, wreck.node)
			flying.remove_at(i)


func clear() -> void:
	for wreck in flying:
		pool.give(wreck.prefab, wreck.node)
	flying.clear()

class_name Street
extends Node3D

const AHEAD := 10
const DISTRICT_CHUNKS := [5.0, 8.0]
const SPARE_ROADS := 5
const SPARE_SIDES := 4

var pool: PrefabPool
var stage: Stage
var plan: Array[int] = []
var current := -1
var last_picks: Array[Prefab] = [null, null, null]
var chunk_z: PackedFloat32Array = []
var chunk_district: PackedInt32Array = []
var chunk_prefabs: Array[Prefab] = []
var chunk_nodes: Array[Node3D] = []


func lay(next_stage: Stage) -> void:
	while not chunk_z.is_empty():
		_lift_first()
	stage = next_stage
	plan.clear()
	current = -1
	for i in AHEAD:
		_add_chunk(-i * GameConfig.CHUNK)


func scroll(move: float) -> void:
	for i in chunk_z.size():
		chunk_z[i] += move
	if chunk_z[0] > GameConfig.CHUNK:
		_lift_first()
		_add_chunk(chunk_z[-1] - GameConfig.CHUNK)
	for i in chunk_z.size():
		for part in 3:
			chunk_nodes[i * 3 + part].position.z = chunk_z[i]


func district_here() -> int:
	for i in chunk_z.size():
		if chunk_z[i] > -GameConfig.CHUNK / 2 and chunk_z[i] <= GameConfig.CHUNK / 2:
			return chunk_district[i]
	return chunk_district[0]


func fill_pool(next_stage: Stage) -> void:
	for road: Prefab in next_stage.roads:
		pool.fill(road, SPARE_ROADS)
	for district in next_stage.districts:
		for side: Array in district.sides:
			for prefab: Prefab in side:
				pool.fill(prefab, SPARE_SIDES)


func _lift_first() -> void:
	for part in 3:
		pool.give(chunk_prefabs.pop_front(), chunk_nodes.pop_front())
	chunk_z.remove_at(0)
	chunk_district.remove_at(0)


func _next_district() -> int:
	if DevFlags.has("district"):
		return int(DevFlags.number("district", 0)) % stage.districts.size()
	if plan.is_empty():
		var order := range(stage.districts.size())
		order.shuffle()
		if order[0] == current:
			order.push_back(order.pop_front())
		for entry: int in order:
			for i in roundi(randf_range(DISTRICT_CHUNKS[0], DISTRICT_CHUNKS[1])):
				plan.append(entry)
	current = plan.pop_front()
	return current


func _pick_fresh(options: Array, slot: int) -> Prefab:
	var choice: Prefab = options.pick_random()
	while choice == last_picks[slot] and options.size() > 1:
		choice = options.pick_random()
	last_picks[slot] = choice
	return choice


func _add_chunk(z: float) -> void:
	var district := _next_district()
	var sides: Array = stage.districts[district].sides
	_place(_pick_fresh(stage.roads, 0), z)
	_place(_pick_fresh(sides[0], 1), z)
	_place(_pick_fresh(sides[1], 2), z)
	chunk_z.append(z)
	chunk_district.append(district)


func _place(prefab: Prefab, z: float) -> void:
	var node := pool.take(prefab)
	node.position = Vector3(0, 0, z)
	chunk_prefabs.append(prefab)
	chunk_nodes.append(node)


func district_name() -> String:
	return stage.districts[district_here()].name

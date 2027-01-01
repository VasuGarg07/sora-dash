class_name Track
extends Node3D

const ROW_START := -205.0
const DRIVE_OFF := -90.0
const FEVER_ODDS := 0.3
const CLEAR_METRES := 34.0
const ONCOMING_SPEED := 0.3
const JUMP_AIR_SECONDS := 0.72
const KINDS := {"L": &"low", "H": &"high", "F": &"full", "M": &"vehicle", "O": &"vehicle"}
const OBSTACLES: Array[StringName] = [&"low", &"high", &"full"]
const SPARE_COINS := 130
const SPARE_OBSTACLES := 8

var things: Array[TrackThing] = []
var touching: Array[TrackThing] = []
var dodged: Array[TrackThing] = []
var steaming: Array[TrackThing] = []
var section_reached: Dictionary
var pacing := Pacing.new()
var stage: Stage
var row_gap := 0.0
var coin_lane := 0
var power_bag: Array[StringName] = []
var spare: Array[TrackThing] = []
var coin: Prefab

@onready var pool := PrefabPool.new()
@onready var street := Street.new()
@onready var wrecks := Wrecks.new()


func _ready() -> void:
	street.pool = pool
	wrecks.pool = pool
	for part: Node in [pool, street, wrecks]:
		add_child(part)


func lay(next_stage: Stage, speed: float) -> void:
	wrecks.clear()
	for thing in things:
		remove(thing)
	_forget_gone()
	stage = next_stage
	coin = Stage.pickup("coin")
	coin_lane = 0
	pacing.reset()
	street.lay(stage)
	var z := -45.0
	while z > ROW_START:
		z -= _spawn_row(speed, 0.0, z)
	row_gap = ROW_START - z


func scroll(move: float, speed: float, rush: float, dt: float) -> void:
	_forget_gone()
	wrecks.update(dt, move)
	street.scroll(move)
	dodged.clear()
	section_reached = {}
	for thing in things:
		var before := thing.at.z
		thing.at.z += move * (1 + ONCOMING_SPEED) if thing.oncoming and before > DRIVE_OFF else move
		if thing.swerves:
			_steer(thing, move / maxf(dt, 1e-4))
		if before < 0 and thing.at.z >= 0:
			if thing.kind in OBSTACLES:
				dodged.append(thing)
			elif thing.kind == &"section":
				section_reached = thing.section
		if thing.at.z > 10:
			remove(thing)
		elif thing.node:
			thing.node.position = thing.at
	row_gap -= move
	if row_gap <= 0:
		row_gap += _spawn_row(speed, rush, ROW_START)


func animate_pickups(dt: float, hero: Vector3, magnet_on: bool) -> void:
	for thing in things:
		if thing.gone or thing.kind in OBSTACLES or not thing.node:
			continue
		thing.node.rotation.y += dt * 4
		if thing.kind == &"coin" and magnet_on and thing.at.z > -18:
			thing.at = thing.at.lerp(Vector3(hero.x, hero.y + 1, 0), minf(1, dt * 10))
			thing.node.position = thing.at


func find_touching(hero: Vector3, step: float) -> Array[TrackThing]:
	touching.clear()
	for thing in things:
		if thing.gone or thing.kind == &"section":
			continue
		var reach := 1.9 if thing.kind == &"full" else 0.7
		if absf(thing.at.z) < reach + step * 0.5 and absf(thing.at.x - hero.x) < 1.2:
			touching.append(thing)
	return touching


func find_steaming() -> Array[TrackThing]:
	steaming.clear()
	for thing in things:
		if not thing.gone and thing.prefab and thing.prefab.steams and thing.at.z > -45 and thing.at.z < 3:
			steaming.append(thing)
	return steaming


func remove(thing: TrackThing) -> void:
	if thing.gone:
		return
	thing.gone = true
	if thing.node:
		pool.give(thing.prefab, thing.node)


func smash(thing: TrackThing, away_from: float) -> void:
	things.erase(thing)
	wrecks.toss(thing, away_from)


func fill_pool(next_stage: Stage) -> void:
	street.fill_pool(next_stage)
	for kind: String in next_stage.obstacles:
		for prefab: Prefab in next_stage.obstacles[kind]:
			pool.fill(prefab, SPARE_OBSTACLES)
	pool.fill(Stage.pickup("coin"), SPARE_COINS)
	for kind: StringName in Powers.NAMES + [&"fever"]:
		pool.fill(Stage.pickup(kind), 1)


func _forget_gone() -> void:
	var kept := 0
	for thing in things:
		if thing.gone:
			thing.node = null
			spare.append(thing)
		else:
			things[kept] = thing
			kept += 1
	things.resize(kept)


func _add(kind: StringName, prefab: Prefab, x: float, y: float, z: float) -> TrackThing:
	var thing: TrackThing = TrackThing.new() if spare.is_empty() else spare.pop_back()
	thing.kind = kind
	thing.at = Vector3(x, y, z)
	thing.prefab = prefab
	thing.node = pool.take(prefab) if prefab else null
	if thing.node:
		thing.node.position = thing.at
	thing.oncoming = false
	thing.swerves = false
	thing.gone = false
	things.append(thing)
	return thing


func _spawn_row(speed: float, rush: float, z: float) -> float:
	pacing.advance()
	var section := pacing.section
	var row := pacing.row
	if pacing.starting:
		_add(&"section", null, 0, 0, z + 12).section = section
	if row == Pacing.CLEAR:
		return CLEAR_METRES
	var pace: float = speed * section.tempo
	for i in 3:
		if row[i] != ".":
			_add_obstacle(row, i, z)
	_add_reward(row, z, pace)
	return pace * section.gap * lerpf(1.1, 0.88, rush)


func _add_obstacle(row: String, i: int, z: float) -> void:
	var symbol := row[i]
	var kind: StringName = KINDS[symbol]
	var x := (i - 1) * GameConfig.LANE
	var thing := _add(&"full" if kind == &"vehicle" else kind, stage.obstacles[kind].pick_random(), x, 0, z)
	thing.oncoming = symbol == "O"
	thing.swerves = symbol == "M"
	thing.from_x = x
	thing.to_x = 0.0 if i != 1 else -GameConfig.LANE if row[0] == "." else GameConfig.LANE


func _add_reward(row: String, z: float, pace: float) -> void:
	var lane := _choose_coin_lane(row)
	if lane < 0:
		return
	coin_lane = lane - 1
	if pacing.power:
		var kind := &"fever" if randf() < FEVER_ODDS else _draw_power()
		_add(kind, Stage.pickup(kind), coin_lane * GameConfig.LANE, 1.2, z)
	elif not row.contains("M") and randf() < pacing.section.coins:
		_add_coins(row[lane], z, pace)


func _draw_power() -> StringName:
	if power_bag.is_empty():
		power_bag.assign(Powers.NAMES)
		power_bag.shuffle()
	return power_bag.pop_back()


func _choose_coin_lane(row: String) -> int:
	var usable: Array[int] = []
	var open: Array[int] = []
	for i in 3:
		if row[i] in ".LH" and absi(i - 1 - coin_lane) < 2:
			usable.append(i)
			if row[i] == ".":
				open.append(i)
	if usable.is_empty():
		return -1
	return open.pick_random() if not open.is_empty() and randf() < 0.6 else usable.pick_random()


func _add_coins(symbol: String, z: float, pace: float) -> void:
	var x := coin_lane * GameConfig.LANE
	if symbol == "L":
		for i in range(1, 7):
			var t := i / 7.0 * JUMP_AIR_SECONDS
			_add(&"coin", coin, x, 1 + 13 * t - 18 * t * t, z + (t - JUMP_AIR_SECONDS / 2) * pace)
	else:
		for i in range(-2, 3):
			_add(&"coin", coin, x, 0.5 if symbol == "H" else 1.0, z + i * 1.6)


func _steer(thing: TrackThing, speed: float) -> void:
	var seconds_away := -thing.at.z / speed
	var k := smoothstep(0.0, 0.9, 2.1 - seconds_away)
	thing.at.x = lerpf(thing.from_x, thing.to_x, k)
	thing.node.rotation.y = sin(k * PI) * signf(thing.to_x - thing.from_x) * 0.35


func warm_up(next_stage: Stage) -> void:
	fill_pool(next_stage)
	await pool.show_all()


func district_name() -> String:
	return street.district_name()

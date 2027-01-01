class_name GameRound
extends Node

signal crashed

const SAFE_AFTER_FEVER := 1.5
const SAFE_AFTER_SHIELD := 1.2

var hero: Hero
var track: Track
var effects: Effects
var weather: Weather
var camera: ChaseCamera

var stage: Stage
var wetness := 0.0
var distance := 0.0
var points := 0.0
var speed := GameConfig.START_SPEED
var coins := 0
var tempo := 1.0
var goal_tempo := 1.0
var fever := 0.0
var aura_in := 0.0
var safe := 0.0
var freeze := 0.0
var move := 0.0
var over := false
var active: Dictionary[StringName, float] = {}
var immortal := DevFlags.has("god")
var coin_tint := GameConfig.linear("#ffd21f") * 2.2
var fever_tint := GameConfig.linear("#ff8a2a") * 2.2
var power_tint := GameConfig.linear("#7de3ff") * 2.2


func begin(next_stage: Stage, wet: float) -> void:
	stage = next_stage
	wetness = wet
	distance = 0
	points = 0
	speed = GameConfig.START_SPEED
	coins = 0
	tempo = 1
	goal_tempo = 1
	fever = 0
	aura_in = 0
	safe = 0
	move = 0
	over = false
	for power in Powers.NAMES:
		active[power] = 0
	track.lay(stage, speed)
	World.wet_road(wetness, 1, 0)
	hero.reset()


func rush() -> float:
	return (speed - GameConfig.START_SPEED) / (GameConfig.MAX_SPEED - GameConfig.START_SPEED)


func thrill() -> float:
	return 1.0 if fever > 0 else clampf(rush() * 0.7 + (tempo - 1) * 1.5, 0, 1)


func score() -> int:
	return floori(points)


func slowed(real_dt: float) -> float:
	freeze = maxf(0, freeze - real_dt)
	return real_dt * 0.08 if freeze > 0 else real_dt


func advance(real_dt: float) -> void:
	_drain_powers(real_dt)
	var dt := real_dt * GameConfig.SLOW_MOTION if active[&"slow"] > 0 else real_dt
	move = speed * tempo * dt * (GameConfig.FEVER_SPEED if fever > 0 else 1.0)
	tempo += (goal_tempo - tempo) * minf(1, dt * 2)
	distance += move
	_earn(move)
	speed = minf(GameConfig.MAX_SPEED, speed + GameConfig.ACCELERATION * dt)
	safe = maxf(0, safe - dt)
	World.wet_road(wetness, minf(1, dt), distance)
	weather.drift(dt, move, hero.position)
	_update_fever(dt)
	track.scroll(move, speed, rush(), dt)
	if track.section_reached:
		_enter_section(track.section_reached)
	hero.update(dt)
	track.animate_pickups(dt, hero.position, active[&"magnet"] > 0 or fever > 0)
	for thing in track.find_touching(hero.position, move):
		_touch(thing)
		if over:
			break
	if not over:
		for thing in track.dodged:
			_reward_near_miss(thing)
	hero.bubble.show_for(active[&"shield"] > 0 or safe > 0 or fever > 0, fever > 0)


func start_power(power: StringName) -> void:
	active[power] = Powers.ALL[power].seconds
	if power == &"jump":
		hero.super_jump = true
	if power == &"slow":
		Audio.quicken_music(-1)
	Audio.play(Powers.SOUNDS[power])
	Ui.pop_bonus(Powers.ALL[power].label)


func start_fever() -> void:
	fever = GameConfig.FEVER_SECONDS
	Audio.play(&"fever_start")
	Audio.fever_music(true)
	Comic.fever(hero.position)
	World.impact_kick()
	camera.jolt(0.5)
	freeze = 0.12
	Ui.show_banner("FEVER!", 1200)


func _earn(amount: float) -> void:
	points += amount * (2 if active[&"double"] > 0 else 1)


func _add_bonus(amount: int, label: String) -> void:
	_earn(amount)
	Ui.pop_bonus("%s +%d" % [label, amount * (2 if active[&"double"] > 0 else 1)])


func _update_fever(dt: float) -> void:
	if fever == 0:
		return
	fever = maxf(0, fever - dt)
	aura_in -= dt
	if aura_in <= 0:
		aura_in = 0.4
		Comic.aura(hero.position)
	if fever > 0:
		return
	safe = SAFE_AFTER_FEVER
	Audio.play(&"fever_end")
	Audio.fever_music(false)


func _end_power(power: StringName) -> void:
	active[power] = 0
	if power == &"jump":
		hero.super_jump = false
	if power == &"slow":
		Audio.quicken_music(rush())


func _drain_powers(dt: float) -> void:
	for power in Powers.NAMES:
		if active[power] <= 0:
			continue
		active[power] -= dt
		if active[power] <= 0:
			_end_power(power)
			Audio.play(&"power_over")


func _enter_section(section: Dictionary) -> void:
	goal_tempo = section.tempo
	Audio.quicken_music(rush() + goal_tempo - 1)
	if section.label:
		Ui.show_banner(section.label, 1100)
	if goal_tempo > 1.2:
		Comic.speed_up(hero.position)
		Audio.play(&"speed_up")


func _touch(thing: TrackThing) -> void:
	if thing.kind == &"coin":
		_take_coin(thing)
	elif thing.kind == &"fever":
		effects.burst(thing.at, fever_tint, 20)
		track.remove(thing)
		start_fever()
	elif Powers.ALL.has(thing.kind):
		start_power(thing.kind)
		effects.burst(thing.at, power_tint, 14)
		Comic.power(hero.position)
		track.remove(thing)
	elif fever > 0:
		_smash_through(thing)
	elif hero.is_hit_by(thing.kind) and safe == 0:
		_hit(thing)


func _take_coin(thing: TrackThing) -> void:
	if absf(thing.at.y - hero.position.y - 1) > 1.6:
		return
	coins += 1
	_earn(GameConfig.COIN_SCORE)
	effects.burst(thing.at, coin_tint)
	Comic.coin(thing.at)
	Audio.play(&"coin")
	track.remove(thing)


func _smash_through(thing: TrackThing) -> void:
	track.smash(thing, hero.position.x)
	_add_bonus(GameConfig.SMASH_SCORE, "SMASH!")
	Audio.play(&"smash")
	Comic.smash(hero.position)
	effects.dust(thing.at, 12, 1.5)
	effects.sparks(thing.at, 18)
	camera.jolt(0.45)
	freeze = 0.05


func _hit(thing: TrackThing) -> void:
	if active[&"shield"] > 0:
		_end_power(&"shield")
		safe = SAFE_AFTER_SHIELD
		camera.jolt(0.6)
		freeze = 0.1
		Audio.play(&"shield_break")
		Comic.shield_break(hero.position)
		track.remove(thing)
	elif not immortal:
		over = true
		crashed.emit()


func _reward_near_miss(thing: TrackThing) -> void:
	if fever > 0 or not hero.just_dodged(thing.at.x):
		return
	_add_bonus(GameConfig.NEAR_MISS_SCORE, "CLOSE!")
	Audio.play(&"near_miss")
	Comic.near_miss(hero.position, int(signf(thing.at.x - hero.position.x)))

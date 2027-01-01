class_name Autopilot
extends Node

const DODGE_SECONDS := 0.4
const ACT_SECONDS := 0.2
const ROW_DEPTH := 4.0
const BLOCKED := 100.0

var game: Game
var costs: Array[float] = [0.0, 0.0, 0.0]


func _ready() -> void:
	process_priority = -10


func _process(_delta: float) -> void:
	if game.state == Game.State.OVER and Ui.menu_is_open():
		game.start_run()
	elif game.state == Game.State.RUN:
		_steer(game.run.speed * game.run.tempo * (GameConfig.FEVER_SPEED if game.run.fever > 0 else 1.0))


func _steer(pace: float) -> void:
	var row := _next_row(pace)
	if row == INF:
		return
	var hero := game.hero
	for lane in 3:
		costs[lane] = _cost(lane, row, pace) + absi(lane - 1 - hero.lane) * 0.5
	var best := costs.find(costs.min())
	var steps := absi(best - 1 - hero.lane)
	if steps and row < DODGE_SECONDS + (steps - 1) * 0.15:
		hero.act(&"right" if best - 1 > hero.lane else &"left")
	elif row < ACT_SECONDS:
		_clear_obstacle(row, pace)


func _seconds(thing: TrackThing, pace: float) -> float:
	return -thing.at.z / (pace * (1 + Track.ONCOMING_SPEED if thing.oncoming else 1.0))


func _next_row(pace: float) -> float:
	var nearest := INF
	for thing in game.track.things:
		if not thing.gone and thing.kind in Track.OBSTACLES and thing.at.z < 0.5:
			nearest = minf(nearest, _seconds(thing, pace))
	return nearest


func _lane_of(thing: TrackThing) -> int:
	return roundi((thing.to_x if thing.swerves else thing.at.x) / GameConfig.LANE) + 1


func _cost(lane: int, row: float, pace: float) -> float:
	var cost := 0.0
	for thing in game.track.things:
		if thing.gone or thing.kind not in Track.OBSTACLES or _lane_of(thing) != lane or _seconds(thing, pace) > row + ROW_DEPTH / pace:
			continue
		cost += BLOCKED if thing.kind == &"full" and thing.at.z < 2.4 else 2.0
	return cost


func _clear_obstacle(row: float, pace: float) -> void:
	for thing in game.track.things:
		if thing.gone or thing.at.z > 0.5 or _lane_of(thing) != game.hero.lane + 1 or _seconds(thing, pace) > row + 0.05:
			continue
		if thing.kind == &"low" and game.hero.position.y == 0:
			game.hero.act(&"jump")
		elif thing.kind == &"high" and game.hero.slide < 0.1:
			game.hero.act(&"slide")

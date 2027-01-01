class_name Crashtest
extends Node

const DODGES := { &"low": &"jump", &"high": &"slide", &"full": &"left" }

var game: Game
var tried := 0
var wrong := 0


func _ready() -> void:
	printerr("crashtest begins")
	for city in Cities.ALL:
		printerr(city.id)
		await game.enter_city(Stage.fetch(city.id))
		for group: String in game.stage.obstacles:
			for prefab: Prefab in game.stage.obstacles[group]:
				var kind: StringName = &"full" if group == "vehicle" else StringName(group)
				for dodging: bool in [false, true]:
					tried += 1
					var crashed := await meet(kind, prefab, dodging)
					if crashed == dodging:
						wrong += 1
						printerr("WRONG ", city.id, " ", group, " dodging=", dodging, " crashed=", crashed)
	printerr("CRASHTEST tried=%d wrong=%d" % [tried, wrong])
	get_tree().quit()


func meet(kind: StringName, prefab: Prefab, dodging: bool) -> bool:
	if Ui.menu_is_open():
		Ui.hide_menu()
	game.reset()
	game.state = Game.State.RUN
	for thing in game.track.things:
		game.track.remove(thing)
	game.track.row_gap = 1000.0
	game.track._add(kind, prefab, 0.0, 0.0, -9.0)
	while game.state == Game.State.RUN and game.run.distance < 16.0:
		if dodging and game.run.distance > 5.5 and game.run.distance < 6.5:
			game.hero.act(DODGES[kind])
			dodging = false
		await get_tree().process_frame
	return game.state == Game.State.OVER

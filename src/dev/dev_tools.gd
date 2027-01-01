class_name DevTools
extends Node

var run_time := 0.0

@onready var game: Game = get_parent()


func _ready() -> void:
	if DevFlags.has("crashtest"):
		var bumper := Crashtest.new()
		bumper.game = game
		add_child(bumper)
	if DevFlags.has("tour"):
		var guide := Tour.new()
		guide.game = game
		add_child(guide)
	if DevFlags.has("playtest"):
		var tester := Playtest.new()
		tester.game = game
		add_child(tester)
	if DevFlags.has("autoplay"):
		var pilot := Autopilot.new()
		pilot.game = game
		add_child(pilot)
		game.start_run()
	if DevFlags.has("power"):
		_start_power(DevFlags.text("power"))
	if DevFlags.has("shot"):
		_take_shots()
	elif DevFlags.has("bench"):
		_bench()


func _process(delta: float) -> void:
	run_time += minf(delta, GameConfig.LONGEST_FRAME)


func _start_power(kind: StringName) -> void:
	if kind == &"fever":
		game.run.start_fever()
	else:
		game.run.start_power(kind)


func _take_shots() -> void:
	for wanted in DevFlags.text("shot").split(","):
		var parts := wanted.rsplit("@", true, 1)
		while run_time < float(parts[1]):
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(parts[0])
		print("shot ", parts[0])
	if DevFlags.has("bench"):
		_bench()
	else:
		get_tree().quit()


func _bench() -> void:
	var bench := Bench.new()
	bench.game = game
	add_child(bench)

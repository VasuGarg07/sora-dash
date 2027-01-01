class_name Playtest
extends Node

var game: Game
var slow: Dictionary[String, float] = {}
var step := "menu"
var last := Time.get_ticks_usec()
var failures := 0


func _process(_delta: float) -> void:
	var now := Time.get_ticks_usec()
	var took := (now - last) / 1000.0
	last = now
	if took > 25.0:
		printerr("slow %.0f ms in %s" % [took, step])
	slow[step] = maxf(slow.get(step, 0.0), took)


func _ready() -> void:
	Wallet.coins = 20000
	for i in Roster.ALL.size():
		step = "runner " + game.menu.runner().name
		await wait(0.8)
		if Ui.menu_is_open() and not Wallet.owns(game.menu.runner()):
			press(KEY_ENTER)
			await wait(0.3)
			check(Wallet.owns(game.menu.runner()), "bought " + game.menu.runner().name)
		press(KEY_RIGHT)
	for i in Cities.ALL.size():
		await wait(1.0)
		await visit(game.menu.city().name)
		step = "travel"
		Ui.pressed.emit(&"city_on")
		while Ui.is_travelling() or game.stage.id != game.menu.city().id:
			await get_tree().process_frame
	check(game.menu.city().id == "tokyo", "back in Tokyo")
	printerr("PLAYTEST failures=%d longest=%s" % [failures, slow])
	get_tree().quit()


func visit(city: String) -> void:
	step = city + " menu"
	if not Cities.is_open(game.menu.city()):
		press(KEY_ENTER)
		await wait(0.5)
		check(Cities.is_open(game.menu.city()), "bought " + city)
	press(KEY_ENTER)
	await wait(0.2)
	step = city + " run"
	check(game.state == Game.State.RUN, city + " runs")
	game.run.safe = 1e9
	for key: Key in [KEY_LEFT, KEY_UP, KEY_RIGHT, KEY_DOWN, KEY_D, KEY_W]:
		press(key)
		await wait(0.45)
	press(KEY_P)
	await wait(0.4)
	check(game.state == Game.State.PAUSE, "paused")
	press(KEY_P)
	await wait(0.2)
	check(game.state == Game.State.RUN, "resumed")
	for power: StringName in Powers.NAMES:
		step = city + " " + power
		game.run.start_power(power)
		await wait(0.6)
	step = city + " fever"
	game.run.start_fever()
	var burning := 0.0
	while game.run.fever > 0.0 and burning < 25.0:
		await get_tree().process_frame
		burning += get_process_delta_time()
	check(game.run.fever == 0.0, "fever ended")
	step = city + " crash"
	for power: StringName in Powers.NAMES:
		game.run.active[power] = 0.0
	game.run.safe = 0.0
	var waited := 0.0
	while game.state == Game.State.RUN and waited < 30.0:
		await get_tree().process_frame
		waited += get_process_delta_time()
	check(game.state == Game.State.OVER, city + " crash")
	await wait(2.5)
	check(Ui.menu_is_open(), "results")
	step = city + " again"
	press(KEY_ENTER)
	await wait(1.0)
	check(game.state == Game.State.RUN, "again")
	while game.state == Game.State.RUN:
		await get_tree().process_frame
	await wait(1.6)
	step = city + " home"
	Ui.pressed.emit(&"home")
	await wait(0.6)
	check(game.state == Game.State.MENU, "home")


func wait(seconds: float) -> void:
	await get_tree().create_timer(seconds).timeout


func press(key: Key) -> void:
	for down: bool in [true, false]:
		var event := InputEventKey.new()
		event.physical_keycode = key
		event.keycode = key
		event.pressed = down
		Input.parse_input_event(event)


func check(passed: bool, what: String) -> void:
	if not passed:
		failures += 1
		printerr("FAIL ", what)

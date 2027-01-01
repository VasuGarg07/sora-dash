class_name Game
extends Node3D

enum State { LOADING, MENU, RUN, PAUSE, OVER }

const MENU_DELAY := 1.2

var state := State.LOADING
var stage: Stage
var climate: Dictionary

@onready var camera: ChaseCamera = $Camera
@onready var hero: Hero = $Hero
@onready var track: Track = $Track
@onready var weather: Weather = $Weather
@onready var effects: Effects = $Effects
@onready var run: GameRound = $Run
@onready var menu: TitleMenu = $Menu
@onready var controls: Controls = $Controls
@onready var loader: Loader = $Loader


func _ready() -> void:
	if DevFlags.has("seed"):
		seed(int(DevFlags.number("seed", 0)))
	DevFlags.arrange(get_window())
	Wallet.restore()
	_connect_parts()
	menu.begin()
	Ui.show_muted(Audio.is_muted())
	camera.show_menu()
	await loader.load_first(menu.city().id, menu.runner().id)
	if not DevFlags.flags.is_empty():
		add_child(DevTools.new())


func _process(delta: float) -> void:
	if state != State.LOADING:
		frame(minf(delta, GameConfig.LONGEST_FRAME))


func enter_city(next: Stage) -> void:
	stage = next
	World.set_stage(stage)
	World.set_clock(DevFlags.number("clock", stage.start_time))
	await track.warm_up(stage)
	reset()


func open_title() -> void:
	state = State.MENU
	menu.open = true
	Ui.show_menu("SORA\nDASH", stage.subtitle, [], "RUN!", true)
	Ui.show_best(Wallet.best)
	reset()
	menu.browsing = Roster.index_of(Wallet.chosen)
	await menu.show_runner()


func start_run() -> void:
	Audio.play(&"start")
	Audio.play_music()
	Audio.fever_music(false)
	if state != State.MENU:
		reset()
	state = State.RUN
	menu.open = false
	Ui.hide_menu()
	Ui.show_banner(stage.title)


func reset() -> void:
	_roll_weather()
	run.begin(stage, climate.get("wet", 0))


func handle(action: StringName) -> void:
	if state == State.LOADING:
		return
	if action == &"mute":
		Ui.show_muted(Audio.toggle_mute())
	elif Ui.menu_is_open():
		match action:
			&"confirm": menu.confirm()
			&"left": menu.browse_runner(-1)
			&"right": menu.browse_runner(1)
	elif state == State.PAUSE:
		if action == &"pause" or action == &"tap":
			_resume()
	elif state == State.RUN:
		if action == &"pause" or action == &"blur":
			_pause()
		else:
			hero.act(action)


func frame(real_dt: float) -> void:
	var dt := run.slowed(real_dt)
	var running := state == State.RUN
	if running:
		run.advance(dt)
	running = state == State.RUN
	if state == State.MENU:
		hero.pose_for_menu(dt)
		weather.drift(dt, 0)
		camera.show_menu()
	else:
		_follow(dt, real_dt)
	if state != State.PAUSE:
		_update_world(dt, real_dt, running)


func _follow(dt: float, real_dt: float) -> void:
	if state != State.RUN:
		weather.hold()
	if state == State.OVER:
		hero.pose_crashed(dt)
	if state != State.PAUSE:
		camera.follow(hero.position, hero.lean(), run.thrill(), real_dt)
	Ui.show_stats(run.score(), run.coins, run.active, run.fever)


func _update_world(dt: float, real_dt: float, running: bool) -> void:
	var move := run.move if running else 0.0
	var fever := running and run.fever > 0
	World.light_world(real_dt)
	weather.shade(World.light.sun_power)
	World.update_life(dt, move, hero.position, climate.kind, track.district_name())
	effects.update(dt, move, track.find_steaming())
	World.update_speed(dt, 0.0 if not running else 1.4 if fever else 0.25 + run.rush() * 0.75, fever)


func _connect_parts() -> void:
	effects.cloud = $Particles
	hero.effects = effects
	hero.weather = weather
	run.hero = hero
	run.track = track
	run.effects = effects
	run.weather = weather
	run.camera = camera
	menu.hero = hero
	loader.game = self
	run.crashed.connect(_crash)
	menu.start_wanted.connect(start_run)
	menu.enter_city = enter_city
	controls.acted.connect(handle)
	Ui.pressed.connect(_press)


func _press(action: StringName) -> void:
	match action:
		&"play": menu.confirm()
		&"home": open_title()
		&"previous": menu.browse_runner(-1)
		&"next": menu.browse_runner(1)
		&"city_back": menu.browse_city(-1)
		&"city_on": menu.browse_city(1)
		_: handle(action)


func _roll_weather() -> void:
	climate = _pick_weather()
	weather.set_weather(climate)
	World.set_mood(stage.mood.merged(climate.get("mood", {}), true))
	effects.set_dust(stage.dust)
	World.set_mirror(stage.mirror)


func _pick_weather() -> Dictionary:
	if DevFlags.has("weather"):
		return stage.weathers[int(DevFlags.number("weather", 0)) % stage.weathers.size()]
	var total := 0.0
	for option in stage.weathers:
		total += option.odds
	var roll := randf() * total
	for option in stage.weathers:
		roll -= option.odds
		if roll < 0:
			return option
	return stage.weathers[0]


func _crash() -> void:
	state = State.OVER
	Audio.play(&"crash")
	Audio.muffle_music()
	World.impact_kick()
	camera.jolt(1.1)
	Comic.crash(hero.position)
	effects.dust(hero.position, 26, 1.7)
	effects.sparks(hero.position, 24)
	weather.kick(hero.position, 24)
	var new_best := run.score() > Wallet.best
	Audio.play(&"new_best" if new_best else &"game_over")
	Wallet.finish_run(run.coins, run.score())
	Ui.hide_banner()
	await get_tree().create_timer(MENU_DELAY).timeout
	_show_results(new_best)


func _show_results(new_best: bool) -> void:
	if new_best:
		Comic.celebrate()
	Ui.show_balance(Wallet.coins)
	Ui.show_best(0)
	var stats := [["SCORE", run.score()], ["DISTANCE", "%dm" % floori(run.distance)], ["COINS", run.coins], ["BEST", Wallet.best]]
	Ui.show_menu("NEW\nBEST!" if new_best else "GAME\nOVER", "NEW RECORD!" if new_best else "ONE MORE TIME!", stats, "AGAIN!", false)


func _pause() -> void:
	state = State.PAUSE
	weather.hold()
	Comic.paused = true
	Audio.pause_music()
	Ui.show_banner("PAUSED", 0)


func _resume() -> void:
	state = State.RUN
	Comic.paused = false
	Audio.resume_music()
	Ui.show_banner("GO!", 600)

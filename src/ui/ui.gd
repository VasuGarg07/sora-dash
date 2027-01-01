extends CanvasLayer

signal pressed(action: StringName)

const SETTINGS := "user://settings.cfg"
const BANNER_SHADE := Color(0.055, 0.024, 0.173, 0.5)

var pixel_ratio := 0.0
var _stage := Control.new()
var _hud := UiHud.new()
var _menu := UiMenu.new()
var _bonus := UiCallout.new(UiStyles.BONUS, 0.34, UiGroup.make(Color.TRANSPARENT))
var _banner := UiCallout.new(UiStyles.BANNER, 0.2, UiGroup.make(BANNER_SHADE, 4.0, Vector2(0, 8)))
var _travel := UiTravel.new()
var _loading := UiLoading.new()
var _banner_left := 0.0


func _ready() -> void:
	layer = 2
	process_mode = PROCESS_MODE_ALWAYS
	_stage.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_stage)
	for part: Node in [_hud, _bonus, _banner, _menu, _travel]:
		_stage.add_child(part)
	add_child(_loading)
	_hud.hide()
	_menu.hide()
	_hud.pressed.connect(pressed.emit)
	_menu.pressed.connect(pressed.emit)
	get_viewport().gui_snap_controls_to_pixels = false
	get_viewport().size_changed.connect(refit)
	refit()


func refit() -> void:
	var pixels := Vector2(get_viewport().get_visible_rect().size)
	var ratio := pixel_ratio if pixel_ratio else UiMetrics.screen_ratio()
	UiMetrics.touch = UiMetrics.touch_only()
	UiMetrics.measure(pixels, ratio)
	_stage.scale = Vector2.ONE * UiMetrics.scale
	_stage.size = UiMetrics.view
	_hud.refit()
	_menu.refit()
	_bonus.refit()
	_banner.refit()
	_travel.refit()
	_loading.refit(pixels, ratio)


func show_banner(text: String, ms := 2000) -> void:
	_banner_left = ms / 1000.0
	_banner.slam(text)


func hide_banner() -> void:
	_banner_left = 0.0
	_banner.vanish()


func show_stats(score: int, coins: int, active: Dictionary, fever: float) -> void:
	_hud.show_stats(score, coins, active, fever)


func pop_bonus(text: String) -> void:
	_bonus.pop(text)


func show_city(city_name: String, note: String, choice: bool) -> void:
	_menu.show_city(city_name, note, choice)


func show_subtitle(text: String) -> void:
	_menu.show_subtitle(text)


func show_picker(runner: String, note: String, button: String, disabled: bool) -> void:
	_menu.show_picker(runner, note, button, disabled)


func show_best(best: int) -> void:
	_menu.show_best(best)


func show_balance(coins: int) -> void:
	_menu.show_balance(coins)


func show_menu(title: String, subtitle: String, stats: Array, button: String, picking := false) -> void:
	_menu.open(title, subtitle, stats, button, picking)
	_hud.hide()


func hide_menu() -> void:
	_menu.hide()
	_hud.show()


func show_muted(muted: bool) -> void:
	_menu.show_muted(muted)


func menu_is_open() -> bool:
	return _menu.visible


func play_disabled() -> bool:
	return _menu.play.disabled


func is_travelling() -> bool:
	return _travel.on


func travel(city_name: String, arrive: Callable) -> void:
	await _travel.go(city_name, arrive)


func loading_start(city_id := "") -> void:
	if city_id.is_empty():
		var settings := ConfigFile.new()
		settings.load(SETTINGS)
		city_id = settings.get_value("city", "last", "tokyo")
	_loading.start(city_id)
	_stage.hide()
	_rehearse()


func loading_progress(share: float) -> void:
	_loading.progress(share)


func loading_phase(kind: String) -> void:
	_loading.phase(kind)


func loading_done() -> void:
	_stage.show()
	_menu.replay()
	_loading.finish()


func _rehearse() -> void:
	var rehearsal := Control.new()
	rehearsal.scale = _stage.scale
	add_child(rehearsal)
	move_child(rehearsal, 0)
	var hud := UiHud.new()
	var menu := UiMenu.new()
	var banner := UiCallout.new(UiStyles.BANNER, 0.2, UiGroup.make(BANNER_SHADE, 4.0, Vector2(0, 8)))
	var trip := UiTravel.new()
	for part: Node in [trip, menu, hud, banner]:
		rehearsal.add_child(part)
	menu.open("SORA\nDASH", "", [["BEST", 0]], "RUN!", true)
	menu.show_city("", "", true)
	hud.show_stats(0, 0, {&"magnet": 1.0, &"shield": 1.0, &"jump": 1.0, &"double": 1.0, &"slow": 1.0}, 7.0)
	banner.slam("GO!")
	trip.modulate.a = 1.0
	trip.show()
	for part: Node in [trip, hud, banner]:
		part.refit()
	for frame in 4:
		await get_tree().process_frame
	rehearsal.queue_free()


func _process(delta: float) -> void:
	if _banner_left > 0.0:
		_banner_left -= delta
		if _banner_left <= 0.0:
			_banner.vanish()

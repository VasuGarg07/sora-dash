class_name UiMenu
extends Control

signal pressed(action: StringName)

const PAD := Vector2(24, 20)
const BOTTOM := 28.0
const BAR := 52.0

var play := UiPlayButton.new()
var _wallet := UiPlate.build(UiStyles.GOLD, "", true)
var _record := UiPlate.build(UiStyles.RED, "BEST")
var _mute := UiRoundButton.pink("Volume2")
var _ribbon := UiBox.make(UiStyles.RIBBON)
var _subtitle := UiText.make(UiStyles.RIBBON_TEXT)
var _logo := UiLogo.new()
var _stats := UiStatCards.new()
var _city := UiPicker.build(UiStyles.CITY, UiStyles.CITY_NAME, UiStyles.CITY_NOTE, 44.0, Vector2(5, 9))
var _runner := UiPicker.build(UiStyles.CARD, UiStyles.RUNNER, UiStyles.NOTE, 52.0, Vector2(9, 13))
var _home := UiButton.create(UiStyles.HOME)
var _home_text := UiText.make(UiStyles.HOME_TEXT, "CHANGE RUNNER")
var _keys := UiKeyHints.new()
var _swipes := UiText.make(UiStyles.SWIPES, "Swipe to change lane, jump and slide")
var _credit := UiCredit.new()
var _choice := false
var _picking := true


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	_home.glare = 1.15
	_home.add_child(_home_text)
	_ribbon.add_child(_subtitle)
	_ribbon.rotation_degrees = -4.0
	for part: Node in [_wallet, _record, _mute, _logo, _ribbon, _stats, _keys, _swipes, _home, play, _runner, _city, _credit]:
		add_child(part)
	_record.hide()
	_city.stepped.connect(func(way: int) -> void: pressed.emit(&"city_back" if way < 0 else &"city_on"))
	_runner.stepped.connect(func(way: int) -> void: pressed.emit(&"previous" if way < 0 else &"next"))
	play.clicked.connect(pressed.emit.bind(&"play"))
	_home.clicked.connect(pressed.emit.bind(&"home"))
	_mute.clicked.connect(pressed.emit.bind(&"mute"))


func open(title: String, subtitle: String, stats: Array, button: String, picking: bool) -> void:
	_picking = picking
	play.disabled = false
	play.write(button)
	_subtitle.text = subtitle
	_logo.write(title)
	_stats.write(stats)
	show()
	refit()
	replay()


func replay() -> void:
	_logo.replay()
	play.restart_shine()


func show_city(title: String, note: String, choice: bool) -> void:
	_choice = choice
	_city.write(title, note)
	refit()


func show_subtitle(text: String) -> void:
	_subtitle.text = text
	refit()


func show_picker(title: String, note: String, button: String, disabled: bool) -> void:
	_runner.write(title, note)
	play.write(button)
	play.disabled = disabled
	refit()


func show_best(best: int) -> void:
	_record.visible = best > 0
	_record.write(best)


func show_balance(coins: int) -> void:
	_wallet.write(coins)
	_place_record()


func show_muted(muted: bool) -> void:
	_mute.icon.swap("VolumeX" if muted else "Volume2")


func refit() -> void:
	var view := UiMetrics.view
	_wallet.refit(PAD)
	_place_record()
	_mute.place(Vector2(view.x - PAD.x - BAR, PAD.y), Vector2(BAR, BAR))
	_city.visible = _choice and _picking
	_runner.visible = _picking
	_home.visible = not _picking
	_keys.visible = not UiMetrics.touch and not UiMetrics.short
	_swipes.visible = UiMetrics.touch and not UiMetrics.short
	if UiMetrics.portrait:
		var credit_top := view.y - BOTTOM - _credit.side()
		_credit.refit(Vector2((view.x - _credit.breadth()) * 0.5, credit_top))
		_header(PAD.y + BAR + 26.0, true)
		_footer(view.x * 0.5, 24.0, credit_top - 20.0, true)
	else:
		_credit.refit(Vector2(28, view.y - 24.0 - _credit.side()))
		_header((PAD.y + BAR + view.y - BOTTOM) * 0.5, false)
		_footer(view.x * 0.97 - PAD.x, 26.0, (PAD.y + BAR + view.y - BOTTOM) * 0.5, false)


func _place_record() -> void:
	_record.refit(PAD + Vector2(_wallet.breadth() + 18.0, 0))


func _header(anchor: float, centered: bool) -> void:
	var em := minf(134.0, UiMetrics.view.y * 0.112) if centered else 132.0
	var gap := 40.0 if centered else 26.0 if UiMetrics.short else 38.0
	var ribbon := Vector2(_subtitle.width + 44.0, _subtitle.line_height + 17.0)
	_stats.measure()
	_logo.arrange(em, maxf(ribbon.x, _stats.extent.x), centered)
	var wide := maxf(_logo.extent.x, maxf(ribbon.x, _stats.extent.x))
	var tall := ribbon.y + 10.0 + _logo.extent.y + (gap + _stats.extent.y if _stats.extent.y else 0.0)
	var top := anchor if centered else anchor - tall * 0.5
	var left := (UiMetrics.view.x - wide) * 0.5 if centered else PAD.x + UiMetrics.view.x * 0.03
	_ribbon.place(Vector2(left + (wide - ribbon.x) * 0.5 if centered else left, top), ribbon)
	_ribbon.pivot_offset = _ribbon.size * 0.5
	_subtitle.place(Vector2(22, 8))
	_logo.position = Vector2(left + wide * 0.5, top + ribbon.y + 10.0 + _logo.extent.y * 0.5)
	_stats.refit(Vector2(left + (wide - _stats.extent.x) * 0.5 if centered else left, top + tall - _stats.extent.y))


func _footer(anchor: float, gap: float, line: float, hanging: bool) -> void:
	var home := Vector2(_home_text.width + 48.0, _home_text.line_height + 22.0)
	_keys.arrange(0.0, 0.0)
	var heights: Array[float] = []
	var wide := play.breadth()
	if _city.visible:
		heights.append(_city.height - 10.0)
		wide = maxf(wide, _city.breadth())
	if _runner.visible:
		heights.append(_runner.height)
		wide = maxf(wide, _runner.breadth())
	heights.append(play.height())
	if _home.visible:
		heights.append(home.y)
	if _keys.visible:
		heights.append(_keys.extent.y + (6.0 if hanging else 0.0))
		wide = maxf(wide, _keys.extent.x)
	if _swipes.visible:
		heights.append(_swipes.line_height)
		wide = maxf(wide, _swipes.width)
	var tall := gap * (heights.size() - 1)
	for height in heights:
		tall += height
	var middle := anchor if hanging else anchor - wide * 0.5
	var y := line - tall if hanging else line - tall * 0.5
	if _city.visible:
		_city.refit(middle, y)
		y += _city.height - 10.0 + gap
	if _runner.visible:
		_runner.refit(middle, y)
		y += _runner.height + gap
	play.place(Vector2(middle - play.breadth() * 0.5, y), Vector2(play.breadth(), play.height()))
	y += play.height() + gap
	if _home.visible:
		_home.place(Vector2(middle - home.x * 0.5, y), home)
		_home_text.place(Vector2(24, 10))
		y += home.y + gap
	if _keys.visible:
		_keys.arrange(middle, y + (6.0 if hanging else 0.0))
	_swipes.place(Vector2(middle - _swipes.width * 0.5, y))

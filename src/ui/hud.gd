class_name UiHud
extends Control

signal pressed(action: StringName)

const FEVER_SECONDS := 7.0

var gauge := UiGauge.new()
var _score := UiPlate.build(UiStyles.RED, "SCORE", false, 3.1)
var _coins := UiPlate.build(UiStyles.GOLD, "", true, 2.2)
var _pause := UiRoundButton.pink("Pause")
var _meters := {}


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	for part: Node in [_score, _coins, _pause, gauge]:
		add_child(part)
	for power: StringName in Powers.NAMES:
		_meters[power] = UiMeter.build(Powers.ALL[power])
		add_child(_meters[power])
	_pause.clicked.connect(pressed.emit.bind(&"pause"))


func show_stats(score: int, coins: int, active: Dictionary, fever: float) -> void:
	_score.write(score)
	if _coins.write(coins):
		_place_coins()
		_coins.bump()
	var changed := false
	for power: StringName in _meters:
		if _meters[power].show_left(active.get(power, 0.0) / Powers.ALL[power].seconds):
			changed = true
	if changed:
		_stack_meters()
	gauge.show_share(fever / FEVER_SECONDS)


func refit() -> void:
	_score.refit(Vector2(22, 18))
	_pause.place(Vector2(UiMetrics.view.x - 74.0, 18), Vector2(52, 52))
	_place_coins()
	_stack_meters()
	gauge.refit()


func _place_coins() -> void:
	_coins.refit(Vector2(UiMetrics.view.x - 90.0 - _coins.breadth(), 18))


func _stack_meters() -> void:
	var y := 98.0
	for power: StringName in _meters:
		if _meters[power].visible:
			_meters[power].refit(Vector2(24, y))
			y += 59.0

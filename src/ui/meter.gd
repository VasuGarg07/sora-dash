class_name UiMeter
extends Control

const RUNNING_OUT := 0.25
const BLINK := [1.0, 0.725, 0.45, 0.725]
const SHEEN := [[0.0, Color(1, 1, 1, 0.7)], [0.46, Color(1, 1, 1, 0.08)], [0.52, Color(0, 0, 0, 0.22)], [1.0, Color(0, 0, 0, 0.1)]]

var _badge := UiBox.make(UiStyles.POWER)
var _track := UiBox.make(UiStyles.TRACK)
var _bar: UiBar
var _icon: UiIcon
var _share := 0.0
var _clock := 0.0
var _slide: Tween
var _home := 0.0


static func build(power: Dictionary) -> UiMeter:
	var meter := UiMeter.new()
	var color := Color(power.color)
	meter._bar = UiBar.make([[0.0, color], [0.5, color], [1.0, color]], SHEEN)
	meter._bar.paint.set_shader_parameter(&"pill", true)
	meter._badge.tint(color)
	meter._icon = UiIcon.make(power.icon)
	for part: Control in [meter._track, meter._bar, meter._badge, meter._icon]:
		meter.add_child(part)
	meter.visible = false
	return meter


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	set_process(false)


func show_left(share: float) -> bool:
	if share == _share:
		return false
	var changed := (share > 0.0) != (_share > 0.0)
	_share = share
	_bar.paint.set_shader_parameter(&"fill", share)
	var low := share > 0.0 and share < RUNNING_OUT and not UiMotion.calm()
	if low != is_processing():
		_clock = 0.0
		modulate.a = 1.0
		set_process(low)
	if changed:
		visible = share > 0.0
		if visible:
			_arrive()
	return changed


func refit(at: Vector2) -> void:
	_home = at.x
	position = Vector2(UiMetrics.snap(at.x), UiMetrics.snap(at.y))
	_badge.place(Vector2.ZERO, Vector2(46, 46))
	_icon.place(Vector2(23, 23), 26.0)
	_track.place(Vector2(42, 15.5), Vector2(112, 15))
	_bar.place(_track.position, _track.size, UiMetrics.css_pixel)


func _arrive() -> void:
	if UiMotion.calm():
		return
	if _slide:
		_slide.kill()
	_slide = UiMotion.run(self, 0.35, [0.3, 1.7, 0.5, 1.0], func(x: float) -> void:
		position.x = _home - 154.0 * 1.4 * (1.0 - x))


func _process(delta: float) -> void:
	_clock = fmod(_clock + delta, 0.3)
	modulate.a = BLINK[int(_clock / 0.075) % 4]

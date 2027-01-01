class_name UiGauge
extends Node2D

const HEIGHT := 28.0
const HOLD := 0.12
const CHASE := 0.7
const SHEEN := [[0.0, Color(1, 1, 1, 0.65)], [0.46, Color(1, 1, 1, 0.05)], [0.54, Color(0.431, 0, 0.157, 0.26)], [1.0, Color(0.431, 0, 0.157, 0.1)]]

var _group := UiGroup.make(UiStyles.GOLD, 7.0)
var _track := UiBox.make(UiStyles.TRACK)
var _bar := UiBar.make([[0.0, UiStyles.RED], [0.55, Color("ff8a2a")], [1.0, UiStyles.GOLD]], SHEEN)
var _flame := UiBox.make(UiStyles.FLAME)
var _icon := UiIcon.make("Flame")
var _label := UiText.make(UiStyles.FEVER, "FEVER")
var _goal := 0.0
var _fill := 0.0
var _ghost := 0.0
var _ghost_from := 0.0
var _since := 0.0
var _beat := 0.0
var _rise: Tween


func _init() -> void:
	visible = false
	_bar.paint.set_shader_parameter(&"stripes", true)
	add_child(_group)
	_flame.add_child(_icon)
	for part: Control in [_track, _bar, _label, _flame]:
		_group.add_child(part)


func show_share(share: float) -> void:
	if share <= 0.0:
		visible = false
		return
	if share != _goal:
		_goal = share
		_ghost_from = _ghost
		_since = 0.0
	if not visible:
		_fill = share
		_ghost = share
		_ghost_from = share
		_beat = 0.0
		visible = true
		_climb()


func refit() -> void:
	var view := UiMetrics.view
	var width := minf(460.0, view.x * 0.78)
	position = Vector2(UiMetrics.snap((view.x - width) * 0.5), UiMetrics.snap(view.y - 30.0 - HEIGHT))
	_group.refit()
	_track.place(Vector2.ZERO, Vector2(width, HEIGHT))
	_bar.place(Vector2.ZERO, _track.size, UiMetrics.css_pixel)
	_flame.place(Vector2(-20, HEIGHT * 0.5 - 28.0), Vector2(56, 56))
	_flame.pivot_offset = _flame.size * 0.5
	_icon.place(_flame.size * 0.5, 34.0)
	_label.place(Vector2(0, (HEIGHT - _label.line_height) * 0.5), width)


func _climb() -> void:
	if UiMotion.calm():
		return
	if _rise:
		_rise.kill()
	_rise = UiMotion.run(self, 0.35, [0.3, 1.6, 0.5, 1.0], func(x: float) -> void:
		_group.position.y = HEIGHT * 2.2 * (1.0 - x))


func _process(delta: float) -> void:
	if not visible:
		return
	_since += delta
	_fill = lerpf(_goal, _fill, exp(-delta * 13.0))
	_ghost = lerpf(_ghost_from, _goal, UiMotion.curve((_since - HOLD) / CHASE, UiMotion.EASE_OUT))
	_bar.paint.set_shader_parameter(&"fill", _fill)
	_bar.paint.set_shader_parameter(&"ghost", _ghost)
	if not UiMotion.calm():
		_beat = fmod(_beat + delta / 0.35, 2.0)
		_flame.scale = Vector2.ONE * (1.0 + 0.18 * UiMotion.curve(1.0 - absf(_beat - 1.0), UiMotion.EASE_BOTH))

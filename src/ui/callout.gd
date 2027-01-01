class_name UiCallout
extends Node2D

var _group: UiGroup
var _label: UiText
var _height: float
var _motion: Tween
var _fade: Tween


func _init(style: Dictionary, height: float, group: UiGroup) -> void:
	_label = UiText.make(style)
	_height = height
	_group = group
	add_child(group)
	group.add_child(_label)
	visible = false
	_group.self_modulate.a = 0.0


func refit() -> void:
	position = Vector2(UiMetrics.view.x * 0.5, UiMetrics.view.y * _height + _label.line_height * 0.5)
	_group.refit()
	_center()


func slam(words: String) -> void:
	_write(words)
	_fade_to(1.0)
	_restart(UiMotion.run(self, 0.26, [0.2, 1.6, 0.4, 1.0], func(x: float) -> void:
		var left := 1.0 - x
		var lean := Transform2D(Vector2.RIGHT, Vector2(tan(deg_to_rad(-24.0 * left)), 1.0), Vector2(-60.0 * left * UiMetrics.css_pixel, 0.0))
		_group.transform = lean * Transform2D(0.0, Vector2.ONE * (1.0 + 0.25 * left), 0.0, Vector2.ZERO)))


func vanish() -> void:
	_fade_to(0.0)


func pop(words: String) -> void:
	_write(words)
	visible = true
	_restart(UiMotion.run(self, 0.9, [0.0, 0.0, 1.0, 1.0], _pop_frame))
	_motion.tween_callback(hide)


func _pop_frame(x: float) -> void:
	var big := 1.0
	var tilt := -4.0
	var lift := 0.0
	_group.self_modulate.a = 1.0
	if x < 0.18:
		big = lerpf(0.4, 1.2, x / 0.18)
		tilt = lerpf(-8.0, -4.0, x / 0.18)
	elif x < 0.7:
		big = lerpf(1.2, 1.0, (x - 0.18) / 0.52)
	else:
		var leaving := (x - 0.7) / 0.3
		lift = -40.0 * leaving * UiMetrics.css_pixel
		_group.self_modulate.a = 1.0 - leaving
	_group.transform = Transform2D(deg_to_rad(tilt), Vector2.ONE * big, 0.0, Vector2(0.0, lift))


func _write(words: String) -> void:
	_label.text = words
	_center()


func _center() -> void:
	_label.place(Vector2(0.0, -_label.line_height * 0.5), 0.0)
	_group.cover(Rect2(_label.position, _label.size).grow(16.0))


func _restart(tween: Tween) -> void:
	if _motion:
		_motion.kill()
	_motion = tween


func _fade_to(goal: float) -> void:
	if _fade:
		_fade.kill()
	visible = visible or goal > 0.0
	_fade = create_tween()
	_fade.tween_property(_group, ^"self_modulate:a", goal, 0.3).set_trans(Tween.TRANS_SINE)
	if goal == 0.0:
		_fade.tween_callback(hide)

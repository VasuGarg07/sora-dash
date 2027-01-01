class_name Controls
extends Node

signal acted(action: StringName)

const KEYS := {
	KEY_LEFT: &"left", KEY_A: &"left", KEY_RIGHT: &"right", KEY_D: &"right",
	KEY_UP: &"jump", KEY_W: &"jump", KEY_SPACE: &"jump", KEY_DOWN: &"slide", KEY_S: &"slide",
	KEY_P: &"pause", KEY_M: &"mute", KEY_ESCAPE: &"pause", KEY_ENTER: &"confirm",
}
const SWIPE := 30.0

var start := Vector2.INF


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey:
		_press(event)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		_touch(event)


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_WINDOW_FOCUS_OUT and not DevFlags.testing():
		acted.emit(&"blur")


func _press(event: InputEventKey) -> void:
	if not event.pressed or event.echo or not KEYS.has(event.physical_keycode):
		return
	get_viewport().set_input_as_handled()
	acted.emit(KEYS[event.physical_keycode])


func _touch(event: InputEventMouseButton) -> void:
	if event.pressed:
		start = event.position
		return
	if start == Vector2.INF:
		return
	var moved := event.position - start
	start = Vector2.INF
	if maxf(absf(moved.x), absf(moved.y)) < SWIPE * DisplayServer.screen_get_scale():
		acted.emit(&"tap")
	elif absf(moved.x) > absf(moved.y):
		acted.emit(&"right" if moved.x > 0 else &"left")
	else:
		acted.emit(&"slide" if moved.y > 0 else &"jump")

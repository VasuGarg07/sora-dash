class_name UiButton
extends UiBox

signal clicked

var disabled := false: set = _disable
var lips := Vector2(6, 1)
var sink := 5.0
var rise := 0.0
var glare := 1.1
var _hovered := false
var _held := false
var _base := Vector2.ZERO
var _shift := 0.0
var _lip := 6.0
var _motion: Tween


static func create(style: Dictionary) -> UiButton:
	return UiButton.new().dress(style) as UiButton


func _init() -> void:
	super()
	mouse_filter = MOUSE_FILTER_STOP
	mouse_default_cursor_shape = CURSOR_POINTING_HAND
	mouse_entered.connect(_hover.bind(true))
	mouse_exited.connect(_hover.bind(false))
	visibility_changed.connect(_hide_reset)


func dress(style: Dictionary) -> UiBox:
	super(style)
	_set_lip(lips.x)
	return self


func set_lips(up: float, down: float, depth: float) -> void:
	lips = Vector2(up, down)
	sink = depth
	_set_lip(up)


func place(at: Vector2, extent: Vector2) -> void:
	super(at, extent)
	_base = position
	position.y = _base.y + _shift


func _gui_input(event: InputEvent) -> void:
	var button := event as InputEventMouseButton
	if not button or button.button_index != MOUSE_BUTTON_LEFT:
		return
	accept_event()
	if button.pressed:
		_held = not disabled
		_settle()
	elif _held:
		_held = false
		_settle()
		if Rect2(Vector2.ZERO, size).has_point(button.position):
			clicked.emit()


func _disable(value: bool) -> void:
	if value == disabled:
		return
	disabled = value
	_held = false
	mouse_default_cursor_shape = CURSOR_FORBIDDEN if value else CURSOR_POINTING_HAND
	_settle()


func _hover(on: bool) -> void:
	_hovered = on
	_settle()


func _hide_reset() -> void:
	if not is_visible_in_tree():
		_held = false
		_hovered = false
		_settle()


func _settle() -> void:
	var goal := sink if _held else -rise if _hovered else 0.0
	var light := 0.8 if disabled else glare if _hovered else 1.0
	if _motion:
		_motion.kill()
	if not is_visible_in_tree():
		_set_lip(lips.x)
		_set_shift(0.0)
		_set_light(light)
		return
	_motion = create_tween().set_parallel().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	_motion.tween_method(_set_lip, _lip, lips.y if _held else lips.x, 0.09)
	_motion.tween_method(_set_shift, _shift, goal, 0.09)
	_motion.tween_method(_set_light, modulate.r, light, 0.15)


func _set_light(light: float) -> void:
	modulate = Color(light, light, light)


func _set_lip(value: float) -> void:
	_lip = value
	paint.set_shader_parameter(&"lip", value)


func _set_shift(value: float) -> void:
	_shift = value
	position.y = _base.y + value

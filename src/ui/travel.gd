class_name UiTravel
extends ColorRect

const SUNSET := preload("res://src/ui/sunset.gdshader")

var on := false
var _tag := UiText.make(UiStyles.TRAVEL_TAG, "TRAVELLING TO")
var _name := UiText.make(UiStyles.TRAVEL_NAME)
var _fade: Tween


func _init() -> void:
	material = ShaderMaterial.new()
	(material as ShaderMaterial).shader = SUNSET
	mouse_filter = MOUSE_FILTER_IGNORE
	modulate.a = 0.0
	visible = false
	add_child(_tag)
	add_child(_name)


func go(city_name: String, arrive: Callable) -> void:
	if on:
		return
	on = true
	_name.text = city_name
	refit()
	mouse_filter = MOUSE_FILTER_STOP
	_fade_to(1.0)
	await get_tree().create_timer(0.32).timeout
	await arrive.call()
	await get_tree().process_frame
	await get_tree().process_frame
	on = false
	mouse_filter = MOUSE_FILTER_IGNORE
	_fade_to(0.0)


func refit() -> void:
	size = UiMetrics.view
	var top := (size.y - _tag.line_height - _name.line_height) * 0.5
	_tag.place(Vector2(0, top), size.x)
	_name.place(Vector2(0, top + _tag.line_height), size.x)


func _fade_to(goal: float) -> void:
	if _fade:
		_fade.kill()
	show()
	_fade = create_tween()
	_fade.tween_property(self, ^"modulate:a", goal, 0.3).set_trans(Tween.TRANS_SINE)
	if goal == 0.0:
		_fade.tween_callback(hide)

class_name UiBox
extends Control

const SHADER := preload("res://src/ui/box.gdshader")

var paint := ShaderMaterial.new()
var _margin := 0.0


static func make(style: Dictionary) -> UiBox:
	return UiBox.new().dress(style)


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	paint.shader = SHADER
	material = paint


func dress(style: Dictionary) -> UiBox:
	for key in [&"radius", &"gloss", &"slant", &"accent_width", &"coin"]:
		if style.has(key):
			paint.set_shader_parameter(key, style[key])
	if style.has(&"fill"):
		_fill(style.fill)
	_rings("inner", style.get(&"inner", []))
	_rings("outer", style.get(&"outer", []))
	for ring: Array in style.get(&"outer", []):
		_margin = maxf(_margin, absf(ring[0]) + ring[1] * 1.6 + ring[2] + 14.0)
	return self


func tint(color: Color) -> UiBox:
	_fill([[0.0, color]])
	return self


func accent(color: Color) -> UiBox:
	paint.set_shader_parameter(&"accent", color)
	return self


func place(at: Vector2, extent: Vector2) -> void:
	var from := Vector2(UiMetrics.snap(at.x), UiMetrics.snap(at.y))
	position = from
	size = Vector2(UiMetrics.snap(at.x + extent.x), UiMetrics.snap(at.y + extent.y)) - from
	paint.set_shader_parameter(&"size", size)
	queue_redraw()


func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size).grow(_margin), Color.WHITE)


func _fill(stops: Array) -> void:
	var at := PackedFloat32Array()
	var colors := PackedColorArray()
	for stop: Array in stops:
		at.append(stop[0])
		colors.append(Color(stop[1]))
	paint.set_shader_parameter(&"stops", stops.size())
	paint.set_shader_parameter(&"stop_at", at)
	paint.set_shader_parameter(&"stop_color", colors)


func _rings(slot: String, rings: Array) -> void:
	var shapes := PackedVector4Array()
	var colors := PackedColorArray()
	for ring: Array in rings:
		shapes.append(Vector4(ring[0], ring[1], ring[2], ring[4] if ring.size() > 4 else 0))
		colors.append(ring[3])
	paint.set_shader_parameter(slot + "s", rings.size())
	if rings:
		paint.set_shader_parameter(slot, shapes)
		paint.set_shader_parameter(slot + "_color", colors)

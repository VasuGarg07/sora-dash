class_name UiText
extends Control

const DISPLAY := preload("res://assets/fonts/lilita_one.woff2")
const BODY := preload("res://assets/fonts/baloo_2_bold.woff2")
const SHAPED_AT := 200
const DISPLAY_BOX := Vector2(0.923, 0.22)
const BODY_BOX := Vector2(1.078, 0.524)
const SOFT_STEPS := 6

var text := "":
	set(value):
		if value != text:
			text = value
			_shape()
var color := Color.WHITE
var width := 0.0
var line_height: float: get = _line_height
var layers: Array = []
var _font: FontFile
var _points := 16
var _spacing := 0.0
var _stroke := 0.0
var _stroke_color := Color.BLACK
var _shades: Array = []
var _leading := 0.0
var _line := TextLine.new()
var _glyphs: PackedInt64Array
var _spots: PackedFloat32Array


static func make(style: Dictionary, words := "") -> UiText:
	var label := UiText.new()
	label._font = BODY if style.get(&"body", false) else DISPLAY
	label._points = style.size
	label.color = style.get(&"color", Color.WHITE)
	label._spacing = style.get(&"spacing", 0.0) * style.size
	label._stroke = style.get(&"stroke", 0.0)
	label._stroke_color = style.get(&"stroke_color", Color.BLACK)
	label._shades = style.get(&"shades", [])
	label._leading = style.get(&"line", 0.0)
	label.text = words
	return label


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE


func place(at: Vector2, room := -1.0, align := 0.5) -> void:
	position = Vector2(at.x + ((room - width) * align if room >= 0.0 else 0.0), UiMetrics.snap(at.y))
	size = Vector2(width, line_height)
	pivot_offset = size * 0.5
	queue_redraw()


func recolor(fill: Color, edge: Color) -> void:
	color = fill
	_stroke_color = edge
	queue_redraw()


func _box() -> Vector2:
	var ratio := DISPLAY_BOX if _font == DISPLAY else BODY_BOX
	return (ratio * _points * UiMetrics.scale).round() / UiMetrics.scale


func _line_height() -> float:
	var box := _box()
	return _leading * _points if _leading else box.x + box.y


func _shape() -> void:
	_line.clear()
	_line.add_string(text, _font, SHAPED_AT)
	_glyphs.clear()
	_spots.clear()
	width = 0.0
	for glyph in TextServerManager.get_primary_interface().shaped_text_get_glyphs(_line.get_rid()):
		_glyphs.append(glyph.index)
		_spots.append(width + glyph.offset.x * _points / SHAPED_AT)
		width += glyph.advance * _points / SHAPED_AT + _spacing
	queue_redraw()


func _draw() -> void:
	if layers:
		for layer: Array in layers:
			_layer(layer[0], layer[1], layer[2])
		return
	for i in range(_shades.size() - 1, -1, -1):
		var shade: Array = _shades[i]
		if shade[1] == 0:
			_layer(shade[0], _stroke, shade[2])
		else:
			_soft(shade[0], shade[1], shade[2])
	if _stroke:
		_layer(0.0, _stroke, _stroke_color)
	_layer(0.0, 0.0, color)
	if _font == BODY:
		_layer(0.0, 0.0, Color(color, 0.5))


func _soft(drop: float, blur: float, shade: Color) -> void:
	for i in range(SOFT_STEPS, 0, -1):
		_layer(drop, blur * 2.0 * i / SOFT_STEPS, Color(shade, 0.4 / blur))


func _layer(drop: float, outline: float, paint: Color) -> void:
	var server := TextServerManager.get_primary_interface()
	var canvas := get_canvas_item()
	var font := _font.get_rids()[0]
	var sharp := get_global_transform_with_canvas().get_scale().y
	var box := _box()
	var at := Vector2(0.0, UiMetrics.snap((line_height - box.x - box.y) * 0.5 + box.x) + drop)
	var reach := roundi(outline * 2.0 + (2.0 / sharp if _font == DISPLAY else 0.0))
	for i in _glyphs.size():
		at.x = _spots[i]
		if outline > 0.0:
			server.font_draw_glyph_outline(font, canvas, _points, reach, at, _glyphs[i], paint, sharp)
		else:
			server.font_draw_glyph(font, canvas, _points, at, _glyphs[i], paint, sharp)

class_name UiBar
extends Control

const SHADER := preload("res://src/ui/bar.gdshader")

var paint := ShaderMaterial.new()


static func make(tints: Array, sheen: Array) -> UiBar:
	var bar := UiBar.new()
	bar._ramp("tint", tints)
	bar._ramp("sheen", sheen)
	return bar


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	paint.shader = SHADER
	material = paint


func place(at: Vector2, extent: Vector2, css_pixel: float) -> void:
	position = at
	size = extent
	paint.set_shader_parameter(&"size", extent)
	paint.set_shader_parameter(&"css_pixel", css_pixel)
	queue_redraw()


func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size).grow(1.0), Color.WHITE)


func _ramp(slot: String, stops: Array) -> void:
	var at := PackedFloat32Array()
	var colors := PackedColorArray()
	for stop: Array in stops:
		at.append(stop[0])
		colors.append(Color(stop[1]))
	paint.set_shader_parameter(slot + "_at", at)
	paint.set_shader_parameter(slot, colors)

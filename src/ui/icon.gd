class_name UiIcon
extends Control

static var _sources := {}

var tone := Color.WHITE
var shade := Color.TRANSPARENT
var _source := ""
var _picture: ImageTexture
var _drawn_at := 0


static func make(icon_name: String, paint := Color.WHITE, under := Color.TRANSPARENT) -> UiIcon:
	var icon := UiIcon.new()
	icon.tone = paint
	icon.shade = under
	icon.swap(icon_name)
	return icon


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE


func swap(icon_name: String) -> void:
	_source = (load("res://assets/ui/icons/%s.svg" % icon_name.to_snake_case()) as DPITexture).get_source()
	_drawn_at = 0
	_paint()


func place(middle: Vector2, extent: float) -> void:
	size = Vector2.ONE * roundf(extent * UiMetrics.scale) / UiMetrics.scale
	position = Vector2(UiMetrics.snap(middle.x - size.x * 0.5), UiMetrics.snap(middle.y - size.y * 0.5))
	_paint()


func _paint() -> void:
	var pixels := roundi(size.x * UiMetrics.scale)
	if pixels > 0 and pixels != _drawn_at:
		_drawn_at = pixels
		var image := Image.new()
		image.load_svg_from_string(_source, pixels / 24.0)
		_picture = ImageTexture.create_from_image(image)
	queue_redraw()


func _draw() -> void:
	if not _picture:
		return
	if shade.a:
		draw_texture_rect(_picture, Rect2(Vector2(0, UiMetrics.snap(2.0)), size), false, shade)
	draw_texture_rect(_picture, Rect2(Vector2.ZERO, size), false, tone)

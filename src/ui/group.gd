class_name UiGroup
extends CanvasGroup

const SHADER := preload("res://src/ui/glow.gdshader")

var _paint := ShaderMaterial.new()
var _sigma := 0.0
var _drop := Vector2.ZERO
var _ground := ColorRect.new()


static func make(shade: Color, sigma := 0.0, drop := Vector2.ZERO) -> UiGroup:
	var group := UiGroup.new()
	group._sigma = sigma
	group._drop = drop
	if shade.a:
		group._paint.shader = SHADER
		group._paint.set_shader_parameter(&"shade", shade)
		group.material = group._paint
		group.use_mipmaps = true
	group._ground.color = Color.TRANSPARENT
	group._ground.mouse_filter = Control.MOUSE_FILTER_IGNORE
	group.add_child(group._ground)
	return group


func shade_only() -> UiGroup:
	_paint.set_shader_parameter(&"shade_only", true)
	return self


func cover(area: Rect2) -> void:
	_ground.position = area.position
	_ground.size = area.size


func refit() -> void:
	var scale_up := UiMetrics.scale
	_paint.set_shader_parameter(&"sigma", _sigma * scale_up)
	_paint.set_shader_parameter(&"drop", _drop * scale_up)
	fit_margin = (_sigma * 3.0 + _drop.length()) * scale_up + 4.0
	clear_margin = fit_margin

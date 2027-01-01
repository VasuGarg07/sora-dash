class_name UiLetter
extends Node2D

const FILL := preload("res://src/ui/jelly.gdshader")
const STYLE := {size = 100, line = 0.92}
const INK := [0.0, 17, Color("1b0f45")]
const LAYERS := [
	[9.5, 17, Color("7d1038")], [5.0, 17, Color("c8204a")], INK,
	[1.52, 0, Color("b3243f")], [-1.14, 0, Color.WHITE],
]

static var _gradient: ShaderMaterial

var width := 0.0
var shadow := Node2D.new()
var _home := Vector2.ZERO
var _spin := Transform2D()
var _drop: Tween
var _body := UiGroup.make(Color.TRANSPARENT)


func _init(letter: String, tilt: float) -> void:
	_spin = Transform2D(deg_to_rad(tilt), Vector2.ZERO)
	if not _gradient:
		_gradient = ShaderMaterial.new()
		_gradient.shader = FILL
	add_child(_body)
	_part(_body, letter, LAYERS)
	_part(_body, letter, []).material = _gradient
	width = _part(shadow, letter, [[9.5, 17, Color.WHITE], [0.0, 17, Color.WHITE]]).width
	_body.cover(Rect2(-width * 0.5, -46.0, width, 92.0).grow(30.0))


func settle(at: Vector2) -> void:
	_home = at
	_body.refit()
	for part in _body.get_children() + shadow.get_children():
		(part as CanvasItem).queue_redraw()
	if not _drop or not _drop.is_running():
		_pose(1.0)


func fall(wait: float) -> void:
	if UiMotion.calm():
		return
	if _drop:
		_drop.kill()
	_drop = UiMotion.run(self, 0.5, [0.3, 1.7, 0.5, 1.0], _pose, wait)


func _pose(x: float) -> void:
	transform = Transform2D(0.0, _home) * _spin * Transform2D(0.0, Vector2.ONE * lerpf(1.3, 1.0, x), 0.0, Vector2(0.0, -70.0 * (1.0 - x)))
	_body.self_modulate.a = clampf(x, 0.0, 1.0)
	shadow.transform = transform
	shadow.modulate.a = _body.self_modulate.a


func _part(parent: Node2D, letter: String, layers: Array) -> UiText:
	var part := UiText.make(STYLE, letter)
	part.layers = layers
	part.position = -Vector2(part.width, part.line_height) * 0.5
	parent.add_child(part)
	return part

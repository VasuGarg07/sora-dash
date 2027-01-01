class_name UiPlayButton
extends UiButton

const SHINE := preload("res://src/ui/shine.gdshader")
const PAUSE := 2.24
const PERIOD := 3.2

var _label := UiText.make(UiStyles.PLAY_TEXT)
var _shine := ColorRect.new()
var _sweep_paint := ShaderMaterial.new()
var _clock := 0.0


func _init() -> void:
	super()
	dress(UiStyles.PLAY)
	set_lips(12, 2, 10)
	rise = 2.0
	glare = 1.05
	_sweep_paint.shader = SHINE
	_shine.material = _sweep_paint
	_shine.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(_label)
	add_child(_shine)


func write(words: String) -> void:
	_label.text = words


func breadth() -> float:
	return maxf(286.0, _label.width + 68.0)


func height() -> float:
	return _label.line_height + 34.0


func place(at: Vector2, extent: Vector2) -> void:
	super(at, extent)
	_label.place(Vector2(0, 15), size.x)
	_shine.size = size
	_sweep_paint.set_shader_parameter(&"size", size)


func restart_shine() -> void:
	_clock = 0.0


func _disable(value: bool) -> void:
	super(value)
	paint.set_shader_parameter(&"grey", 0.85 if value else 0.0)
	var edge := Color("7a3200")
	_label.recolor(Color.WHITE, edge.lerp(Color.from_hsv(0.0, 0.0, edge.r * 0.2126 + edge.g * 0.7152 + edge.b * 0.0722), 0.85) if value else edge)


func _process(delta: float) -> void:
	_clock = fmod(_clock + delta, PERIOD)
	var sweep := -0.4
	if not disabled and not UiMotion.calm():
		sweep += 1.7 * UiMotion.curve((_clock - PAUSE) / (PERIOD - PAUSE), UiMotion.EASE_IN)
	_sweep_paint.set_shader_parameter(&"sweep", sweep)

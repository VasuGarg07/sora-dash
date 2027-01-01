class_name UiLoading
extends ColorRect

const CITIES := ["tokyo", "okinawa", "hokkaido", "shirakawa", "kyoto"]
const LOGO := preload("res://assets/ui/logo.svg")
const CAST := preload("res://src/ui/cast.gdshader")
const SHADE := preload("res://src/ui/shade.gdshader")
const PETAL := preload("res://src/ui/petal.gdshader")
const DOWNLOADS := 0.8
const PHASES := {"building": 0.9, "lighting": 0.96}
const PHRASE_SECONDS := 1.7
const PETALS := [
	[0.08, 0.20, 11, 2, 16], [0.20, 0.62, 14, 7, 12], [0.31, 0.12, 12, 9, 18],
	[0.43, 0.74, 15, 4, 13], [0.52, 0.34, 13, 11, 15], [0.63, 0.08, 16, 6, 12],
	[0.71, 0.56, 11, 3, 19], [0.80, 0.26, 14, 12, 14], [0.90, 0.68, 12, 8, 17], [0.97, 0.40, 15, 1, 13],
]
const SHEEN := [[0.0, Color(1, 1, 1, 0.6)], [0.48, Color(1, 1, 1, 0)], [0.48, Color(0.431, 0, 0.157, 0)], [0.54, Color(0.431, 0, 0.157, 0.22)]]

var _picture := TextureRect.new()
var _veil := ColorRect.new()
var _logo := Node2D.new()
var _status := UiText.make(UiStyles.STATUS, "Getting ready")
var _track := UiBox.make(UiStyles.LOADING_TRACK)
var _bar := UiBar.make([[0.0, UiStyles.RED], [0.5, Color("ff8346")], [1.0, UiStyles.GOLD]], SHEEN)
var _petals: Array[ColorRect] = []
var _queue := UiPhrases.PHRASES.duplicate()
var _clock := 0.0
var _chatter := 0.0
var _goal := 0.0
var _fill := 0.0
var _logo_width := 0.0
var _leaving: Tween


func _init() -> void:
	mouse_filter = MOUSE_FILTER_STOP
	_picture.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_picture.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_picture.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	_veil.material = _shaded(SHADE)
	_logo.material = _shaded(CAST)
	_logo.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	_logo.rotation_degrees = -4.0
	_logo.draw.connect(_draw_logo)
	add_child(_picture)
	add_child(_veil)
	var petal_paint := _shaded(PETAL)
	for petal: Array in PETALS:
		var leaf := ColorRect.new()
		leaf.size = Vector2.ONE * petal[4]
		leaf.pivot_offset = leaf.size * 0.5
		leaf.material = petal_paint
		leaf.mouse_filter = MOUSE_FILTER_IGNORE
		add_child(leaf)
		_petals.append(leaf)
	for part: CanvasItem in [_logo, _status, _track, _bar]:
		add_child(part)
	hide()
	set_process(false)


func start(city_id: String) -> void:
	color = Color("1d1440")
	mouse_filter = MOUSE_FILTER_STOP
	_picture.texture = load("res://assets/ui/splash/%s.webp" % (city_id if city_id in CITIES else CITIES[0]))
	_picture.modulate.a = 0.0
	_picture.create_tween().tween_property(_picture, ^"modulate:a", 1.0, 0.4)
	_track.modulate.a = 0.0
	_bar.modulate.a = 0.0
	for part: Control in [_track, _bar]:
		part.create_tween().tween_property(part, ^"modulate:a", 1.0, 0.4)
	_queue.shuffle()
	_goal = 0.0
	_fill = 0.0
	_chatter = 0.0
	if _leaving:
		_leaving.kill()
	modulate.a = 1.0
	_next_phrase()
	show()
	set_process(true)


func progress(share: float) -> void:
	_goal = maxf(_goal, clampf(share, 0.0, 1.0) * DOWNLOADS)


func phase(kind: String) -> void:
	_chatter = -INF
	_goal = maxf(_goal, PHASES.get(kind, 0.0))
	_say((UiPhrases.BUILDING if kind == "building" else UiPhrases.LIGHTING).pick_random())


func finish() -> void:
	color = Color.TRANSPARENT
	_goal = 1.0
	mouse_filter = MOUSE_FILTER_IGNORE
	_leaving = create_tween()
	_leaving.tween_property(self, ^"modulate:a", 0.0, 0.8).set_trans(Tween.TRANS_SINE)
	_leaving.tween_callback(_leave)


func refit(pixels: Vector2, ratio: float) -> void:
	scale = Vector2.ONE * ratio
	size = pixels / ratio
	_picture.size = size
	_veil.size = size
	var wide := minf(size.x * 0.86, size.y * 0.68)
	var top := size.y * (0.12 if size.x <= size.y else 0.05)
	_logo.position = Vector2(size.x * 0.5, top + wide * 470.0 / 760.0 * 0.5)
	_raster_logo(wide, ratio)
	var bar := Vector2(minf(380.0, size.x * 0.7), 24)
	var at := Vector2((size.x - bar.x) * 0.5, size.y * 0.92 - 24.0)
	_track.place(at, bar)
	_bar.place(_track.position, _track.size, 1.0)
	_say(_status.text)


func _say(words: String) -> void:
	_status.text = words
	_status.place(Vector2(0, size.y * 0.92 - 38.0 - _status.line_height), size.x)


func _next_phrase() -> void:
	_queue.push_back(_queue.pop_front())
	_say(_queue[0])


func _raster_logo(wide: float, ratio: float) -> void:
	if wide == _logo_width:
		return
	_logo_width = wide
	var image := Image.new()
	image.load_svg_from_string(LOGO.get_source(), wide * ratio / 760.0)
	image.generate_mipmaps()
	_logo.set_meta(&"picture", ImageTexture.create_from_image(image))
	(_logo.material as ShaderMaterial).set_shader_parameter(&"size", Vector2(wide, wide * 470.0 / 760.0))
	_logo.queue_redraw()


func _draw_logo() -> void:
	var extent := Vector2(_logo_width, _logo_width * 470.0 / 760.0)
	_logo.draw_texture_rect(_logo.get_meta(&"picture"), Rect2(-extent * 0.5, extent).grow(48.0), false)


func _process(delta: float) -> void:
	_clock += delta
	_chatter += delta
	if _chatter > PHRASE_SECONDS:
		_chatter = 0.0
		_next_phrase()
	_fill = lerpf(_goal, _fill, exp(-delta * 20.0))
	_bar.paint.set_shader_parameter(&"fill", _fill)
	var moment := 0.0 if UiMotion.calm() else _clock
	for i in _petals.size():
		var petal: Array = PETALS[i]
		var way := fposmod((moment + petal[3]) / petal[2], 1.0)
		_petals[i].position = Vector2(petal[0] + lerpf(0.18, -0.18, way), petal[1] + lerpf(-1.1, 1.1, way)) * size
		_petals[i].rotation_degrees = way * 700.0


func _leave() -> void:
	hide()
	set_process(false)
	_picture.texture = null


func _shaded(shader: Shader) -> ShaderMaterial:
	var paint := ShaderMaterial.new()
	paint.shader = shader
	return paint

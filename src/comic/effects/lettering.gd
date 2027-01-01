extends ComicEffect

const WORDS := {
	&"zuza": preload("res://assets/comic/words/zuza.svg"),
	&"kiraan": preload("res://assets/comic/words/kiraan.svg"),
	&"bashi": preload("res://assets/comic/words/bashi.svg"),
	&"byun": preload("res://assets/comic/words/byun.svg"),
	&"hyun": preload("res://assets/comic/words/hyun.svg"),
	&"dododo": preload("res://assets/comic/words/dododo.svg"),
	&"don": preload("res://assets/comic/words/don.svg"),
	&"dogon": preload("res://assets/comic/words/dogon.svg"),
}

var centre: Vector2
var word: Texture2D
var size: float
var tilt: float
var spring := ComicSpring.new(0.2, 520, 17)


func _init(text: StringName, at: Vector2, width: float, seconds: float, angle: float) -> void:
	super(seconds)
	material = preload("res://src/comic/lettering.tres")
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	word = WORDS[text]
	centre = at
	size = width / 1040.0
	tilt = angle


func advance(dt: float) -> bool:
	spring.step(dt)
	return super(dt)


func paint(progress: float, seconds: float) -> void:
	var grow := spring.value * (1.0 - ComicMath.ease_in(ComicMath.unit((progress - 0.85) / 0.15))) * size
	if grow <= 0.0005:
		return
	draw_set_transform(centre + Vector2(sin(seconds * 31.0), cos(seconds * 27.0)) * 0.8, tilt + sin(seconds * 6.0) * 0.03, Vector2(grow, grow))
	draw_texture(word, -word.get_size() / 2.0)

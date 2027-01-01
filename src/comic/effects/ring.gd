extends ComicEffect

const STEPS := 48

var centre: Vector2
var radius: Vector2
var width: float


func _init(at: Vector2, size: Vector2, seconds: float, thick: float) -> void:
	super(seconds)
	centre = at
	radius = size
	width = thick


func paint(progress: float, _seconds: float) -> void:
	var thick := width * (1.0 - ComicMath.ease_in(ComicMath.unit((progress - 0.25) / 0.75)))
	if thick < 0.3:
		return
	var size := radius * (0.28 + ComicMath.ease_out(progress))
	var path := PackedVector2Array()
	for i in STEPS:
		path.append(centre + Vector2.from_angle(TAU * i / STEPS) * size)
	pen.stroke(path, thick + 3.2, ComicMath.INK)
	pen.stroke(path, thick, ComicMath.FILL)

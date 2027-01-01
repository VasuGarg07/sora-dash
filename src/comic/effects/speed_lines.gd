extends ComicEffect

var origin: Vector2
var along: Vector2
var color: Color
var strokes: Array[Vector4] = []


func _init(at: Vector2, count: int, direction: float, reach: float, spread: float, seconds: float, tint: Color) -> void:
	super(seconds)
	origin = at
	along = Vector2.from_angle(direction)
	color = tint
	for i in count:
		strokes.append(Vector4(ComicMath.between(-spread, spread), reach * ComicMath.between(0.5, 1.3), ComicMath.between(0, 0.25), ComicMath.between(1.1, 2.6)))


func paint(progress: float, _seconds: float) -> void:
	for one in strokes:
		var k := ComicMath.unit((progress - one.z) / (1.0 - one.z))
		var tail := ComicMath.ease_in(k)
		var width := one.w * (1.0 - tail)
		if k > 0.0 and width > 0.2:
			var start := origin + Vector2(-along.y, along.x) * one.x
			pen.line(start + along * one.y * tail * 1.4, start + along * one.y * (0.2 + ComicMath.ease_out(k) * 1.2), width, color)

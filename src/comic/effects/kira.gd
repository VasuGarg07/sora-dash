extends ComicEffect

static var outline := PackedVector2Array()

var centre: Vector2
var radius: float
var color: Color
var edge: Color


func _init(at: Vector2, size: float, seconds: float, tint: Color, rim: Color) -> void:
	super(seconds)
	centre = at
	radius = size
	color = tint
	edge = rim
	if outline.is_empty():
		var tips := [Vector2(0, -1), Vector2(0.72, 0), Vector2(0, 1), Vector2(-0.72, 0)]
		var bends := [Vector2(0.16, -0.16), Vector2(0.16, 0.16), Vector2(-0.16, 0.16), Vector2(-0.16, -0.16)]
		for i in 4:
			outline.append_array(ComicMath.quadratic(tips[i], bends[i], tips[(i + 1) % 4], 8))


func paint(progress: float, seconds: float) -> void:
	var size := radius * pow(sin(progress * PI), 0.6)
	if size < 0.4:
		return
	var path := Transform2D(sin(seconds * 3.0) * 0.18, Vector2(size, size), 0.0, centre) * outline
	pen.star(centre, path, color)
	pen.stroke(path, 1.6, edge)

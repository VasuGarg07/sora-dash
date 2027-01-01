extends ComicEffect

const MINI_STARS := [Vector3(-36, -54, 9.5), Vector3(-98, 52, 10.5)]

var centre: Vector2
var radius: float


func _init(at: Vector2, size: float, seconds: float) -> void:
	super(seconds)
	centre = at
	radius = size


func cross(size: float, tall: float, wide: float, diagonal: float, waist: float) -> PackedVector2Array:
	var path := PackedVector2Array()
	for side: Vector2 in [Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1), Vector2(-1, -1)]:
		var corner := [Vector2(0, tall), Vector2(waist, waist), Vector2(diagonal, diagonal), Vector2(waist * 1.15, waist * 0.45), Vector2(wide, 0)]
		if side.x * side.y > 0.0:
			corner.reverse()
		for i in 4:
			path.append(centre + corner[i] * side * size)
	return path


func fill_cross(path: PackedVector2Array, color: Color) -> void:
	for i in 8:
		var tip := path[i * 2]
		var left := path[i * 2 - 1]
		var right := path[i * 2 + 1]
		pen.flat(centre, left, right, right, color)
		pen.star((tip + left + right) / 3.0, [centre, left, tip, right], color)


func paint(progress: float, seconds: float) -> void:
	var grow := ComicMath.ease_back(ComicMath.unit(seconds / 0.06)) * (1.0 - ComicMath.ease_in(ComicMath.unit((progress - 0.54) / 0.46)))
	if grow < 0.08:
		return
	var size := radius * grow
	var outer := cross(size, 1.12, 0.90, 0.46, 0.16)
	pen.stroke(outer, 3.0 * grow, ComicMath.INK, 10.0)
	fill_cross(outer, ComicMath.ACCENT)
	fill_cross(cross(size, 0.68, 0.54, 0.24, 0.09), ComicMath.FILL)
	for mini: Vector3 in MINI_STARS:
		var at := centre + Vector2(mini.x, mini.y) * (0.88 + 0.24 * ComicMath.ease_out(progress))
		var path := PackedVector2Array()
		for i in 10:
			path.append(at + Vector2.from_angle(-PI / 2 + i * TAU / 10) * mini.z * grow * (0.44 if i % 2 else 1.0))
		pen.star(at, path, ComicMath.ACCENT)
		pen.stroke(path, 2.0 * grow, ComicMath.INK, 10.0)

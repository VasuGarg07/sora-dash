extends ComicEffect

const FOCAL := 200.0

var centre: Vector2
var pieces: Array[ComicCube] = []


func _init(at: Vector2, count: int, size: float, speed: float, seconds := 0.88) -> void:
	centre = at
	for i in count:
		pieces.append(ComicCube.new(i, count, size, speed, seconds))
	super(seconds * 1.08)


func paint(_progress: float, seconds: float) -> void:
	for piece in pieces:
		if seconds < piece.life:
			paint_piece(piece, seconds)


func paint_piece(piece: ComicCube, seconds: float) -> void:
	var k := seconds / piece.life
	var pop := ComicMath.ease_back(ComicMath.unit(seconds / 0.10)) * (1.0 - ComicMath.ease_in(ComicMath.unit((k - 0.62) / 0.38)))
	if pop < 0.08:
		return
	piece.turn(floori(seconds * 16.0))
	var eased := ComicMath.ease_out(k)
	var lift := piece.rise * eased
	var room := FOCAL - lift
	var at := centre + (piece.start + piece.velocity * eased * piece.life * 0.62) * (0.72 + 0.28 * FOCAL / maxf(70.0, room))
	at.y += 380.0 * seconds * seconds * 0.44
	var size := piece.size * pop * 0.56
	var width := maxf(1.25, 2.1 * minf(1.0, pop)) * clampf(FOCAL / maxf(60.0, room), 0.72, 1.48)
	var flat_points := PackedVector2Array()
	for corner in piece.corners:
		flat_points.append(at + Vector2(corner.x, corner.y) * (size * FOCAL / maxf(46.0, room - corner.z * size)))
	var shown := PackedInt32Array()
	var glows := PackedFloat32Array()
	var brightest := -2.0
	var darkest := 2.0
	for face in piece.normals.size():
		if piece.normals[face].dot(piece.view) * room > size * piece.depths[face]:
			shown.append(face)
			glows.append(piece.normals[face].dot(piece.light))
			brightest = maxf(brightest, glows[-1])
			darkest = minf(darkest, glows[-1])
	for i in shown.size():
		var path := PackedVector2Array()
		for index: int in piece.faces[shown[i]]:
			path.append(flat_points[index])
		pen.flat(path[0], path[1], path[-1], path[2], piece.shade(glows[i], brightest, darkest, shown.size()))
		pen.stroke(path, width, ComicMath.INK)

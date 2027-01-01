class_name ComicPen

const MARGIN := 1.0
const HALFTONE_SHIFT := 1000.0

static var order := PackedInt32Array()

var points := PackedVector2Array()
var colors := PackedColorArray()
var uvs := PackedVector2Array()


func flush(item: RID) -> void:
	@warning_ignore("integer_division")
	var quads := points.size() / 4
	if quads == 0:
		return
	@warning_ignore("integer_division")
	for i in range(order.size() / 6, quads):
		order.append_array([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3])
	RenderingServer.canvas_item_add_triangle_array(item, order.slice(0, quads * 6), points, colors, uvs)
	points = PackedVector2Array()
	colors = PackedColorArray()
	uvs = PackedVector2Array()


func quad(a: Vector2, b: Vector2, c: Vector2, d: Vector2, ua: Vector2, ub: Vector2, uc: Vector2, ud: Vector2, color: Color) -> void:
	points.append(a)
	points.append(b)
	points.append(c)
	points.append(d)
	uvs.append(ua)
	uvs.append(ub)
	uvs.append(uc)
	uvs.append(ud)
	colors.append(color)
	colors.append(color)
	colors.append(color)
	colors.append(color)


func flat(a: Vector2, b: Vector2, c: Vector2, d: Vector2, color: Color) -> void:
	var solid := Vector2(0, 999)
	quad(a, b, c, d, solid, solid, solid, solid, color)


func polygon(path: PackedVector2Array, color: Color) -> void:
	var corners := Geometry2D.triangulate_polygon(path)
	for i in range(0, corners.size(), 3):
		flat(path[corners[i]], path[corners[i + 1]], path[corners[i + 2]], path[corners[i + 2]], color)


func needle(from: Vector2, to: Vector2, half_from: float, half_to: float, color: Color) -> void:
	var side := (to - from).normalized().orthogonal()
	var near := half_from + MARGIN
	var far := half_to + MARGIN
	quad(from + side * near, from - side * near, to + side * far, to - side * far,
		Vector2(near, half_from), Vector2(-near, half_from), Vector2(far, half_to), Vector2(-far, half_to), color)


func line(from: Vector2, to: Vector2, width: float, color: Color) -> void:
	var half := width * 0.5
	needle(from, to, half, half, color)
	var reach := (to - from).normalized() * (half + MARGIN)
	var side := reach.orthogonal()
	var rim := Vector2(half + MARGIN, half)
	quad(to, to + side, to - side, to + reach, Vector2(0, half), rim, rim, rim, color)
	quad(from, from + side, from - side, from - reach, Vector2(0, half), rim, rim, rim, color)


func ribbon(centres: PackedVector2Array, sides: PackedVector2Array, halves: PackedFloat32Array, thin: float, shift: Vector2, color: Color) -> void:
	for i in centres.size() - 1:
		var near := halves[i] * thin
		var far := halves[i + 1] * thin
		var a := centres[i] + shift
		var b := centres[i + 1] + shift
		var out_a := sides[i] * (near + MARGIN)
		var out_b := sides[i + 1] * (far + MARGIN)
		quad(a + out_a, a - out_a, b + out_b, b - out_b,
			Vector2(near + MARGIN, near), Vector2(-near - MARGIN, near), Vector2(far + MARGIN, far), Vector2(-far - MARGIN, far), color)


func star(centre: Vector2, path: PackedVector2Array, color: Color) -> void:
	var count := path.size()
	var side_in := (path[0] - path[count - 1]).normalized().orthogonal()
	var corners := PackedVector2Array()
	var sides := PackedVector2Array()
	for i in count:
		var side_out := (path[(i + 1) % count] - path[i]).normalized().orthogonal()
		corners.append(path[i] + (side_in + side_out) / maxf(0.02, 1.0 + side_in.dot(side_out)) * MARGIN)
		sides.append(side_out)
		side_in = side_out
	for i in count:
		var depth := sides[i].dot(path[i] - centre)
		var next := corners[(i + 1) % count]
		var rim := Vector2(depth + MARGIN, depth)
		quad(centre, corners[i], next, next, Vector2(0, depth), rim, rim, rim, color)


func halftone(path: PackedVector2Array, gap: float, floor_y: float, rows: float, tone: Color) -> void:
	var count := path.size()
	var color := Color(tone, rows / 32.0)
	var middle := Vector2(0, floor_y / gap - HALFTONE_SHIFT)
	for i in count:
		var a := path[i]
		var b := path[(i + 1) % count]
		var ub := Vector2(b.x / gap, (floor_y - b.y) / gap - HALFTONE_SHIFT)
		quad(Vector2.ZERO, a, b, b, middle, Vector2(a.x / gap, (floor_y - a.y) / gap - HALFTONE_SHIFT), ub, ub, color)


func stroke(path: PackedVector2Array, width: float, color: Color, miter_limit := 0.0) -> void:
	var count := path.size()
	var half := width * 0.5
	var reach := half + MARGIN
	var axis := Vector2(0, half)
	var rim := Vector2(reach, half)
	var other_rim := Vector2(-reach, half)
	var shared_limit := miter_limit if miter_limit > 0.0 else 1.5
	var gap_in := path[0] - path[count - 1]
	var size_in := gap_in.length()
	var side_in := gap_in.orthogonal() / size_in
	var first_left: Vector2
	var first_right: Vector2
	var last_left: Vector2
	var last_right: Vector2
	for i in count:
		var here := path[i]
		var gap_out := (path[i + 1] if i + 1 < count else path[0]) - here
		var size_out := gap_out.length()
		var side_out := gap_out.orthogonal() / size_out
		var along := maxf(0.0001, 1.0 + side_in.dot(side_out))
		var ratio := sqrt(2.0 / along)
		var middle := side_in + side_out
		var offset_in: Vector2
		var offset_out: Vector2
		if ratio <= shared_limit and reach * reach * (ratio * ratio - 1.0) <= minf(size_in * size_in, size_out * size_out):
			offset_in = middle * (reach / along)
			offset_out = offset_in
		else:
			var outer := reach if side_in.cross(side_out) > 0.0 else -reach
			offset_in = side_in * reach
			offset_out = side_out * reach
			var tip := middle * (outer * 0.5)
			if miter_limit == 0.0:
				tip = middle.normalized() * outer
			elif ratio <= miter_limit:
				tip = middle * (outer / along)
			quad(here, here + side_in * outer, here + side_out * outer, here + tip, axis, rim, rim, rim, color)
		if i == 0:
			first_left = here + offset_in
			first_right = here - offset_in
		else:
			quad(last_left, last_right, here + offset_in, here - offset_in, rim, other_rim, rim, other_rim, color)
		last_left = here + offset_out
		last_right = here - offset_out
		size_in = size_out
		side_in = side_out
	quad(last_left, last_right, first_left, first_right, rim, other_rim, rim, other_rim, color)

class_name PetalShapes

const MAPLE: Array[Vector2] = [
	Vector2(0.004, -0.14), Vector2(0.006, -0.05), Vector2(0.045, -0.07), Vector2(0.038, -0.045),
	Vector2(0.095, -0.036), Vector2(0.056, -0.008), Vector2(0.112, 0.042), Vector2(0.056, 0.032),
	Vector2(0.066, 0.084), Vector2(0.026, 0.054), Vector2(0, 0.13),
]


static func petal() -> ArrayMesh:
	var outline: PackedVector2Array = []
	for i in 8:
		outline.append(Vector2(0, -0.085).bezier_interpolate(Vector2(0.075, -0.05), Vector2(0.075, 0.05), Vector2(0.022, 0.085), i / 7.0))
	outline.append(Vector2(0, 0.062))
	for i in 7:
		outline.append(Vector2(-0.022, 0.085).bezier_interpolate(Vector2(-0.075, 0.05), Vector2(-0.075, -0.05), Vector2(0, -0.085), i / 7.0))
	return _curled(outline, 7, 1)


static func leaf() -> ArrayMesh:
	var outline := PackedVector2Array(MAPLE)
	for i in range(MAPLE.size() - 2, -1, -1):
		outline.append(MAPLE[i] * Vector2(-1, 1))
	return _curled(outline, 3.5, 0.85)


static func flake() -> SphereMesh:
	var ball := SphereMesh.new()
	ball.radius = 0.024
	ball.height = 0.048
	ball.radial_segments = 8
	ball.rings = 4
	return ball


static func _curled(outline: PackedVector2Array, curl: float, size: float) -> ArrayMesh:
	var points: PackedVector3Array = []
	for point in outline:
		points.append(Vector3(point.x, point.y, point.x * point.x * curl) * size)
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = points
	arrays[Mesh.ARRAY_INDEX] = Geometry2D.triangulate_polygon(outline)
	var shape := ArrayMesh.new()
	shape.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return shape

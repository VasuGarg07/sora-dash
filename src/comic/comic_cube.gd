class_name ComicCube

const CUBE := [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]
const CUBE_FACES := [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [2, 6, 7, 3], [0, 3, 7, 4], [1, 5, 6, 2]]
const FRUSTUM := [[-0.64, -0.82, -0.64], [0.64, -0.82, -0.64], [0.64, -0.82, 0.64], [-0.64, -0.82, 0.64], [-1.04, 0.92, -1.04], [1.04, 0.92, -1.04], [1.04, 0.92, 1.04], [-1.04, 0.92, 1.04]]
const FRUSTUM_FACES := [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]
const PYRAMID := [[0.06, -1.25, 0.04], [-0.98, 0.72, -0.92], [0.96, 0.72, -0.92], [0.96, 0.72, 0.94], [-0.98, 0.72, 0.94]]
const PYRAMID_FACES := [[1, 4, 3, 2], [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1]]
const SHAPES := [
	[CUBE, CUBE_FACES, Vector3(1, 1, 1)],
	[CUBE, CUBE_FACES, Vector3(1.38, 0.76, 0.86)],
	[CUBE, CUBE_FACES, Vector3(0.76, 1.35, 0.88)],
	[FRUSTUM, FRUSTUM_FACES, Vector3(1.05, 0.96, 1.02)],
	[PYRAMID, PYRAMID_FACES, Vector3(0.95, 1.15, 0.92)],
]
const LIGHT := Vector3(-0.52, -0.68, 0.52)

var life: float
var size: float
var start: Vector2
var velocity: Vector2
var rise: float
var faces: Array
var corners: PackedVector3Array
var depths := PackedFloat32Array()
var light: Vector3
var view: Vector3
var rest_corners := PackedVector3Array()
var normals := PackedVector3Array()
var angles: Vector3
var spins: Vector3
var pink: bool
var last_step := -1


static func oblique() -> float:
	var side := 1.0 if ComicMath.chance() < 0.5 else -1.0
	var tilt := side * ComicMath.between(0.45, 1.05)
	return tilt if ComicMath.chance() < 0.5 else tilt + PI


func _init(i: int, count: int, base_size: float, base_speed: float, base_life: float) -> void:
	var angle := TAU * i / count + ComicMath.between(-0.24, 0.24)
	var tier: int = [0, 1, 1, 2][i % 4]
	size = base_size * (ComicMath.between(1.18, 1.56) if tier == 0 else (ComicMath.between(0.76, 1.08) if tier == 1 else ComicMath.between(0.46, 0.72)))
	var speed := base_speed * (ComicMath.between(0.75, 1.12) if tier == 0 else (ComicMath.between(1.05, 1.48) if tier == 2 else ComicMath.between(0.58, 1.12)))
	rise = ComicMath.between(55, 92) if tier == 0 else (ComicMath.between(-10, 42) if tier == 1 else ComicMath.between(-25, 25))
	start = Vector2(cos(angle) * ComicMath.between(8, 32), sin(angle) * ComicMath.between(8, 32))
	velocity = Vector2.from_angle(angle) * speed
	angles = Vector3(oblique(), oblique(), ComicMath.between(0, TAU))
	spins = Vector3(ComicMath.between(-5.8, 5.8), ComicMath.between(-5.8, 5.8), ComicMath.between(-4.6, 4.6))
	life = base_life * (ComicMath.between(0.88, 1.08) if tier == 0 else ComicMath.between(0.72, 1.0))
	pink = i % 8 == 7
	build(SHAPES[i % 4] if tier == 0 else (SHAPES[4] if tier == 2 else SHAPES[i % 5]))


func build(shape: Array) -> void:
	for corner: Array in shape[0]:
		rest_corners.append(Vector3(corner[0], corner[1], corner[2]) * shape[2])
	faces = shape[1]
	for face: Array in faces:
		var a := rest_corners[face[0]]
		var normal := (rest_corners[face[1]] - a).cross(rest_corners[face[2]] - a).normalized()
		if normal.dot(a) < 0.0:
			normal = -normal
		normals.append(normal)
		depths.append(normal.dot(a))


func turn(step: int) -> void:
	if step == last_step:
		return
	last_step = step
	var now := angles + spins * (step / 16.0)
	var basis := Basis(Vector3.BACK, now.z) * Basis(Vector3.UP, now.y) * Basis(Vector3.RIGHT, now.x)
	corners = Transform3D(basis, Vector3.ZERO) * rest_corners
	light = LIGHT * basis
	view = Vector3.BACK * basis


func shade(glow: float, brightest: float, darkest: float, count: int) -> Color:
	if pink:
		return ComicMath.FILL if glow == brightest else ComicMath.ACCENT
	if count == 1:
		return ComicMath.FILL if glow > 0.15 else ComicMath.SHADE
	if glow == brightest:
		return ComicMath.FILL if glow > (0.05 if count == 2 else -0.1) else ComicMath.SHADE
	if glow == darkest:
		return ComicMath.SHADE_DEEP if count > 2 or glow < -0.15 or brightest <= 0.05 else ComicMath.SHADE
	return ComicMath.FILL if glow > 0.36 else (ComicMath.SHADE_DEEP if glow < -0.25 else ComicMath.SHADE)

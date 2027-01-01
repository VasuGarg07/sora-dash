extends ComicEffect

const ANGLE := -0.78
const SLASHES := [Vector3(-16, 1.55, 4.5), Vector3(0, 1.75, 6.2), Vector3(14, 1.38, 3.4), Vector3(-12, 1.48, 4.2), Vector3(6, 1.65, 5.5), Vector3(18, 1.25, 2.8)]

var centre: Vector2
var radius: float
var rim := PackedVector2Array()


func _init(at: Vector2, size: float, seconds: float) -> void:
	super(seconds)
	centre = at
	radius = size
	for i in 24:
		var angle := TAU * i / 24
		if i % 2 == 0:
			angle += ComicMath.between(-0.06, 0.06)
		rim.append(Vector2.from_angle(angle) * Vector2(1.15, 0.86) * (ComicMath.between(0.32, 0.46) if i % 2 else ComicMath.between(0.82, 1.24)))


func paint(progress: float, _seconds: float) -> void:
	var leave := ComicMath.ease_in(ComicMath.unit((progress - 0.38) / 0.62))
	var size := radius * ComicMath.ease_back(ComicMath.unit(progress / 0.24)) * (1.0 - leave * 0.92)
	if size < 4.0:
		return
	var path := PackedVector2Array()
	for i in 24:
		path.append(centre + rim[i] * size * (1.0 + leave * 0.85 if i % 2 else 1.0))
	pen.star(centre, path, ComicMath.ACCENT)
	for i in SLASHES.size():
		var slash: Vector3 = SLASHES[i]
		var way := Vector2.from_angle(ANGLE if i < 3 else ANGLE + PI)
		var near := size * (0.28 + 0.85 * leave)
		var far := size * slash.y * (0.65 + 0.45 * ComicMath.ease_out(progress))
		if far - near < 6.0:
			continue
		var half := slash.z * (1.0 - leave * 0.85) * 0.5
		var base := centre + Vector2(-way.y, way.x) * slash.x
		var middle := base + way * lerpf(near, far, 0.35)
		pen.needle(base + way * near, middle, 0.0, half, ComicMath.INK)
		pen.needle(middle, base + way * far, half, 0.0, ComicMath.INK)

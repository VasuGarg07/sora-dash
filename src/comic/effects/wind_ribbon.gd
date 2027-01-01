extends ComicEffect

const STEPS := 26

var length: float
var curl: float
var thick: float


func _init(at: Vector2, reach: float, angle: float, bend: float, width: float, seconds := 0.48) -> void:
	super(seconds)
	position = at
	rotation = angle
	length = reach
	curl = bend
	thick = width


func paint(progress: float, _seconds: float) -> void:
	var head := ComicMath.ease_out(ComicMath.unit(progress / 0.46))
	var tail := ComicMath.ease_in(ComicMath.unit((progress - 0.18) / 0.82))
	if head - tail < 0.02:
		return
	var centres := PackedVector2Array()
	var halves := PackedFloat32Array()
	for i in STEPS + 1:
		var u := lerpf(tail, head, float(i) / STEPS)
		var hook := (u - 0.72) / 0.28 if u > 0.72 else 0.0
		centres.append(Vector2((u - 0.45) * length, (sin(u * PI * 1.45) * 20.0 - hook * hook * 26.0) * curl))
		halves.append(pow(maxf(0.0, sin(PI * i / STEPS)), 0.65) * thick * (1.0 - tail * 0.4))
	var sides := PackedVector2Array()
	var path := PackedVector2Array()
	for i in STEPS + 1:
		sides.append(-(centres[mini(STEPS, i + 1)] - centres[maxi(0, i - 1)]).normalized().orthogonal())
		path.append(centres[i] + sides[i] * halves[i])
	for i in range(STEPS - 1, 0, -1):
		path.append(centres[i] - sides[i] * halves[i])
	pen.ribbon(centres, sides, halves, 1.0, Vector2.ZERO, ComicMath.SHADE)
	pen.ribbon(centres, sides, halves, 0.45, Vector2(0, -thick * 0.22), ComicMath.FILL)
	pen.stroke(path, 2.0, ComicMath.INK)

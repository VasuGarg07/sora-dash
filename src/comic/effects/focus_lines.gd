extends ComicEffect

var centre: Vector2
var hole: Vector2
var outer: float
var count: int
var last_step := -1
var angles := PackedFloat32Array()
var inner_scales := PackedFloat32Array()
var widths := PackedFloat32Array()
var tints := PackedColorArray()


func _init(at: Vector2, hole_size: Vector2, outer_radius: float, amount: int, seconds: float) -> void:
	super(seconds)
	centre = at
	hole = hole_size
	outer = outer_radius
	count = amount
	scatter()


func scatter() -> void:
	angles.clear()
	inner_scales.clear()
	widths.clear()
	tints.clear()
	for i in count:
		angles.append(TAU * i / count + ComicMath.between(-0.04, 0.04))
		inner_scales.append(ComicMath.between(0.88, 1.24))
		widths.append(ComicMath.between(0.008, 0.026))
		var heavy := ComicMath.chance() < 0.48
		var pink := ComicMath.chance() < 0.08
		tints.append(ComicMath.ACCENT if pink else (ComicMath.INK if heavy else ComicMath.LINE))


func paint(progress: float, seconds: float) -> void:
	var step := floori(seconds * 12.0)
	if step != last_step:
		last_step = step
		scatter()
	var enter := ComicMath.ease_out(ComicMath.unit(progress / 0.22))
	var leave := ComicMath.ease_in(ComicMath.unit((progress - 0.42) / 0.58))
	var far := outer * (1.0 + leave * 0.25)
	for i in count:
		var way := Vector2.from_angle(angles[i])
		var rest := (hole * way).length() * inner_scales[i]
		var near := lerpf(outer * 0.85, rest, enter) + (outer - rest) * leave
		if far - near >= 4.0:
			pen.needle(centre + way * near, centre + way * far, 0.0, far * widths[i] * (1.0 - leave * 0.7), tints[i])

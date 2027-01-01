extends ComicEffect

const SPIKES := 16

var centre: Vector2
var rim := PackedVector2Array()


func _init(at: Vector2, radius: float, seconds: float) -> void:
	super(seconds)
	centre = at
	for i in SPIKES * 2:
		var angle := TAU * i / (SPIKES * 2)
		if i % 2 == 0:
			angle += ComicMath.between(-0.04, 0.04)
		var reach := ComicMath.between(0.42, 0.54) if i % 2 else ComicMath.between(0.84, 1.18)
		rim.append(Vector2.from_angle(angle) * Vector2(1, 0.82) * radius * reach)


func paint(progress: float, seconds: float) -> void:
	var grow := ComicMath.ease_back(ComicMath.unit(seconds / 0.07)) * (1.0 - ComicMath.ease_in(ComicMath.unit((progress - 0.52) / 0.48)))
	if grow < 0.08:
		return
	for i in SPIKES:
		var left := centre + rim[i * 2 - 1] * grow
		var tip := centre + rim[i * 2] * grow
		var right := centre + rim[i * 2 + 1] * grow
		pen.flat(centre, left, right, tip, ComicMath.SHADE if i % 2 else ComicMath.ACCENT)
		pen.stroke([centre, left, tip, right], 2.6 * minf(1.0, grow + 0.2), ComicMath.INK, 10.0)

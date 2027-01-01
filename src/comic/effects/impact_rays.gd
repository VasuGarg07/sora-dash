extends ComicEffect

const WEDGES := [Vector3(-2.42, 0.085, 1.06), Vector3(-0.72, 0.095, 1.14), Vector3(0.68, 0.090, 1.10), Vector3(2.36, 0.082, 1.02), Vector3(1.62, 0.068, 0.96)]
const SPIKES := 22

var centre: Vector2
var inner: float
var outer: float
var spikes: Array[Vector4] = []


func _init(at: Vector2, inner_radius: float, outer_radius: float, seconds := 0.44) -> void:
	super(seconds)
	centre = at
	inner = inner_radius
	outer = outer_radius
	for i in SPIKES:
		spikes.append(Vector4(TAU * i / SPIKES + ComicMath.between(-0.07, 0.07), inner * ComicMath.between(0.84, 1.10), outer * ComicMath.between(0.86, 1.28), ComicMath.between(0.012, 0.034)))


func paint(progress: float, _seconds: float) -> void:
	var enter := ComicMath.ease_out(ComicMath.unit(progress / 0.22))
	var leave := ComicMath.ease_in(ComicMath.unit((progress - 0.34) / 0.66))
	if leave > 0.96:
		return
	for wedge: Vector3 in WEDGES:
		var near := inner * (0.76 + 0.65 * leave)
		var far := outer * wedge.z * (0.42 + 0.68 * enter)
		if far - near < 12.0:
			continue
		var half := wedge.y * (1.0 - leave * 0.82)
		var a := centre + Vector2.from_angle(wedge.x - half) * near
		var tip := centre + Vector2.from_angle(wedge.x) * far
		var b := centre + Vector2.from_angle(wedge.x + half) * near
		pen.flat(a, tip, b, b, ComicMath.FILL)
		pen.stroke([a, tip, b], 1.65 * (1.0 - leave * 0.6), ComicMath.INK)
	for i in SPIKES:
		var spike := spikes[i]
		var near := lerpf(spike.y, spike.z, leave * 0.85)
		var far := lerpf(spike.y, spike.z, enter)
		if far - near >= 6.0:
			var way := Vector2.from_angle(spike.x)
			pen.needle(centre + way * near, centre + way * far, near * sin(spike.w * (1.0 - leave * 0.75)), 0.0, ComicMath.INK if i % 3 else ComicMath.ACCENT)

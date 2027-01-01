extends ComicEffect

const LOBES := [
	Vector3(-0.92, 0.04, 18), Vector3(-1.06, -0.14, 14), Vector3(-0.78, 0.26, 14),
	Vector3(0.78, 0.14, 19), Vector3(1.02, 0.02, 16), Vector3(0.94, 0.34, 14), Vector3(0.56, 0.36, 13),
]
const EDGE := 0.7
const LOBE_SHADER := preload("res://src/comic/lobes.gdshader")

var half: float
var tails: Array[PackedVector2Array] = []
var lights: Array[Array] = []
var cloud := Node2D.new()


func _init(at: Vector2, half_width: float, seconds: float) -> void:
	super(seconds)
	position = at
	half = half_width
	add_tail([Vector2(-1.02, -4), Vector2(-1.15, 36), Vector2(-0.10, 48), Vector2(0.28, 34), Vector2(-0.34, 34), Vector2(-0.74, 10)])
	add_tail([Vector2(0.98, 8), Vector2(0.92, 44), Vector2(0.14, 48), Vector2(-0.18, 38), Vector2(0.42, 34), Vector2(0.68, 12)])
	var paint_material := ShaderMaterial.new()
	paint_material.shader = LOBE_SHADER
	cloud.material = paint_material
	cloud.draw.connect(func() -> void: cloud.draw_rect(Rect2(-half * 1.1 - 40, -50, half * 2.2 + 80, 100), Color.WHITE))
	add_child(cloud)


func add_tail(knots: Array) -> void:
	var at := PackedVector2Array()
	for knot: Vector2 in knots:
		at.append(Vector2(knot.x * half, knot.y))
	var path := PackedVector2Array()
	for i in 20:
		path.append(at[0].bezier_interpolate(at[1], at[2], at[3], i / 20.0))
	path.append_array(ComicMath.quadratic(at[3], at[4], at[5], 14))
	path.append(at[5])
	tails.append(path)
	lights.append(Geometry2D.intersect_polygons(path, Transform2D(0, Vector2(-1.96, -2.8)) * path))


func advance(dt: float) -> bool:
	if time == 0.0:
		queue_redraw()
	time += dt
	var progress := time / life
	var grow := ComicMath.ease_back(ComicMath.unit(time / 0.10)) * (1.0 - ComicMath.ease_in(ComicMath.unit((progress - 0.58) / 0.42)))
	visible = grow >= 0.08
	var spread := 0.86 + 0.16 * ComicMath.ease_out(ComicMath.unit(progress / 0.24))
	var circles := PackedVector3Array()
	for lobe: Vector3 in LOBES:
		circles.append(Vector3(lobe.x * half * spread, lobe.y * 36.0, lobe.z * grow))
	cloud.material.set_shader_parameter(&"circles", circles)
	cloud.material.set_shader_parameter(&"outline", 1.9 * minf(1.0, grow + 0.2))
	return progress < 1.0


func paint(_progress: float, _seconds: float) -> void:
	for i in tails.size():
		pen.stroke(tails[i], 2.8, ComicMath.INK)
		pen.polygon(tails[i], ComicMath.SHADE)
		pen.stroke(tails[i], EDGE, ComicMath.SHADE)
		for light: PackedVector2Array in lights[i]:
			pen.polygon(light, ComicMath.FILL)
			pen.stroke(light, EDGE, ComicMath.FILL)

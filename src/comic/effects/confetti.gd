extends Node2D

const COLORS := [Color("#ff9fc4"), Color("#ffd3e2"), Color("#ff3f5e"), Color("#ffc62e"), Color("#ffffff")]
const PER_SIDE := 90
const SPREAD := deg_to_rad(70)
const SPEED := 58.0
const SHADER := preload("res://src/comic/confetti.gdshader")

var tick := 0.0
var screen: Vector2
var motion := PackedVector4Array()
var look := PackedVector2Array()


func _init(screen_size: Vector2) -> void:
	screen = screen_size
	for side in 2:
		for i in PER_SIDE:
			throw(deg_to_rad(120 if side else 60))
	var paint := ShaderMaterial.new()
	paint.shader = SHADER
	paint.set_shader_parameter(&"motion", motion)
	paint.set_shader_parameter(&"look", look)
	material = paint


func throw(angle: float) -> void:
	var round_shape := floorf(ComicMath.chance() * 2.0)
	var wobble := ComicMath.chance() * 10.0
	var wobble_speed := minf(0.11, ComicMath.chance() * 0.1 + 0.05)
	var speed := SPEED * (0.5 + ComicMath.chance())
	var heading := -angle + (0.5 - ComicMath.chance()) * SPREAD
	var tilt := (ComicMath.chance() * 0.5 + 0.25) * PI
	ComicMath.chance()
	motion.append(Vector4(cos(heading) * speed, sin(heading) * speed, wobble, wobble_speed))
	look.append(Vector2(tilt, round_shape))


func _process(dt: float) -> void:
	tick += dt * 60.0
	material.set_shader_parameter(&"tick", tick)
	if tick > 200.0:
		queue_free()


func _draw() -> void:
	var points := PackedVector2Array()
	var uvs := PackedVector2Array()
	var colors := PackedColorArray()
	var order := PackedInt32Array()
	for i in motion.size():
		for corner in 4:
			points.append(Vector2(0.0 if i < PER_SIDE else screen.x, screen.y * 0.75))
			uvs.append(Vector2(i, corner))
			colors.append(COLORS[(PER_SIDE - 1 - i % PER_SIDE) % COLORS.size()])
		order.append_array([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3])
	RenderingServer.canvas_item_set_custom_rect(get_canvas_item(), true, Rect2(Vector2.ZERO, screen))
	RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), order, points, colors, uvs)

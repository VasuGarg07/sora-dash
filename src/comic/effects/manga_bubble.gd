extends ComicEffect

const OUTLINE_INK := Color("#1d1330")
const TILT := -0.1

var size: float
var flip: float
var tone: Color
var reach: Vector2
var outline := PackedVector2Array()
var spring := ComicSpring.new(0.15, 560, 17)


func _init(kind: StringName, at: Vector2, letter_size: float, seconds: float, dots: Color, mirror: float, screen_width: float) -> void:
	super(seconds)
	size = letter_size
	flip = mirror
	tone = dots
	reach = Vector2(size * 2.45, size * 1.35)
	var room := minf(reach.x * 1.25, screen_width / 2.0)
	position = Vector2(clampf(at.x, room, screen_width - room), at.y)
	rotation = TILT
	scale = Vector2.ZERO
	call(kind)


static func jitter(amount: float) -> float:
	return 1.0 + (ComicMath.chance() - 0.5) * amount


func add(turn: float, distance: float) -> void:
	outline.append(Vector2.from_angle(turn * TAU) * distance * reach)


func burst() -> void:
	for i in 34:
		add(i / 34.0, 0.74 * jitter(0.08) if i % 2 else 1.08 * jitter(0.34))


func crack() -> void:
	for i in 22:
		var turn := (i + (ComicMath.chance() - 0.5) * 0.7) / 22.0
		add(turn, 0.7 * jitter(0.16) if i % 2 else 1.12 * jitter(0.6))


func speed() -> void:
	for i in 40:
		var behind := maxf(0.0, -cos(i / 40.0 * TAU))
		add(i / 40.0, 0.88 if i % 2 else 0.88 + behind * behind * 0.75 * jitter(0.7))


func cloud() -> void:
	for i in 72:
		add(i / 72.0, 0.84 + 0.13 * absf(sin(i / 72.0 * PI * 9.0)))


func advance(dt: float) -> bool:
	if time == 0.0:
		queue_redraw()
	time += dt
	var grow := spring.step(dt) * (1.0 - maxf(0.0, (time / life - 0.86) / 0.14))
	scale = Vector2(grow * flip, grow) if grow > 0.01 else Vector2.ZERO
	return time < life


func paint(_progress: float, _seconds: float) -> void:
	var gap := maxf(5.0, size * 0.17)
	var shadow := Vector2(size * 0.13 * flip, size * 0.16)
	pen.star(shadow, Transform2D(0, shadow) * outline, OUTLINE_INK)
	pen.halftone(outline, gap, reach.y * 1.2, reach.y * 1.5 / gap, tone)
	pen.stroke(outline, maxf(2.5, size * 0.085), OUTLINE_INK, 6.0)

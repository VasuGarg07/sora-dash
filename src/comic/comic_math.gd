class_name ComicMath

const FILL := Color("#ffffff")
const SHADE := Color("#b8b3ff")
const SHADE_DEEP := Color("#8f8df7")
const LINE := Color("#5a4fd8")
const ACCENT := Color("#ff5fa8")
const INK := Color("#1d1a4a")

static var seed_state := randi()


static func chance() -> float:
	seed_state = (seed_state + 0x6D2B79F5) & 0xFFFFFFFF
	var mixed := ((seed_state ^ (seed_state >> 15)) * (1 | seed_state)) & 0xFFFFFFFF
	mixed = ((mixed + (mixed ^ (mixed >> 7)) * (61 | mixed)) ^ mixed) & 0xFFFFFFFF
	return float(mixed ^ (mixed >> 14)) / 4294967296.0


static func between(low: float, high: float) -> float:
	return low + chance() * (high - low)


static func unit(value: float) -> float:
	return clampf(value, 0.0, 1.0)


static func ease_out(t: float) -> float:
	return 1.0 - (1.0 - t) * (1.0 - t) * (1.0 - t)


static func ease_in(t: float) -> float:
	return t * t * t


static func ease_back(t: float) -> float:
	var left := t - 1.0
	return 1.0 + left * left * (2.70158 * left + 1.70158)


static func quadratic(from: Vector2, bend: Vector2, to: Vector2, steps: int) -> PackedVector2Array:
	var points := PackedVector2Array()
	for i in steps:
		var t := float(i) / steps
		points.append(from.lerp(bend, t).lerp(bend.lerp(to, t), t))
	return points

class_name GameConfig

const LANE := 2.4
const ROAD_HALF := 3.9
const CHUNK := 24.0
const START_SPEED := 16.0
const MAX_SPEED := 34.0
const ACCELERATION := 0.18
const SLOW_MOTION := 0.6
const FEVER_SECONDS := 7.0
const FEVER_SPEED := 1.4
const NEAR_MISS_SCORE := 25
const SMASH_SCORE := 50
const COIN_SCORE := 10
const LONGEST_FRAME := 0.04


static func calm() -> bool:
	return DisplayServer.accessibility_should_reduce_animation() == 1


static func damp(from: float, to: float, rate: float, dt: float) -> float:
	return lerpf(from, to, 1.0 - exp(-rate * dt))


static func linear(hex: String) -> Color:
	return Color(hex).srgb_to_linear()


static func as_vector(color: Color) -> Vector3:
	return Vector3(color.r, color.g, color.b)

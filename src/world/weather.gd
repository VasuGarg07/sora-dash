class_name Weather
extends Node3D

const MOST := 400

var kinds := {
	"petals": {"shape": PetalShapes.petal(), "fall": 1.9, "drift": 0.7, "sway": 0.9, "lands": 1.6, "vary": 0.09, "count": 320},
	"leaves": {"shape": PetalShapes.leaf(), "fall": 2.1, "drift": 0.8, "sway": 1.5, "lands": 3.0, "vary": 0.38, "count": 260},
	"snow": {"shape": PetalShapes.flake(), "fall": 2.6, "drift": 0.5, "sway": 0.6, "lands": 0.8, "vary": 0.0, "count": 260},
}
var flakes := GPUParticles3D.new()
var falling := Falling.new()
var motion := ShaderMaterial.new()
var skin := ShaderMaterial.new()
var color := Color.WHITE
var count := 0
var time := 0.0
var kicked := 0
var kicked_at := Vector3.ZERO


func _ready() -> void:
	motion.shader = preload("petals_motion.gdshader")
	skin.shader = preload("petals.gdshader")
	flakes.process_material = motion
	flakes.material_override = skin
	flakes.draw_pass_1 = kinds.petals.shape
	flakes.amount = MOST
	flakes.lifetime = 1e6
	flakes.explosiveness = 1
	flakes.fixed_fps = 0
	flakes.interpolate = false
	flakes.local_coords = true
	flakes.visibility_aabb = ParticleCloud.FAR_BOX
	flakes.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(flakes)
	add_child(falling)


func set_weather(weather: Dictionary) -> void:
	var kind: String = weather.kind
	var amount: int = weather.get("count", 0)
	falling.set_rain((amount if amount else 800) / 800.0 if kind == "rain" else 0.0)
	falling.set_snow((amount if amount else 700) / 700.0 if kind == "snow" else 0.0)
	color = Color(weather.get("color", "#ffffff")).srgb_to_linear()
	count = 0
	if kinds.has(kind):
		var flake: Dictionary = kinds[kind]
		count = mini(MOST, flake.count if kind == "snow" or not amount else amount)
		flakes.draw_pass_1 = flake.shape
		for key: String in ["fall", "drift", "sway", "lands", "vary"]:
			motion.set_shader_parameter(key, flake[key])
	motion.set_shader_parameter(&"count", count)


func shade(sun_power: float) -> void:
	var tone := GameConfig.as_vector(color) * (0.45 + 0.55 * minf(1, sun_power / 1.7))
	skin.set_shader_parameter(&"tone", tone)
	falling.set_tone(tone)


func kick(at: Vector3, amount: int) -> void:
	kicked_at = at
	kicked += amount


func hold() -> void:
	motion.set_shader_parameter(&"step_time", 0.0)


func drift(dt: float, move: float, runner := Vector3(0, -99, 0)) -> void:
	falling.update(dt, move)
	time += dt
	motion.set_shader_parameter(&"step_time", dt)
	motion.set_shader_parameter(&"clock", time)
	motion.set_shader_parameter(&"move", move)
	motion.set_shader_parameter(&"runner", runner)
	motion.set_shader_parameter(&"kick_count", kicked)
	if kicked:
		motion.set_shader_parameter(&"kick_at", kicked_at)
		motion.set_shader_parameter(&"kick_first", randi() % maxi(1, count))
		motion.set_shader_parameter(&"kick_seed", randi() % 100000)
	kicked = 0

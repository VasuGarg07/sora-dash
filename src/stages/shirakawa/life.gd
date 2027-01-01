extends CityLife

const REACH := 62.0
const INSECTS := preload("res://src/stages/shirakawa/swarm.gdshader")
const Swarm := preload("res://src/stages/shirakawa/swarm.gd")
const BUTTERFLY_TONES: Array[String] = ["#ffffff", "#ffd83c", "#ff8a2c", "#6cb8ff", "#ff9cc8"]
const DRAGONFLY_TONES: Array[String] = ["#e0341c", "#f07a1c", "#2c9cc0"]
const EGRET_TONES: Array[String] = ["#ffffff"]

var time := 0.0
var butterflies: Swarm
var dragonflies: Swarm
var egrets: Swarm


func build(stage: Stage) -> void:
	butterflies = add_swarm(stage.life[0].mesh, 9, BUTTERFLY_TONES, Vector2(4.6, 8.5), Vector2(0.8, 1.8))
	dragonflies = add_swarm(stage.life[1].mesh, 10, DRAGONFLY_TONES, Vector2(4.4, 10.0), Vector2(1.4, 2.8))
	egrets = add_swarm(stage.life[2].mesh, 9, EGRET_TONES, Vector2.ZERO, Vector2.ZERO)


func add_swarm(mesh: Mesh, count: int, tones: Array[String], across: Vector2, high: Vector2) -> Swarm:
	var swarm := Swarm.new()
	swarm.gather(mesh, INSECTS, count, tones, across, high, REACH)
	add_child(swarm)
	return swarm


func update(dt: float, move: float, _runner: Vector3, weather: String, light: Daylight) -> void:
	time += dt
	share_light(light)
	var awake := 0.0 if weather == "rain" else 1.0 - smoothstep(0.5, 0.8, light.stars)
	for swarm: Swarm in [butterflies, dragonflies, egrets]:
		swarm.visible = awake > 0.02
	if awake <= 0.02:
		return
	flutter(move, awake)
	hover(move, awake)
	cross_sky(awake)


func share_light(light: Daylight) -> void:
	var shared := RenderingServer
	var glow := light.sun_power * lerpf(lerpf(0.12, 0.3, light.ahead), 0.2, light.stars)
	shared.global_shader_parameter_set(&"city_time", time)
	shared.global_shader_parameter_set(&"night_level", light.stars)
	shared.global_shader_parameter_set(&"day_level", 0.28 + 0.72 * minf(1.0, light.sun_power / 2.0))
	shared.global_shader_parameter_set(&"sun_glow", World.triple(light.sun) * glow)
	shared.global_shader_parameter_set(&"pollen_level", light.ahead * smoothstep(1.6, 2.6, light.sun_power))


func flutter(move: float, awake: float) -> void:
	for i in butterflies.count:
		var home := butterflies.carry(i, move)
		var t := time + butterflies.phases[i]
		var at := home + Vector3(sin(t * 0.9) * 0.9, sin(t * 2.3) * 0.35, cos(t * 0.7) * 0.9)
		var turn := Basis(Vector3.RIGHT, 0.35) * Basis(Vector3.UP, sin(t * 0.6) * 2.5)
		butterflies.place(i, at, turn, Vector3(0.55 + 0.45 * absf(cos(t * 13.0)), sin(t * 13.0) * 3.0, 1.0) * awake)
	butterflies.show_all()


func perch(n: float) -> float:
	return sin(n * 12.9) * 1.7


func hover(move: float, awake: float) -> void:
	for i in dragonflies.count:
		var home := dragonflies.carry(i, move)
		var t := time + dragonflies.phases[i]
		var leg := floorf(t * 0.7)
		var glide := smoothstep(0.35, 0.75, fmod(t * 0.7, 1.0))
		var across := lerpf(perch(leg), perch(leg + 1.0), glide)
		var along := lerpf(perch(leg + 5.0), perch(leg + 6.0), glide) * 1.4
		var turn := Basis(Vector3.UP, atan2(perch(leg) - perch(leg + 1.0), (perch(leg + 5.0) - perch(leg + 6.0)) * 1.4))
		dragonflies.place(i, home + Vector3(across, sin(t * 3.0) * 0.06 + across * 0.12, along), turn, Vector3(0.8, 0.8 * (1.0 + sin(t * 90.0) * 1.5), 0.8) * awake)
	dragonflies.show_all()


func cross_sky(awake: float) -> void:
	var flight := fmod(time * 0.035 + 0.35, 1.3)
	var turn := Basis(Vector3.UP, -PI / 2.0)
	for i in egrets.count:
		var row := i - 4.0
		var at := Vector3(-58.0 + flight * 116.0 - absf(row) * 1.7, 15.0 + sin(time * 0.5 + row) * 0.4, -62.0 + row * 2.4)
		egrets.place(i, at, turn, Vector3(1.3, 1.3 * (0.3 + sin((time + egrets.phases[i]) * 5.0) * 1.6), 1.3) * awake)
	egrets.show_all()

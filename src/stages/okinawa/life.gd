extends CityLife

const Sea := preload("sea.gd")
const Sparks := preload("sparks.gd")
const Gulls := preload("gulls.gd")
const Islands := preload("islands.gd")
const RANGE := 170.0

var sea := Sea.new()
var spray := Sparks.new(preload("spray.gdshader"), 170)
var motes := Sparks.new(preload("motes.gdshader"), 150)
var boats: Array[Node3D] = []
var time := 0.0
var gold := World.triple(Color("#ffc860").srgb_to_linear())
var firefly := World.triple(Color("#d8ff6a").srgb_to_linear())


func build(stage: Stage) -> void:
	for node: Dictionary in stage.life:
		if node.has("prefab"):
			var boat := (node.prefab as Prefab).spawn()
			boat.position = node.position
			boats.append(boat)
			add_child(boat)
		elif node.has("mesh"):
			add_child(Gulls.new(node.mesh, node.instances))
	for node: Node3D in [Islands.new(), sea, spray, motes]:
		add_child(node)


func update(dt: float, move: float, _runner: Vector3, weather: String, light: Daylight) -> void:
	time += dt
	var shared := RenderingServer
	shared.global_shader_parameter_set(&"city_time", time)
	shared.global_shader_parameter_set(&"day_level", 0.3 + 0.7 * minf(1.0, light.sun_power / 2.0))
	shared.global_shader_parameter_set(&"night_level", light.stars * maxf(0.0, 1.0 - light.sun_power / 1.6))
	shared.global_shader_parameter_set(&"rain_level", 1.0 if weather == "rain" else 0.0)
	sea.flow(move, light)
	spray.drift(move, World.triple(light.sun), 0.25 + 0.35 * minf(1.0, light.sun_power / 2.0))
	motes.drift(move, gold if light.sun_power > 1.4 else firefly, 0.0 if weather == "rain" else 0.95 * light.lamps)
	for i in boats.size():
		var boat := boats[i]
		boat.position.z += move + dt * (0.7 + i * 0.15)
		if boat.position.z > 12.0:
			boat.position.z -= RANGE
		boat.position.y = sin(time * 1.1 + i * 2) * 0.22
		boat.rotation = Vector3(sin(time * 1.3 + i) * 0.05, 0, sin(time * 0.9 + i * 3) * 0.09)

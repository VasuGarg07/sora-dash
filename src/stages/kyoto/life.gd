extends CityLife

const REACH := 56.0

var time := 0.0
var rain := 0.0
var travelled := 0.0
var lanterns: MultiMeshInstance3D
var fireflies: MultiMeshInstance3D


func build(stage: Stage) -> void:
	swarm(stage.life[0].mesh, "crow", 9, func(_i: int) -> Color: return Color())
	lanterns = swarm(stage.life[1].mesh, "sky_lantern", 34, func(_i: int) -> Color:
		return Color(randf_range(-55, 55), randf_range(0, 44), randf_range(-130, -65), randf_range(0.35, 0.8)))
	fireflies = swarm(QuadMesh.new(), "firefly", 90, func(i: int) -> Color:
		return Color((1.0 if i % 2 else -1.0) * randf_range(3.6, 9), randf_range(0.3, 3.2), randf_range(0, REACH)))


func swarm(mesh: Mesh, shader: String, count: int, place: Callable) -> MultiMeshInstance3D:
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.use_custom_data = true
	many.mesh = mesh
	many.instance_count = count
	for i in count:
		many.set_instance_transform(i, Transform3D.IDENTITY)
		many.set_instance_custom_data(i, place.call(i))
	var node := MultiMeshInstance3D.new()
	node.multimesh = many
	node.material_override = ShaderMaterial.new()
	node.material_override.shader = load("res://src/stages/kyoto/life/%s.gdshader" % shader)
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.custom_aabb = AABB(Vector3(-100, -5, -140), Vector3(200, 80, 150))
	add_child(node)
	return node


func update(dt: float, move: float, _runner: Vector3, weather: String, light: Daylight) -> void:
	var raining := weather == "rain"
	time = fmod(time + dt, 3600.0)
	rain = lerpf(float(raining), rain, exp(-3.0 * dt))
	travelled = fmod(travelled + move, REACH)
	RenderingServer.global_shader_parameter_set(&"city_time", time)
	RenderingServer.global_shader_parameter_set(&"rain_level", rain)
	RenderingServer.global_shader_parameter_set(&"day_level", 0.3 + 0.7 * minf(1.0, light.sun_power / 2.0))
	RenderingServer.global_shader_parameter_set(&"sun_glow", Vector3.ONE * light.sky_power)
	lanterns.visible = not raining and light.lamps > 0.55
	var glow := 0.0 if raining else smoothstep(0.35, 0.9, light.lamps)
	fireflies.visible = glow > 0.02
	var fly: ShaderMaterial = fireflies.material_override
	fly.set_shader_parameter(&"strength", glow)
	fly.set_shader_parameter(&"travelled", travelled)



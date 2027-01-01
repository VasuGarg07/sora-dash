extends CityLife

const LAMP := Color("#ffb06a")

var fox := preload("res://src/stages/hokkaido/fox.gd").new()
var cranes := preload("res://src/stages/hokkaido/cranes.gd").new()
var aurora := preload("res://src/stages/hokkaido/aurora.gd").new()
var flurries := preload("res://src/stages/hokkaido/flurries.gd").new()
var mountains := preload("res://src/stages/hokkaido/mountains.gd").new()
var lamp := LAMP.srgb_to_linear()
var time := 0.0


func build(stage: Stage) -> void:
	fox.build(stage.life[0])
	cranes.build(stage.life[1].mesh)
	for node: Node in [mountains, fox, cranes, aurora, flurries]:
		add_child(node)


func update(dt: float, move: float, runner: Vector3, weather: String, light: Daylight) -> void:
	time += dt
	var smoke := light.cloud_lit.lerp(lamp, light.lamps * 0.3) * 0.8
	RenderingServer.global_shader_parameter_set(&"city_time", time)
	RenderingServer.global_shader_parameter_set(&"smoke_tint", Vector3(smoke.r, smoke.g, smoke.b))
	fox.trot(time, dt, move)
	cranes.fly(time, light.sun_power)
	var clear_night := smoothstep(0.25, 0.95, light.stars) if weather == "clear" else 0.0
	World.dome.part_clouds(1.0 - clear_night)
	var shine := 0.5 * clear_night
	RenderingServer.global_shader_parameter_set(&"hemi_sky", World.triple(light.sky_light) * light.ambient_power / PI + Vector3(0.01, 0.075, 0.045) * shine)
	aurora.show_light(light.stars if weather == "clear" else 0.0)
	flurries.blow(dt, move, runner)

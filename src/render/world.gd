extends Node3D

const PIXEL_BUDGET := 2600000.0

var light := Daylight.new()
var mood := {}
var stage: Stage
var life: CityLife
var post := PostEffect.new()
var environment := Environment.new()
var sun := DirectionalLight3D.new()
var fill := DirectionalLight3D.new()
var dome: SkyDome
var sky_age := 0
var beyond := Beyond.new()


static func triple(color: Color) -> Vector3:
	return Vector3(color.r, color.g, color.b)


func _ready() -> void:
	dome = SkyDome.new()
	var sky := Sky.new()
	var panorama := ShaderMaterial.new()
	panorama.shader = load("res://src/render/sky/panorama.gdshader")
	panorama.set_shader_parameter("panorama", load("res://assets/sky/highway_bridge_sunset.hdr"))
	sky.sky_material = panorama
	environment.background_mode = Environment.BG_SKY
	environment.sky = sky
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	environment.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	environment.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	var holder := WorldEnvironment.new()
	holder.environment = environment
	holder.compositor = Compositor.new()
	holder.compositor.compositor_effects = [post]
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sun.directional_shadow_split_1 = 0.3
	sun.directional_shadow_max_distance = 80.0
	sun.directional_shadow_fade_start = 0.9
	sun.shadow_bias = 0.05
	sun.shadow_normal_bias = 1.0
	fill.basis = Basis.looking_at(-Vector3(-0.4, 0.9, 1.0))
	for lamp: DirectionalLight3D in [sun, fill]:
		lamp.sky_mode = DirectionalLight3D.SKY_MODE_LIGHT_ONLY
	for node: Node in [dome, holder, sun, fill, beyond]:
		add_child(node)
	get_viewport().size_changed.connect(sharpen)
	sharpen()


func sharpen() -> void:
	var size := get_viewport().get_visible_rect().size
	get_viewport().scaling_3d_scale = clampf(sqrt(PIXEL_BUDGET / (size.x * size.y)), 1.0, 2.0)


func warm_up() -> void:
	for i in 6:
		await get_tree().process_frame


func set_clock(time: float) -> void:
	light.time = time


func set_mood(next: Dictionary) -> void:
	mood = next


func set_stage(next: Stage) -> void:
	if stage == next:
		return
	stage = next
	light.phases = light.read(stage.sky)
	dome.dress(stage)
	beyond.dress(stage.id)
	if life:
		life.queue_free()
	life = null
	var path := "res://src/stages/%s/life.gd" % stage.id
	if ResourceLoader.exists(path):
		life = (load(path) as GDScript).new()
		add_child(life)
		life.build(stage)


func light_world(dt: float) -> void:
	light.tick(dt)
	light.apply(mood)
	dome.show_light(light, dt)
	beyond.scroll(post.travelled)
	post.pass_time(dt)
	post.set_grade(mood.get("grade", {}))
	post.lens = float(mood.get("lens", 0.0)) * light.lamps
	sun.light_color = light.sun.linear_to_srgb()
	sun.light_energy = light.sun_power * minf(1.0, 0.76 / light.way.y) / PI
	sun.basis = Basis.looking_at(-light.way)
	fill.light_color = light.sun.lerp(light.sky_light, 0.5).linear_to_srgb()
	fill.light_energy = light.sun_power * 0.4 * light.ahead / PI
	sky_age += 1
	environment.background_energy_multiplier = light.sky_power if sky_age > 4 else 1.0
	var shared := RenderingServer
	shared.global_shader_parameter_set(&"hemi_sky", triple(light.sky_light) * light.ambient_power / PI)
	shared.global_shader_parameter_set(&"hemi_ground", triple(light.ground_light) * light.ambient_power / PI)
	shared.global_shader_parameter_set(&"fog_tone", triple(light.fog))
	shared.global_shader_parameter_set(&"fog_reach", Vector2(mood.get("fogNear", 40.0), mood.get("fogFar", 150.0)))
	shared.global_shader_parameter_set(&"sky_level", light.sky_power)
	shared.global_shader_parameter_set(&"lamp_level", light.lamps)
	shared.global_shader_parameter_set(&"room_level", light.indoors)
	shared.global_shader_parameter_set(&"sun_way", light.way)
	shared.global_shader_parameter_set(&"sky_top", triple(light.sky_top))
	shared.global_shader_parameter_set(&"sky_low", triple(light.sky_low))
	shared.global_shader_parameter_set(&"cloud_lit", triple(light.cloud_lit))
	shared.global_shader_parameter_set(&"hill_tint", triple(light.tint))


func update_life(dt: float, move: float, runner: Vector3, weather: String, district := "") -> void:
	if life:
		life.district = district
		life.update(dt, move, runner, weather, light)


func set_mirror(half_width: float) -> void:
	post.half_width = half_width


func wet_road(goal: float, amount: float, travelled: float) -> void:
	post.wet += (goal - post.wet) * amount
	post.travelled = fmod(travelled, 4096.0)


func rain_on_road(level: float) -> void:
	post.rain = minf(1.0, level)


func update_speed(dt: float, amount: float, fever: bool) -> void:
	post.update_speed(dt, amount, fever)


func impact_kick() -> void:
	post.impact = 1.0

extends MeshInstance3D

var water := ShaderMaterial.new()
var travelled := 0.0


func _init() -> void:
	var sheet := PlaneMesh.new()
	sheet.size = Vector2.ONE
	sheet.subdivide_width = 89
	sheet.subdivide_depth = 169
	water.shader = preload("sea.gdshader")
	water.render_priority = -1
	sheet.material = water
	mesh = sheet
	custom_aabb = AABB(Vector3(5, -3, -205), Vector3(190, 6, 225))
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func flow(move: float, light: Daylight) -> void:
	travelled = fmod(travelled + move, 8192.0)
	var way := light.way
	water.set_shader_parameter(&"travelled", travelled)
	water.set_shader_parameter(&"daylight", minf(1.0, 0.14 + light.sun_power / 2.8))
	water.set_shader_parameter(&"sky_high", World.triple(light.sky_mid))
	water.set_shader_parameter(&"sky_near", World.triple(light.sky_low))
	water.set_shader_parameter(&"glow", World.triple(light.sun))
	water.set_shader_parameter(&"glitter_way", Vector3(way.x - way.z * 0.18, way.y * (1.0 + way.z * 0.62), way.z).normalized())

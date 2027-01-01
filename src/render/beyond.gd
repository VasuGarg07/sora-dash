class_name Beyond
extends MeshInstance3D

const LANDS := {
	"tokyo": { "low": Color("#6f7466"), "high": Color("#8a8f7c"), "rise": 2.0, "lumps": 0.6, "glitter": 0.0 },
	"hokkaido": { "low": Color("#a9bfe4"), "high": Color("#dfe9fa"), "rise": 7.5, "lumps": 0.5, "glitter": 1.0 },
	"kyoto": { "low": Color("#7d4a24"), "high": Color("#c8642a"), "rise": 8.0, "lumps": 2.6, "glitter": 0.0 },
}

var soil := ShaderMaterial.new()


func _init() -> void:
	var land := PlaneMesh.new()
	land.size = Vector2(560, 200)
	land.subdivide_width = 220
	land.subdivide_depth = 90
	mesh = land
	position = Vector3(0, 0, -96)
	soil.shader = load("res://src/render/beyond.gdshader")
	material_override = soil
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	custom_aabb = AABB(Vector3(-280, -5, -100), Vector3(560, 40, 200))


func dress(city: String) -> void:
	visible = LANDS.has(city)
	if not visible:
		return
	var look: Dictionary = LANDS[city]
	soil.set_shader_parameter(&"low", look.low)
	soil.set_shader_parameter(&"high", look.high)
	for key: String in ["rise", "lumps", "glitter"]:
		soil.set_shader_parameter(key, look[key])


func scroll(travelled: float) -> void:
	soil.set_shader_parameter(&"travelled", travelled)

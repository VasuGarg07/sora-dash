class_name Falling
extends Node3D

const WRAP := 44.0 * 26 * 23
const AIR_WRAP := 44.0 * 46
const AIR_SHARE := 0.25

var amount := 0.0
var time := 0.0
var travelled := 0.0
var drifted := 0.0
var speed := 0.0

@onready var streaks := _layer(1700, preload("rain_streaks.gdshader"))
@onready var splashes := _layer(420, preload("rain_splashes.gdshader"))
@onready var snow := _layer(2600, preload("snow.gdshader"))


func set_rain(level: float) -> void:
	amount = level
	_show(streaks, 1200 * level)
	_show(splashes, 300 * level)


func set_snow(level: float) -> void:
	_show(snow, 1500 * level)


func set_tone(tone: Vector3) -> void:
	for layer: MultiMeshInstance3D in [streaks, splashes, snow]:
		if layer.visible:
			layer.material_override.set_shader_parameter(&"tone", tone)


func update(dt: float, move: float) -> void:
	World.rain_on_road(amount)
	if not streaks.visible and not snow.visible:
		return
	time = fmod(time + dt, 600)
	travelled = fmod(travelled + move, WRAP)
	drifted = fmod(drifted + move * AIR_SHARE, AIR_WRAP)
	speed += (move / dt - speed) * minf(1, dt * 5)
	for layer: MultiMeshInstance3D in [streaks, splashes, snow]:
		if layer.visible:
			layer.material_override.set_shader_parameter(&"clock", time)
			layer.material_override.set_shader_parameter(&"travelled", travelled if layer == splashes else drifted)
			layer.material_override.set_shader_parameter(&"speed", speed * AIR_SHARE)


func _show(layer: MultiMeshInstance3D, count: float) -> void:
	layer.visible = count > 0
	layer.multimesh.visible_instance_count = mini(layer.multimesh.instance_count, roundi(count))


func _layer(count: int, shader: Shader) -> MultiMeshInstance3D:
	var seeds: PackedFloat32Array = []
	for i in count:
		seeds.append_array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, randf(), randf(), randf(), randf()])
	var layer := MultiMeshInstance3D.new()
	layer.multimesh = MultiMesh.new()
	layer.multimesh.transform_format = MultiMesh.TRANSFORM_3D
	layer.multimesh.use_custom_data = true
	layer.multimesh.mesh = QuadMesh.new()
	layer.multimesh.custom_aabb = ParticleCloud.FAR_BOX
	layer.multimesh.instance_count = count
	layer.multimesh.buffer = seeds
	layer.material_override = ShaderMaterial.new()
	layer.material_override.shader = shader
	layer.material_override.render_priority = 5
	layer.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	layer.hide()
	add_child(layer)
	return layer

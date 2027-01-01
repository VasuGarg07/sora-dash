class_name SkyDome
extends Node3D

var drift := 0.0
var painter := SubViewport.new()
var brush := ColorRect.new()
var backdrop := layer("backdrop", -200.0, -100)
var clouds := layer("cloud_layer", -199.0, -99)
var horizon := layer("horizon", -198.0, -96)


func _init() -> void:
	painter.size = Vector2i(2560, 640)
	painter.disable_3d = true
	painter.use_hdr_2d = true
	painter.transparent_bg = true
	painter.render_target_update_mode = SubViewport.UPDATE_DISABLED
	brush.size = painter.size
	brush.material = ShaderMaterial.new()
	(brush.material as ShaderMaterial).shader = load("res://src/render/sky/cloud_paint.gdshader")
	painter.add_child(brush)
	add_child(painter)
	clouds.set_shader_parameter("clouds", painter.get_texture())


func layer(name_of: String, z: float, order: int) -> ShaderMaterial:
	var mesh := MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size = Vector2(560, 260)
	var material := ShaderMaterial.new()
	material.shader = load("res://src/render/sky/%s.gdshader" % name_of)
	material.render_priority = order
	quad.material = material
	mesh.mesh = quad
	mesh.position = Vector3(0, 105, z)
	mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mesh)
	return material


func dress(stage: Stage) -> void:
	var paint := brush.material as ShaderMaterial
	paint.set_shader_parameter("seed", randf() * 50.0)
	paint.set_shader_parameter("low", stage.clouds.get("low", 34.0))
	paint.set_shader_parameter("cover", stage.clouds.get("cover", 0.8))
	painter.render_target_update_mode = SubViewport.UPDATE_ONCE
	part_clouds(1.0)
	horizon.set_shader_parameter("picture", stage.horizon)


func part_clouds(share: float) -> void:
	clouds.set_shader_parameter("share", share)


func show_light(light: Daylight, dt: float) -> void:
	drift -= dt * 0.0011
	for pair: Array in [["top", light.sky_top], ["mid", light.sky_mid], ["low", light.sky_low], ["horizon", light.horizon], ["sun", light.sun]]:
		backdrop.set_shader_parameter(pair[0], World.triple(pair[1]))
	for key: StringName in [&"stars", &"across", &"sun_height", &"moon_height"]:
		backdrop.set_shader_parameter(key, light.get(key))
	clouds.set_shader_parameter("lit", World.triple(light.cloud_lit))
	clouds.set_shader_parameter("shade", World.triple(light.cloud_shade))
	clouds.set_shader_parameter("rim", World.triple(light.cloud_rim))
	clouds.set_shader_parameter("drift", drift)
	horizon.set_shader_parameter("tint", World.triple(light.tint))

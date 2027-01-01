class_name PostEffect
extends CompositorEffect

const RADII: Array[int] = [6, 10, 14, 18, 22]
const PASSES: Array[StringName] = [&"surface", &"blur", &"merge", &"finish"]

var wet := 0.0
var travelled := 0.0
var half_width := 3.9
var rain := 0.0
var rain_time := 0.0
var lens := 0.0
var rush := 0.0
var impact := 0.0
var fever := 0.0
var fever_time := 0.0
var tint := Vector3.ONE
var contrast := 1.0
var saturation := 1.0

var device: RenderingDevice
var shaders := {}
var pipelines := {}
var smooth_sampler: RID
var sharp_sampler: RID
var frame_buffer: RID
var textures := {}
var sets := {}
var made_for := [RID(), RID()]
var size := Vector2i.ZERO


func _init() -> void:
	effect_callback_type = EFFECT_CALLBACK_TYPE_POST_TRANSPARENT
	access_resolved_color = true
	access_resolved_depth = true
	RenderingServer.call_on_render_thread(prepare)


func pass_time(dt: float) -> void:
	if rain > 0.0:
		rain_time = fmod(rain_time + dt, 600.0)


func set_grade(grade: Dictionary) -> void:
	contrast = grade.get("contrast", 1.0)
	saturation = grade.get("saturation", 1.0)
	var color := Color(grade.get("tint", "#ffffff") as String).srgb_to_linear()
	tint = Vector3(color.r, color.g, color.b)


func update_speed(dt: float, amount: float, feverish: bool) -> void:
	fever_time += dt
	fever = lerpf(float(feverish), fever, exp(-6.0 * dt))
	rush = lerpf(amount, rush, exp(-3.0 * dt))
	impact = maxf(0.0, impact - dt * 2.5)


func prepare() -> void:
	device = RenderingServer.get_rendering_device()
	if not device:
		return
	for name in PASSES:
		var file: RDShaderFile = load("res://src/render/post/%s.glsl" % name)
		shaders[name] = device.shader_create_from_spirv(file.get_spirv())
		pipelines[name] = device.compute_pipeline_create(shaders[name])
	var state := RDSamplerState.new()
	sharp_sampler = device.sampler_create(state)
	state.min_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	state.mag_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	smooth_sampler = device.sampler_create(state)
	frame_buffer = device.uniform_buffer_create(368)


func make_texture(name: StringName, width: int, height: int) -> void:
	var format := RDTextureFormat.new()
	format.width = maxi(1, width)
	format.height = maxi(1, height)
	format.format = RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT
	format.usage_bits = RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT | RenderingDevice.TEXTURE_USAGE_STORAGE_BIT
	textures[name] = device.texture_create(format, RDTextureView.new())


func read_uniform(binding: int, texture: RID, sampler := smooth_sampler) -> RDUniform:
	var uniform := RDUniform.new()
	uniform.uniform_type = RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE
	uniform.binding = binding
	uniform.add_id(sampler)
	uniform.add_id(texture)
	return uniform


func write_uniform(binding: int, texture: RID) -> RDUniform:
	var uniform := RDUniform.new()
	uniform.uniform_type = RenderingDevice.UNIFORM_TYPE_IMAGE
	uniform.binding = binding
	uniform.add_id(texture)
	return uniform


func frame_uniform() -> RDUniform:
	var uniform := RDUniform.new()
	uniform.uniform_type = RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER
	uniform.add_id(frame_buffer)
	return uniform


func make_set(name: StringName, shader: StringName, uniforms: Array[RDUniform]) -> void:
	sets[name] = device.uniform_set_create(uniforms, shaders[shader], 0)


func rebuild(color: RID, depth: RID) -> void:
	for texture: RID in textures.values():
		device.free_rid(texture)
	textures.clear()
	sets.clear()
	make_texture(&"wet", size.x, size.y)
	make_texture(&"lit", size.x, size.y)
	make_texture(&"bright", size.x / 2, size.y / 2)
	make_texture(&"near", ceili(size.x / 6.0), ceili(size.y / 3.0))
	make_texture(&"far", ceili(size.x / 6.0), ceili(size.y / 3.0))
	for i in 5:
		for side: String in ["h", "v"]:
			make_texture(side + str(i), size.x >> (i + 1), size.y >> (i + 1))
	make_set(&"surface", &"surface", [frame_uniform(), read_uniform(1, color), read_uniform(2, depth, sharp_sampler), write_uniform(3, textures.wet)])
	for from: Array in [[&"dry", color], [&"wet", textures.wet]]:
		make_set(&"bright_" + from[0], &"blur", [read_uniform(0, from[1]), write_uniform(1, textures.bright)])
		var merge: Array[RDUniform] = [read_uniform(0, from[1])]
		for i in 5:
			merge.append(read_uniform(i + 1, textures["v%d" % i]))
		merge.append(write_uniform(6, textures.lit))
		make_set(&"merge_" + from[0], &"merge", merge)
	var source: RID = textures.bright
	for i in 5:
		make_set("h%d" % i, &"blur", [read_uniform(0, source), write_uniform(1, textures["h%d" % i])])
		make_set("v%d" % i, &"blur", [read_uniform(0, textures["h%d" % i]), write_uniform(1, textures["v%d" % i])])
		source = textures["v%d" % i]
	make_set(&"near", &"blur", [read_uniform(0, textures.lit), write_uniform(1, textures.near)])
	make_set(&"far", &"blur", [read_uniform(0, textures.near), write_uniform(1, textures.far)])
	make_set(&"finish", &"finish", [frame_uniform(), read_uniform(1, textures.lit), read_uniform(2, textures.far), write_uniform(3, color)])
	made_for = [color, depth]


func run(list: int, shader: StringName, set_name: StringName, width: int, height: int, push := PackedFloat32Array()) -> void:
	device.compute_list_bind_compute_pipeline(list, pipelines[shader])
	device.compute_list_bind_uniform_set(list, sets[set_name], 0)
	if push:
		device.compute_list_set_push_constant(list, push.to_byte_array(), push.size() * 4)
	device.compute_list_dispatch(list, ceili(width / 8.0), ceili(height / 8.0), 1)
	device.compute_list_add_barrier(list)


func matrix(list: PackedFloat32Array, m: Projection) -> void:
	for column: Vector4 in [m.x, m.y, m.z, m.w]:
		list.append_array([column.x, column.y, column.z, column.w])


func _render_callback(_kind: int, data: RenderData) -> void:
	var buffers: RenderSceneBuffersRD = data.get_render_scene_buffers()
	var scene := data.get_render_scene_data()
	if not buffers or not device:
		return
	size = buffers.get_internal_size()
	var color := buffers.get_color_layer(0)
	var depth := buffers.get_depth_layer(0)
	if made_for[0] != color or made_for[1] != depth:
		rebuild(color, depth)
	var project := scene.get_cam_projection()
	var view := Projection(scene.get_cam_transform())
	var values := PackedFloat32Array()
	for m: Projection in [project, project.inverse(), view, view.inverse()]:
		matrix(values, m)
	values.append_array([size.x, size.y, wet, travelled, 
		half_width, rain, rain_time, lens, rush, impact, fever, fever_time, tint.x, tint.y, tint.z, contrast, saturation, 0.0, 0.0, 0.0])
	values.resize(92)
	device.buffer_update(frame_buffer, 0, 368, values.to_byte_array())
	var list := device.compute_list_begin()
	var busy := wet >= 0.01
	if busy:
		run(list, &"surface", &"surface", size.x, size.y)
	var from := &"wet" if busy else &"dry"
	run(list, &"blur", &"bright_" + from, size.x / 2, size.y / 2, [0, 0, 0, 0, 0, 0, 0, 0])
	for i in 5:
		run(list, &"blur", "h%d" % i, size.x >> (i + 1), size.y >> (i + 1), [1, 0, RADII[i], 1, 0, 0, 0, 0])
		run(list, &"blur", "v%d" % i, size.x >> (i + 1), size.y >> (i + 1), [0, 1, RADII[i], 1, 0, 0, 0, 0])
	run(list, &"merge", &"merge_" + from, size.x, size.y)
	if lens > 0.01:
		run(list, &"blur", &"near", ceili(size.x / 6.0), ceili(size.y / 3.0), [0, 0, 0, 2, 0.0016, 1.25, 0, 0])
		run(list, &"blur", &"far", ceili(size.x / 6.0), ceili(size.y / 3.0), [0, 0, 0, 2, 0.011, 0, 0, 0])
	run(list, &"finish", &"finish", size.x, size.y)
	device.compute_list_end()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE and device:
		for shader: RID in shaders.values():
			device.free_rid(shader)
		for rid: RID in textures.values() + [frame_buffer, smooth_sampler, sharp_sampler]:
			device.free_rid(rid)

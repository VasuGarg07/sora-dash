class_name ParticleCloud
extends MultiMeshInstance3D

const MOST := 700
const STRIDE := 20
const FAR_BOX := AABB(Vector3(-500, -500, -500), Vector3(1000, 1000, 1000))

var count := 0
var buffer: PackedFloat32Array
var spot: PackedVector3Array
var speed: PackedVector3Array
var tint: PackedColorArray
var age: PackedFloat32Array
var life: PackedFloat32Array
var size: PackedFloat32Array
var grow: PackedFloat32Array
var glow: PackedFloat32Array
var gravity: PackedFloat32Array
var drag: PackedFloat32Array


func _ready() -> void:
	add_to_group(&"particles")
	for list: Variant in [spot, speed, tint, age, life, size, grow, glow, gravity, drag]:
		list.resize(MOST)
	buffer.resize(MOST * STRIDE)
	for i in MOST:
		buffer[i * STRIDE] = 1
		buffer[i * STRIDE + 5] = 1
		buffer[i * STRIDE + 10] = 1
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_colors = true
	multimesh.use_custom_data = true
	multimesh.mesh = QuadMesh.new()
	multimesh.custom_aabb = FAR_BOX
	multimesh.instance_count = MOST
	multimesh.visible_instance_count = 0
	material_override = ShaderMaterial.new()
	material_override.shader = preload("particles.gdshader")
	cast_shadow = SHADOW_CASTING_SETTING_OFF


func emit(at: Vector3, velocity: Vector3, seconds: float, wide: float, color: Color, glowing := 0.0, weight := 0.0, growth := 0.0, slowing := 0.0) -> void:
	if count >= MOST:
		return
	spot[count] = at
	speed[count] = velocity
	tint[count] = color
	age[count] = 0
	life[count] = seconds
	size[count] = wide
	grow[count] = growth
	glow[count] = glowing
	gravity[count] = weight
	drag[count] = slowing
	count += 1


func emit_with(at: Vector3, velocity: Vector3, seconds: float, wide: float, options: Dictionary) -> void:
	var color := (options.get("tint", Color.WHITE) as Color).srgb_to_linear() * float(options.get("strength", 1.0))
	color.a = options.get("alpha", 1.0)
	emit(at, velocity, seconds, wide, color, options.get("glow", 0.0), options.get("gravity", 0.0), options.get("grow", 0.0), options.get("drag", 0.0))


func update(dt: float, move: float) -> void:
	var kept := 0
	for i in count:
		var aged := age[i] + dt
		var at := spot[i]
		if aged >= life[i] or at.z > 7:
			continue
		var slow := exp(-drag[i] * dt)
		var v := speed[i] * slow
		v.y -= gravity[i] * dt
		at += v * dt
		at.z += move
		if at.y < 0.03 and v.y < 0:
			at.y = 0.03
			v.y *= -0.35
		if kept != i:
			tint[kept] = tint[i]
			life[kept] = life[i]
			size[kept] = size[i]
			grow[kept] = grow[i]
			glow[kept] = glow[i]
			gravity[kept] = gravity[i]
			drag[kept] = drag[i]
		age[kept] = aged
		spot[kept] = at
		speed[kept] = v
		_write(kept)
		kept += 1
	count = kept
	multimesh.visible_instance_count = count
	if count:
		multimesh.buffer = buffer


func _write(i: int) -> void:
	var k := age[i] / life[i]
	var color := tint[i]
	var o := i * STRIDE
	buffer[o + 3] = spot[i].x
	buffer[o + 7] = spot[i].y
	buffer[o + 11] = spot[i].z
	buffer[o + 12] = color.r
	buffer[o + 13] = color.g
	buffer[o + 14] = color.b
	buffer[o + 15] = color.a * minf(1, k * 8) * (1 - k)
	buffer[o + 16] = size[i] + grow[i] * age[i]
	buffer[o + 17] = glow[i]

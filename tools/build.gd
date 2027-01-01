extends SceneTree

const SURFACES := "res://src/render/surfaces/%s.gdshader"
const ROOMS := ["room", "shop", "lobby", "hokkaidoGlass", "hokkaidoWater", "kyotoShoji", "kyotoStall", "shirakawaShoji", "shirakawaCabin"]
const LEAVES := ["blossom", "leaves", "frond", "grass", "petals"]

var packed := ""
var city := ""
var data := {}
var bytes := PackedByteArray()
var materials: Array[ShaderMaterial] = []


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	packed = args[0]
	for name in args[1].split(","):
		build(name)
	quit()


func build(name: String) -> void:
	city = name
	data = JSON.parse_string(FileAccess.get_file_as_string("%s/%s/data.json" % [packed, city]))
	bytes = FileAccess.get_file_as_bytes("%s/%s/data.bin" % [packed, city])
	materials.assign((data.materials as Array).map(make_material))
	if city == "common":
		var set := PickupSet.new()
		for kind in data.pickups:
			set.models[kind] = prefab(data.pickups[kind])
		save(set, "pickups.res")
		return
	var stage := Stage.new()
	stage.id = city
	stage.title = (data.card.name as String).to_upper()
	var source: Dictionary = data.stage
	stage.subtitle = source.subtitle
	stage.dust = Color(source.get("dust", "#a89a94"))
	stage.start_time = source.get("startTime", 0.24)
	stage.mirror = source.get("mirror", 3.9)
	stage.clouds = source.get("clouds", {})
	stage.sky = source.get("sky", {})
	stage.mood = source.get("mood", {})
	stage.weathers.assign(source.weathers)
	stage.roads.assign((data.roads as Array).map(prefab))
	stage.districts.assign((data.districts as Array).map(func(d: Dictionary) -> Dictionary:
		return { "name": d.name, "sides": (d.sides as Array).map(func(side: Array) -> Array: return side.map(prefab)) }))
	for kind in data.obstacles:
		stage.obstacles[kind] = (data.obstacles[kind] as Array).map(func(o: Dictionary) -> Prefab:
			var model := prefab(o.parts)
			model.steams = o.steams
			return model)
	stage.life.assign((data.get("life", []) as Array).map(living))
	stage.horizon = load("res://assets/cities/%s/horizon.png" % city)
	save(stage, "stage.res")


func save(resource: Resource, file: String) -> void:
	var path := "res://assets/cities/%s/%s" % [city, file]
	print(city, " ", error_string(ResourceSaver.save(resource, path, ResourceSaver.FLAG_COMPRESS)), " ", FileAccess.open(path, FileAccess.READ).get_length() / 1000000, " MB")


func living(node: Dictionary) -> Dictionary:
	var out := { "type": node.type, "position": vector(node.position), "instances": int(node.instances) }
	if node.has("vertices"):
		var mesh := ArrayMesh.new()
		surface(mesh, node, null)
		out.mesh = mesh
	if node.has("parts"):
		out.prefab = prefab(node.parts)
	if node.has("children"):
		out.children = (node.children as Array).map(func(c: Dictionary) -> Dictionary: return { "position": vector(c.position), "prefab": prefab(c.parts) })
	return out


func vector(list: Array) -> Vector3:
	return Vector3(list[0], list[1], list[2])


func prefab(parts: Array) -> Prefab:
	var model := Prefab.new()
	for part: Dictionary in parts:
		var mesh: ArrayMesh = model.solid if part.cast else model.bare
		if not mesh:
			mesh = ArrayMesh.new()
			if part.cast:
				model.solid = mesh
			else:
				model.bare = mesh
		surface(mesh, part, materials[int(part.material)])
	return model


func block(part: Dictionary, k: int) -> PackedByteArray:
	return bytes.slice(int(part.at[k * 2]), int(part.at[k * 2]) + int(part.at[k * 2 + 1]))


func surface(mesh: ArrayMesh, part: Dictionary, material: Material) -> void:
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = block(part, 0).to_vector3_array()
	arrays[Mesh.ARRAY_NORMAL] = block(part, 1).to_vector3_array()
	arrays[Mesh.ARRAY_TEX_UV] = block(part, 2).to_vector2_array()
	arrays[Mesh.ARRAY_CUSTOM0] = block(part, 3)
	arrays[Mesh.ARRAY_INDEX] = block(part, 4).to_int32_array()
	var flags := Mesh.ARRAY_CUSTOM_RGBA_HALF << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, flags | Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES)
	mesh.surface_set_material(mesh.get_surface_count() - 1, material)


func picture(name: Variant) -> Texture2D:
	if name == null:
		return null
	if (name as String).begins_with("scan:"):
		return load("res://assets/materials/" + (name as String).trim_prefix("scan:"))
	return load("res://assets/cities/%s/%s.png" % [city, (name as String).get_basename()])


func shader_of(m: Dictionary) -> String:
	var key: String = m.get("key", "")
	var surface_name: String = m.surface if m.surface else ""
	for name in [surface_name, surface_name.substr(0, "kyotoCloth".length()), "roadSnow" if "lamplit-true" in key else ""]:
		var own := "res://src/stages/%s/surfaces/%s.gdshader" % [city, name]
		if name and ResourceLoader.exists(own):
			return own
	if m.has("lamp") or m.has("halo") or surface_name.ends_with("Halo"):
		return SURFACES % "halo"
	if m.type == "MeshBasicMaterial":
		return SURFACES % ("picture" if m.has("map") else "glow")
	if m.transparent:
		return SURFACES % "decal"
	if m.type == "MeshPhysicalMaterial":
		return SURFACES % "varnish"
	if surface_name in LEAVES or (m.alphaTest as float) > 0.0:
		return SURFACES % "leaf"
	if m.has("normalMap"):
		return SURFACES % "scanned"
	if m.has("emissiveMap"):
		return SURFACES % ("sign" if m.has("map") else "room")
	if m.has("bumpMap"):
		return SURFACES % "rough"
	if m.has("map"):
		return SURFACES % "painted"
	return SURFACES % ("cloth" if m.side == 2 else "plain")


func make_material(m: Dictionary) -> ShaderMaterial:
	var material := ShaderMaterial.new()
	material.shader = load(shader_of(m))
	material.resource_name = m.surface if m.surface else "extra%d" % m.id
	var color := vector(m.get("color", [1, 1, 1]))
	if m.has("lamp"):
		color = Vector3(Color("#ffc987").srgb_to_linear().r, Color("#ffc987").srgb_to_linear().g, Color("#ffc987").srgb_to_linear().b) * m.lamp
	elif m.has("halo"):
		color = vector(m.tint) * m.halo
	var values := {
		"tint": color, "roughness": m.get("roughness", 1.0), "metalness": m.get("metalness", 0.0), "opacity": m.get("opacity", 1.0),
		"emissive": vector(m.get("emissive", [0, 0, 0])) * m.get("emissiveIntensity", 1.0), "alpha_test": m.alphaTest,
		"normal_scale": m.get("normalScale", 1.0), "bump_scale": m.get("bumpScale", 1.0), "always": 0.12 if m.has("halo") else 0.0,
		"room_share": 1.0 if m.surface in ROOMS else 0.0,
		"map": picture(m.get("map")), "normal_map": picture(m.get("normalMap")), "arm_map": picture(m.get("roughnessMap")),
		"bump_map": picture(m.get("bumpMap")), "emissive_map": picture(m.get("emissiveMap")),
	}
	for uniform in material.shader.get_shader_uniform_list():
		if values.get(uniform.name) != null:
			material.set_shader_parameter(uniform.name, values[uniform.name])
	return material

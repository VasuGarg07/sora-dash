class_name Daylight
extends RefCounted

const CYCLE_SECONDS := 240.0
const COLORS: Array[StringName] = [&"sky_top", &"sky_mid", &"sky_low", &"horizon", &"fog", &"tint", &"cloud_lit", &"cloud_shade", &"cloud_rim", &"sun", &"sky_light", &"ground_light"]
const POWERS: Array[StringName] = [&"sun_power", &"ambient_power", &"sky_power", &"stars", &"sun_height", &"moon_height", &"lamps", &"indoors"]
const NAMES: Array[String] = ["day", "evening", "night", "morning"]
const PHASES: Array[Dictionary] = [
	{
		"sky_top": "#1c62cc", "sky_mid": "#4f9df0", "sky_low": "#a8dcfb", "horizon": "#e4f4fa", "fog": "#cfe2ee", "tint": "#d4e4f2",
		"cloud_lit": "#ffffff", "cloud_shade": "#9dbada", "cloud_rim": "#fff8e8", "sun": "#fff2dc", "sky_light": "#cfe2ff", "ground_light": "#b4aa9c",
		"sun_power": 2.6, "ambient_power": 0.8, "sky_power": 0.5, "stars": 0.0, "sun_height": 104.0, "moon_height": -40.0, "lamps": 0.04, "indoors": 0.45,
	},
	{
		"sky_top": "#2b3a94", "sky_mid": "#8a5cb8", "sky_low": "#ff9a94", "horizon": "#ffd09a", "fog": "#d98f8c", "tint": "#ffb4a6",
		"cloud_lit": "#ffc4a8", "cloud_shade": "#8a5fae", "cloud_rim": "#ffb26a", "sun": "#ffd0a0", "sky_light": "#c3b8ff", "ground_light": "#a8809c",
		"sun_power": 2.1, "ambient_power": 0.55, "sky_power": 0.5, "stars": 0.45, "sun_height": 47.0, "moon_height": -40.0, "lamps": 0.42, "indoors": 0.85,
	},
	{
		"sky_top": "#0b0a2c", "sky_mid": "#1c1752", "sky_low": "#3a2468", "horizon": "#5a3272", "fog": "#2c2050", "tint": "#4c4080",
		"cloud_lit": "#7264a8", "cloud_shade": "#2a2254", "cloud_rim": "#8a7ec8", "sun": "#a498ff", "sky_light": "#8a78e4", "ground_light": "#4a2a58",
		"sun_power": 0.7, "ambient_power": 1.0, "sky_power": 0.2, "stars": 1.0, "sun_height": -40.0, "moon_height": 60.0, "lamps": 1.0, "indoors": 1.0,
	},
	{
		"sky_top": "#3c62bc", "sky_mid": "#8aa0e4", "sky_low": "#ffc4ae", "horizon": "#ffe8c6", "fog": "#ecc6be", "tint": "#eccdd0",
		"cloud_lit": "#ffe2d4", "cloud_shade": "#8f94c8", "cloud_rim": "#ffc896", "sun": "#ffd6b4", "sky_light": "#c6d0ff", "ground_light": "#a4909c",
		"sun_power": 1.75, "ambient_power": 0.6, "sky_power": 0.42, "stars": 0.06, "sun_height": 47.0, "moon_height": -40.0, "lamps": 0.3, "indoors": 0.75,
	},
]

var sky_top: Color
var sky_mid: Color
var sky_low: Color
var horizon: Color
var fog: Color
var tint: Color
var cloud_lit: Color
var cloud_shade: Color
var cloud_rim: Color
var sun: Color
var sky_light: Color
var ground_light: Color
var sun_power := 0.0
var ambient_power := 0.0
var sky_power := 0.0
var stars := 0.0
var sun_height := 0.0
var moon_height := 0.0
var lamps := 0.0
var indoors := 0.0
var way := Vector3.UP
var across := 0.0
var ahead := 1.0
var time := 0.24

var phases := read({})


func read(sky: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for i in PHASES.size():
		var own: Dictionary = sky.get(NAMES[i], {})
		var phase := {}
		for key in COLORS:
			phase[key] = Color(own.get((key as String).to_camel_case(), PHASES[i][key])).srgb_to_linear()
		for key in POWERS:
			phase[key] = float(own.get((key as String).to_camel_case(), PHASES[i][key]))
		out.append(phase)
	return out


func tick(dt: float) -> void:
	time = fposmod(time + dt / CYCLE_SECONDS, 1.0)
	var place := time * 4.0
	var from := int(place)
	var blend := smoothstep(0.0, 1.0, place - from)
	var a := phases[from]
	var b := phases[(from + 1) % 4]
	for key in COLORS:
		set(key, (a[key] as Color).lerp(b[key], blend))
	for key in POWERS:
		set(key, lerpf(a[key], b[key], blend))
	move_sun()


func move_sun() -> void:
	var day := fposmod(time + 0.25, 1.0) * 2.0
	if day > 1.0:
		ahead = 1.0
		way = Vector3(0.07 * cos((day - 1.0) * PI), 0.5 + 0.2 * sin((day - 1.0) * PI), -1.0)
	else:
		var climb := sin(day * PI)
		ahead = 1.0 - pow(maxf(climb, 0.0), 0.6)
		way = Vector3(-0.07 * cos(day * PI) - 0.48 * sin(day * TAU), 0.5 + 1.1 * climb, -0.12 - 0.88 * ahead)
		sun_height += 260.0 * climb
	across = 14.0 * cos(fmod(day, 1.0) * PI) * (1.0 if day > 1.0 else -1.0)
	way = way.normalized()


func apply(mood: Dictionary) -> void:
	var overcast: float = mood.get("overcast", 0.0)
	if overcast > 0.0:
		for key: StringName in [&"sky_top", &"sky_mid", &"sky_low", &"horizon", &"cloud_lit", &"cloud_shade", &"cloud_rim", &"fog", &"tint", &"sun"]:
			var color: Color = get(key)
			var level := color.r * 0.3 + color.g * 0.55 + color.b * 0.15
			set(key, color.lerp(Color(level * 0.86, level * 0.95, level * 1.08), overcast))
	if mood.has("fog"):
		fog = fog.lerp(Color(mood.fog as String).srgb_to_linear() * minf(1.0, 0.15 + sun_power / 2.2), mood.get("fogAmount", 0.5))
	sun_power *= mood.get("sun", 1.0)
	ambient_power *= mood.get("ambient", 1.0)
	sky_power *= mood.get("sky", 1.0)
	stars *= 1.0 - overcast
	lamps = maxf(lamps, mood.get("lamps", 0.0))
	indoors = maxf(indoors, mood.get("lamps", 0.0))
	if overcast > 0.6:
		sun_height = -40.0
		moon_height = -40.0

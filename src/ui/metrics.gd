class_name UiMetrics

static var scale := 1.0
static var css_pixel := 1.0
static var view := Vector2(1600, 900)
static var portrait := false
static var short := false
static var touch := false


static func measure(pixels: Vector2, ratio: float) -> void:
	var css := pixels / ratio
	portrait = css.x <= css.y
	short = not portrait and css.y <= 520.0
	var u := clampf(minf(css.x / 780.0, css.y / 740.0), 0.64, 1.3)
	if portrait:
		u = clampf(minf(css.x / 560.0, css.y / 960.0), 0.66, 1.5)
	elif short:
		u = clampf(css.y / 560.0, 0.5, 0.9)
	scale = u * ratio
	css_pixel = 1.0 / u
	view = pixels / scale


static func snap(value: float) -> float:
	return roundf(value * scale) / scale


static func screen_ratio() -> float:
	if OS.has_feature("web") or OS.has_feature("macos"):
		return DisplayServer.screen_get_scale()
	return maxf(1.0, DisplayServer.screen_get_dpi() / 96.0)


static func touch_only() -> bool:
	return OS.has_feature("mobile") or OS.has_feature("web_android") or OS.has_feature("web_ios")

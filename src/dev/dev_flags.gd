class_name DevFlags

static var flags: Dictionary = _read()


static func _read() -> Dictionary:
	var found := {}
	for argument in OS.get_cmdline_user_args():
		var parts := argument.trim_prefix("--").split("=", true, 1)
		found[parts[0]] = parts[1] if parts.size() > 1 else ""
	return found


static func has(name: String) -> bool:
	return flags.has(name)


static func text(name: String) -> String:
	return flags.get(name, "")


static func number(name: String, fallback: float) -> float:
	return float(flags[name]) if flags.has(name) else fallback


static func testing() -> bool:
	return has("playtest") or has("tour") or has("crashtest") or has("autoplay") or has("bench") or has("shot") or has("god")


static func arrange(window: Window) -> void:
	AudioServer.set_bus_mute(0, testing())
	if has("small") or has("hidden"):
		window.mode = Window.MODE_WINDOWED
		window.size = Vector2i(1600, 900)
	if has("hidden"):
		window.position = Vector2i(-4000, 0)

class_name Powers

const ALL := {
	&"magnet": {"seconds": 8.0, "icon": "Magnet", "color": "#ff3f5e", "label": "MAGNET!"},
	&"shield": {"seconds": 12.0, "icon": "Shield", "color": "#2f9fd6", "label": "SHIELD!"},
	&"jump": {"seconds": 10.0, "icon": "ChevronsUp", "color": "#1fa67a", "label": "SUPER JUMP!"},
	&"double": {"seconds": 10.0, "icon": "Star", "color": "#e88a1a", "label": "SCORE ×2!"},
	&"slow": {"seconds": 6.0, "icon": "Hourglass", "color": "#7a3cff", "label": "SLOW MOTION!"},
}
const NAMES: Array[StringName] = [&"magnet", &"shield", &"jump", &"double", &"slow"]
const SOUNDS := {
	&"magnet": &"power_magnet", &"shield": &"power_shield", &"jump": &"power_jump",
	&"double": &"power_double", &"slow": &"power_slow",
}

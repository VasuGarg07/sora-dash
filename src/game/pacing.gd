class_name Pacing

const CLEAR := "___"
const SECTIONS := {
	&"cruise": {
		"tempo": 1.0, "gap": 1.2, "coins": 1.0, "label": "", "power": false,
		"routes": [["L..", "..F", ".H.", "F..", "..L"], [".F.", "H..", "..H", ".L.", "F.."]],
	},
	&"traffic": {
		"tempo": 1.0, "gap": 1.15, "coins": 0.6, "label": "TRAFFIC!", "power": false,
		"routes": [["F..", "M..", "..F", ".FF", "..M", "F.F"], [".M.", "F.F", "M.L", "..F", "H.M", ".F."]],
	},
	&"slalom": {
		"tempo": 1.05, "gap": 0.95, "coins": 0.8, "label": "SLALOM!", "power": false,
		"routes": [["FF.", "F.F", ".FF", "F.F", "FF.", ".FF", "F.F"], ["F.F", "FF.", "F.F", ".FF", "FF.", "F.F"]],
	},
	&"rhythm": {
		"tempo": 0.95, "gap": 1.0, "coins": 0.8, "label": "JUMP & SLIDE!", "power": false,
		"routes": [["LLL", "HHH", "LLL", "LLL", "HHH", "LHL", "HHH"], ["HHH", "LLL", "HLH", "LLL", "HHH", "LLL"]],
	},
	&"oncoming": {
		"tempo": 0.95, "gap": 1.15, "coins": 0.5, "label": "ONCOMING!", "power": false,
		"routes": [[CLEAR, "O..", ".O.", "O.O", "..O", "OO.", ".OO"], [CLEAR, ".O.", "O.O", "O..", ".OO", ".O.", "O.O"]],
	},
	&"rush": {
		"tempo": 1.35, "gap": 1.15, "coins": 0.9, "label": "RUSH!", "power": false,
		"routes": [[".L.", "F.F", "HHH", ".F.", "LLL", "F..", ".FF"], ["F.F", "LLL", ".F.", "H.H", "FF.", "LLL", "F.F"]],
	},
	&"breather": {
		"tempo": 0.85, "gap": 0.62, "coins": 1.0, "label": "", "power": true,
		"routes": [["...", "...", "...", "...", "..."]],
	},
}

var playlist: Array[StringName] = []
var section: Dictionary
var route: Array
var at := 0
var mirrored := false
var row := ""
var starting := false
var power := false


func reset() -> void:
	playlist.assign([&"cruise"])
	route = []
	at = 0


func _next_section() -> void:
	if playlist.is_empty():
		var order: Array[StringName] = [&"traffic", &"slalom", &"rhythm", &"oncoming"]
		order.shuffle()
		playlist.assign([order[0], order[1], &"breather", order[2], &"rush", &"breather", &"cruise"])
	section = SECTIONS[playlist.pop_front()]
	route = section.routes.pick_random()
	mirrored = randf() < 0.5
	at = 0


func advance() -> void:
	starting = at >= route.size()
	if starting:
		_next_section()
	row = route[at].reverse() if mirrored else route[at]
	at += 1
	power = route.size() - at == 2 if section.power else randf() < 0.07

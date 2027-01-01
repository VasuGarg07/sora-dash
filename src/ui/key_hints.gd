class_name UiKeyHints
extends Control

const HINTS := [[["left", "right"], "Lane"], [["up"], "Jump"], [["down"], "Slide"], [["P"], "Pause"]]
const TURNS := {"up": 0.0, "right": 90.0, "down": 180.0, "left": -90.0}
const KEY := Vector2(35, 34)

var extent := Vector2.ZERO
var _groups: Array[Dictionary] = []


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	for hint: Array in HINTS:
		var keys: Array[UiBox] = []
		for key: String in hint[0]:
			var cap := UiBox.make(UiStyles.KEY)
			var mark := UiText.make(UiStyles.KEY_TEXT, "↑" if TURNS.has(key) else key)
			mark.rotation_degrees = TURNS.get(key, 0.0)
			cap.add_child(mark)
			add_child(cap)
			keys.append(cap)
		var label := UiText.make(UiStyles.HINT, hint[1])
		add_child(label)
		_groups.append({keys = keys, label = label})


func arrange(middle: float, top: float) -> void:
	if UiMetrics.portrait:
		var small := 15.0 / 17.0
		extent = Vector2(-17.0, KEY.y)
		for group in _groups:
			extent.x += _breadth(group, small) + 17.0
		var x := middle - extent.x * 0.5
		for group in _groups:
			_put(group, Vector2(x, top), small)
			x += _breadth(group, small) + 17.0
		return
	var columns: Array[float] = [maxf(_breadth(_groups[0]), _breadth(_groups[2])), maxf(_breadth(_groups[1]), _breadth(_groups[3]))]
	extent = Vector2(columns[0] + 24.0 + columns[1], KEY.y * 2.0 + 13.0)
	for i in _groups.size():
		var x := middle - extent.x * 0.5 + (columns[0] + 24.0 if i % 2 else 0.0)
		_put(_groups[i], Vector2(x, top + (i / 2) * (KEY.y + 13.0)), 1.0)


func _breadth(group: Dictionary, small := 1.0) -> float:
	return group.keys.size() * (KEY.x + 10.0) + group.label.width * small


func _put(group: Dictionary, at: Vector2, small: float) -> void:
	for cap: UiBox in group.keys:
		cap.place(at, KEY)
		var mark := cap.get_child(0) as UiText
		mark.scale = Vector2.ONE * small
		mark.place(Vector2(0, (KEY.y - mark.line_height) * 0.5), KEY.x)
		at.x += KEY.x + 10.0
	var label := group.label as UiText
	label.scale = Vector2.ONE * small
	label.place(Vector2(at.x - label.width * (1.0 - small) * 0.5, at.y + (KEY.y - label.line_height) * 0.5))

class_name UiCredit
extends Control

const LINKS := {"github": "https://github.com/VasuGarg07", "x": "https://x.com/_vasugarg_"}
const GAP := 11.0

var _label := UiText.make(UiStyles.CREDIT, "Made by Vasu Garg")
var _buttons: Array[UiButton] = []


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	add_child(_label)
	for brand: String in LINKS:
		var button := UiButton.create(UiStyles.LINK)
		button.set_lips(0, 0, 0)
		button.rise = 3.0
		button.glare = 1.0
		button.add_child(UiIcon.make(brand, UiStyles.INK))
		button.clicked.connect(func() -> void: OS.shell_open(LINKS[brand]))
		add_child(button)
		_buttons.append(button)


func side() -> float:
	return maxf(36.0, 30.0 * UiMetrics.css_pixel)


func breadth() -> float:
	return _label.width + (GAP + side()) * 2.0


func refit(at: Vector2) -> void:
	_label.place(at + Vector2(0, (side() - _label.line_height) * 0.5))
	var x := at.x + _label.width + GAP
	for button in _buttons:
		button.place(Vector2(x, at.y), Vector2.ONE * side())
		(button.get_child(0) as UiIcon).place(button.size * 0.5, side() * 0.54)
		x += side() + GAP

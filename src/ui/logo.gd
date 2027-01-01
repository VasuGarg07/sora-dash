class_name UiLogo
extends Node2D

const LINE := 92.0
const TILTS := [-7.0, 4.0, -3.0, 6.0, -5.0]

var extent := Vector2.ZERO
var _shadow := UiGroup.make(Color(0.055, 0.024, 0.173, 0.5), 5.0, Vector2(0, 12)).shade_only()
var _group := Node2D.new()
var _title := ""
var _letters: Array[UiLetter] = []


func _init() -> void:
	rotation = deg_to_rad(-4.0)
	add_child(_shadow)
	add_child(_group)


func write(title: String) -> void:
	if title != _title:
		_title = title
		for letter in _letters:
			letter.shadow.queue_free()
			letter.queue_free()
		_letters.clear()
		for line in title.split("\n"):
			for i in line.length():
				_letters.append(UiLetter.new(line[i], TILTS[i % TILTS.size()]))
				_shadow.add_child(_letters[-1].shadow)
				_group.add_child(_letters[-1])
	replay()


func arrange(em: float, room: float, centered: bool) -> void:
	var zoom := em / 100.0
	var widths: Array[float] = []
	var next := 0
	for line in _title.split("\n"):
		var width := 0.0
		for i in line.length():
			width += _letters[next + i].width
		widths.append(width)
		next += line.length()
	extent = Vector2(widths.max() * zoom, widths.size() * LINE * zoom)
	var block := maxf(room, extent.x)
	next = 0
	for row in widths.size():
		var x := (block / zoom - widths[row]) * 0.5 if centered else 0.0
		for i in _title.split("\n")[row].length():
			var letter := _letters[next]
			letter.settle(Vector2(x + letter.width * 0.5, (row + 0.5) * LINE) - Vector2(block, extent.y) * 0.5 / zoom)
			x += letter.width
			next += 1
	_group.scale = Vector2.ONE * zoom
	_shadow.scale = _group.scale
	_shadow.cover(Rect2(-extent * 0.5 / zoom, extent / zoom).grow(24.0))
	_shadow.refit()


func replay() -> void:
	var column := 0
	for line in _title.split("\n"):
		for i in line.length():
			_letters[column + i].fall(i * 0.06)
		column += line.length()

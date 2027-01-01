class_name UiPicker
extends Control

signal stepped(direction: int)

const CARD_WIDTH := 216.0
const GAP := 16.0

var height: float: get = _height
var _card: UiBox
var _name: UiText
var _note: UiText
var _back := UiRoundButton.pink("ChevronLeft")
var _on := UiRoundButton.pink("ChevronRight")
var _round: float
var _pad: Vector2


static func build(card: Dictionary, title: Dictionary, note: Dictionary, button: float, pad: Vector2) -> UiPicker:
	var picker := UiPicker.new()
	picker._card = UiBox.make(card)
	picker._name = UiText.make(title)
	picker._note = UiText.make(note)
	picker._round = button
	picker._pad = pad
	for part: Control in [picker._card, picker._back, picker._on]:
		picker.add_child(part)
	picker._card.add_child(picker._name)
	picker._card.add_child(picker._note)
	return picker


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	_back.clicked.connect(func() -> void: stepped.emit(-1))
	_on.clicked.connect(func() -> void: stepped.emit(1))


func _height() -> float:
	return _pad.x + _name.line_height + maxf(_note.line_height, 18.2) + _pad.y


func breadth() -> float:
	return CARD_WIDTH + (GAP + _round) * 2.0


func write(title: String, note: String) -> void:
	_name.text = title
	_note.text = note
	_center_text()


func refit(middle: float, top: float) -> void:
	var y := top + (height - _round) * 0.5
	_card.place(Vector2(middle - CARD_WIDTH * 0.5, top), Vector2(CARD_WIDTH, height))
	_back.place(Vector2(middle - CARD_WIDTH * 0.5 - GAP - _round, y), Vector2.ONE * _round)
	_on.place(Vector2(middle + CARD_WIDTH * 0.5 + GAP, y), Vector2.ONE * _round)
	_center_text()


func _center_text() -> void:
	_name.place(Vector2(0, _pad.x), CARD_WIDTH)
	_note.place(Vector2(0, _pad.x + _name.line_height), CARD_WIDTH)

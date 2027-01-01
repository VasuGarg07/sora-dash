class_name UiStatCards
extends Control

const GAP := 16.0

var extent := Vector2.ZERO
var _cards: Array[UiBox] = []


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE


func write(stats: Array) -> void:
	for card in _cards:
		card.queue_free()
	_cards.clear()
	for stat: Array in stats:
		var card := UiBox.make(UiStyles.STAT)
		card.add_child(UiText.make(UiStyles.TAG, str(stat[0])))
		card.add_child(UiText.make(UiStyles.STAT_VALUE, str(stat[1])))
		add_child(card)
		_cards.append(card)


func measure() -> void:
	extent = Vector2.ZERO
	if _cards.is_empty():
		return
	var tall := _tall()
	if UiMetrics.portrait:
		extent = Vector2(330.0, ceilf(_cards.size() / 2.0) * (tall + GAP) - GAP)
		return
	extent = Vector2(-GAP, tall)
	for card in _cards:
		extent.x += _natural(card) + GAP


func refit(at: Vector2) -> void:
	var x := at.x
	for i in _cards.size():
		var card := _cards[i]
		var wide := (330.0 - GAP) * 0.5 if UiMetrics.portrait else _natural(card)
		if UiMetrics.portrait:
			x = at.x + (i % 2) * (wide + GAP)
		card.place(Vector2(x, at.y + (i / 2 * (_tall() + GAP) if UiMetrics.portrait else 0.0)), Vector2(wide, _tall()))
		var align := 0.5 if UiMetrics.portrait else 0.0
		var tag := card.get_child(0) as UiText
		tag.place(Vector2(18, 9), wide - 36.0, align)
		(card.get_child(1) as UiText).place(Vector2(18, 9.0 + tag.line_height), wide - 36.0, align)
		x += wide + GAP


func _natural(card: UiBox) -> float:
	return maxf((card.get_child(0) as UiText).width, (card.get_child(1) as UiText).width) + 36.0


func _tall() -> float:
	return 21.0 + (_cards[0].get_child(0) as UiText).line_height + (_cards[0].get_child(1) as UiText).line_height

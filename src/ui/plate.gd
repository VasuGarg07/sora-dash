class_name UiPlate
extends UiBox

var _value := UiText.make(UiStyles.SCORE)
var _tag: UiText
var _coin: UiBox
var _least := 0.0
var _room := 0.0
var _digits := 0
var _bump: Tween


static func build(stripe: Color, tag := "", coin := false, letters := 0.0) -> UiPlate:
	var plate := UiPlate.new()
	plate.dress(UiStyles.PLATE).accent(stripe)
	if coin:
		plate._coin = UiBox.make(UiStyles.COIN)
		plate.add_child(plate._coin)
	if tag:
		plate._tag = UiText.make(UiStyles.TAG, tag)
		plate.add_child(plate._tag)
	plate._value.text = "0"
	plate._least = letters * plate._value.width
	plate._value.text = ""
	plate.add_child(plate._value)
	return plate


func write(amount: int) -> bool:
	var words := str(amount)
	if words == _value.text:
		return false
	_value.text = words
	if words.length() != _digits:
		_digits = words.length()
		_room = _least
	_room = maxf(_room, _value.width)
	_arrange()
	return true


func breadth() -> float:
	return 24.0 + _lead() + _room + 20.0


func bump() -> void:
	if _bump:
		_bump.kill()
	_bump = UiMotion.run(self, 0.18, UiMotion.EASE_OUT, func(x: float) -> void:
		_value.scale = Vector2.ONE * lerpf(1.35, 1.0, x))


func refit(at: Vector2) -> void:
	position = at
	_arrange()


func _lead() -> float:
	return 39.0 if _coin else _tag.width + 9.0


func _arrange() -> void:
	place(position, Vector2(breadth(), 52))
	if _coin:
		_coin.place(Vector2(24, 11), Vector2(30, 30))
	if _tag:
		_tag.place(Vector2(24, 26.0 - _tag.line_height * 0.5))
	_value.place(Vector2(24.0 + _lead(), 26.0 - _value.line_height * 0.5), _room, 1.0)

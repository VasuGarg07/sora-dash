class_name UiRoundButton
extends UiButton

var icon: UiIcon


static func pink(icon_name: String) -> UiRoundButton:
	var button := UiRoundButton.new()
	button.dress(UiStyles.ROUND)
	button.icon = UiIcon.make(icon_name, Color.WHITE, Color(0.353, 0, 0.118, 0.7))
	button.add_child(button.icon)
	return button


func place(at: Vector2, extent: Vector2) -> void:
	super(at, extent)
	icon.place(size * 0.5, 25.0)

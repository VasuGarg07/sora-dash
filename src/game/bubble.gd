class_name Bubble
extends MeshInstance3D

var shield := GameConfig.as_vector(GameConfig.linear("#7de3ff"))
var fever := GameConfig.as_vector(GameConfig.linear("#ffc62e"))
var paint := ShaderMaterial.new()


func _ready() -> void:
	var ball := SphereMesh.new()
	ball.radius = 1.3
	ball.height = 2.6
	ball.radial_segments = 72
	ball.rings = 47
	paint.shader = preload("bubble.gdshader")
	mesh = ball
	material_override = paint
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	position.y = 1.15
	hide()


func show_for(shown: bool, in_fever: bool) -> void:
	visible = shown
	if shown:
		paint.set_shader_parameter(&"tone", fever if in_fever else shield)

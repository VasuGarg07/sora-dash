class_name ComicEffect extends Node2D

const INK_MATERIAL := preload("res://src/comic/ink.tres")

static var pen := ComicPen.new()

var life: float
var time := 0.0


func _init(seconds: float) -> void:
	life = seconds
	material = INK_MATERIAL


func advance(dt: float) -> bool:
	time += dt
	if time >= life:
		return false
	queue_redraw()
	return true


func _draw() -> void:
	if time > 0.0:
		paint(time / life, time)
		pen.flush(get_canvas_item())


func paint(_progress: float, _seconds: float) -> void:
	pass

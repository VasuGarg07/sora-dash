class_name Tour
extends Node

const TIMES := { "day": 0.03, "evening": 0.25, "night": 0.5, "morning": 0.75 }

var game: Game


func _ready() -> void:
	var folder := DevFlags.text("tour")
	for d in game.stage.districts.size():
		DevFlags.flags["district"] = str(d)
		for w in game.stage.weathers.size():
			DevFlags.flags["weather"] = str(w)
			for time: String in TIMES:
				if w > 0 and (time == "morning" or time == "day"):
					continue
				World.set_clock(TIMES[time])
				game.reset()
				game.run.immortal = true
				Ui.hide_menu()
				game.state = Game.State.RUN
				await get_tree().create_timer(3.4).timeout
				await RenderingServer.frame_post_draw
				var picture := get_viewport().get_texture().get_image()
				picture.resize(960, 540, Image.INTERPOLATE_LANCZOS)
				picture.save_jpg("%s/%s_%d_w%d_%s.jpg" % [folder, game.stage.id, d, w, time], 0.9)
	get_tree().quit()

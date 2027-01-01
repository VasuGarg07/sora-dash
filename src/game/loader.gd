class_name Loader
extends Node

const CITY_SHARE := 0.55
const DOWNLOADS := 0.8
const CITY := 0.9
const LIGHTS := 0.96

var game: Game


func load_first(city: String, runner: String) -> void:
	Ui.loading_start(city)
	Stage.request(city)
	Avatar.request(runner)
	while not (Stage.is_ready(city) and Avatar.is_ready(runner)):
		Ui.loading_progress((CITY_SHARE * int(Stage.is_ready(city)) + (1 - CITY_SHARE) * int(Avatar.is_ready(runner))) * DOWNLOADS)
		await _painted()
	Ui.loading_phase("building")
	Ui.loading_progress(CITY)
	await _painted()
	await game.enter_city(Stage.fetch(city))
	await game.open_title()
	Ui.loading_phase("lighting")
	Ui.loading_progress(LIGHTS)
	await _painted()
	await World.warm_up()
	await Comic.warm_up()
	await _warm_up_effects()
	Ui.loading_progress(1)
	await _painted()
	Ui.loading_done()


func _warm_up_effects() -> void:
	game.hero.bubble.show_for(true, false)
	game.weather.falling.set_rain(1)
	game.weather.falling.set_snow(1)
	await _painted()
	await _painted()
	game.hero.bubble.hide()
	game.weather.set_weather(game.climate)


func _painted() -> void:
	await get_tree().process_frame

class_name TitleMenu
extends Node

signal start_wanted

var hero: Hero
var enter_city: Callable
var open := true
var browsing := 0
var city_index := 0
var dressing := false


func city() -> Dictionary:
	return Cities.ALL[city_index]


func runner() -> Dictionary:
	return Roster.ALL[browsing]


func begin() -> void:
	browsing = Roster.index_of(Wallet.chosen)
	city_index = Cities.chosen_index()


func show_runner() -> void:
	dressing = true
	describe()
	var shown := await hero.wear(runner().id)
	if not shown or not open:
		return
	if Wallet.owns(runner()):
		Wallet.choose(runner())
	dressing = false
	describe()
	for step: int in [1, -1]:
		Avatar.request(Roster.ALL[posmod(browsing + step, Roster.ALL.size())].id)


func browse_runner(step: int) -> void:
	if not open:
		return
	browsing = posmod(browsing + step, Roster.ALL.size())
	show_runner()


func browse_city(step: int) -> void:
	if not open or Ui.is_travelling():
		return
	city_index = posmod(city_index + step, Cities.ALL.size())
	Stage.request(city().id)
	Ui.travel(city().name, _arrive)


func confirm() -> void:
	if Ui.play_disabled() or Ui.is_travelling():
		return
	if not open or (Cities.is_open(city()) and Wallet.owns(runner())):
		start_wanted.emit()
		return
	if not Cities.is_open(city()):
		if not Wallet.open_city(city()):
			return
		Wallet.remember_city(city().id)
	elif not Wallet.unlock(runner()):
		return
	Audio.play(&"power_double")
	Comic.celebrate()
	describe()


func describe() -> void:
	var city_open := Cities.is_open(city())
	var owned := Wallet.owns(runner())
	var price: int = Cities.price_of(city()) if not city_open else 0 if owned else runner().price
	var city_note: String = city().tagline if city_open else _lock_note(Cities.price_of(city()))
	var runner_note := "Loading..." if dressing else "Ready to run" if owned else _lock_note(runner().price)
	Ui.show_balance(Wallet.coins)
	Ui.show_city(city().name, city_note, Cities.ALL.size() > 1)
	Ui.show_picker(runner().name, runner_note, "UNLOCK %d" % price if price else "RUN!", dressing or price > Wallet.coins)


func _lock_note(price: int) -> String:
	return "%d more coins to unlock" % (price - Wallet.coins) if price > Wallet.coins else "You can unlock this!"


func _arrive() -> void:
	var id: String = city().id
	while not Stage.is_ready(id):
		await get_tree().process_frame
	if Cities.is_open(city()):
		Wallet.remember_city(id)
	describe()
	var stage := Stage.fetch(id)
	Ui.show_subtitle(stage.subtitle)
	await enter_city.call(stage)

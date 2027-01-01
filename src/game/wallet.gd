class_name Wallet

const FILE := "user://wallet.cfg"

static var coins := 0
static var owned: PackedStringArray = ["shino"]
static var chosen := "shino"
static var cities: PackedStringArray = []
static var city := "tokyo"
static var best := 0


static func restore() -> void:
	var saved := ConfigFile.new()
	if saved.load(FILE) != OK:
		return
	coins = saved.get_value("wallet", "coins", coins)
	owned = saved.get_value("wallet", "owned", owned)
	chosen = saved.get_value("wallet", "chosen", chosen)
	cities = saved.get_value("wallet", "cities", cities)
	city = saved.get_value("wallet", "city", city)
	best = saved.get_value("wallet", "best", best)


static func save() -> void:
	if DevFlags.testing():
		return
	var saved := ConfigFile.new()
	saved.set_value("wallet", "coins", coins)
	saved.set_value("wallet", "owned", owned)
	saved.set_value("wallet", "chosen", chosen)
	saved.set_value("wallet", "cities", cities)
	saved.set_value("wallet", "city", city)
	saved.set_value("wallet", "best", best)
	saved.save(FILE)


static func owns(runner: Dictionary) -> bool:
	return owned.has(runner.id)


static func has_city(id: String) -> bool:
	return cities.has(id)


static func finish_run(earned: int, score: int) -> void:
	coins += earned
	best = maxi(best, score)
	save()


static func choose(runner: Dictionary) -> void:
	if chosen == runner.id:
		return
	chosen = runner.id
	save()


static func remember_city(id: String) -> void:
	if city == id:
		return
	city = id
	save()


static func pay(price: int) -> bool:
	if coins < price:
		return false
	coins -= price
	return true


static func unlock(runner: Dictionary) -> bool:
	if not pay(runner.price):
		return false
	owned.append(runner.id)
	chosen = runner.id
	save()
	return true


static func open_city(place: Dictionary) -> bool:
	if not pay(Cities.price_of(place)):
		return false
	cities.append(place.id)
	save()
	return true

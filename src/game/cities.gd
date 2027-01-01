class_name Cities

const ALL: Array[Dictionary] = [
	{"id": "tokyo", "name": "Tokyo", "tagline": "Neon and cherry blossoms", "price": 0},
	{"id": "okinawa", "name": "Okinawa", "tagline": "Coral sea and palm trees", "price": 500},
	{"id": "hokkaido", "name": "Hokkaido", "tagline": "Deep snow and warm windows", "price": 1000},
	{"id": "shirakawa", "name": "Shirakawa", "tagline": "Thatched roofs and rice fields", "price": 2000},
	{"id": "kyoto", "name": "Kyoto", "tagline": "Red maples and lantern light", "price": 3000},
]


static func price_of(city: Dictionary) -> int:
	return 0 if city.id == DevFlags.text("city") else city.price


static func is_open(city: Dictionary) -> bool:
	return price_of(city) == 0 or Wallet.has_city(city.id)


static func chosen_index() -> int:
	for id: String in [DevFlags.text("city"), Wallet.city]:
		for i in ALL.size():
			if ALL[i].id == id and is_open(ALL[i]):
				return i
	return 0

class_name Roster

const ALL: Array[Dictionary] = [
	{"id": "shino", "name": "Shino", "price": 0},
	{"id": "shibu", "name": "Shibu", "price": 150},
	{"id": "vivi", "name": "Vivi", "price": 300},
	{"id": "neko", "name": "Neko", "price": 500},
	{"id": "victoria", "name": "Victoria", "price": 750},
	{"id": "vita", "name": "Vita", "price": 1000},
]


static func index_of(id: String) -> int:
	return maxi(0, ALL.find_custom(func(runner: Dictionary) -> bool: return runner.id == id))

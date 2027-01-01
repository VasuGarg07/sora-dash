class_name Stage
extends Resource

@export var id := ""
@export var title := ""
@export var subtitle := ""
@export var dust := Color("#a89a94")
@export var start_time := 0.24
@export var sea := {}
@export var mirror := 3.9
@export var clouds := {}
@export var sky := {}
@export var mood := {}
@export var weathers: Array[Dictionary] = []
@export var roads: Array[Prefab] = []
@export var districts: Array[Dictionary] = []
@export var obstacles := {}
@export var life: Array[Dictionary] = []
@export var horizon: Texture2D

static var pickups: PickupSet
static var kept: Dictionary[String, Stage] = {}


static func path(city: String) -> String:
	return "res://assets/cities/%s/stage.res" % city


static func request(city: String) -> void:
	if not kept.has(city):
		ResourceLoader.load_threaded_request(path(city), "", true)


static func is_ready(city: String) -> bool:
	return kept.has(city) or ResourceLoader.load_threaded_get_status(path(city)) == ResourceLoader.THREAD_LOAD_LOADED


static func fetch(city: String) -> Stage:
	if not kept.has(city):
		var waiting := ResourceLoader.load_threaded_get_status(path(city)) != ResourceLoader.THREAD_LOAD_INVALID_RESOURCE
		kept[city] = ResourceLoader.load_threaded_get(path(city)) if waiting else load(path(city))
	return kept[city]


static func pickup(kind: String) -> Prefab:
	if not pickups:
		pickups = load("res://assets/cities/common/pickups.res")
	return pickups.models[kind]

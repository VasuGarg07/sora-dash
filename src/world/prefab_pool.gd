class_name PrefabPool
extends Node3D

const AWAY := Vector3(0, -500, 0)
const BEFORE_CAMERA := Vector3(0, 0, -20)

var idle: Dictionary = {}
var shown: Dictionary = {}


func take(prefab: Prefab) -> Node3D:
	var waiting: Array = idle.get_or_add(prefab, [])
	var node: Node3D = _make(prefab) if waiting.is_empty() else waiting.pop_back()
	node.rotation = Vector3.ZERO
	node.show()
	return node


func give(prefab: Prefab, node: Node3D) -> void:
	node.hide()
	idle[prefab].append(node)


func fill(prefab: Prefab, count: int) -> void:
	var waiting: Array = idle.get_or_add(prefab, [])
	while waiting.size() < count:
		var node := _make(prefab)
		node.position = AWAY
		node.hide()
		waiting.append(node)


func _make(prefab: Prefab) -> Node3D:
	var node := prefab.spawn()
	node.rotation_order = EULER_ORDER_XYZ
	add_child(node)
	return node


func show_all() -> void:
	var fresh := idle.keys().filter(func(prefab: Prefab) -> bool: return not shown.has(prefab) and not idle[prefab].is_empty())
	for prefab: Prefab in fresh:
		shown[prefab] = true
		idle[prefab][0].position = BEFORE_CAMERA
		idle[prefab][0].show()
	for i in 3:
		await get_tree().process_frame
	for prefab: Prefab in fresh:
		idle[prefab][0].hide()

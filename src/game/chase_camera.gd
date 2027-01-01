class_name ChaseCamera
extends Camera3D

const SWOOP_SECONDS := 1.1
const MENU_EYE := Vector3(-0.5, 1.5, 3.9)
const MENU_LOOK := Vector3(0, 1.35, 0)

var base_fov := 60.0
var swoop := 0.0
var shake := 0.0
var roll := 0.0
var zoom := 0.0
var thrill := 0.0 if GameConfig.calm() else 1.0


func _ready() -> void:
	near = 0.1
	far = 400
	keep_aspect = KEEP_HEIGHT
	get_viewport().size_changed.connect(_frame)
	_frame()


func jolt(amount: float) -> void:
	shake = maxf(shake, amount * thrill)


func show_menu() -> void:
	swoop = 0
	shake = 0
	roll = 0
	zoom = 0
	fov = base_fov
	look_at_from_position(MENU_EYE, MENU_LOOK)


func follow(hero: Vector3, lean: float, rush: float, dt: float) -> void:
	swoop = minf(1, swoop + dt / SWOOP_SECONDS)
	var k := smoothstep(0.0, 1.0, swoop)
	shake = GameConfig.damp(shake, 0, 7, dt)
	roll = GameConfig.damp(roll, lean * 0.022 * thrill, 10, dt)
	zoom = GameConfig.damp(zoom, rush * 16 * thrill, 3, dt)
	var eye := Vector3(hero.x * 0.65, 3.7 - rush * 0.5 + hero.y * 0.3, 5.6 - rush * 0.7)
	var look := Vector3(hero.x * 0.65, 1.7 + hero.y * 0.2, -7)
	eye = MENU_EYE.lerp(eye, k)
	eye.x += sin(k * PI) * 2.2 + (randf() - 0.5) * shake
	eye.y += (randf() - 0.5) * shake
	look_at_from_position(eye, MENU_LOOK.lerp(look, k))
	rotate_object_local(Vector3.BACK, roll)
	fov = lerpf(base_fov, base_fov + zoom, k)


func _frame() -> void:
	var size := get_viewport().get_visible_rect().size
	base_fov = 78.0 if size.x < size.y else 60.0
	fov = base_fov

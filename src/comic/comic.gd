extends CanvasLayer

const SpeedLines := preload("res://src/comic/effects/speed_lines.gd")
const Ring := preload("res://src/comic/effects/ring.gd")
const Kira := preload("res://src/comic/effects/kira.gd")
const StarNova := preload("res://src/comic/effects/star_nova.gd")
const ImpactRays := preload("res://src/comic/effects/impact_rays.gd")
const ImpactFlash := preload("res://src/comic/effects/impact_flash.gd")
const FocusLines := preload("res://src/comic/effects/focus_lines.gd")
const WindRibbon := preload("res://src/comic/effects/wind_ribbon.gd")
const InkBurst := preload("res://src/comic/effects/ink_burst.gd")
const AuraSwirl := preload("res://src/comic/effects/aura_swirl.gd")
const Cubes := preload("res://src/comic/effects/cubes.gd")
const MangaBubble := preload("res://src/comic/effects/manga_bubble.gd")
const Lettering := preload("res://src/comic/effects/lettering.gd")
const Confetti := preload("res://src/comic/effects/confetti.gd")

const WARM_SCALE := Vector2(0.0005, 0.0005)

var paused := false
var live: Array[ComicEffect] = []
var timers: Array[Dictionary] = []
var stage := Node2D.new()
var confetti_layer := CanvasLayer.new()


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	layer = 1
	confetti_layer.layer = 3
	add_child(stage)
	add_child(confetti_layer)


func _process(dt: float) -> void:
	if not paused and (live or timers):
		advance(minf(dt, 0.034))


func advance(dt: float) -> void:
	for timer in timers.duplicate():
		timer.wait -= dt
		if timer.wait <= 0.0:
			timers.erase(timer)
			timer.action.call()
	for i in range(live.size() - 1, -1, -1):
		if not live[i].advance(dt):
			live[i].queue_free()
			live.remove_at(i)


func later(seconds: float, action: Callable) -> void:
	timers.append({ wait = seconds, action = action })


func add(effect: ComicEffect) -> void:
	live.append(effect)
	stage.add_child(effect)


func screen() -> Vector2:
	return get_viewport().get_visible_rect().size


func unit() -> float:
	return minf(screen().y / 800.0, screen().x / 560.0)


func feet(hero: Vector3) -> Vector2:
	var camera := get_viewport().get_camera_3d()
	return camera.unproject_position(hero) if camera else screen() / 2.0


func chest(hero: Vector3) -> Vector2:
	return feet(hero + Vector3(0, 1.2, 0))


func shout(kind: StringName, word: StringName, at: Vector2, size: float, life: float, tone: Color, flip := 1.0) -> void:
	var bubble := MangaBubble.new(kind, at, size, life, tone, flip, screen().x)
	add(bubble)
	add(Lettering.new(word, bubble.position, size * 2.9, life, MangaBubble.TILT))


func dash(hero: Vector3, direction: int) -> void:
	var s := unit()
	add(SpeedLines.new(chest(hero) - Vector2(direction * 50 * s, 0), 9, PI if direction > 0 else 0.0, 90 * s, 80 * s, 0.28, Color.WHITE))


func jump(hero: Vector3) -> void:
	var s := unit()
	add(SpeedLines.new(feet(hero) - Vector2(0, 30 * s), 7, PI / 2, 70 * s, 55 * s, 0.3, Color.WHITE))


func land(hero: Vector3) -> void:
	var s := unit()
	add(Ring.new(feet(hero), Vector2(64, 15) * s, 0.28, 3 * s))


func slide(hero: Vector3) -> void:
	var s := unit()
	shout(&"speed", &"zuza", feet(hero) + Vector2(160, -60) * s, 36 * s, 0.6, Color("#cfc6ee"), -1)


func coin(at: Vector3) -> void:
	add(Kira.new(feet(at), 24 * unit(), 0.35, Color("#fff3a0"), Color("#e88a1a")))


func power(hero: Vector3) -> void:
	var at := chest(hero)
	var s := unit()
	add(StarNova.new(at, 150 * s, 0.45))
	shout(&"cloud", &"kiraan", at + Vector2(190, -140) * s, 46 * s, 0.9, Color("#ffe08a"))


func shield_break(hero: Vector3) -> void:
	var at := chest(hero)
	var s := unit()
	add(ImpactRays.new(at, 80 * s, 230 * s))
	add(Cubes.new(at, 14, 17 * s, 330 * s))
	shout(&"crack", &"bashi", at + Vector2(-190, -130) * s, 58 * s, 0.9, Color("#9adcf4"))


func speed_up(hero: Vector3) -> void:
	var s := unit()
	var size := screen()
	add(FocusLines.new(size / 2, size * Vector2(0.36, 0.38), size.x * 0.75, 60, 0.7))
	shout(&"speed", &"byun", chest(hero) + Vector2(-220, -80) * s, 48 * s, 0.8, Color("#ffc79a"))


func near_miss(hero: Vector3, side: int) -> void:
	var at := chest(hero)
	var s := unit()
	add(WindRibbon.new(at + Vector2(side * 60 * s, 0), 190 * s, -PI / 2, side, 13 * s))
	shout(&"speed", &"hyun", at + Vector2(side * 180, -100) * s, 36 * s, 0.65, Color("#cfc6ee"), side)


func fever(hero: Vector3) -> void:
	var at := chest(hero)
	var s := unit()
	add(InkBurst.new(at, 260 * s, 0.5))
	add(FocusLines.new(at, Vector2(230, 200) * s, screen().x, 70, 0.8))
	shout(&"burst", &"dododo", at - Vector2(0, 200 * s), 84 * s, 1.0, Color("#ffcf5a"))


func aura(hero: Vector3) -> void:
	add(AuraSwirl.new(feet(hero), 70 * unit(), 0.6))


func smash(hero: Vector3) -> void:
	var at := chest(hero)
	var s := unit()
	add(ImpactFlash.new(at - Vector2(0, 40 * s), 150 * s, 0.25))
	add(Cubes.new(at, 8, 15 * s, 380 * s))
	var side := -1 if ComicMath.chance() < 0.5 else 1
	shout(&"burst", &"don", at + Vector2(side * 200, -120) * s, 54 * s, 0.55, Color("#ffcf5a"))


func crash(hero: Vector3) -> void:
	var at := chest(hero)
	var s := unit()
	add(ImpactFlash.new(at, 230 * s, 0.4))
	add(FocusLines.new(at, Vector2(260, 210) * s, screen().x, 64, 0.7))
	later(0.07, func() -> void:
		add(Cubes.new(at, 18, 20 * s, 420 * s))
		shout(&"burst", &"dogon", at - Vector2(0, 190 * s), 108 * s, 1.15, Color("#ff9fc4")))


func celebrate() -> void:
	confetti_layer.add_child(Confetti.new(screen()))


func warm_up() -> void:
	var camera := get_viewport().get_camera_3d()
	var hero := camera.global_position - camera.global_basis.z * 8.0 if camera else Vector3.ZERO
	stage.scale = WARM_SCALE
	for one: Callable in [jump, land, slide, coin, power, shield_break, speed_up, fever, aura, smash, crash]:
		one.call(hero)
	dash(hero, 1)
	near_miss(hero, 1)
	celebrate()
	var paper := confetti_layer.get_child(-1)
	paper.scale = WARM_SCALE
	advance(0.03)
	advance(0.05)
	var was_paused := paused
	paused = true
	for i in 3:
		await RenderingServer.frame_post_draw
	paused = was_paused
	paper.queue_free()
	for effect in live:
		effect.queue_free()
	live.clear()
	timers.clear()
	stage.scale = Vector2.ONE

class_name Bench
extends Node

var game: Game
var frames: PackedFloat32Array = []
var render_cpu := 0.0
var render_gpu := 0.0
var scripts := 0.0
var worst_script := 0.0
var frame_start := 0
var last := 0
var begun := 0
var seconds := DevFlags.number("bench", 20)


func _ready() -> void:
	process_priority = 1000
	if DevFlags.has("unlocked"):
		DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	RenderingServer.viewport_set_measure_render_time(get_viewport().get_viewport_rid(), true)
	get_tree().process_frame.connect(func() -> void: frame_start = Time.get_ticks_usec())
	begun = Time.get_ticks_usec()
	last = begun


func _process(_delta: float) -> void:
	var now := Time.get_ticks_usec()
	frames.append((now - last) / 1000.0)
	if frames[-1] > 25:
		print("slow %.1f ms at %.1f s" % [frames[-1], (now - begun) / 1e6])
	last = now
	var view := get_viewport().get_viewport_rid()
	render_cpu += RenderingServer.viewport_get_measured_render_time_cpu(view) + RenderingServer.get_frame_setup_time_cpu()
	render_gpu += RenderingServer.viewport_get_measured_render_time_gpu(view)
	var spent := (Time.get_ticks_usec() - frame_start) / 1000.0
	if frames.size() < 4:
		return
	scripts += spent
	worst_script = maxf(worst_script, spent)
	if now - begun > seconds * 1e6:
		_report()
		get_tree().quit()


func _report() -> void:
	frames = frames.slice(3)
	var total := 0.0
	for frame in frames:
		total += frame
	frames.sort()
	var count := frames.size()
	print("BENCH frames=%d avg=%.2f p50=%.2f p95=%.2f p99=%.2f max=%.2f over16.7=%d over25=%d over33=%d" % [
		count, total / count, _share(0.5), _share(0.95), _share(0.99), frames[-1], _over(16.7), _over(25), _over(33.3)])
	print("BENCH script=%.2f script_max=%.2f render_cpu=%.2f render_gpu=%.2f distance=%d score=%d coins=%d" % [
		scripts / count, worst_script, render_cpu / count, render_gpu / count, game.run.distance, game.run.score(), game.run.coins])


func _share(part: float) -> float:
	return frames[int(frames.size() * part)]


func _over(limit: float) -> int:
	return frames.size() - frames.bsearch(limit)

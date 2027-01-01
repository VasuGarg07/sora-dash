class_name Music
extends AudioStreamPlayer

const CHUNK := 512
const OPEN := 9000.0
const MUFFLED := 420.0

var _band := Band.new(preload("res://assets/audio/notes.res"))
var _filter := AudioEffectLowPassFilter.new()
var _playback: AudioStreamGeneratorPlayback
var _orders: Array[Callable] = []
var _lock := Mutex.new()
var _thread := Thread.new()
var _leaving := false
var _sweep: Tween


func _ready() -> void:
	_filter.cutoff_hz = OPEN
	_filter.resonance = 1.122
	_filter.db = AudioEffectFilter.FILTER_6DB
	AudioServer.add_bus_effect(AudioServer.get_bus_index(bus), _filter)
	var generator := AudioStreamGenerator.new()
	generator.mix_rate = Band.RATE
	generator.buffer_length = 0.09
	stream = generator
	play()
	_playback = get_stream_playback()
	_thread.start(_perform)


func _exit_tree() -> void:
	_leaving = true
	_thread.wait_to_finish()
	stop()


func start() -> void:
	sweep(OPEN, 0.4)
	_order(func() -> void:
		_band.set_tempo(Song.BPM, 0.4)
		_band.playing = true)


func set_running(on: bool) -> void:
	_order(func() -> void: _band.playing = on)


func quicken(amount: float) -> void:
	_order(_band.set_tempo.bind(Song.BPM * (1.0 + amount * 0.18), 2.0))


func set_fever(on: bool) -> void:
	_order(_band.set_fever.bind(on))


func sweep(cutoff: float, seconds: float) -> void:
	if _sweep:
		_sweep.kill()
	_sweep = create_tween().set_ignore_time_scale()
	_sweep.tween_method(_set_cutoff, log(_filter.cutoff_hz), log(cutoff), seconds)


func _set_cutoff(value: float) -> void:
	_filter.cutoff_hz = exp(value)


func _order(order: Callable) -> void:
	_lock.lock()
	_orders.append(order)
	_lock.unlock()


func _perform() -> void:
	while not _leaving:
		if _playback.get_frames_available() < CHUNK:
			OS.delay_msec(3)
			continue
		_lock.lock()
		var orders := _orders
		_orders = []
		_lock.unlock()
		for order in orders:
			order.call()
		_playback.push_buffer(_band.mix(CHUNK))

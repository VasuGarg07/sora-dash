extends Node

const SETTINGS := "user://settings.cfg"
const MASTER := 0.7
const TAKES := 4
const USUAL_PAN := 0.325
const SOUNDS: Dictionary[StringName, Dictionary] = {
	&"start": { volume = 0.7 },
	&"move": { volume = 0.35 },
	&"jump": { volume = 0.5 },
	&"land": { volume = 0.5 },
	&"slide": { volume = 0.6 },
	&"step": { volume = 0.22, cooldown = 0.1 },
	&"coin": { volume = 0.14, rate = 0.85, cooldown = 0.09 },
	&"power_magnet": { volume = 0.6 },
	&"power_shield": { volume = 0.6 },
	&"power_jump": { volume = 0.6 },
	&"power_double": { volume = 0.6 },
	&"power_slow": { volume = 0.6 },
	&"power_over": { volume = 0.35 },
	&"shield_break": { volume = 0.8 },
	&"near_miss": { volume = 0.6 },
	&"smash": { volume = 0.7 },
	&"fever_start": { volume = 0.5 },
	&"fever_end": { volume = 0.4 },
	&"speed_up": { volume = 0.5 },
	&"crash": { volume = 0.9 },
	&"game_over": { volume = 0.6, delay = 0.9 },
	&"new_best": { volume = 0.7, delay = 0.9 },
}

var _streams: Dictionary[StringName, AudioStreamRandomizer] = {}
var _players: Dictionary[String, AudioStreamPlayer] = {}
var _last_played: Dictionary[StringName, float] = {}
var _panners: Dictionary[StringName, AudioEffectPanner] = {}
var _music := Music.new()
var _muted := false


func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS
	_add_bus(&"Music", &"Master")
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index(&"Music"), -15.0)
	_add_bus(&"Sfx", &"Master")
	AudioServer.add_bus_effect(AudioServer.get_bus_index(&"Sfx"), _sfx_limiter())
	for side: StringName in [&"SfxLeft", &"SfxRight"]:
		_add_bus(side, &"Sfx")
		_panners[side] = AudioEffectPanner.new()
		_panners[side].pan = -USUAL_PAN if side == &"SfxLeft" else USUAL_PAN
		AudioServer.add_bus_effect(AudioServer.get_bus_index(side), _panners[side])
	for sound in SOUNDS:
		_streams[sound] = _load_takes(sound)
		_player_for(sound, &"Sfx")
	for side in _panners:
		_player_for(&"move", side)
	_music.bus = &"Music"
	add_child(_music)
	var settings := ConfigFile.new()
	settings.load(SETTINGS)
	_apply_mute(settings.get_value("audio", "muted", false))


func play(sound: StringName, pan := 0.0) -> void:
	var delay: float = SOUNDS[sound].get("delay", 0.0)
	var at := Time.get_ticks_usec() / 1e6 + delay
	if absf(at - _last_played.get(sound, -9.0)) < SOUNDS[sound].get("cooldown", 0.03):
		return
	_last_played[sound] = at
	if delay:
		await get_tree().create_timer(delay, true, false, true).timeout
	var bus := &"Sfx"
	var gain := 1.0
	if pan:
		bus = &"SfxLeft" if pan < 0.0 else &"SfxRight"
		var angle := (pan + 1.0) * PI / 4.0
		gain = (cos(angle) + sin(angle)) / 2.0
		_panners[bus].pan = (sin(angle) - cos(angle)) / (2.0 * gain)
	var player := _player_for(sound, bus)
	player.volume_linear = SOUNDS[sound].volume * MASTER * gain
	player.play()


func play_music() -> void:
	_music.start()


func pause_music() -> void:
	_music.set_running(false)


func resume_music() -> void:
	_music.set_running(true)


func muffle_music() -> void:
	_music.sweep(Music.MUFFLED, 0.25)


func quicken_music(amount: float) -> void:
	_music.quicken(amount)


func fever_music(on: bool) -> void:
	_music.set_fever(on)


func set_muted(on: bool) -> void:
	_apply_mute(on)
	var settings := ConfigFile.new()
	settings.load(SETTINGS)
	settings.set_value("audio", "muted", on)
	settings.save(SETTINGS)


func toggle_mute() -> bool:
	set_muted(not _muted)
	return _muted


func is_muted() -> bool:
	return _muted


func _apply_mute(on: bool) -> void:
	_muted = on
	for bus: StringName in [&"Music", &"Sfx"]:
		AudioServer.set_bus_mute(AudioServer.get_bus_index(bus), on)


func _add_bus(bus: StringName, send: StringName) -> void:
	AudioServer.add_bus()
	AudioServer.set_bus_name(AudioServer.bus_count - 1, bus)
	AudioServer.set_bus_send(AudioServer.bus_count - 1, send)


func _sfx_limiter() -> AudioEffectCompressor:
	var limiter := AudioEffectCompressor.new()
	limiter.threshold = -3.0
	limiter.ratio = 20.0
	limiter.gain = 1.2
	limiter.attack_us = 3000.0
	limiter.release_ms = 100.0
	return limiter


func _load_takes(sound: StringName) -> AudioStreamRandomizer:
	var takes := AudioStreamRandomizer.new()
	takes.playback_mode = AudioStreamRandomizer.PLAYBACK_RANDOM_NO_REPEATS
	takes.random_pitch_semitones = 0.0
	takes.random_volume_offset_db = 0.0
	for take in TAKES:
		takes.add_stream(-1, load("res://assets/audio/sfx/%s_%d.wav" % [sound, take]))
	return takes


func _player_for(sound: StringName, bus: StringName) -> AudioStreamPlayer:
	var key := "%s %s" % [sound, bus]
	if not _players.has(key):
		var player := AudioStreamPlayer.new()
		player.stream = _streams[sound]
		player.bus = bus
		player.pitch_scale = SOUNDS[sound].get("rate", 1.0)
		player.max_polyphony = 4
		add_child(player)
		_players[key] = player
	return _players[key]

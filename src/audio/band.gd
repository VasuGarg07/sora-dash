class_name Band

const RATE := 44100
const ECHO_FRAMES := 16538
const ECHO_FEEDBACK := 0.28
const ECHO_DRY := 0.92388
const ECHO_WET := 0.382683
const FADE_FRAMES := 220
const NOISES := 8
const SPARKLE_OFF := -80.0
const SPARKLE_ON := -17.0

enum Line { DRY, ECHO, LEFT, RIGHT }

class Voice:
	var at: int
	var end: int
	var gain := 1.0
	var slope := 0.0
	var line := Line.DRY

var playing := false
var _tempo := Ramp.new(log(Song.BPM))
var _sparkle := Ramp.new(SPARKLE_OFF)
var _samples: PackedFloat32Array
var _places: Dictionary[StringName, Vector2i]
var _voices: Array[Voice] = []
var _sparkles: Array[Voice] = []
var _solo: Dictionary[String, Voice] = {}
var _echo := PackedFloat32Array()
var _echo_at := 0
var _step := 0
var _wait := 0.0


func _init(notes: Notes) -> void:
	_samples = notes.samples
	_places = notes.places
	_echo.resize(ECHO_FRAMES)


func set_tempo(bpm: float, seconds: float) -> void:
	_tempo.aim(log(bpm), seconds)


func set_fever(on: bool) -> void:
	_sparkle.aim(SPARKLE_ON if on else SPARKLE_OFF, 0.3)


func mix(frames: int) -> PackedVector2Array:
	var out := PackedVector2Array()
	while out.size() < frames:
		if playing and _wait <= 0.0:
			_play_step()
			_step = (_step + 1) % Song.STEPS
			_wait += 1.0
		var length := frames - out.size()
		var step_frames := RATE * 15.0 / exp(_tempo.value)
		if playing:
			length = clampi(ceili(_wait * step_frames), 1, length)
			_wait -= length / step_frames
		_tempo.advance(float(length) / RATE)
		out.append_array(_mix_part(length))
	return out


func _mix_part(length: int) -> PackedVector2Array:
	var before := _sparkle_gain()
	_sparkle.advance(float(length) / RATE)
	var change := (_sparkle_gain() - before) / length
	for voice in _sparkles:
		voice.gain = before
		voice.slope = change
	var lines: Array[PackedFloat32Array] = []
	for line in Line.size():
		lines.append(PackedFloat32Array())
		lines[line].resize(length)
	for voice in _voices:
		_add(voice, lines[voice.line], length)
	var is_alive := func(voice: Voice) -> bool: return voice.at < voice.end
	_voices = _voices.filter(is_alive)
	_sparkles = _sparkles.filter(is_alive)
	return _join(lines)


func _add(voice: Voice, target: PackedFloat32Array, length: int) -> void:
	var samples := _samples
	var at := voice.at
	var gain := voice.gain
	var slope := voice.slope
	var count := mini(length, voice.end - at)
	for i in count:
		target[i] += samples[at + i] * gain
		gain += slope
	voice.at += count
	voice.gain = gain


func _join(lines: Array[PackedFloat32Array]) -> PackedVector2Array:
	var dry := lines[Line.DRY]
	var sent := lines[Line.ECHO]
	var left := lines[Line.LEFT]
	var right := lines[Line.RIGHT]
	var echo := _echo
	var at := _echo_at
	var out := PackedVector2Array()
	out.resize(dry.size())
	for i in dry.size():
		var late := echo[at]
		var now := sent[i]
		echo[at] = now + late * ECHO_FEEDBACK
		at += 1
		if at == ECHO_FRAMES:
			at = 0
		var both := dry[i] + now * ECHO_DRY + late * ECHO_WET
		out[i] = Vector2(both + left[i], both + right[i])
	_echo_at = at
	return out


func _play_step() -> void:
	var bar := _step / 16
	var beat := _step % 16
	var chord := Song.CHORDS[bar]
	var tempo := _nearest_tempo()
	if _step % 2 == 0 and Song.MELODY[_step / 2]:
		_play_solo("lead", "%s_%d" % [Song.MELODY[_step / 2], tempo], Line.ECHO)
	if _sparkle.value > SPARKLE_OFF:
		var voice := _play("sparkle_%s_%d" % [chord[Song.ARPEGGIO[beat % 8]], tempo], Line.ECHO)
		_sparkles.append(voice)
	if beat in Song.CHORD_STEPS:
		_play("keys_%d_%d" % [bar, tempo])
	if beat in Song.BASS_LENGTHS:
		_play_solo("bass", "%s_%d_%d" % [Song.BASS_ROOTS[bar], Song.BASS_LENGTHS[beat], tempo])
	if beat in Song.KICK:
		_play_solo("kick", "0_%d" % tempo)
	if beat in Song.SNARE:
		_play_noise("clap")
	if beat in Song.HAT:
		_play_noise("tick")


func _play_noise(instrument: String) -> void:
	var take := randi() % NOISES
	_play("%s_%d" % [instrument, take], Line.LEFT)
	_play("%s_%d" % [instrument, (take + 1 + randi() % (NOISES - 1)) % NOISES], Line.RIGHT)


func _play_solo(instrument: String, note: String, line := Line.DRY) -> void:
	var last: Voice = _solo.get(instrument)
	if last:
		last.end = mini(last.end, last.at + FADE_FRAMES)
		last.slope = -last.gain / FADE_FRAMES
	_solo[instrument] = _play("%s_%s" % [instrument, note], line)


func _play(key: StringName, line := Line.DRY) -> Voice:
	var place := _places[key]
	var voice := Voice.new()
	voice.at = place.x
	voice.end = place.x + place.y
	voice.line = line
	_voices.append(voice)
	return voice


func _sparkle_gain() -> float:
	return db_to_linear(_sparkle.value - SPARKLE_ON)


func _nearest_tempo() -> int:
	var pace := exp(_tempo.value) / Song.BPM
	var best := 0
	for i in Song.TEMPOS.size():
		if absf(Song.TEMPOS[i] - pace) < absf(Song.TEMPOS[best] - pace):
			best = i
	return best

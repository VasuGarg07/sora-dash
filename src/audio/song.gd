class_name Song

const BPM := 116.0
const STEPS := 128
const TEMPOS: Array[float] = [0.82, 0.91, 1.0, 1.1, 1.2]

const CHORDS: Array[Array] = [
	["F3", "A3", "C4", "E4"], ["G3", "B3", "D4", "F4"], ["E3", "G3", "B3", "D4"], ["A3", "C4", "E4", "G4"],
	["D3", "F3", "A3", "C4"], ["G3", "B3", "D4", "F4"], ["C3", "E3", "G3", "B3"], ["A3", "C#4", "E4", "G4"],
]
const ARPEGGIO: Array[int] = [0, 1, 2, 3, 2, 1, 3, 2]
const BASS_ROOTS: Array[String] = ["F1", "G1", "E1", "A1", "D1", "G1", "C2", "A1"]
const BASS_LENGTHS: Dictionary[int, int] = { 0: 1, 6: 1, 8: 2, 12: 1, 14: 2 }
const CHORD_STEPS: Array[int] = [0, 6, 12]
const KICK: Array[int] = [0, 4, 8, 12, 15]
const SNARE: Array[int] = [4, 12]
const HAT: Array[int] = [2, 6, 10, 14, 15]
const MELODY: Array[String] = [
	"A4", "", "C5", "D5", "", "E5", "", "D5", "G5", "", "E5", "", "D5", "", "C5", "",
	"B4", "", "D5", "E5", "", "G5", "", "E5", "A5", "", "G5", "E5", "", "C5", "", "",
	"F4", "", "A4", "C5", "", "D5", "", "C5", "B4", "", "D5", "", "G5", "", "D5", "",
	"E5", "", "", "G5", "", "E5", "D5", "C5", "C#5", "", "E5", "", "G5", "", "A5", "",
]

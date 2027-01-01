class_name UiStyles

const INK := Color("1b0f45")
const DEEP := Color("150a38")
const RED := Color("ff3f5e")
const GOLD := Color("ffc62e")
const PINK := Color("ffb3cf")
const TEXT_SHADE := Color(0.047, 0.016, 0.173, 0.65)
const DROP := [10, 18, 0, Color(0.055, 0.024, 0.173, 0.5)]
const PURPLE := [[0.0, "6650c4"], [0.46, "40298f"], [1.0, "2d1b6e"]]
const PANEL_EDGE := [[3, 0, 0, Color(1, 1, 1, 0.34)], [-5, 0, 0, Color(0.047, 0.016, 0.173, 0.42)]]

const PLATE := {
	radius = 13, fill = PURPLE, inner = PANEL_EDGE, slant = 0.15838, accent_width = 9,
	outer = [[0, 0, 3, INK], [8, 0, 1, DEEP], DROP],
}
const CARD := {radius = 18, fill = PURPLE, inner = PANEL_EDGE, outer = [[0, 0, 3, INK], [8, 0, 1, DEEP], DROP]}
const CITY := {
	radius = 18, fill = [[0.0, "ff9a52"], [0.5, "e8502f"], [1.0, "b52c3a"]], inner = PANEL_EDGE,
	outer = [[0, 0, 3, INK], [8, 0, 1, DEEP], DROP],
}
const STAT := {radius = 14, fill = PURPLE, inner = PANEL_EDGE, outer = [[0, 0, 3, INK], [8, 0, 1, DEEP], DROP]}
const COIN := {
	radius = 99, coin = true, fill = [[0.0, "ffd53f"]],
	inner = [[0, 0, 3, Color("ffe98a")], [0, 0, 4.5, Color("c96f00")]],
	outer = [[0, 0, 2.5, INK], [4, 0, 1, DEEP]],
}
const ROUND := {
	radius = 99, gloss = 0.75, fill = [[0.0, "ff8fae"], [0.58, "ff3f6c"], [1.0, "e0244f"]],
	inner = [[-4, 0, 0, Color(0.471, 0, 0.157, 0.35)]],
	outer = [[0, 0, 3, INK], [0, 0, 3, Color("8c1238"), 1], DROP],
}
const FLAME := {
	radius = 99, gloss = 0.75, fill = [[0.0, "ff8f6a"], [0.6, "ff3f5e"], [1.0, "d81f4c"]],
	inner = [[-4, 0, 0, Color(0.431, 0, 0.157, 0.4)]], outer = [[0, 0, 3, INK], [5, 0, 3, DEEP]],
}
const POWER := {
	radius = 99, gloss = 0.7, inner = [[-4, 0, 0, Color(0, 0, 0, 0.28)]], outer = [[0, 0, 3, INK], [5, 0, 3, DEEP]],
}
const TRACK := {
	radius = 99, fill = [[0.0, "120733"], [1.0, "2c1a66"]], inner = [[4, 5, 0, Color(0, 0, 0, 0.75)]],
	outer = [[0, 0, 3, INK], [0, 0, 5, Color("8670dc")], [0, 0, 7.5, INK], [6, 0, 7, DEEP], DROP],
}
const LOADING_TRACK := {
	radius = 99, fill = [[0.0, "120733"], [1.0, "2c1a66"]], inner = [[4, 5, 0, Color(0, 0, 0, 0.75)]],
	outer = [[0, 0, 3, INK], [0, 0, 5, Color("8670dc")], [0, 0, 8, INK], [14, 22, 0, Color(0.055, 0.024, 0.173, 0.5)]],
}
const RIBBON := {
	radius = 8, fill = [[0.0, "ff7d97"], [0.52, "ff3f5e"], [1.0, "e02549"]],
	inner = [[2, 0, 0, Color(1, 1, 1, 0.5)], [-3, 0, 0, Color(0.471, 0, 0.157, 0.32)]],
	outer = [[0, 0, 3, INK], [5, 0, 3, Color("8c1238")], DROP],
}
const PLAY := {
	radius = 26, fill = [[0.0, "ffe877"], [0.46, "ffc62e"], [0.52, "ff9d1c"], [1.0, "ff8410"]],
	inner = [[4, 0, 0, Color("fff6c2")], [-6, 0, 0, Color(0.667, 0.235, 0, 0.38)]],
	outer = [[0, 0, 4, INK], [0, 0, 4, Color("a24a00"), 1], [4, 0, 4, INK, 1], [24, 26, 0, Color(0.055, 0.024, 0.173, 0.55)]],
}
const HOME := {radius = 15, fill = PURPLE, inner = PANEL_EDGE, outer = [[0, 0, 3, INK], [0, 0, 3, DEEP, 1], DROP]}
const KEY := {
	radius = 9, fill = [[0.0, "ffffff"], [1.0, "e6defa"]], inner = [[2, 0, 0, Color.WHITE]],
	outer = [[0, 0, 2.5, INK], [5, 0, 2.5, Color("9c8bd0")], [7, 0, 2.5, INK]],
}
const LINK := {
	radius = 11, fill = [[0.0, "ffffff"], [1.0, "e2d9f8"]], inner = [[2, 0, 0, Color.WHITE]],
	outer = [[0, 0, 2.5, INK], [5, 0, 2.5, DEEP]],
}

const SCORE := {size = 27, shades = [[3, 0, TEXT_SHADE]]}
const TAG := {size = 12, body = true, color = PINK, spacing = 0.06}
const RIBBON_TEXT := {size = 17, body = true, spacing = 0.07, shades = [[2, 0, Color(0.471, 0, 0.157, 0.6)]]}
const STAT_VALUE := {size = 28, line = 1.1, shades = [[3, 0, TEXT_SHADE]]}
const RUNNER := {size = 31, line = 1.15, shades = [[3, 0, TEXT_SHADE]]}
const CITY_NAME := {size = 26, line = 1.15, shades = [[3, 0, TEXT_SHADE]]}
const NOTE := {size = 14, body = true, color = PINK}
const CITY_NOTE := {size = 14, body = true, color = Color("ffe9c4")}
const PLAY_TEXT := {size = 48, line = 1.1, stroke = 8, stroke_color = Color("7a3200")}
const HOME_TEXT := {size = 17, body = true}
const KEY_TEXT := {size = 17, body = true, color = INK}
const HINT := {size = 17, body = true, shades = [[2, 4, INK], [0, 10, INK]]}
const CREDIT := {size = 14, body = true, stroke = 4, stroke_color = INK}
const SWIPES := {size = 18, body = true, stroke = 5, stroke_color = INK}
const FEVER := {size = 19, spacing = 0.16, stroke = 5, stroke_color = INK}
const BANNER := {size = 68, stroke = 13, stroke_color = INK, shades = [[6, 0, RED]]}
const BONUS := {size = 42, color = GOLD, stroke = 10, stroke_color = INK, shades = [[4, 0, Color("a24a00")]]}
const TRAVEL_TAG := {size = 17, body = true, color = PINK, spacing = 0.16}
const TRAVEL_NAME := {size = 84, line = 1.1, stroke = 12, stroke_color = INK, shades = [[6, 0, RED]]}
const STATUS := {size = 17, body = true, shades = [[2, 0, INK], [0, 8, INK]]}

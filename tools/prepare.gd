extends SceneTree

const SETTINGS := "[remap]\n\nimporter=\"texture\"\ntype=\"CompressedTexture2D\"\n\n[params]\n\ncompress/mode=%d\ncompress/high_quality=%s\ncompress/normal_map=2\nmipmaps/generate=true\nprocess/fix_alpha_border=%s\ndetect_3d/compress_to=0\n"


func _initialize() -> void:
	var from := OS.get_cmdline_user_args()[0]
	for city in DirAccess.get_directories_at(from):
		var out := "res://assets/cities/%s/" % city
		DirAccess.make_dir_recursive_absolute(out)
		for file in DirAccess.get_files_at(from.path_join(city)):
			var source := from.path_join(city).path_join(file)
			if file.ends_with(".png"):
				keep(Image.load_from_file(source), out + file, true)
			elif file.ends_with(".raw"):
				var size := int(file.get_basename().get_slice("_", 1))
				keep(Image.create_from_data(size, size, false, Image.FORMAT_RGBA8, FileAccess.get_file_as_bytes(source)), out + file.get_basename() + ".png", false)
	quit()


func keep(image: Image, path: String, fix: bool) -> void:
	var small := image.get_width() * image.get_height() <= 128 * 128
	image.save_png(path)
	FileAccess.open(path + ".import", FileAccess.WRITE).store_string(SETTINGS % [0 if small else 2, "true", str(fix).to_lower()])

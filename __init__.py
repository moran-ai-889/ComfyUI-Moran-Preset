import os
import json
from aiohttp import web
import server

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PRESET_FILE = os.path.join(BASE_DIR, "moran_presets.json")


def load_presets():
    if not os.path.exists(PRESET_FILE):
        return {}
    try:
        with open(PRESET_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def save_presets(presets):
    tmp_file = PRESET_FILE + ".tmp"
    with open(tmp_file, "w", encoding="utf-8") as f:
        json.dump(presets, f, ensure_ascii=False, indent=4)
    os.replace(tmp_file, PRESET_FILE)


class MoranTextPreset:
    def __init__(self):
        pass

    @classmethod
    def INPUT_TYPES(cls):
        presets = load_presets()
        preset_names = list(presets.keys())
        if not preset_names:
            preset_names = ["暂无预设"]

        return {
            "required": {
                "select_preset": (preset_names, {"default": preset_names[0]}),
                "new_preset_name": ("STRING", {"default": "", "placeholder": "输入新预设名称..."}),
                "text_to_save": ("STRING", {"multiline": True, "default": "", "placeholder": "在此输入要保存的提示词..."}),
            }
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("TEXT",)
    FUNCTION = "process_preset"
    OUTPUT_NODE = True
    CATEGORY = "墨染/文本工具"

    def process_preset(self, select_preset, new_preset_name, text_to_save):
        presets = load_presets()

        if new_preset_name.strip() and text_to_save.strip():
            presets[new_preset_name.strip()] = text_to_save
            save_presets(presets)
            return (text_to_save,)

        output_text = presets.get(select_preset, "")
        return (output_text,)


# --- 保存预设 ---
@server.PromptServer.instance.routes.post("/moran_preset/save")
async def save_preset_route(request):
    try:
        data = await request.json()
        name = (data.get("name") or "").strip()
        text = data.get("text") or ""

        if not name or not text.strip():
            return web.json_response({"status": "error", "message": "名称或文本不能为空"})

        presets = load_presets()
        presets[name] = text
        save_presets(presets)

        return web.json_response({"status": "success", "message": f"预设「{name}」保存成功"})
    except Exception as e:
        return web.json_response({"status": "error", "message": str(e)})


# --- 读取单个/全部预设 ---
@server.PromptServer.instance.routes.get("/moran_preset/load")
async def load_preset_route(request):
    name = request.query.get("name", "")
    presets = load_presets()
    return web.json_response({
        "status": "success",
        "name": name,
        "text": presets.get(name, "") if name else "",
        "presets": presets
    })


@server.PromptServer.instance.routes.get("/moran_preset/presets")
async def list_presets_route(request):
    return web.json_response({"status": "success", "presets": load_presets()})


NODE_CLASS_MAPPINGS = {
    "MoranTextPreset": MoranTextPreset
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "MoranTextPreset": "墨染文本预设 (Moran Text Preset)"
}

WEB_DIRECTORY = "./web"

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
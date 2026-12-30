import { app } from "../../scripts/app.js";

async function fetchPresetText(name) {
    if (!name) return "";
    try {
        const res = await fetch(`/moran_preset/load?name=${encodeURIComponent(name)}`);
        if (!res.ok) return "";
        const data = await res.json();
        if (typeof data.text === "string" && data.text) return data.text;
        if (data.presets && typeof data.presets[name] === "string") return data.presets[name];
        return "";
    } catch (e) {
        console.warn("[MoranPreset] 读取预设文本失败:", e);
        return "";
    }
}

function setWidgetValue(node, widget, value) {
    if (!widget) return;
    const text = value ?? "";
    widget.value = text;

    const candidates = [];
    if (widget.inputEl) candidates.push(widget.inputEl);
    if (widget.element) candidates.push(widget.element);
    if (widget.el) candidates.push(widget.el);

    for (const el of candidates) {
        if (!el) continue;
        const input = (el.tagName === "TEXTAREA" || el.tagName === "INPUT")
            ? el
            : el.querySelector?.("textarea, input");
        if (input) {
            input.value = text;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.dispatchEvent(new Event("change", { bubbles: true }));
        }
    }

    node?.setDirtyCanvas?.(true, true);
    app.graph?.setDirtyCanvas?.(true, true);
}

app.registerExtension({
    name: "Moran.TextPreset",

    async beforeRegisterNodeDef(nodeType, nodeData) {
        if (nodeData.name !== "MoranTextPreset") return;

        const origCreated = nodeType.prototype.onNodeCreated;
        nodeType.prototype.onNodeCreated = function () {
            if (origCreated) origCreated.apply(this, arguments);

            const node = this;
            const selectWidget = node.widgets?.find(w => w.name === "select_preset");
            const nameWidget = node.widgets?.find(w => w.name === "new_preset_name");
            const textWidget = node.widgets?.find(w => w.name === "text_to_save");

            const syncFromSelect = async (presetName) => {
                if (!presetName || presetName === "暂无预设" || !textWidget) return;
                const text = await fetchPresetText(presetName);
                setWidgetValue(node, textWidget, text);
                node.graph?.change?.();
            };

            // 下拉框切换时，自动把对应预设提示词填入文本框
            if (selectWidget) {
                const origCallback = selectWidget.callback;
                selectWidget.callback = async function (value) {
                    if (origCallback) {
                        try { await origCallback.apply(this, arguments); } catch {}
                    }
                    await syncFromSelect(value);
                };
            }

            // 节点刚创建时，自动填入当前选中预设的提示词
            setTimeout(() => {
                const current = selectWidget?.value;
                if (current && current !== "暂无预设") {
                    syncFromSelect(current);
                }
            }, 150);

            // 一键保存为新预设
            const saveButton = node.addWidget("button", "💾 一键保存为新预设", null, async () => {
                if (!nameWidget || !textWidget) return;

                const name = (nameWidget.value || "").trim();
                const text = textWidget.value || "";

                if (!name || !text.trim()) {
                    alert("请输入预设名称和提示词！");
                    return;
                }

                try {
                    const response = await fetch("/moran_preset/save", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ name, text })
                    });

                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    const result = await response.json();

                    if (result.status === "success") {
                        if (selectWidget) {
                            const opts = Array.isArray(selectWidget.options)
                                ? selectWidget.options
                                : (selectWidget.options?.values || []);

                            // 移除占位项
                            const placeholderIdx = opts.indexOf("暂无预设");
                            if (placeholderIdx !== -1) opts.splice(placeholderIdx, 1);

                            // 添加或覆盖新预设名
                            if (!opts.includes(name)) opts.push(name);

                            if (!Array.isArray(selectWidget.options)) {
                                selectWidget.options = selectWidget.options || {};
                                selectWidget.options.values = opts;
                            }

                            selectWidget.value = name;
                        }

                        setWidgetValue(node, textWidget, text);
                        if (nameWidget) nameWidget.value = "";
                        node.setDirtyCanvas?.(true, true);
                        app.graph?.setDirtyCanvas?.(true, true);
                    } else {
                        alert("保存失败: " + (result.message || "未知错误"));
                    }
                } catch (error) {
                    console.error("[MoranPreset] 保存失败:", error);
                    alert("保存失败，请查看浏览器控制台(F12)或后台黑框。");
                }
            });

            saveButton.serialize = false;
        };

        // 加载已有工作流时，如果下拉有预设但文本框是空的，自动补填
        const origConfigure = nodeType.prototype.onConfigure;
        nodeType.prototype.onConfigure = function () {
            if (origConfigure) origConfigure.apply(this, arguments);

            const node = this;
            setTimeout(async () => {
                const selectWidget = node.widgets?.find(w => w.name === "select_preset");
                const textWidget = node.widgets?.find(w => w.name === "text_to_save");
                if (!selectWidget?.value || selectWidget.value === "暂无预设" || !textWidget) return;
                if (!textWidget.value) {
                    const text = await fetchPresetText(selectWidget.value);
                    setWidgetValue(node, textWidget, text);
                }
            }, 200);
        };
    }
});
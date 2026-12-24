(function () {
  "use strict";
  var widget = document.querySelector("[data-redact-tool]");
  if (!widget) return;

  var zh = /^zh(?:-|$)/i.test(document.documentElement.lang || "");
  var fileInput = widget.querySelector("[data-redact-file]");
  var sampleBtn = widget.querySelector("[data-redact-sample]");
  var modeSelect = widget.querySelector("[data-redact-mode]");
  var strengthInput = widget.querySelector("[data-redact-strength]");
  var strengthValue = widget.querySelector("[data-redact-strength-value]");
  var undoBtn = widget.querySelector("[data-redact-undo]");
  var clearBtn = widget.querySelector("[data-redact-clear]");
  var exportBtn = widget.querySelector("[data-redact-export]");
  var statusEl = widget.querySelector("[data-redact-status]");
  var errorEl = widget.querySelector("[data-redact-error]");
  var stageWrap = widget.querySelector("[data-redact-stage]");
  var canvas = widget.querySelector("[data-redact-canvas]");
  var countEl = widget.querySelector("[data-redact-count]");
  var resultPanel = widget.querySelector("[data-redact-result]");
  var resultImg = widget.querySelector("[data-redact-output]");
  var resultMeta = widget.querySelector("[data-redact-meta]");
  var downloadLink = widget.querySelector("[data-redact-download]");
  var convertBlock = widget.querySelector("[data-tool-convert]");

  var ctx = canvas ? canvas.getContext("2d") : null;
  var MAX_BYTES = 20 * 1024 * 1024;
  var sourceCanvas = null;
  var boxes = [];
  var dragging = null;
  var exportUrl = null;

  function telemetry(event, fields) {
    if (typeof window.trackAnalyticsEvent === "function") {
      try {
        window.trackAnalyticsEvent(event, Object.assign({ tool: "screenshot_blur_redact" }, fields || {}));
      } catch (_) {}
    }
  }

  function setStatus(msg) { statusEl.textContent = msg; }
  function setError(msg) { errorEl.textContent = msg || ""; errorEl.hidden = !msg; }

  function updateControls() {
    var hasSource = !!sourceCanvas;
    undoBtn.disabled = !boxes.length;
    clearBtn.disabled = !boxes.length;
    exportBtn.disabled = !hasSource;
    countEl.textContent = zh
      ? "已添加打码区域：" + boxes.length + " 处"
      : "Redacted regions: " + boxes.length;
  }

  function pixelateRegion(targetCtx, x, y, w, h, blockSize) {
    var x0 = Math.max(0, Math.floor(x));
    var y0 = Math.max(0, Math.floor(y));
    var x1 = Math.min(targetCtx.canvas.width, Math.ceil(x + w));
    var y1 = Math.min(targetCtx.canvas.height, Math.ceil(y + h));
    var rw = x1 - x0;
    var rh = y1 - y0;
    if (rw <= 0 || rh <= 0) return;
    var imgData = targetCtx.getImageData(x0, y0, rw, rh);
    var d = imgData.data;
    var step = Math.max(6, blockSize);
    for (var by = 0; by < rh; by += step) {
      for (var bx = 0; bx < rw; bx += step) {
        var r = 0, g = 0, b = 0, a = 0, n = 0;
        var my = Math.min(rh, by + step);
        var mx = Math.min(rw, bx + step);
        for (var py = by; py < my; py += 1) {
          for (var px = bx; px < mx; px += 1) {
            var idx = (py * rw + px) * 4;
            r += d[idx]; g += d[idx + 1]; b += d[idx + 2]; a += d[idx + 3];
            n += 1;
          }
        }
        r = Math.round(r / n); g = Math.round(g / n); b = Math.round(b / n); a = Math.round(a / n);
        for (var py2 = by; py2 < my; py2 += 1) {
          for (var px2 = bx; px2 < mx; px2 += 1) {
            var idx2 = (py2 * rw + px2) * 4;
            d[idx2] = r; d[idx2 + 1] = g; d[idx2 + 2] = b; d[idx2 + 3] = a;
          }
        }
      }
    }
    targetCtx.putImageData(imgData, x0, y0);
  }

  function blurRegion(targetCtx, x, y, w, h, radius) {
    var x0 = Math.max(0, Math.floor(x));
    var y0 = Math.max(0, Math.floor(y));
    var x1 = Math.min(targetCtx.canvas.width, Math.ceil(x + w));
    var y1 = Math.min(targetCtx.canvas.height, Math.ceil(y + h));
    var rw = x1 - x0;
    var rh = y1 - y0;
    if (rw <= 0 || rh <= 0) return;
    // Fast 2-pass coarse downsample + smooth upscale for predictable cross-browser irreversible blur
    var factor = Math.max(8, Math.round(radius * 0.9));
    var sw = Math.max(2, Math.round(rw / factor));
    var sh = Math.max(2, Math.round(rh / factor));
    var tiny = document.createElement("canvas");
    tiny.width = sw;
    tiny.height = sh;
    var tctx = tiny.getContext("2d");
    tctx.imageSmoothingEnabled = true;
    tctx.drawImage(targetCtx.canvas, x0, y0, rw, rh, 0, 0, sw, sh);
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.drawImage(tiny, 0, 0, sw, sh, x0, y0, rw, rh);
    targetCtx.restore();
  }

  function applyBox(targetCtx, box) {
    if (box.mode === "blackout") {
      targetCtx.fillStyle = "#111827";
      targetCtx.fillRect(box.x, box.y, box.w, box.h);
    } else if (box.mode === "blur") {
      blurRegion(targetCtx, box.x, box.y, box.w, box.h, box.strength);
    } else {
      pixelateRegion(targetCtx, box.x, box.y, box.w, box.h, box.strength);
    }
  }

  function renderStage() {
    if (!sourceCanvas || !ctx) return;
    canvas.width = sourceCanvas.width;
    canvas.height = sourceCanvas.height;
    ctx.drawImage(sourceCanvas, 0, 0);
    boxes.forEach(function (box) { applyBox(ctx, box); });
    if (dragging) {
      var rx = Math.min(dragging.x0, dragging.x1);
      var ry = Math.min(dragging.y0, dragging.y1);
      var rw = Math.abs(dragging.x1 - dragging.x0);
      var rh = Math.abs(dragging.y1 - dragging.y0);
      ctx.save();
      ctx.strokeStyle = "#047857";
      ctx.lineWidth = Math.max(2, Math.round(canvas.width / 350));
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
    }
    updateControls();
  }

  function exportPng(sourceMode) {
    if (!sourceCanvas) return;
    var out = document.createElement("canvas");
    out.width = sourceCanvas.width;
    out.height = sourceCanvas.height;
    var octx = out.getContext("2d");
    octx.drawImage(sourceCanvas, 0, 0);
    boxes.forEach(function (box) { applyBox(octx, box); });
    out.toBlob(function (blob) {
      if (!blob) {
        setError(zh ? "无法导出 PNG，请重试。" : "Could not export PNG in this browser.");
        return;
      }
      if (exportUrl) URL.revokeObjectURL(exportUrl);
      exportUrl = URL.createObjectURL(blob);
      resultImg.src = exportUrl;
      resultImg.width = out.width;
      resultImg.height = out.height;
      downloadLink.href = exportUrl;
      downloadLink.download = "redacted-screenshot.png";
      resultPanel.hidden = false;
      if (convertBlock) convertBlock.hidden = false;
      var kb = (blob.size / 1024).toFixed(1);
      resultMeta.textContent = zh
        ? "已导出扁平化 PNG：" + out.width + " × " + out.height + " px · " + kb + " KiB · 共永久覆盖 " + boxes.length + " 处敏感区域。"
        : "Flattened PNG ready: " + out.width + " × " + out.height + " px · " + kb + " KiB · " + boxes.length + " region(s) permanently overwritten.";
      setStatus(zh ? "打码图片已生成，可直接下载，原图未上传。" : "Redacted PNG ready to download. Original pixels stayed on this device.");
      telemetry("tool_success", { mode: sourceMode || "export", regions: boxes.length });
    }, "image/png");
  }

  function loadDrawable(drawable, width, height, initialBoxes) {
    var off = document.createElement("canvas");
    off.width = width;
    off.height = height;
    off.getContext("2d").drawImage(drawable, 0, 0, width, height);
    sourceCanvas = off;
    boxes = initialBoxes ? initialBoxes.slice() : [];
    stageWrap.hidden = false;
    resultPanel.hidden = true;
    setError("");
    renderStage();
  }

  function pointerToCanvas(ev) {
    var rect = canvas.getBoundingClientRect();
    var scaleX = canvas.width / rect.width;
    var scaleY = canvas.height / rect.height;
    return {
      x: Math.max(0, Math.min(canvas.width, (ev.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height, (ev.clientY - rect.top) * scaleY))
    };
  }

  canvas.addEventListener("pointerdown", function (ev) {
    if (!sourceCanvas) return;
    ev.preventDefault();
    var pt = pointerToCanvas(ev);
    dragging = { x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y };
    if (canvas.setPointerCapture) canvas.setPointerCapture(ev.pointerId);
    renderStage();
  });

  canvas.addEventListener("pointermove", function (ev) {
    if (!dragging) return;
    ev.preventDefault();
    var pt = pointerToCanvas(ev);
    dragging.x1 = pt.x;
    dragging.y1 = pt.y;
    renderStage();
  });

  function finishDrag() {
    if (!dragging) return;
    var rx = Math.min(dragging.x0, dragging.x1);
    var ry = Math.min(dragging.y0, dragging.y1);
    var rw = Math.abs(dragging.x1 - dragging.x0);
    var rh = Math.abs(dragging.y1 - dragging.y0);
    dragging = null;
    if (rw >= 8 && rh >= 8) {
      boxes.push({
        x: rx,
        y: ry,
        w: rw,
        h: rh,
        mode: modeSelect.value,
        strength: Number(strengthInput.value) || 18
      });
      setStatus(zh ? "已添加打码区域，可继续框选或点击「导出打码 PNG」。" : "Region redacted. Drag another box or export the flattened PNG.");
    }
    renderStage();
  }

  canvas.addEventListener("pointerup", finishDrag);
  canvas.addEventListener("pointercancel", finishDrag);

  strengthInput.addEventListener("input", function () {
    strengthValue.textContent = strengthInput.value + " px";
  });

  undoBtn.addEventListener("click", function () {
    boxes.pop();
    renderStage();
  });

  clearBtn.addEventListener("click", function () {
    boxes = [];
    resultPanel.hidden = true;
    renderStage();
  });

  exportBtn.addEventListener("click", function () {
    exportPng("manual");
  });

  fileInput.addEventListener("change", function () {
    var file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError(zh ? "图片超过 20 MiB，请选择更小的截图。" : "Image exceeds 20 MiB. Choose a smaller screenshot.");
      return;
    }
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      setError(zh ? "仅支持 PNG、JPEG 和 WebP 截图。" : "Use a PNG, JPEG, or WebP screenshot.");
      return;
    }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      URL.revokeObjectURL(url);
      loadDrawable(img, img.naturalWidth, img.naturalHeight, []);
      setStatus(zh ? "截图已载入：直接在画布上按住拖动框选需要打码的区域。" : "Screenshot loaded. Drag rectangles over emails, numbers, or names to redact.");
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      setError(zh ? "无法读取该图片文件。" : "Could not decode that image file.");
    };
    img.src = url;
  });

  if (sampleBtn) {
    sampleBtn.addEventListener("click", function () {
      var mock = document.createElement("canvas");
      mock.width = 1200;
      mock.height = 720;
      var m = mock.getContext("2d");
      m.fillStyle = "#f1f5f9";
      m.fillRect(0, 0, 1200, 720);
      m.fillStyle = "#0f172a";
      m.fillRect(0, 0, 1200, 74);
      m.fillStyle = "#f8fafc";
      m.font = "700 28px -apple-system, BlinkMacSystemFont, sans-serif";
      m.fillText(zh ? "示例后台仪表盘（本地绘制，非真实数据）" : "Demo Billing Dashboard (Locally Drawn Sample)", 36, 47);

      m.fillStyle = "#ffffff";
      m.fillRect(44, 114, 1112, 410);
      m.strokeStyle = "#cbd5e1";
      m.lineWidth = 2;
      m.strokeRect(44, 114, 1112, 410);

      m.fillStyle = "#334155";
      m.font = "700 24px -apple-system, BlinkMacSystemFont, sans-serif";
      m.fillText(zh ? "客户邮箱：" : "Account Email:", 80, 184);
      m.fillText(zh ? "本月账单金额：" : "Monthly Payout:", 80, 274);
      m.fillText(zh ? "API 访问密钥：" : "Production API Key:", 80, 364);
      m.fillText(zh ? "桌面通知弹窗：" : "Slack Notification:", 80, 454);

      m.fillStyle = "#0f172a";
      m.font = "600 28px ui-monospace, SFMono-Regular, Menlo, monospace";
      m.fillText("alex.chen@acme-demo.example", 340, 184);
      m.fillText("$4,280.00 USD (Acct ••4829)", 340, 274);
      m.fillText("sk_demo_98a4f2c1e7b04199", 340, 364);
      m.fillStyle = "#b91c1c";
      m.fillText("HR: Q4 salary review attached...", 340, 454);

      m.fillStyle = "#065f46";
      m.font = "600 22px -apple-system, BlinkMacSystemFont, sans-serif";
      m.fillText(zh ? "提示：点击上方画布可继续框选更多打码区域" : "Tip: Drag anywhere on this canvas to add more redaction boxes", 48, 590);

      loadDrawable(mock, 1200, 720, [
        { x: 328, y: 150, w: 500, h: 48, mode: "pixelate", strength: 16 },
        { x: 328, y: 240, w: 480, h: 48, mode: "blur", strength: 18 },
        { x: 328, y: 330, w: 450, h: 48, mode: "blackout", strength: 18 }
      ]);
      exportPng("sample");
    });
  }

  strengthValue.textContent = (strengthInput.value || "18") + " px";
  updateControls();
  setStatus(zh ? "选择本地截图，或点击示例按钮一键体验打码效果。" : "Choose a local screenshot or click the sample button to try redacting immediately.");
})();

/*
    litaChix
    https://github.com/satopian/ChickenPaint_Be
    by satopian
    Customized from ChickenPaint by Nicholas Sherlock.
    GNU GENERAL PUBLIC LICENSE
    Version 3, 29 June 2007
    <http://www.gnu.org/licenses/>
*/
/*
    ChickenPaint
    
    ChickenPaint is a translation of ChibiPaint from Java to JavaScript
    by Nicholas Sherlock / Chicken Smoothie.
    
    ChibiPaint is Copyright (c) 2006-2008 Marc Schefer

    ChickenPaint is free software: you can redistribute it and/or modify
    it under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    ChickenPaint is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU General Public License for more details.

    You should have received a copy of the GNU General Public License
    along with ChickenPaint. If not, see <http://www.gnu.org/licenses/>.
*/

import ChickenPaint from "../ChickenPaint.js";

import CPPalette from "./CPPalette.js";
import CPCheckbox from "./CPCheckbox.js";
import CPColorSwatch from "./CPColorSwatch.js";
import CPSlider from "./CPSlider.js";
import { createCheckerboardPattern } from "./CPGUIUtils.js";

import CPColorBmp from "../engine/CPColorBmp.js";

import CPColor from "../util/CPColor.js";

import key from "../../lib/keymaster.js";

import { _ } from "../languages/lang.js";

/**
 * @param {CPCheckbox} checkbox
 * @param {CPSlider} slider
 * @returns {HTMLDivElement}
 */
function sliderCheckboxGroup(checkbox, slider) {
  let group = document.createElement("div");

  group.className = "chickenpaint-checkbox-slider-group";

  group.appendChild(checkbox.getElement());
  group.appendChild(slider.getElement());

  return group;
}

function fillCombobox(combo, optionNames) {
  for (let key in optionNames) {
    if (optionNames.hasOwnProperty(key)) {
      let option = document.createElement("option");

      option.appendChild(document.createTextNode(_(optionNames[key])));
      option.value = key;

      combo.appendChild(option);
    }
  }
}
/**
 * @param {ChickenPaint} controller
 */
function CPGradientPreview(controller) {
  let w = 150,
    h = 32,
    canvas = document.createElement("canvas"),
    canvasContext = canvas.getContext("2d"),
    checkerboard = createCheckerboardPattern(canvasContext),
    image = new CPColorBmp(w, h),
    imageCanvas = document.createElement("canvas"),
    imageCanvasContext = imageCanvas.getContext("2d"),
    gradient = controller.getCurGradient();

  function paint() {
    image.gradient(image.getBounds(), 0, 0, image.width, 0, gradient, true);
    if (imageCanvasContext) {
      imageCanvasContext.putImageData(
        /** @type {ImageData} */ (image.imageData),
        0,
        0,
        0,
        0,
        w,
        h,
      );
    }
    if (canvasContext) {
      canvasContext.fillRect(0, 0, canvas.width, canvas.height);
      canvasContext.drawImage(imageCanvas, 0, 0);
    }
  }

  this.getElement = function () {
    return canvas;
  };

  controller.on("gradientChange", function (_gradient) {
    gradient = _gradient;

    paint();
  });

  canvas.width = imageCanvas.width = w;
  canvas.height = imageCanvas.height = h;

  canvas.className = "chickenpaint-gradient-preview";
  if (canvasContext) {
    canvasContext.fillStyle = checkerboard;
  }

  paint();
}

/**
 * @this {any}
 */

export default class CPBrushPalette extends CPPalette {
  /**
   * @param {ChickenPaint} controller
   */
  constructor(controller) {
    super(controller, "brush", "Tool options");
    const brushPanel = new CPBrushPanel(controller),
      gradientPanel = new CPGradientPanel(controller),
      transformPanel = new CPTransformPanel(controller),
      selectPanel = new CPSelectionPanel(controller),
      panPanel = new CPPanPanel(controller),
      floodFillPanel = new CPFloodFillPanel(controller),
      colorPickerPanel = new CPColorPickerPanel(controller),
      body = this.getBodyElement();

    //touchmoveイベントのデフォルトの動作をキャンセル
    body.addEventListener(
      "touchmove",
      (e) => {
        e.preventDefault(); // デフォルトの動作をキャンセル
      },
      { passive: false },
    );

    body.appendChild(brushPanel.getElement());
    body.appendChild(gradientPanel.getElement());
    body.appendChild(transformPanel.getElement());
    body.appendChild(selectPanel.getElement());
    body.appendChild(panPanel.getElement());
    body.appendChild(floodFillPanel.getElement());
    body.appendChild(colorPickerPanel.getElement());

    function hideAllPanels() {
      brushPanel.getElement().style.display = "none";
      gradientPanel.getElement().style.display = "none";
      transformPanel.getElement().style.display = "none";
      selectPanel.getElement().style.display = "none";
      panPanel.getElement().style.display = "none";
      floodFillPanel.getElement().style.display = "none";
      colorPickerPanel.getElement().style.display = "none";
    }

    let currentMode = 0;
    /**
     * @param {number} mode
     */
    function updatePanelByMode(mode) {
      hideAllPanels();
      const maintainAspectCheckbox = selectPanel
        .getElement()
        .querySelector("#chickenpaint-s-maintainAspectCheckboxGroup"); //
      const duplicateSelectionCheckbox = selectPanel
        .getElement()
        .querySelector("#chickenpaint-s-duplicateSelectionCheckboxGroup"); //

      if (maintainAspectCheckbox instanceof HTMLElement) {
        maintainAspectCheckbox.style.display = "none"; // 非表示にする
      }
      if (duplicateSelectionCheckbox instanceof HTMLElement) {
        duplicateSelectionCheckbox.style.display = "none"; // 非表示にする
      }
      switch (mode) {
        case ChickenPaint.M_GRADIENTFILL:
          gradientPanel.getElement().style.display = "block";
          break;
        case ChickenPaint.M_TRANSFORM:
          transformPanel.getElement().style.display = "block";
          break;
        case ChickenPaint.M_RECT_SELECTION:
          selectPanel.getElement().style.display = "block";
          if (maintainAspectCheckbox instanceof HTMLElement) {
            maintainAspectCheckbox.style.display = ""; // 表示する
          }
          break;
        case ChickenPaint.M_MOVE_TOOL:
          selectPanel.getElement().style.display = "block";
          if (duplicateSelectionCheckbox instanceof HTMLElement) {
            duplicateSelectionCheckbox.style.display = ""; // 表示する
          }
          break;
        case ChickenPaint.M_ROTATE_CANVAS:
        case ChickenPaint.M_PAN_CANVAS:
          panPanel.getElement().style.display = "block";
          break;
        case ChickenPaint.M_FLOODFILL:
          floodFillPanel.getElement().style.display = "block";
          break;
        case ChickenPaint.M_COLOR_PICKER:
          colorPickerPanel.getElement().style.display = "block";
          break;
        default:
          brushPanel.getElement().style.display = "block";
          break;
      }
    }
    controller.on("modeChange", function (mode) {
      currentMode = mode;
      hideAllPanels();
      updatePanelByMode(mode);
    });

    document.addEventListener("keydown", (e) => {
      if (e.repeat) return; // キーが押され続けている場合は無視
      if (
        e.key.toLowerCase() === "r" ||
        (!(e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") ||
        e.key === " "
      ) {
        hideAllPanels();
        panPanel.getElement().style.display = "block";
      }
      const is_moove_toll = currentMode === ChickenPaint.M_MOVE_TOOL;
      if (!is_moove_toll && !(e.ctrlKey || e.metaKey) && e.altKey) {
        hideAllPanels();
        colorPickerPanel.getElement().style.display = "block";
      } else if ((e.ctrlKey || e.metaKey) && e.altKey) {
        hideAllPanels();
        updatePanelByMode(currentMode);
      }
    });
    document.addEventListener("keyup", (e) => {
      const is_moove_toll = currentMode === ChickenPaint.M_MOVE_TOOL;

      if (
        !is_moove_toll &&
        key.alt && // altはキーダウン
        (e.key.toLowerCase() === "control" || e.key.toLowerCase() === "meta")
      ) {
        hideAllPanels();
        colorPickerPanel.getElement().style.display = "block";
      } else if (
        e.key.toLowerCase() === "r" ||
        e.key.toLowerCase() === "z" ||
        e.key === " " ||
        e.key.toLowerCase() === "alt"
      ) {
        hideAllPanels();
        updatePanelByMode(currentMode);
      }
    });
    document.addEventListener("visibilitychange", (e) => {
      hideAllPanels();
      updatePanelByMode(currentMode);
    });
    document.addEventListener("mousedown", (e) => {
      if (e.button === 2 && controller.isColorPickerMode()) {
        hideAllPanels();
        colorPickerPanel.getElement().style.display = "block";
      }
    });
    document.addEventListener("mouseup", (e) => {
      if (e.button !== 2) return;
      hideAllPanels();
      updatePanelByMode(currentMode);
    });
  }
}

/**
 * @param {ChickenPaint} controller
 */
function CPBrushPanel(controller) {
  const TIP_NAMES = [
      "Round Pixelated",
      "Round Hard Edge",
      "Round Soft",
      "Square Pixelated",
      "Square Hard Edge",
    ],
    /** @desc ブラシサイズ変更のショートカットキーで変化する値 */
    BRUSH_SIZES = [
      1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30,
      35, 40, 45, 50, 60, 70, 80, 90, 100, 125, 150, 200,
    ];

  const panel = document.createElement("div");
  const tipCombo = document.createElement("select");
  const alphaCB = new CPCheckbox(
    false,
    _("Control brush opacity with pen pressure"),
  );
  const alphaSlider = new CPSlider(0, 255, false, false, 0, 1);
  const sizeCB = new CPCheckbox(
    true,
    _("Control brush size with pen pressure"),
  );

  const sizeSlider = new CPSlider(1, 150, false, true, 0, 3.8, true);
  const scatteringCB = new CPCheckbox(
    false,
    _("Control brush scattering with pen pressure"),
  );
  const scatteringSlider = new CPSlider(0, 1000, false, true);
  const resatSlider = new CPSlider(0, 100, false, false, 0, 1);
  const bleedSlider = new CPSlider(0, 100, false, false, 0, 1);
  const spacingSlider = new CPSlider(0, 100, false, true);
  const smoothingSlider = new CPSlider(0, 100, false, true);
  const brushPreview = new CPBrushPalette.CPBrushPreview(controller);

  function fillWithInitialValues() {
    alphaCB.setValue(controller.getBrushInfo().pressureAlpha);
    alphaSlider.setValue(controller.getAlpha());

    sizeCB.setValue(controller.getBrushInfo().pressureSize);
    sizeSlider.setValue(controller.getBrushSize());

    scatteringCB.setValue(controller.getBrushInfo().pressureScattering);
    scatteringSlider.setValue(~~(controller.getBrushInfo().scattering * 100));

    tipCombo.value = controller.getBrushInfo().tip;

    resatSlider.setValue(~~(controller.getBrushInfo().resat * 100));
    bleedSlider.setValue(~~(controller.getBrushInfo().bleed * 100));
    spacingSlider.setValue(~~(controller.getBrushInfo().spacing * 100));
    smoothingSlider.setValue(~~(controller.getBrushInfo().smoothing * 100));
  }

  this.getElement = function () {
    return panel;
  };

  alphaSlider.title = function (value) {
    return _("Opacity") + ": " + value;
  };

  alphaSlider.on("valueChange", function (value) {
    controller.setAlpha(value);
  });

  sizeSlider.title = function (value) {
    return _("Brush size") + ": " + value;
  };

  sizeSlider.on("valueChange", function (value) {
    controller.setBrushSize(value);
  });

  resatSlider.title = function (value) {
    return _("Color") + ": " + value + "%";
  };

  resatSlider.on("valueChange", function (value) {
    controller.getBrushInfo().resat = value / 100.0;
    controller.callToolListeners();
  });

  bleedSlider.title = function (value) {
    return _("Blend") + ": " + value + "%";
  };

  bleedSlider.on("valueChange", function (value) {
    controller.getBrushInfo().bleed = value / 100.0;
    controller.callToolListeners();
  });

  spacingSlider.title = function (value) {
    return _("Spacing") + ": " + value + "%";
  };

  spacingSlider.on("valueChange", function (value) {
    controller.getBrushInfo().spacing = value / 100.0;
    controller.callToolListeners();
  });

  scatteringSlider.title = function (value) {
    return _("Scattering") + ": " + value + "%";
  };

  scatteringSlider.on("valueChange", function (value) {
    controller.getBrushInfo().scattering = value / 100.0;
    controller.callToolListeners();
  });

  smoothingSlider.title = function (value) {
    return _("Smoothing") + ": " + value + "%";
  };

  smoothingSlider.on("valueChange", function (value) {
    controller.getBrushInfo().smoothing = value / 100.0;
    controller.callToolListeners();
  });

  scatteringCB.on("valueChange", function (state) {
    controller.getBrushInfo().pressureScattering = state;
    controller.callToolListeners();
  });

  alphaCB.on("valueChange", function (state) {
    controller.getBrushInfo().pressureAlpha = state;
    controller.callToolListeners();
  });

  sizeCB.on("valueChange", function (state) {
    controller.getBrushInfo().pressureSize = state;
    controller.callToolListeners();
  });

  tipCombo.addEventListener("change", function (e) {
    controller.getBrushInfo().tip = parseInt(tipCombo.value, 10);
    tipCombo.blur();
  });
  //キーボード操作時にフォーカスを外して、ショートカットキーが使えるようにする
  window.addEventListener("keydown", (e) => {
    tipCombo.blur();
  });

  tipCombo.className = "form-control form-control-sm";
  tipCombo.tabIndex = -1;

  fillCombobox(tipCombo, TIP_NAMES);

  panel.appendChild(tipCombo);

  panel.appendChild(brushPreview.getElement());

  panel.appendChild(sliderCheckboxGroup(sizeCB, sizeSlider));
  panel.appendChild(sliderCheckboxGroup(alphaCB, alphaSlider));
  panel.appendChild(resatSlider.getElement());
  panel.appendChild(bleedSlider.getElement());
  panel.appendChild(spacingSlider.getElement());
  panel.appendChild(sliderCheckboxGroup(scatteringCB, scatteringSlider));
  panel.appendChild(smoothingSlider.getElement());

  fillWithInitialValues();

  controller.on("toolChange", function (tool, toolInfo) {
    if (tool == 0) {
      sizeSlider.maxValue = 100;
    } else if (tool == 2) {
      sizeSlider.maxValue = 20;
    } else {
      sizeSlider.maxValue = 150;
    }
    sizeSlider.overflowMax = 200; // ドラッグで到達できる上限

    alphaSlider.setValue(toolInfo.alpha);
    sizeSlider.setValue(toolInfo.size, true);
    sizeCB.setValue(toolInfo.pressureSize);
    alphaCB.setValue(toolInfo.pressureAlpha);
    tipCombo.value = toolInfo.tip;
    scatteringCB.setValue(toolInfo.pressureScattering);

    if (~~(toolInfo.resat * 100.0) != resatSlider.value) {
      resatSlider.setValue(~~(toolInfo.resat * 100.0));
    }

    if (~~(toolInfo.bleed * 100.0) != bleedSlider.value) {
      bleedSlider.setValue(~~(toolInfo.bleed * 100.0));
    }

    if (~~(toolInfo.spacing * 100.0) != spacingSlider.value) {
      spacingSlider.setValue(~~(toolInfo.spacing * 100.0));
    }

    if (~~(toolInfo.scattering * 100.0) != scatteringSlider.value) {
      scatteringSlider.setValue(~~(toolInfo.scattering * 100.0));
    }

    if (~~(toolInfo.smoothing * 100.0) != smoothingSlider.value) {
      smoothingSlider.setValue(~~(toolInfo.smoothing * 100.0));
    }
  });

  key("1,2,3,4,5,6,7,8,9,0", function (event, handler) {
    let shortcut = parseInt(handler.shortcut, 10);

    if (shortcut == 0) {
      shortcut = 10;
    }

    controller.setAlpha(Math.round((shortcut / 10) * 255));
  });

  key("{,[", function () {
    let size = controller.getBrushSize();

    for (let i = BRUSH_SIZES.length - 1; i >= 0; i--) {
      if (size > BRUSH_SIZES[i]) {
        controller.setBrushSize(BRUSH_SIZES[i]);
        break;
      }
    }
  });

  key("},]", function () {
    let size = controller.getBrushSize();

    for (let i = 0; i < BRUSH_SIZES.length; i++) {
      if (size < BRUSH_SIZES[i]) {
        controller.setBrushSize(BRUSH_SIZES[i]);
        break;
      }
    }
  });
}

/**
 * @param {ChickenPaint} controller
 */
CPBrushPalette.CPBrushPreview = function (controller) {
  let size = 16,
    canvas = document.createElement("canvas"),
    canvasContext = canvas.getContext("2d"),
    mouseCaptured = false;

  function paint() {
    if (!canvasContext) {
      return;
    }
    canvasContext.clearRect(0, 0, canvas.width, canvas.height);

    canvasContext.beginPath();
    canvasContext.arc(
      canvas.width / 2,
      canvas.height / 2,
      (size / 2) * window.devicePixelRatio,
      0,
      Math.PI * 2,
    );
    canvasContext.stroke();
  }

  function handlePointerDrag(e) {
    const rect = canvas.getBoundingClientRect();
    const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const x = pt.x - canvas.clientWidth / 2;
    const y = pt.y - canvas.clientHeight / 2;
    const newSize = Math.round(Math.sqrt(x * x + y * y) * 2);

    let size = Math.max(1, Math.min(200, newSize));

    paint();
    controller.setBrushSize(size);
  }

  /**
   * @param {PointerEvent} e
   */
  function handlePointerUp(e) {
    if (mouseCaptured) {
      mouseCaptured = false;
      document.removeEventListener("pointerup", handlePointerUp, {
        capture: false,
      });
      document.removeEventListener("pointercancel", handlePointerUp, {
        capture: false,
      });
      document.removeEventListener("pointermove", handlePointerDrag, {
        capture: false,
      });
    }
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (!mouseCaptured) {
      mouseCaptured = true;

      document.addEventListener("pointerup", handlePointerUp, {
        passive: true,
        capture: false,
      });
      document.addEventListener("pointercancel", handlePointerUp, {
        passive: true,
        capture: false,
      });
      document.addEventListener("pointermove", handlePointerDrag, {
        passive: true,
        capture: false,
      });

      handlePointerDrag(e);
    }
  });

  this.getElement = function () {
    return canvas;
  };

  controller.on("toolChange", function (tool, toolInfo) {
    if (toolInfo.size != size) {
      size = toolInfo.size;
      paint();
    }
  });

  canvas.width = 64;
  canvas.height = 64;

  if (window.devicePixelRatio > 1) {
    canvas.style.width = canvas.width + "px";
    canvas.style.height = canvas.height + "px";

    canvas.width = canvas.width * window.devicePixelRatio;
    canvas.height = canvas.height * window.devicePixelRatio;
  }

  canvas.className = "chickenpaint-brush-preview";
  if (canvasContext) {
    canvasContext.strokeStyle = "black";
    canvasContext.lineWidth = 1.0 * window.devicePixelRatio;
  }

  paint();
};
/**
 * @param {ChickenPaint} controller
 */
function CPGradientPanel(controller) {
  const gradientPanel = document.createElement("div"),
    gradientPreview = new CPGradientPreview(controller),
    gradientStartSwatch = new CPColorSwatch(
      new CPColor(controller.getCurGradient()[0] & 0xffffff),
      controller.getCurGradient()[0] >>> 24,
      gradientPanel,
    ),
    gradientEndSwatch = new CPColorSwatch(
      new CPColor(controller.getCurGradient()[1] & 0xffffff),
      controller.getCurGradient()[1] >>> 24,
      gradientPanel,
    );

  function updateGradient() {
    const gradient = [
      (gradientStartSwatch.getAlpha() << 24) |
        gradientStartSwatch.getColorRgb(),
      (gradientEndSwatch.getAlpha() << 24) | gradientEndSwatch.getColorRgb(),
    ];

    controller.setCurGradient(gradient);
  }

  this.getElement = function () {
    return gradientPanel;
  };

  gradientPanel.className = "chickenpaint-gradient-panel";
  gradientPanel.style.display = "none";

  gradientStartSwatch.on("colorChange", updateGradient);
  gradientStartSwatch.on("alphaChange", updateGradient);
  gradientEndSwatch.on("colorChange", updateGradient);
  gradientEndSwatch.on("alphaChange", updateGradient);

  let title, colorsGroup, colorGroup;

  title = document.createElement("p");
  title.textContent = _("Gradient");

  gradientPanel.appendChild(title);
  gradientPanel.appendChild(gradientPreview.getElement());

  colorsGroup = document.createElement("div");
  colorsGroup.className = "chickenpaint-gradient-colors";

  colorGroup = document.createElement("div");
  colorGroup.className = "chickenpaint-gradient-start-color";

  colorGroup.appendChild(gradientStartSwatch.getElement());

  colorsGroup.appendChild(colorGroup);

  colorGroup = document.createElement("div");
  colorGroup.className = "chickenpaint-gradient-end-color";

  colorGroup.appendChild(gradientEndSwatch.getElement());

  colorsGroup.appendChild(colorGroup);

  gradientPanel.appendChild(colorsGroup);
}

// ボタンにアイコンを設定
function setButtonIcon(button, iconClass) {
  const text = button.textContent;
  button.textContent = "";

  // ボタン自体を flex に
  button.classList.add(
    "d-flex",
    "align-items-center",
    "justify-content-center",
    "position-relative",
  );

  // 左端からの開始位置（パディング）を設定
  const startOffset = "0.35rem";
  button.style.paddingLeft = startOffset;

  if (iconClass) {
    const icon = document.createElement("span");
    icon.className = `md-panel ${iconClass}`;
    icon.style.flex = "0 0 auto"; // 縮まない
    icon.style.marginRight = "0"; // アイコンとテキストの間隔
    button.prepend(icon);
  }

  const spanText = document.createElement("span");
  spanText.textContent = text;
  spanText.style.flex = "1 1 auto"; // 残りスペースを使う
  spanText.style.textAlign = "center"; // 中央寄せ
  button.appendChild(spanText);
}

/**
 * @param {ChickenPaint} controller
 */
function CPTransformPanel(controller) {
  const TRANSFORM_INTERPOLATION = { smooth: _("Smooth"), sharp: _("Sharp") };

  let panel = document.createElement("div"),
    acceptButton = document.createElement("button"),
    rejectButton = document.createElement("button"),
    interpCombo = document.createElement("select");

  this.getElement = function () {
    return panel;
  };

  panel.className = "chickenpaint-transform-panel";
  panel.style.display = "none";

  acceptButton.type = "button";
  rejectButton.type = "button";

  acceptButton.className = "btn btn-primary btn-block";
  rejectButton.className = "btn btn-light btn-block";

  acceptButton.textContent = _("Apply transform");
  rejectButton.textContent = _("Cancel");

  setButtonIcon(acceptButton, "icon-md-circle");
  setButtonIcon(rejectButton, "icon-md-close");

  interpCombo.addEventListener("change", function (e) {
    controller.setTransformInterpolation(this.value);
  });

  interpCombo.className = "form-control chickenpaint-transform-interpolation";
  fillCombobox(interpCombo, TRANSFORM_INTERPOLATION);

  let interpGroup = document.createElement("div"),
    interpLabel = document.createElement("label");

  interpLabel.textContent = _("Transform style");

  interpGroup.className = "form-group";
  interpGroup.appendChild(interpLabel);
  interpGroup.appendChild(interpCombo);

  panel.appendChild(interpGroup);

  let buttonGroup = document.createElement("div");

  buttonGroup.appendChild(acceptButton);
  buttonGroup.appendChild(rejectButton);

  buttonGroup.className = "form-group";

  panel.appendChild(buttonGroup);

  let { wrapper: maintainAspectGroup, checkbox: maintainAspectCheckbox } =
    createBootstrapCheckbox(
      "chickenpaint-t-maintainAspectCheckbox",
      _("Constrain"),
      true,
    );

  // パネルに追加
  panel.appendChild(maintainAspectGroup);

  acceptButton.addEventListener("click", function (e) {
    controller.actionPerformed({ action: "CPTransformAccept" });
    e.preventDefault();
  });

  rejectButton.addEventListener("click", function (e) {
    controller.actionPerformed({ action: "CPTransformReject" });
    e.preventDefault();
  });

  // ローカル変数から直接リスナーを追加

  panel.addEventListener("change", (e) => {
    if (
      e.target instanceof HTMLElement &&
      e.target.classList.contains("form-check-input")
    ) {
      e.target.blur();
    }
  });
}
/**
 * 選択パネル
 * @param {ChickenPaint} controller
 */
function CPSelectionPanel(controller) {
  let panel = document.createElement("div"),
    formGroup = document.createElement("div"),
    label = document.createElement("label"),
    selectAllButton = document.createElement("button"),
    deselectButton = document.createElement("button"),
    transformButton = document.createElement("button"); // 追加

  this.getElement = function () {
    return panel;
  };

  panel.className = "chickenpaint-selection-panel";
  panel.style.display = "none"; // 初期非表示
  formGroup.className = "form-group";

  // ラベルのみ使用
  label.textContent = _("Selection"); // 「選択範囲」
  formGroup.appendChild(label);

  // 「塗り潰し」ボタン
  selectAllButton.type = "button";
  selectAllButton.className = "btn btn-light btn-block";
  selectAllButton.textContent = _("Fill");
  selectAllButton.addEventListener("click", function (e) {
    controller.actionPerformed({ action: "CPFill" });
    e.preventDefault();
  });
  setButtonIcon(selectAllButton, "icon-md-ink_selection");
  formGroup.appendChild(selectAllButton);

  // 「選択解除」ボタン
  deselectButton.type = "button";
  deselectButton.className = "btn btn-light btn-block deselectButton";
  deselectButton.textContent = _("Deselect");
  deselectButton.addEventListener("click", function (e) {
    controller.actionPerformed({ action: "CPDeselectAll" });
    e.preventDefault();
  });
  setButtonIcon(deselectButton, "icon-md-deselect");
  formGroup.appendChild(deselectButton);

  // 「変形」ボタン

  transformButton.type = "button";
  transformButton.className = "btn btn-primary btn-block";
  transformButton.textContent = _("Transform");
  transformButton.addEventListener("click", function (e) {
    controller.actionPerformed({ action: "CPTransform" });
    e.preventDefault();
  });
  setButtonIcon(transformButton, "icon-md-resize");
  formGroup.appendChild(transformButton);

  panel.appendChild(formGroup);

  //チェックボックスの作成
  let { wrapper: maintainAspectGroup, checkbox: maintainAspectCheckbox } =
    createBootstrapCheckbox(
      "chickenpaint-s-maintainAspectCheckbox",
      _("Constrain"),
      false,
    );
  // パネルに追加
  panel.appendChild(maintainAspectGroup);
  let {
    wrapper: duplicateSelectionGroup,
    checkbox: duplicateSelectionCheckbox,
  } = createBootstrapCheckbox(
    "chickenpaint-s-duplicateSelectionCheckbox",
    _("Duplicate"),
    false,
  );
  // パネルに追加
  panel.appendChild(duplicateSelectionGroup);

  panel.addEventListener("change", (e) => {
    if (
      e.target instanceof HTMLElement &&
      e.target.classList.contains("form-check-input")
    ) {
      e.target.blur();
    }
  });
}
//Bootstrapのチェックボックスを作成
function createBootstrapCheckbox(id, title, checked = false) {
  // チェックボックス作成
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = id;
  checkbox.className = "form-check-input";
  checkbox.checked = checked;

  // フォーカス時の青枠を消す
  checkbox.style.outline = "none";
  checkbox.style.boxShadow = "none";
  //タブキーでのフォーカスを無効にする
  checkbox.tabIndex = -1;
  // ラベル作成
  const label = document.createElement("label");
  label.className = "form-check-label";
  label.setAttribute("for", id);
  label.textContent = title;

  // ラッパー div
  const wrapper = document.createElement("div");
  wrapper.className = "form-check";
  wrapper.id = id + "Group";
  wrapper.appendChild(checkbox);
  wrapper.appendChild(label);

  // チェック状態取得用に input を返す場合は一緒に返す
  return { wrapper, checkbox };
}
/**
 * @param {ChickenPaint} controller
 */
function CPPanPanel(controller) {
  let panel = document.createElement("div");
  let formGroup = document.createElement("div");
  let label = document.createElement("label");
  let resetButton = document.createElement("button");

  let zoomSlider = new CPSlider(10, 800, false, true, 180, 3.13);
  let rotationSlider = new CPSlider(-180, 180, false, false, 180);

  panel.className = "chickenpaint-pan-panel";
  panel.style.display = "none"; // 初期非表示
  panel.appendChild(zoomSlider.getElement());

  formGroup.className = "form-group";

  // ラベルのみ使用
  label.textContent = _("Zoom and Rotate"); //「ズームと回転」
  formGroup.appendChild(label);
  formGroup.appendChild(label);
  panel.appendChild(formGroup);
  // 「表示を初期化」ボタン
  resetButton.type = "button";
  resetButton.className = "btn btn-primary btn-block";
  resetButton.style.outline = "none";

  resetButton.textContent = _("Reset View");
  resetButton.addEventListener("click", function (e) {
    controller.actionPerformed({ action: "CPResetZoomAndRotation" });
    e.preventDefault();
  });
  setButtonIcon(resetButton, "icon-md-restart_alt");
  formGroup.appendChild(resetButton);
  panel.appendChild(formGroup);
  function fillWithInitialValues() {
    zoomSlider.setValue(controller.getZoom() * 100);
    rotationSlider.setValue(controller.getRotationDegrees());
  }

  /**
   * @param {number} value
   * @returns {string}
   */
  zoomSlider.title = function (value) {
    return _("Zoom") + ": " + value + "%";
  };
  /**
   * @param {number} value
   * @returns {string}
   */
  rotationSlider.title = function (value) {
    return _("Rotation") + ": " + value + "°";
  };

  /**
   * @param {number} value
   */
  zoomSlider.on("valueChange", function (value) {
    controller.zoomOnCenter(value / 100);
  });
  /**
   * @param {number} value
   */
  rotationSlider.on("valueChange", function (value) {
    controller.setRotationDegrees(value);
  });

  panel.appendChild(zoomSlider.getElement());
  panel.appendChild(rotationSlider.getElement());

  this.getElement = function () {
    return panel;
  };

  fillWithInitialValues();

  document.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault(); // これでスクロール抑制できる
      updateSlider();
    },
    { passive: false },
  );
  //スライダーを更新
  const updateSlider = () => {
    zoomSlider.setValue(controller.getZoom() * 100);
    rotationSlider.setValue(controller.getRotationDegrees());
  };

  /**
   * @param {PointerEvent} e
   */
  const isZoomRotateEnabled = (e) => {
    return (
      controller.isPanOrRotateMode() ||
      key.isPressed("space") ||
      key.isPressed("r") ||
      key.isPressed("z")
    );
  };
  /**
   * @param {EventTarget|null} el
   * @returns
   */
  const isMainPaintCanvas = (el) => {
    return (
      el instanceof HTMLCanvasElement &&
      el.classList.contains("chickenpaint-canvas")
    );
  };

  let isPointerDown = false;

  document.addEventListener("pointerdown", (e) => {
    if (!isZoomRotateEnabled(e)) return;
    isPointerDown = true;
    if (!isMainPaintCanvas(e.target)) {
      return; // 描画キャンバス以外の時は処理しない
    }
    updateSlider();
  });

  document.addEventListener("pointermove", (e) => {
    if (!isPointerDown) return;
    if (!isZoomRotateEnabled(e)) return;
    if (!isMainPaintCanvas(e.target)) {
      return; // 描画キャンバス以外の時は処理しない
    }
    updateSlider();
  });

  document.addEventListener("pointerup", (e) => {
    isPointerDown = false;
    if (!isZoomRotateEnabled(e)) return;
    if (!isMainPaintCanvas(e.target)) {
      return; // 描画キャンバス以外の時は処理しない
    }
    updateSlider();
  });

  // キーボードでのサイズ変更
  //+-の時は連打を許可する
  key("=,-", function () {
    updateSlider();
  });

  let isFirstKeyPress = true;
  // キーボードでのサイズ変更
  //キーが押下された時に一度だけ更新する
  key("ctrl+0,alt+0,r,z,space,enter", function () {
    if (!isFirstKeyPress) return;
    isFirstKeyPress = false;
    updateSlider();
  });
  //キーが離されたときにフラグをリセット
  document.addEventListener("keyup", (e) => {
    isFirstKeyPress = true;
  });

  //パンや回転ツールのアイコンがクリックされたときにスライダーを更新
  document.addEventListener("click", (e) => {
    if (
      e.target instanceof HTMLElement &&
      !(e.target instanceof HTMLCanvasElement)
    ) {
      updateSlider();
    }
  });
}
/**
 * @param {ChickenPaint} controller
 */
function CPFloodFillPanel(controller) {
  let panel = document.createElement("div");
  let formGroup = document.createElement("div");
  let label = document.createElement("label");

  let growSlider = new CPSlider(0, 5, false, false, 180);
  let alphaSlider = new CPSlider(0, 255, false, false, 180);

  panel.className = "chickenpaint-floodFill-panel";
  panel.style.display = "none"; // 初期非表示
  panel.appendChild(growSlider.getElement());

  formGroup.className = "form-group";

  // ラベルのみ使用
  label.textContent = _("Flood fill"); //「バケツ塗り」
  formGroup.appendChild(label);
  panel.appendChild(formGroup);

  function fillWithInitialValues() {
    growSlider.setValue(2);
    alphaSlider.setValue(255);
  }

  /**
   * @param {number} value
   * @returns {string}
   */
  growSlider.title = function (value) {
    return _("Grow fill area") + ": " + value;
  };
  /**
   * @param {number} value
   * @returns {string}
   */
  alphaSlider.title = function (value) {
    return _("Opacity") + ": " + value;
  };

  growSlider.on("valueChange", function (value) {
    controller.setGrowFillArea(value);
  });
  alphaSlider.on("valueChange", function (value) {
    controller.setFoodFillAlpha(value);
  });

  const sliderWrapper = document.createElement("div");
  sliderWrapper.className = "form-group"; // ラップ用

  sliderWrapper.appendChild(growSlider.getElement());
  sliderWrapper.appendChild(alphaSlider.getElement());

  panel.appendChild(sliderWrapper);
  //チェックボックスの作成
  let { wrapper: referAllLayersGroup, checkbox: referAllLayersCheckbox } =
    createBootstrapCheckbox(
      "chickenpaint-floodFillreferAllLayersCheckbox",
      _("Refer all layers"),
      true,
    );
  referAllLayersGroup.classList.add("mb-1");
  panel.appendChild(referAllLayersGroup);
  // パネルに追加

  // ローカル変数から直接リスナーを追加
  referAllLayersCheckbox.addEventListener("change", () => {
    referAllLayersCheckbox.blur(); // フォーカス解除
    controller.setFloodFillReferAllLayers(referAllLayersCheckbox.checked);
  });

  this.getElement = function () {
    return panel;
  };

  fillWithInitialValues();
}

/**
 * @param {ChickenPaint} controller
 */
function CPColorPickerPanel(controller) {
  let panel = document.createElement("div");
  panel.className = "chickenpaint-colorPicker-panel";
  panel.style.display = "none";

  let formGroup = document.createElement("div");
  formGroup.className = "form-group";

  let label = document.createElement("label");
  label.textContent = _("Color picker"); // 「スポイト」
  formGroup.appendChild(label);

  // --- ラジオボタンのグループコンテナ ---
  let btnGroup = document.createElement("div");
  btnGroup.id = "chickenpaint-colorPickerSampleColorRadioGroup";

  const options = [
    {
      id: "chickenpaint-colorPicker-method-merged",
      text: _("Pick displayed color"),
      value: "merged",
      checked: true,
    },
    {
      id: "chickenpaint-colorPicker-method-layer",
      text: _("Pick color from layer"),
      value: "layer",
      checked: false,
    },
  ];
  options.forEach((option) => {
    let checkDiv = document.createElement("div");
    checkDiv.className = "form-check mb-2";

    let input = document.createElement("input");
    input.type = "radio";
    input.className = "form-check-input";
    input.name = "cpColorPickerMode";
    input.id = option.id;
    input.value = option.value;
    input.checked = option.checked;

    let labelCheck = document.createElement("label");
    labelCheck.className = "form-check-label";
    labelCheck.setAttribute("for", option.id);
    labelCheck.textContent = option.text;

    input.addEventListener("change", (e) => {
      if (input instanceof HTMLInputElement) {
        if (input.checked) {
          input.blur(); // フォーカス解除
        }
        /**
         * "merged" なら true、"layer" なら false を渡す
         * @type {boolean}
         */
        const isMerged = input.value === "merged";
        controller.setColorPickerSampleAllLayers(isMerged);
      }
    });

    // Alt押下時にFirefoxでラベルがクリックできなくなるためJavascriptで制御
    panel.addEventListener(
      "click",
      (e) => {
        // ALTキーが押されているか確認
        if (e.altKey) {
          const target = e.target;
          const label =
            target instanceof HTMLElement ? target.closest("label") : "";
          if (!label) return;

          // labelのfor属性から対応するinputを探す
          const targetId = label.getAttribute("for");
          if (!targetId) return;

          const input = panel.querySelector(`#${targetId}`);
          if (
            input instanceof HTMLInputElement &&
            input.type === "radio" &&
            !input.checked
          ) {
            // チェックされていなかったら
            input.checked = true;
            // changeイベントをトリガー
            input.dispatchEvent(new Event("change", { bubbles: true }));
            e.preventDefault();
          }
        }
      },
      true,
    ); // キャプチャフェーズ(true)でラベルクリックをブラウザより先に処理する

    checkDiv.appendChild(input);
    checkDiv.appendChild(labelCheck);
    btnGroup.appendChild(checkDiv);
  });

  formGroup.appendChild(btnGroup);
  panel.appendChild(formGroup);

  this.getElement = function () {
    return panel;
  };
}

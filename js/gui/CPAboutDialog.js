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
import * as bootstrap from "bootstrap/dist/js/bootstrap.bundle.min.js";

export default function CPAboutDialog(parent) {
  // ダイアログのHTML構造
  var dialog = document.createElement("div");
  dialog.classList.add("modal", "fade", "chickenpaint-about-dialog");
  dialog.setAttribute("tabindex", "-1");
  dialog.setAttribute("role", "dialog");

  dialog.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">About litaChix</h5>
                    <button type="button" class="btn btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <a class="chickenpaint-on-github" target="_blank" href="https://github.com/satopian/ChickenPaint_Be" rel="noopener">
                        <span class="icon-github"></span> litaChix on GitHub
                    </a>
                    <p>
                        litaChix is a customized version of <a href="https://github.com/thenickdude/chickenpaint" target="_blank" rel="noopener">ChickenPaint</a> by satopian.
                    </p>
                    <p>
                        Built on: ${process.env.BUILD_TIME}<br>
                        <a href="https://www.gnu.org/licenses/" target="_blank" rel="noopener">GNU General Public License</a><br>
                    </p>
                    <a class="chickenpaint-on-github" target="_blank" href="https://github.com/thenickdude/chickenpaint" rel="noopener">
                        <span class="icon-github"></span> ChickenPaint on GitHub
                    </a>

                    <p>
                        ChickenPaint is a translation of <a href="https://github.com/thenickdude/chibipaint" target="_blank" rel="noopener">ChibiPaint</a>
                        from Java to JavaScript by Nicholas Sherlock / Chicken Smoothie
                    </p>
                    <p>
                        ChibiPaint is Copyright (c) 2006-2008 Marc Schefer. All Rights Reserved
                    </p>
                    <p>
                        ChickenPaint is free software: you can redistribute it and/or modify
                        it under the terms of the GNU General Public License as published by
                        the Free Software Foundation, either version 3 of the License, or
                        (at your option) any later version.
                    </p>
                    <p>
                        ChickenPaint is distributed in the hope that it will be useful,
                        but WITHOUT ANY WARRANTY; without even the implied warranty of
                        MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
                        <a target="_blank" href="https://www.gnu.org/licenses/" rel="noopener">GNU General Public License</a> for more details.
                    </p>
<pre class="pre-scrollable chickenpaint-third-party-licenses">Toolbar icons designed by <a target="_blank" href="https://github.com/Anteira" rel="noopener">Miglena Lapavicheva (Anteira)</a>
    These icons are dual-licensed under <a target="_blank" href="https://spdx.org/licenses/GPL-3.0-or-later.html" rel="noopener">GPL-3.0-or-later</a> and <a target="_blank" href="https://creativecommons.org/licenses/by/3.0/" rel="noopener">CC-BY-3.0</a>

Includes these MIT-licensed libraries:

    Includes the <a target="_blank" href="https://github.com/eligrey/FileSaver.js" rel="noopener">FileSaver.js</a> library
    Copyright (c) 2016 <a target="_blank" href="https://eligrey.com/" rel="noopener">Eli Grey</a>

    Includes the <a target="_blank" href="https://github.com/101arrowz/fflate" rel="noopener">fflate</a> library
    Copyright (c) 2023 Arjun Barrett  

    Includes the <a target="_blank" href="https://github.com/pieroxy/lz-string" rel="noopener">lz-string</a> library
    Copyright (c) 2013 Pieroxy pieroxy@pieroxy.net  

    Includes the <a target="_blank" href="https://github.com/madrobby/keymaster" rel="noopener">keymaster.js</a> library
    Copyright (c) 2011-2013 Thomas Fuchs

    Includes the <a target="_blank" href="https://benalman.com/projects/jquery-throttle-debounce-plugin/" rel="noopener">jQuery throttle-debounce</a> library
    Copyright (c) 2010 "Cowboy" Ben Alman

    Includes the <a target="_blank" href="https://github.com/Agamnentzar/ag-psd" rel="noopener">ag-psd</a> library
    Copyright (c) 2016 Agamnentzar

    Includes the <a target="_blank" href="https://github.com/ckknight/random-js/" rel="noopener">random-js</a> library
    Copyright (c) Cameron Knight

    Includes the <a target="_blank" href="https://github.com/Stuk/jszip/" rel="noopener">JSZip</a> library
    Copyright (c) 2009-2016
    Stuart Knightley,
    David Duponchel,
    Franz Buchinger,
    António Afonso

    Includes the <a href="https://getbootstrap.com/" target="_blank" rel="noopener">Bootstrap</a> library
    Copyright (c) 2011-2025 <a href="https://github.com/twbs/bootstrap/blob/main/LICENSE" target="_blank" rel="noopener">The Bootstrap Authors</a>

    MIT License

    Permission is hereby granted, free of charge, to any person
    obtaining a copy of this software and associated documentation
    files (the "Software"), to deal in the Software without
    restriction, including without limitation the rights to use,
    copy, modify, merge, publish, distribute, sublicense, and/or
    sell copies of the Software, and to permit persons to whom the
    Software is furnished to do so, subject to the following
    conditions:

    The above copyright notice and this permission notice shall be
    included in all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
    EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
    OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
    NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT 
    HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
    WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
    FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
    OTHER DEALINGS IN THE SOFTWARE.

Includes Font Awesome by Fonticons, Inc. - <a href="https://fontawesome.com/" target="_blank" rel="noopener">https://fontawesome.com/</a>
Includes Material Design icons by Google - <a href="https://fonts.google.com/icons" target="_
blank" rel="noopener">https://fonts.google.com/icons</a>
                    </pre>
                </div>
            </div>
        </div>
    `;

  parent.appendChild(dialog);

  // Bootstrap 5 の Modal インスタンスを作成
  var modalInstance = new bootstrap.Modal(dialog);

  // モーダルのクローズ時にダイアログを削除
  dialog.addEventListener("hidden.bs.modal", () => {
    dialog.remove();
  });

  // モーダル表示用のメソッドを返す
  this.show = () => {
    modalInstance.show();
    return this; // これを書くと new ... .show() のあとにさらに繋げられる
  };
}

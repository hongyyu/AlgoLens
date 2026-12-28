/* The part of a page that is the same on every visualizer: the 3D stage, the playback pane and the code panel.
   A page loads this file after its header and tabs, and says in the script tag what is its own:
     data-scene       what the 3D view shows, for screen readers
     data-over        what the down arrow does
     data-timeline    what the colours of the timeline stand for
     data-work, data-work-title, data-answer, data-answer-title    the two numbers beside the playback keys */
{
  const { scene: view, over: skip, timeline, work, workTitle, answer, answerTitle } = document.currentScript.dataset;
  const key = (id, name, title, path) => `<button type="button" id="${id}" aria-label="${name}" title="${title}"><svg viewBox="0 0 24 24"><path d="${path}"/></svg></button>`;
  document.currentScript.insertAdjacentHTML('beforebegin', `
<section id="stage" aria-label="3D view of ${view}. Drag to turn it, scroll or pinch to zoom.">
  <div id="tags" aria-hidden="true"></div>
  <p id="no3d">Loading the 3D view</p>
  <div class="views" id="views" hidden><button type="button" id="resetView" hidden>Reset view</button><button type="button" id="topView" aria-pressed="false">From above</button></div>
</section>
<section id="dock" aria-label="Playback">
  <p id="say" aria-live="polite"><span></span></p>
  <p id="lineNow" class="mono" aria-hidden="true"></p>
  <div class="bar">
    <div class="keys">
      ${key('toStart', 'Back to the start', 'Back to the start (Home)', 'M5 5h3v14H5zM20 5v14L9 12z')}
      ${key('prev', 'Previous step', 'Previous step (left arrow)', 'M17 5v14L6 12z')}
      ${key('play', 'Play', 'Play or pause (space)', 'M7 4.5v15L20 12z')}
      ${key('next', 'Next step', 'Next step (right arrow)', 'M7 5v14l11-7z')}
      ${key('over', skip, `${skip} (down arrow)`, 'M4 14a8 8 0 0 1 13.8-5.5L20 6.3V13h-6.7l2.6-2.6A5.3 5.3 0 0 0 6.7 14zM12 15.2a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z')}
    </div>
    <label class="speed" for="speed"><span>Speed</span> <select id="speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option><option value="8">8×</option></select></label>
    <dl class="meter">
      <div title="${workTitle}"><dt>${work}</dt><dd><b id="workNow">0</b> of <span id="workAll">0</span></dd></div>
      <div title="${answerTitle}"><dt>${answer}</dt><dd><b id="deepNow">0</b> <span id="deepAll"></span></dd></div>
    </dl>
  </div>
  <div id="flame" title="Timeline: drag to scrub. ${timeline}">
    <div id="bars" aria-hidden="true"></div><div id="ahead"></div><div id="needle"></div>
    <input id="scrub" class="sr" type="range" min="0" max="1" value="0" aria-label="Step">
  </div>
</section>
<section id="code" aria-label="Java code for this algorithm">
  <div class="codehead"><code id="callName"></code><button type="button" id="copy">Copy code</button></div>
  <ol id="lines" class="mono" tabindex="0" aria-label="Code, current line highlighted"></ol>
</section>`);
}

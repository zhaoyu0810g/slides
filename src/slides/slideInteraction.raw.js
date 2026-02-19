(function() {
  var hovered = null;
  var selected = null;
  var handles = [];
  var toolbar = null;
  var dragging = null;

  // Undo/redo history
  var undoStack = [];
  var redoStack = [];
  var snapshotTimer = null;

  function getSnapshot() {
    var container = document.querySelector('.slide-container') || document.body;
    return container.innerHTML;
  }

  function pushSnapshot() {
    var snap = getSnapshot();
    if (undoStack.length > 0 && undoStack[undoStack.length - 1] === snap) return;
    undoStack.push(snap);
    redoStack = [];
    if (undoStack.length > 100) undoStack.shift();
    notifyUndoState();
  }

  function scheduleSnapshot() {
    clearTimeout(snapshotTimer);
    snapshotTimer = setTimeout(function() { pushSnapshot(); }, 300);
  }

  function notifyUndoState() {
    window.parent.postMessage({
      type: 'slide-undo-state',
      canUndo: undoStack.length > 1,
      canRedo: redoStack.length > 0
    }, '*');
  }

  function doUndo() {
    if (undoStack.length <= 1) return;
    deselectEl();
    redoStack.push(undoStack.pop());
    var snap = undoStack[undoStack.length - 1];
    var container = document.querySelector('.slide-container') || document.body;
    container.innerHTML = snap;
    notifyUndoState();
  }

  function doRedo() {
    if (redoStack.length === 0) return;
    deselectEl();
    var snap = redoStack.pop();
    undoStack.push(snap);
    var container = document.querySelector('.slide-container') || document.body;
    container.innerHTML = snap;
    notifyUndoState();
  }

  // Listen for undo/redo commands from parent
  window.addEventListener('message', function(e) {
    if (e.data && e.data.type === 'slide-undo') doUndo();
    if (e.data && e.data.type === 'slide-redo') doRedo();
  });

  // Save initial state
  setTimeout(function() { pushSnapshot(); }, 50);

  var DUP_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  var DEL_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>';

  function isInteractive(el) {
    if (!el || el === document.body || el === document.documentElement) return false;
    var tag = el.tagName;
    if (tag === 'HTML' || tag === 'HEAD' || tag === 'STYLE' || tag === 'SCRIPT' || tag === 'META' || tag === 'LINK' || tag === 'TITLE') return false;
    var cls = el.className || '';
    if (typeof cls === 'string' && cls.indexOf('slide-handle') >= 0) return false;
    if (typeof cls === 'string' && cls.indexOf('slide-toolbar') >= 0) return false;
    if (typeof cls === 'string' && cls.indexOf('slide-tb-') >= 0) return false;
    if (el.closest && el.closest('.slide-toolbar')) return false;
    return true;
  }

  function clearHandles() {
    for (var i = 0; i < handles.length; i++) {
      if (handles[i].parentNode) handles[i].parentNode.removeChild(handles[i]);
    }
    handles = [];
  }

  var DIRS = ['nw','n','ne','w','e','sw','s','se'];

  function addHandles(el) {
    clearHandles();
    var rect = el.getBoundingClientRect();
    var positions = [
      { top: rect.top - 5,                    left: rect.left - 5 },
      { top: rect.top - 5,                    left: rect.left + rect.width / 2 - 5 },
      { top: rect.top - 5,                    left: rect.right - 5 },
      { top: rect.top + rect.height / 2 - 5,  left: rect.left - 5 },
      { top: rect.top + rect.height / 2 - 5,  left: rect.right - 5 },
      { top: rect.bottom - 5,                 left: rect.left - 5 },
      { top: rect.bottom - 5,                 left: rect.left + rect.width / 2 - 5 },
      { top: rect.bottom - 5,                 left: rect.right - 5 },
    ];
    for (var i = 0; i < positions.length; i++) {
      var h = document.createElement('div');
      h.className = 'slide-handle';
      h.setAttribute('data-dir', DIRS[i]);
      h.style.top = positions[i].top + 'px';
      h.style.left = positions[i].left + 'px';
      document.body.appendChild(h);
      handles.push(h);
    }
  }

  function applyMinSize(el) {
    var w = parseFloat(el.style.width);
    var h = parseFloat(el.style.height);
    if (w < 20) el.style.width = '20px';
    if (h < 20) el.style.height = '20px';
  }

  function ensurePositioned(el) {
    var cs = window.getComputedStyle(el);
    if (cs.position === 'static') {
      el.style.position = 'relative';
    }
  }

  function showToolbar(el) {
    hideToolbar();
    var rect = el.getBoundingClientRect();
    var tb = document.createElement('div');
    tb.className = 'slide-toolbar';

    var dupBtn = document.createElement('button');
    dupBtn.className = 'slide-tb-dup';
    dupBtn.title = 'Duplicate';
    dupBtn.innerHTML = DUP_SVG;
    dupBtn.addEventListener('mousedown', function(e) {
      e.preventDefault();
      e.stopPropagation();
    });
    dupBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (!selected) return;
      var clone = selected.cloneNode(true);
      clone.classList.remove('slide-selected');
      clone.removeAttribute('contenteditable');
      selected.parentNode.insertBefore(clone, selected.nextSibling);
      selectEl(clone);
      pushSnapshot();
    });

    var delBtn = document.createElement('button');
    delBtn.className = 'slide-tb-del';
    delBtn.title = 'Delete';
    delBtn.innerHTML = DEL_SVG;
    delBtn.addEventListener('mousedown', function(e) {
      e.preventDefault();
      e.stopPropagation();
    });
    delBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (!selected) return;
      var toRemove = selected;
      deselectEl();
      toRemove.parentNode.removeChild(toRemove);
      pushSnapshot();
    });

    tb.appendChild(dupBtn);
    tb.appendChild(delBtn);

    var tbWidth = 68;
    tb.style.left = (rect.left + rect.width / 2 - tbWidth / 2) + 'px';
    tb.style.top = (rect.top - 40) + 'px';

    document.body.appendChild(tb);
    toolbar = tb;
  }

  function hideToolbar() {
    if (toolbar && toolbar.parentNode) {
      toolbar.parentNode.removeChild(toolbar);
    }
    toolbar = null;
  }

  function updateOverlays(el) {
    addHandles(el);
    showToolbar(el);
  }

  function selectEl(el) {
    if (selected === el) return;
    deselectEl();
    selected = el;
    el.classList.remove('slide-hover-outline');
    el.classList.add('slide-selected');
    el.setAttribute('contenteditable', 'true');
    el.focus();
    addHandles(el);
    showToolbar(el);
  }

  function deselectEl() {
    if (!selected) return;
    selected.classList.remove('slide-selected');
    selected.removeAttribute('contenteditable');
    clearHandles();
    hideToolbar();
    selected = null;
  }

  document.addEventListener('mouseover', function(e) {
    if (dragging) return;
    var target = e.target;
    if (!isInteractive(target)) return;
    if (target === selected) return;
    if (hovered && hovered !== target) {
      hovered.classList.remove('slide-hover-outline');
    }
    hovered = target;
    target.classList.add('slide-hover-outline');
  }, true);

  document.addEventListener('mouseout', function(e) {
    if (dragging) return;
    var target = e.target;
    if (target === hovered) {
      target.classList.remove('slide-hover-outline');
      hovered = null;
    }
  }, true);

  document.addEventListener('mousedown', function(e) {
    var target = e.target;
    var cls = target.className || '';
    if (typeof cls === 'string' && cls.indexOf('slide-handle') >= 0 && selected) {
      e.preventDefault();
      e.stopPropagation();
      var dir = target.getAttribute('data-dir');
      var rect = selected.getBoundingClientRect();
      ensurePositioned(selected);
      // Store the original computed dimensions and position
      var cs = window.getComputedStyle(selected);
      dragging = {
        dir: dir,
        startX: e.clientX,
        startY: e.clientY,
        startWidth: selected.offsetWidth,
        startHeight: selected.offsetHeight,
        startLeft: parseFloat(cs.left) || 0,
        startTop: parseFloat(cs.top) || 0,
        startRect: rect,
        el: selected
      };
      // Remove contenteditable and hide toolbar during resize
      selected.removeAttribute('contenteditable');
      hideToolbar();
    }
  }, true);

  document.addEventListener('mousemove', function(e) {
    if (!dragging) return;
    e.preventDefault();
    var dx = e.clientX - dragging.startX;
    var dy = e.clientY - dragging.startY;
    var el = dragging.el;
    var dir = dragging.dir;
    var newW = dragging.startWidth;
    var newH = dragging.startHeight;
    var newL = dragging.startLeft;
    var newT = dragging.startTop;

    // Horizontal
    if (dir.indexOf('e') >= 0) {
      newW = Math.max(20, dragging.startWidth + dx);
    }
    if (dir.indexOf('w') >= 0) {
      newW = Math.max(20, dragging.startWidth - dx);
      newL = dragging.startLeft + (dragging.startWidth - newW);
    }
    // Vertical
    if (dir.indexOf('s') >= 0) {
      newH = Math.max(20, dragging.startHeight + dy);
    }
    if (dir === 'n' || dir === 'nw' || dir === 'ne') {
      newH = Math.max(20, dragging.startHeight - dy);
      newT = dragging.startTop + (dragging.startHeight - newH);
    }

    el.style.width = newW + 'px';
    el.style.height = newH + 'px';
    el.style.left = newL + 'px';
    el.style.top = newT + 'px';

    addHandles(el);
  }, true);

  document.addEventListener('mouseup', function(e) {
    if (!dragging) return;
    var el = dragging.el;
    dragging = null;
    if (el === selected) {
      el.setAttribute('contenteditable', 'true');
      updateOverlays(el);
    }
    pushSnapshot();
  }, true);

  // Track text edits via input event
  document.addEventListener('input', function() {
    scheduleSnapshot();
  }, true);

  document.addEventListener('click', function(e) {
    var target = e.target;
    var cls = target.className || '';
    if (typeof cls === 'string' && cls.indexOf('slide-handle') >= 0) return;
    if (target.closest && target.closest('.slide-toolbar')) return;
    if (!isInteractive(target)) {
      deselectEl();
      return;
    }
    e.stopPropagation();
    selectEl(target);
  }, true);

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && selected) {
      e.stopPropagation();
      deselectEl();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
      e.preventDefault();
      doUndo();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'z' && e.shiftKey) {
      e.preventDefault();
      doRedo();
      return;
    }
  });
})();

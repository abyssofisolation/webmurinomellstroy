(() => {
  "use strict";

  const DEFAULT_CHAR_MS = 28; // Comfortable 25-40ms/char typewriter cadence
  const FADE_OUT_MS = 420;    // Synchronized fade-out duration for window + NPC
  const SPRING_STIFFNESS = 380;
  const SPRING_DAMPING = 21;

  const VOID_TAGS = new Set(["br", "hr", "img", "input", "meta", "link"]);

  function parseHtmlTokens(html) {
    const src = String(html || "");
    const tokens = [];
    const glitches = [];
    const pauses = [];
    let i = 0;
    let charCount = 0;

    while (i < src.length) {
      if (src.startsWith("[[GLITCH:", i)) {
        const endIdx = src.indexOf("]]", i);
        if (endIdx !== -1) {
          const body = src.slice(i + 9, endIdx);
          const lastColon = body.lastIndexOf(":");
          const gText = lastColon > 0 ? body.slice(0, lastColon) : body;
          const holdMs = lastColon > 0 ? Math.max(80, Number(body.slice(lastColon + 1)) || 300) : 300;
          const gid = glitches.length;
          let j = 0;
          while (j < gText.length) {
            const cp = gText.codePointAt(j);
            const step = cp > 0xffff ? 2 : 1;
            tokens.push({ type: "char", raw: gText.slice(j, j + step), glitchId: gid });
            charCount += 1;
            j += step;
          }
          glitches.push({ id: gid, atChar: charCount, holdMs, heldMs: 0, deleted: false });
          i = endIdx + 2;
          continue;
        }
      }
      if (src.startsWith("[[PAUSE:", i)) {
        const endIdx = src.indexOf("]]", i);
        if (endIdx !== -1) {
          const body = src.slice(i + 8, endIdx);
          const parts = body.split(":");
          const ms = Math.max(100, Number(parts[0]) || 1000);
          const cue = parts[1] || null;
          pauses.push({ id: pauses.length, atChar: charCount, ms, elapsedMs: 0, cue, done: false });
          i = endIdx + 2;
          continue;
        }
      }
      if (src[i] === "<") {
        const closeIdx = src.indexOf(">", i);
        if (closeIdx !== -1) {
          const raw = src.slice(i, closeIdx + 1);
          const inner = raw.slice(1, -1).trim();
          const isClose = inner.startsWith("/");
          const isSelf = inner.endsWith("/");
          const tagName = inner
            .replace(/^\/+/, "")
            .split(/[\s/>]/, 1)[0]
            .toLowerCase();
          tokens.push({
            type: "tag",
            raw,
            tagName,
            isClose,
            isSelfClosing: isSelf || VOID_TAGS.has(tagName),
          });
          i = closeIdx + 1;
          continue;
        }
      }
      if (src[i] === "&") {
        const semi = src.indexOf(";", i);
        if (semi !== -1 && semi - i <= 10) {
          const entity = src.slice(i, semi + 1);
          if (/^&(#\d+|#x[\da-fA-F]+|[a-zA-Z]+);$/.test(entity)) {
            tokens.push({ type: "char", raw: entity });
            charCount += 1;
            i = semi + 1;
            continue;
          }
        }
      }
      const cp = src.codePointAt(i);
      const step = cp > 0xffff ? 2 : 1;
      tokens.push({ type: "char", raw: src.slice(i, i + step) });
      charCount += 1;
      i += step;
    }
    return { tokens, glitches, pauses };
  }

  function countChars(tokens) {
    let n = 0;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type === "char") n += 1;
    }
    return n;
  }

  function renderTokensUpTo(tokens, visibleChars, showCaret, glitches = []) {
    let out = "";
    let count = 0;
    let caretEmitted = !showCaret;
    let inGhost = false;

    const closeGhost = () => {
      if (inGhost) {
        out += "</span>";
        inGhost = false;
      }
    };
    const ensureGhost = () => {
      if (!inGhost) {
        out += '<span class="dlg-ghost" aria-hidden="true">';
        inGhost = true;
      }
    };

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.type === "tag") {
        closeGhost();
        if (!tok.isClose && !tok.isSelfClosing && tok.raw.includes("dlg-legendary")) {
          let depth = 1;
          let spanChars = 0;
          for (let j = i + 1; j < tokens.length && depth > 0; j++) {
            const nt = tokens[j];
            if (nt.type === "tag") {
              if (!nt.isSelfClosing) {
                if (nt.isClose) depth -= 1;
                else depth += 1;
              }
            } else {
              const del = typeof nt.glitchId === "number" && glitches[nt.glitchId] && glitches[nt.glitchId].deleted;
              if (!del) spanChars += 1;
            }
          }
          if (visibleChars <= count) {
            out += tok.raw.replace("dlg-legendary", "dlg-legendary dlg-unrevealed");
          } else if (visibleChars < count + spanChars) {
            out += tok.raw.replace("dlg-legendary", "dlg-legendary dlg-partial");
          } else {
            out += tok.raw;
          }
        } else {
          out += tok.raw;
        }
      } else {
        const isDeleted = typeof tok.glitchId === "number" && glitches[tok.glitchId] && glitches[tok.glitchId].deleted;
        if (!isDeleted) {
          if (count < visibleChars) {
            out += tok.raw;
          } else {
            if (!caretEmitted) {
              out += '<span class="dlg-caret" aria-hidden="true"></span>';
              caretEmitted = true;
            }
            ensureGhost();
            out += tok.raw;
          }
        }
        count += 1;
      }
    }

    closeGhost();
    if (!caretEmitted) {
      out += '<span class="dlg-caret" aria-hidden="true"></span>';
    }
    return out;
  }

  const sessions = new Map();

  function stopRaf(sess) {
    if (sess && sess.rafId) {
      cancelAnimationFrame(sess.rafId);
      sess.rafId = 0;
    }
  }

  function applyCardTransform(sess) {
    if (!sess.cardEl) return;
    const sp = sess.spring;
    if (sess.closing) return;
    const y = Math.abs(sp.y) < 0.03 ? 0 : sp.y;
    const s = Math.abs(sp.s - 1) < 0.0004 ? 1 : sp.s;
    if (y === 0 && s === 1 && !sp.active) {
      sess.cardEl.style.transform = "";
    } else {
      sess.cardEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    }
  }

  function stepSpring(sess, dt) {
    const sp = sess.spring;
    if (!sp.active) return false;
    let rem = Math.min(0.05, Math.max(0, dt));
    while (rem > 0) {
      const h = Math.min(0.008, rem);
      const fs = -SPRING_STIFFNESS * (sp.s - 1.0) - SPRING_DAMPING * sp.sv;
      const fy = -SPRING_STIFFNESS * (sp.y - 0.0) - SPRING_DAMPING * sp.yv;
      sp.sv += fs * h;
      sp.yv += fy * h;
      sp.s += sp.sv * h;
      sp.y += sp.yv * h;
      rem -= h;
    }
    const settled =
      Math.abs(sp.s - 1.0) < 0.0005 &&
      Math.abs(sp.sv) < 0.004 &&
      Math.abs(sp.y) < 0.04 &&
      Math.abs(sp.yv) < 0.25;
    if (settled) {
      sp.s = 1.0;
      sp.sv = 0;
      sp.y = 0;
      sp.yv = 0;
      sp.active = false;
    }
    applyCardTransform(sess);
    return sp.active;
  }

  function triggerSpring(sess, mode = "next") {
    const sp = sess.spring;
    if (sess.closing) return;
    if (mode === "open") {
      sp.s = 0.945;
      sp.sv = 1.15;
      sp.y = 14;
      sp.yv = -140;
    } else {
      // Gentle physical pop & subtle vertical bounce on replica change (no abrupt reset)
      sp.s = Math.min(1.035, Math.max(0.985, sp.s + 0.024));
      sp.sv = Math.max(-0.8, Math.min(1.2, sp.sv + 0.42));
      sp.y = Math.max(-9, Math.min(6, sp.y - 6.5));
      sp.yv = Math.max(-90, Math.min(110, sp.yv + 75));
    }
    sp.active = true;
    applyCardTransform(sess);
    ensureLoop(sess);
  }

  function syncButtons(sess) {
    const isLast = sess.lineIndex >= sess.lines.length - 1;
    if (sess.progressEl) {
      if (sess.lines.length > 1) {
        sess.progressEl.textContent = `${sess.lineIndex + 1} / ${sess.lines.length}`;
        sess.progressEl.classList.remove("hidden");
      } else {
        sess.progressEl.textContent = "";
        sess.progressEl.classList.add("hidden");
      }
    }
    if (sess.nextBtn) {
      const hideLastBecauseCloseExists = isLast && !sess.typing && Boolean(sess.closeBtn);
      const hideSingle = sess.lines.length <= 1 && !sess.typing && Boolean(sess.closeBtn);
      if (
        hideLastBecauseCloseExists ||
        hideSingle ||
        (sess.lines.length <= 1 && !sess.alwaysShowNext) ||
        (isLast && !sess.typing && sess.hideNextOnLastLine)
      ) {
        sess.nextBtn.classList.add("hidden");
      } else {
        sess.nextBtn.classList.remove("hidden");
        if (sess.typing) {
          sess.nextBtn.textContent = sess.skipLabel || "ПРОПУСТИТЬ ⏭";
        } else if (!isLast) {
          sess.nextBtn.textContent = sess.nextLabel || "ДАЛЕЕ →";
        } else {
          sess.nextBtn.textContent = sess.finishLabel || "ЗАВЕРШИТЬ ✓";
        }
      }
    }
    if (sess.actionsEl) {
      if (sess.revealActionsOnLastLine) {
        const showActions = isLast && !sess.typing;
        sess.actionsEl.classList.toggle("dlg-actions-hidden", !showActions);
        sess.actionsEl.classList.toggle("dlg-actions-visible", showActions);
      } else {
        sess.actionsEl.classList.remove("dlg-actions-hidden");
      }
    }
  }

  function renderCurrentTyping(sess) {
    if (!sess.speechEl) return;
    if (sess.visibleChars >= sess.totalChars) {
      sess.speechEl.innerHTML = renderTokensUpTo(sess.tokens, sess.totalChars, false, sess.glitches);
    } else {
      sess.speechEl.innerHTML = renderTokensUpTo(sess.tokens, sess.visibleChars, true, sess.glitches);
    }
  }

  function finishTypingImmediate(sess) {
    if (!sess.typing) return false;
    sess.typing = false;
    sess.visibleChars = sess.totalChars;
    sess.typeAccMs = 0;
    for (let i = 0; i < sess.glitches.length; i++) {
      sess.glitches[i].deleted = true;
    }
    for (let i = 0; i < sess.pauses.length; i++) {
      const p = sess.pauses[i];
      if (!p.done) {
        p.done = true;
        if (p.cue && typeof sess.onCue === "function") {
          sess.onCue(p.cue, sess.lineIndex);
        }
      }
    }
    renderCurrentTyping(sess);
    syncButtons(sess);
    if (typeof sess.onLineComplete === "function") {
      sess.onLineComplete(sess.lineIndex, sess.lines.length);
    }
    return true;
  }

  function beginLine(sess, idx, springMode) {
    sess.lineIndex = Math.max(0, Math.min(sess.lines.length - 1, idx));
    const html = sess.lines[sess.lineIndex] || "";
    const parsed = parseHtmlTokens(html);
    sess.tokens = parsed.tokens;
    sess.glitches = parsed.glitches;
    sess.pauses = parsed.pauses;
    sess.totalChars = countChars(sess.tokens);
    sess.visibleChars = 0;
    sess.typeAccMs = 0;
    sess.typing = sess.totalChars > 0;

    if (typeof sess.onLineStart === "function") {
      sess.onLineStart(sess.lineIndex, sess.lines.length);
    }
    if (springMode) {
      triggerSpring(sess, springMode);
    }
    renderCurrentTyping(sess);
    syncButtons(sess);

    if (!sess.typing && typeof sess.onLineComplete === "function") {
      sess.onLineComplete(sess.lineIndex, sess.lines.length);
    }
    ensureLoop(sess);
  }

  function completeFadeOut(sess) {
    stopRaf(sess);
    sess.closing = false;
    sess.active = false;
    sess.typing = false;
    sess.spring.active = false;
    if (sess.overlayEl) {
      sess.overlayEl.classList.add("hidden");
      sess.overlayEl.style.opacity = "";
      sess.overlayEl.style.pointerEvents = "";
    }
    if (sess.cardEl) {
      sess.cardEl.style.transform = "";
      sess.cardEl.style.opacity = "";
    }
    if (typeof sess.onNpcFade === "function" && sess.npcId) {
      sess.onNpcFade(sess.npcId, 1, false);
    }
    const cb = sess.onComplete;
    sessions.delete(sess.id);
    if (typeof cb === "function") cb(sess.npcId);
  }

  function ensureLoop(sess) {
    if (sess.rafId || !sess.active) return;
    sess.lastFrameAt = performance.now();

    const tick = (now) => {
      sess.rafId = 0;
      if (!sess.active) return;
      const dtMs = Math.min(60, Math.max(0, now - sess.lastFrameAt));
      sess.lastFrameAt = now;

      let needsMore = false;

      if (sess.closing) {
        sess.fadeElapsedMs += dtMs;
        const p = Math.min(1, sess.fadeElapsedMs / sess.fadeOutMs);
        const eased = 1 - Math.pow(1 - p, 2.15);
        const alpha = Math.max(0, 1 - eased);

        if (sess.overlayEl) {
          sess.overlayEl.style.opacity = alpha.toFixed(4);
        }
        if (sess.cardEl) {
          const sc = 1 - eased * 0.036;
          const dy = eased * 12;
          sess.cardEl.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
        }
        if (typeof sess.onNpcFade === "function" && sess.npcId) {
          sess.onNpcFade(sess.npcId, 1, false);
        }
        if (p >= 1) {
          completeFadeOut(sess);
          return;
        }
        needsMore = true;
      } else {
        if (stepSpring(sess, dtMs / 1000)) {
          needsMore = true;
        }
        if (sess.typing) {
          let blocked = false;
          // 1. Hold & abruptly delete glitch fragments once typed
          for (let gIdx = 0; gIdx < sess.glitches.length; gIdx++) {
            const g = sess.glitches[gIdx];
            if (!g.deleted && sess.visibleChars >= g.atChar) {
              g.heldMs += dtMs;
              if (g.heldMs >= g.holdMs) {
                g.deleted = true;
                renderCurrentTyping(sess);
              } else {
                blocked = true;
              }
              break;
            }
          }
          // 2. Check inline dramatic pauses & trigger optional cue on resume
          if (!blocked) {
            for (let pIdx = 0; pIdx < sess.pauses.length; pIdx++) {
              const p = sess.pauses[pIdx];
              if (!p.done && sess.visibleChars >= p.atChar) {
                p.elapsedMs += dtMs;
                if (p.elapsedMs >= p.ms) {
                  p.done = true;
                  if (p.cue && typeof sess.onCue === "function") {
                    sess.onCue(p.cue, sess.lineIndex);
                  }
                } else {
                  blocked = true;
                }
                break;
              }
            }
          }
          if (!blocked) {
            sess.typeAccMs += dtMs;
            let added = 0;
            while (sess.typeAccMs >= sess.charMs && sess.visibleChars < sess.totalChars) {
              const nextG = sess.glitches.find((g) => !g.deleted && sess.visibleChars >= g.atChar);
              const nextP = sess.pauses.find((p) => !p.done && sess.visibleChars >= p.atChar);
              if (nextG || nextP) break;
              sess.typeAccMs -= sess.charMs;
              sess.visibleChars += 1;
              added += 1;
            }
            if (added > 0) {
              renderCurrentTyping(sess);
            }
          }
          if (sess.visibleChars >= sess.totalChars && sess.glitches.every((g) => g.deleted) && sess.pauses.every((p) => p.done)) {
            finishTypingImmediate(sess);
          } else {
            needsMore = true;
          }
        }
      }

      if (needsMore && sess.active) {
        sess.rafId = requestAnimationFrame(tick);
      }
    };

    sess.rafId = requestAnimationFrame(tick);
  }

  function startSession(opts) {
    const id = opts.id || "default";
    const prev = sessions.get(id);
    if (prev) {
      stopRaf(prev);
      sessions.delete(id);
    }

    const lines = Array.isArray(opts.lines)
      ? opts.lines.filter((s) => typeof s === "string" && s.length > 0)
      : [String(opts.speech || "")];
    if (lines.length === 0) lines.push("");

    const sess = {
      id,
      overlayEl: opts.overlayEl || null,
      cardEl: opts.cardEl || null,
      speechEl: opts.speechEl || null,
      nextBtn: opts.nextBtn || null,
      closeBtn: opts.closeBtn || null,
      actionsEl: opts.actionsEl || null,
      progressEl: opts.progressEl || null,
      npcId: opts.npcId || null,
      charMs: Math.max(20, Math.min(45, Number(opts.charMs) || DEFAULT_CHAR_MS)),
      fadeOutMs: Math.max(200, Number(opts.fadeOutMs) || FADE_OUT_MS),
      alwaysShowNext: Boolean(opts.alwaysShowNext),
      hideNextOnLastLine: Boolean(opts.hideNextOnLastLine),
      revealActionsOnLastLine: opts.revealActionsOnLastLine !== false,
      skipLabel: opts.skipLabel || null,
      nextLabel: opts.nextLabel || "ДАЛЕЕ →",
      finishLabel: opts.finishLabel || "ЗАВЕРШИТЬ ✓",
      onLineStart: opts.onLineStart || null,
      onCue: opts.onCue || null,
      onLineComplete: opts.onLineComplete || null,
      onNpcFade: opts.onNpcFade || null,
      onUnlockControls: opts.onUnlockControls || null,
      onComplete: opts.onComplete || null,
      lines,
      lineIndex: 0,
      tokens: [],
      glitches: [],
      pauses: [],
      totalChars: 0,
      visibleChars: 0,
      typeAccMs: 0,
      typing: false,
      active: true,
      closing: false,
      fadeElapsedMs: 0,
      lastActionAt: 0,
      rafId: 0,
      lastFrameAt: performance.now(),
      spring: { s: 1, sv: 0, y: 0, yv: 0, active: false },
    };

    sessions.set(id, sess);

    if (sess.overlayEl) {
      sess.overlayEl.style.opacity = "1";
      sess.overlayEl.style.pointerEvents = "";
      sess.overlayEl.classList.remove("hidden");
    }
    if (sess.actionsEl) {
      sess.actionsEl.style.pointerEvents = "";
    }
    if (sess.cardEl) {
      sess.cardEl.style.opacity = "";
    }
    if (typeof sess.onNpcFade === "function" && sess.npcId) {
      sess.onNpcFade(sess.npcId, 1, false);
    }

    beginLine(sess, 0, "open");
    return sess;
  }

  function advance(id = "default") {
    const sess = sessions.get(id);
    if (!sess || !sess.active || sess.closing) return false;

    const now = performance.now();
    if (now - sess.lastActionAt < 55) return true;
    sess.lastActionAt = now;

    // 1. If currently typing: reveal remaining text of current phrase immediately!
    if (sess.typing) {
      finishTypingImmediate(sess);
      return true;
    }

    // 2. If more phrases remain: advance with Spring animation!
    if (sess.lineIndex < sess.lines.length - 1) {
      beginLine(sess, sess.lineIndex + 1, "next");
      return true;
    }

    // 3. Last phrase on choice-only modals stays open until explicit button click or Esc!
    if (sess.hideNextOnLastLine) {
      return true;
    }

    // 4. Last phrase already shown: end dialogue with synchronized Fade Out!
    return close(id);
  }

  function setLine(id, html, opts = {}) {
    const sess = sessions.get(id);
    if (!sess || !sess.active || sess.closing) {
      return false;
    }
    const text = String(html || "");
    sess.lines = [text];
    sess.lineIndex = 0;
    beginLine(sess, 0, opts.spring === false ? null : "next");
    return true;
  }

  function close(id = "default", overrideOpts = {}) {
    const sess = sessions.get(id);
    if (!sess || !sess.active) return false;
    if (sess.closing) return true; // Prevent duplicate triggers on rapid clicks!

    sess.closing = true;
    sess.typing = false;
    sess.spring.active = false;
    sess.fadeElapsedMs = 0;
    if (overrideOpts.onComplete) sess.onComplete = overrideOpts.onComplete;
    if (overrideOpts.npcId !== undefined) sess.npcId = overrideOpts.npcId;

    // Reveal full text cleanly before fade-out so text never cuts mid-word awkwardly
    if (sess.visibleChars < sess.totalChars) {
      sess.visibleChars = sess.totalChars;
      renderCurrentTyping(sess);
    }

    if (sess.overlayEl) {
      sess.overlayEl.style.pointerEvents = "none";
      const ae = document.activeElement;
      if (ae && ae !== document.body && (sess.overlayEl.contains(ae) || ae.tagName === "BUTTON") && typeof ae.blur === "function") {
        ae.blur();
      }
    }
    if (sess.actionsEl) {
      sess.actionsEl.style.pointerEvents = "none";
    }
    if (typeof sess.onUnlockControls === "function") {
      sess.onUnlockControls(sess.npcId);
    }

    ensureLoop(sess);
    return true;
  }

  function forceReset(id) {
    if (id) {
      const sess = sessions.get(id);
      if (!sess) return;
      stopRaf(sess);
      if (sess.overlayEl) {
        sess.overlayEl.classList.add("hidden");
        sess.overlayEl.style.opacity = "";
        sess.overlayEl.style.pointerEvents = "";
      }
      if (sess.actionsEl) {
        sess.actionsEl.style.pointerEvents = "";
      }
      if (sess.cardEl) {
        sess.cardEl.style.transform = "";
        sess.cardEl.style.opacity = "";
      }
      sessions.delete(id);
      return;
    }
    for (const key of Array.from(sessions.keys())) {
      forceReset(key);
    }
  }

  function isSessionClosing(id) {
    const sess = sessions.get(id);
    return Boolean(sess && sess.closing);
  }

  function isTyping(id) {
    const sess = sessions.get(id);
    return Boolean(sess && sess.active && sess.typing);
  }

  window.MurinoDialog = {
    startSession,
    advance,
    setLine,
    close,
    forceReset,
    isSessionClosing,
    isTyping,
  };
})();

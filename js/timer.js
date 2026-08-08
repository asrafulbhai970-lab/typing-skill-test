/* ==========================================================================
   timer.js — reusable countdown timer
   ========================================================================== */

class Timer {
  /**
   * @param {HTMLElement} displayEl element to render "m:ss" into
   * @param {number} duration total seconds to count down from
   */
  constructor(displayEl, duration = 60) {
    this.displayEl = displayEl;
    this.duration = duration;
    this.remaining = duration;
    this.intervalId = null;
    this.onTick = null; // callback(remainingSeconds)
    this.onEnd = null; // callback()
  }

  start() {
    this.stop();
    this.remaining = this.duration;
    this._render();
    this.intervalId = setInterval(() => {
      this.remaining -= 1;
      this._render();
      if (typeof this.onTick === 'function') this.onTick(this.remaining);
      if (this.remaining <= 0) {
        this.stop();
        if (typeof this.onEnd === 'function') this.onEnd();
      }
    }, 1000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  reset(newDuration) {
    this.stop();
    if (typeof newDuration === 'number') this.duration = newDuration;
    this.remaining = this.duration;
    this._render();
  }

  elapsedSeconds() {
    return this.duration - this.remaining;
  }

  _render() {
    if (this.displayEl) {
      this.displayEl.textContent = formatTime(this.remaining);
    }
  }
}

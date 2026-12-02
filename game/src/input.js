// this module only reports what the player is doing; it knows nothing about the game.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false, rightDown: false };
    this.rightPressed = false;

    this.onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      this.keys.add(e.code);
      this.pressed.add(e.code);
    };

    this.onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this.onMouseMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = 960 / rect.width;
      const scaleY = 540 / rect.height;
      this.mouse.x = (e.clientX - rect.left) * scaleX;
      this.mouse.y = (e.clientY - rect.top) * scaleY;
    };

    this.onMouseDown = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = 960 / rect.width;
      const scaleY = 540 / rect.height;
      this.mouse.x = (e.clientX - rect.left) * scaleX;
      this.mouse.y = (e.clientY - rect.top) * scaleY;

      if (e.button === 0) {
        this.mouse.down = true;
      } else if (e.button === 2) {
        this.mouse.rightDown = true;
        this.rightPressed = true;
      }
    };

    this.onMouseUp = (e) => {
      if (e.button === 0) {
        this.mouse.down = false;
      } else if (e.button === 2) {
        this.mouse.rightDown = false;
      }
    };

    this.onContextMenu = (e) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  axis() {
    const right = this.keys.has('ArrowRight') || this.keys.has('KeyD') ? 1 : 0;
    const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA') ? 1 : 0;
    const down = this.keys.has('ArrowDown') || this.keys.has('KeyS') ? 1 : 0;
    const up = this.keys.has('ArrowUp') || this.keys.has('KeyW') ? 1 : 0;

    let mx = right - left;
    let my = down - up;

    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    return { mx, my };
  }

  firing() {
    return this.keys.has('Space') || this.keys.has('KeyZ') || this.mouse.down;
  }

  blastPressed() {
    return (
      this.pressed.has('ShiftLeft') ||
      this.pressed.has('ShiftRight') ||
      this.pressed.has('KeyX') ||
      this.rightPressed
    );
  }

  confirmPressed() {
    return this.pressed.has('Enter') || this.pressed.has('Space');
  }

  pausePressed() {
    return this.pressed.has('KeyP') || this.pressed.has('Escape');
  }

  endFrame() {
    this.pressed.clear();
    this.rightPressed = false;
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
  }
}

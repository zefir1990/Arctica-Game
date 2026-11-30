import { GameInputMouseEvent } from "./gameInputMouseEvent.js";
import { GameVector2D } from "./gameVector2D.js";
import { GameInputMouseEventNames } from "./gameInputMouseEventNames.js";
import { debugPrint } from "./runtime.js";
export class InputController {
    constructor(canvas, delegate) {
        this.isTouching = false;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.currentTouchX = -1;
        this.currentTouchY = -1;
        this.canvas = canvas;
        this.delegate = delegate;
        const inputController = this;
        canvas.addEventListener('mousedown', (e) => inputController.onMouseDown(e));
        canvas.addEventListener('mouseup', (e) => inputController.onMouseUp(e));
        canvas.addEventListener('mousemove', (e) => inputController.onMouseMove(e));
        canvas.addEventListener('touchstart', (e) => inputController.onTouchStart(e), false);
        canvas.addEventListener('touchend', (e) => inputController.onTouchEnd(e), false);
        canvas.addEventListener('touchcancel', (e) => inputController.onTouchEnd(e), false);
        canvas.addEventListener('touchmove', (e) => inputController.onTouchMove(e), false);
    }
    onMouseDown(event) {
        this.touchStartX = event.x;
        this.touchStartY = event.y;
        this.currentTouchX = this.touchStartX;
        this.currentTouchY = this.touchStartY;
        this.isTouching = true;
    }
    onMouseUp(_) {
        this.isTouching = false;
        this.touchStartX = 0;
        this.touchStartY = 0;
    }
    onMouseMove(event) {
        this.currentTouchX = event.x;
        this.currentTouchY = event.y;
    }
    onTouchStart(event) {
        if (event.touches.length == 1) {
            this.isTouching = true;
            this.touchStartX = event.touches[0].pageX;
            this.touchStartY = event.touches[0].pageY;
        }
    }
    onTouchEnd(_) {
        this.isTouching = false;
        this.touchStartX = 0;
        this.touchStartY = 0;
    }
    onTouchMove(event) {
        if (event.touches.length == 1) {
            debugPrint(`currentTouchX: ${this.currentTouchX} | currentTouchY: ${this.currentTouchY}`);
            this.currentTouchX = event.touches[0].pageX;
            this.currentTouchY = event.touches[0].pageY;
        }
    }
    step() {
        if (this.isTouching) {
            if (this.currentTouchX == -1 || this.currentTouchY == -1) {
                return;
            }
            const xLimit = this.canvas.width;
            const yLimit = this.canvas.height;
            var xAspect = (this.currentTouchX - this.touchStartX) / xLimit;
            xAspect = Math.min(xLimit, xAspect);
            const yAspect = (this.currentTouchY - this.touchStartY) / yLimit;
            const mouseEvent = new GameInputMouseEvent({
                name: GameInputMouseEventNames.MouseMove,
                value: new GameVector2D(xAspect, yAspect)
            });
            this.delegate.inputControllerDidReceive(this, mouseEvent);
        }
        else {
            const mouseEvent = new GameInputMouseEvent({
                name: GameInputMouseEventNames.MouseUp,
                value: new GameVector2D(0, 0)
            });
            this.delegate.inputControllerDidReceive(this, mouseEvent);
        }
    }
}

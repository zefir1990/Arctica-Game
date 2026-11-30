import { GameInputMouseEvent } from "./gameInputMouseEvent.js";
import { GameVector2D } from "./gameVector2D.js";
import { GameInputMouseEventNames } from "./gameInputMouseEventNames.js";
import { VirtualJoystick } from "./virtualJoystick.js";
export class InputController {
    constructor(canvas, delegate) {
        this.isPressed = false;
        this.isTouchInput = false;
        this.mouseStartX = 0;
        this.mouseStartY = 0;
        this.mouseX = 0;
        this.mouseY = 0;
        this.lastTouchEndTime = 0;
        this.canvas = canvas;
        this.delegate = delegate;
        this.joystick = new VirtualJoystick(180);
        const inputController = this;
        canvas.addEventListener('mousedown', (e) => inputController.onMouseDown(e));
        canvas.addEventListener('mousemove', (e) => inputController.onMouseMove(e));
        window.addEventListener('mouseup', (_) => inputController.onMouseUp());
        canvas.addEventListener('touchstart', (e) => inputController.onTouchStart(e), { passive: false });
        canvas.addEventListener('touchend', (e) => inputController.onTouchEnd(e), { passive: false });
        canvas.addEventListener('touchcancel', (e) => inputController.onTouchEnd(e), { passive: false });
        canvas.addEventListener('touchmove', (e) => inputController.onTouchMove(e), { passive: false });
    }
    onMouseDown(event) {
        if (this.isTouchInput || Date.now() - this.lastTouchEndTime < 500) {
            return;
        }
        this.endInput();
        this.joystick.hide();
        this.isPressed = true;
        this.isTouchInput = false;
        this.mouseStartX = event.clientX;
        this.mouseStartY = event.clientY;
        this.mouseX = event.clientX;
        this.mouseY = event.clientY;
    }
    onMouseMove(event) {
        if (this.isPressed == false || this.isTouchInput) {
            return;
        }
        this.mouseX = event.clientX;
        this.mouseY = event.clientY;
    }
    onMouseUp() {
        if (this.isTouchInput) {
            return;
        }
        this.endInput();
    }
    onTouchStart(event) {
        if (event.touches.length != 1) {
            return;
        }
        event.preventDefault();
        this.endInput();
        const touch = event.touches[0];
        this.isPressed = true;
        this.isTouchInput = true;
        this.joystick.showAt(touch.clientX, touch.clientY);
    }
    onTouchMove(event) {
        if (event.touches.length != 1 || this.isPressed == false || this.isTouchInput == false) {
            return;
        }
        event.preventDefault();
        const touch = event.touches[0];
        this.joystick.moveTo(touch.clientX, touch.clientY);
    }
    onTouchEnd(_) {
        if (this.isTouchInput == false) {
            return;
        }
        this.lastTouchEndTime = Date.now();
        this.endInput();
    }
    endInput() {
        this.isPressed = false;
        this.isTouchInput = false;
        this.joystick.hide();
    }
    step() {
        if (this.isPressed) {
            const value = this.isTouchInput
                ? new GameVector2D(this.joystick.normalizedX, this.joystick.normalizedY)
                : this.mouseInputValue();
            const mouseEvent = new GameInputMouseEvent({
                name: GameInputMouseEventNames.MouseMove,
                value: value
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
    mouseInputValue() {
        const width = this.canvas.clientWidth || this.canvas.width;
        const height = this.canvas.clientHeight || this.canvas.height;
        return new GameVector2D(
            (this.mouseX - this.mouseStartX) / width * InputController.mouseSensitivity,
            (this.mouseY - this.mouseStartY) / height * InputController.mouseSensitivity
        );
    }
}
InputController.mouseSensitivity = 0.12;

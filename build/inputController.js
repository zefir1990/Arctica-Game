import { GameInputMouseEvent } from "./gameInputMouseEvent.js";
import { GameVector2D } from "./gameVector2D.js";
import { GameInputMouseEventNames } from "./gameInputMouseEventNames.js";
import { VirtualJoystick } from "./virtualJoystick.js";
export class InputController {
    constructor(canvas, delegate) {
        this.isPressed = false;
        this.pointerId = null;
        this.canvas = canvas;
        this.delegate = delegate;
        this.joystick = new VirtualJoystick(180);
        const inputController = this;
        window.addEventListener('pointerdown', (e) => inputController.onPointerDown(e), true);
        window.addEventListener('pointermove', (e) => inputController.onPointerMove(e), true);
        window.addEventListener('pointerup', (e) => inputController.onPointerUp(e), true);
        window.addEventListener('pointercancel', (e) => inputController.onPointerUp(e), true);
        window.addEventListener('blur', () => inputController.endInput());
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                inputController.endInput();
            }
        });
    }
    onPointerDown(event) {
        if (this.isPressed) {
            return;
        }
        if (event.pointerType == 'mouse' && event.button != 0) {
            return;
        }
        if (this.isUserInterfaceTarget(event.target)) {
            return;
        }
        event.preventDefault();
        this.isPressed = true;
        this.pointerId = event.pointerId;
        this.joystick.showAt(event.clientX, event.clientY);
    }
    onPointerMove(event) {
        if (this.isPressed == false || event.pointerId != this.pointerId) {
            return;
        }
        event.preventDefault();
        this.joystick.moveTo(event.clientX, event.clientY);
    }
    onPointerUp(event) {
        if (this.isPressed == false || event.pointerId != this.pointerId) {
            return;
        }
        this.endInput();
    }
    endInput() {
        this.isPressed = false;
        this.pointerId = null;
        this.joystick.hide();
    }
    isUserInterfaceTarget(target) {
        return target instanceof Element && target.closest('img, button, a, input, select, textarea, [onclick]') != null;
    }
    step() {
        if (this.isPressed) {
            const mouseEvent = new GameInputMouseEvent({
                name: GameInputMouseEventNames.MouseMove,
                value: new GameVector2D(this.joystick.normalizedX, this.joystick.normalizedY)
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

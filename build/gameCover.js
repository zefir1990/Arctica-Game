import { Utils } from "./utils.js";
export class GameCover {
    constructor(visibleMilliseconds) {
        this.visibleMilliseconds = visibleMilliseconds;
        this.visibleSinceMilliseconds = 0;
        this.isVisible = false;
    }
    show() {
        this.visibleSinceMilliseconds = Utils.timestamp();
        this.isVisible = true;
        this.setElementDisplay("block");
    }
    hide() {
        this.isVisible = false;
        this.visibleSinceMilliseconds = 0;
        this.setElementDisplay("none");
    }
    shouldHide() {
        if (this.isVisible == false) {
            return false;
        }
        const elapsedMilliseconds = Utils.timestamp() - this.visibleSinceMilliseconds;
        return elapsedMilliseconds >= this.visibleMilliseconds;
    }
    setElementDisplay(display) {
        const gameCoverElement = document.querySelector(".gameCover");
        if (gameCoverElement == null) {
            return;
        }
        gameCoverElement.style.display = display;
    }
}

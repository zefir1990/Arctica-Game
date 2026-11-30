import { InGameState } from "./inGameState.js";
import { raiseCriticalError } from "./runtime.js";
export class MainMenuState {
    constructor(name, context) {
        this.startMillisecondsTimeout = 6000;
        this.startDate = new Date();
        this.name = name;
        this.context = context;
    }
    initialize() {
        this.context.sceneController.removeSkybox();
        this.setGameCoverVisible(true);
    }
    setGameCoverVisible(isVisible) {
        const gameCover = document.querySelector(".gameCover");
        if (gameCover) {
            gameCover.style.display = isVisible ? "block" : "none";
        }
    }
    step() {
        const diffMilliseconds = Math.abs((new Date().getTime() - this.startDate.getTime()));
        if (diffMilliseconds > this.startMillisecondsTimeout) {
            this.startGame();
        }
    }
    startGame() {
        this.setGameCoverVisible(false);
        this.context.sceneController.removeAllSceneObjectsExceptCamera();
        const canvas = this.context.canvas;
        if (canvas) {
            const inGameState = new InGameState("initializationScreenState", canvas, this.context);
            this.context.transitionTo(inGameState);
        }
        else {
            raiseCriticalError("Can't start game - canvas is null!!!11");
        }
    }
}

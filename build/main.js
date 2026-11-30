// import { CompanyLogoState } from "./companyLogoState.js"
import { Context } from "./context.js";
//import { InGameState } from "./inGameState.js"
import { raiseCriticalError } from "./runtime.js";
import { CompanyLogoState } from "./companyLogoState.js";
function main(options = {}) {
    const debugEnabled = options["debugEnabled"] === "true";
    const context = new Context(debugEnabled);
    const canvas = context.canvas;
    if (canvas) {
        // const startState = new InGameState(
        //   "InGameState",
        //   canvas,
        //   context
        // )
        // context.start(startState);
        const startState = new CompanyLogoState("CompanyLogo", context);
        context.start(startState);
        let lastFrameTime = 0;
        const fpsInterval = 1000 / 60;
        function step(timestamp) {
            if (!context.isRunning) {
                return;
            }
            const elapsed = timestamp - lastFrameTime;
            if (elapsed > fpsInterval) {
                lastFrameTime = timestamp - (elapsed % fpsInterval);
                context.step();
            }
            requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }
    else {
        raiseCriticalError("Can't start game Canvas is null!!!");
    }
}
main();

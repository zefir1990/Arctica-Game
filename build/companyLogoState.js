import { InGameState } from "./inGameState.js";
import { State } from "./state.js";
import { Utils } from "./utils.js";
export class CompanyLogoState extends State {
    constructor() {
        super(...arguments);
        this.switchMillisecondsTimeout = 2069;
        this.startDate = new Date();
    }
    initialize() {
    }
    step() {
        // @ts-ignore
        const companyLogoLoaded = document.global_gameplay_companyLogoLoaded;
        const diffMilliseconds = Math.abs((new Date().getTime() - this.startDate.getTime()));
        if (diffMilliseconds > this.switchMillisecondsTimeout) {
            Utils.hideHtmlElement({ name: "companyLogoContainer" });
            const inGameState = new InGameState("InGameState", this.context.canvas, this.context);
            this.context.transitionTo(inGameState);
        }
        else if (companyLogoLoaded == true) {
            Utils.showHtmlFlexElement({ name: "companyLogoContainer" });
        }
    }
}

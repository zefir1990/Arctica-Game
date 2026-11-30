import { MainMenuState } from "./mainMenuState.js";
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
            const mainMenuState = new MainMenuState("MainMenuState", this.context);
            this.context.transitionTo(mainMenuState);
        }
        else if (companyLogoLoaded == true) {
            Utils.showHtmlFlexElement({ name: "companyLogoContainer" });
        }
    }
}

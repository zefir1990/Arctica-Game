export class BackgroundMusic {
    constructor(audioPath, volume) {
        this.audio = new Audio(audioPath);
        this.audio.loop = true;
        this.audio.preload = "auto";
        this.audio.volume = volume;
        this.resume = this.resume.bind(this);
        this.start();
    }
    start() {
        this.play();
        window.addEventListener("pointerdown", this.resume, true);
        window.addEventListener("keydown", this.resume, true);
    }
    resume() {
        this.play();
    }
    play() {
        const playback = this.audio.play();
        if (playback) {
            playback.then(() => this.removeResumeListeners()).catch(() => { });
        }
    }
    removeResumeListeners() {
        window.removeEventListener("pointerdown", this.resume, true);
        window.removeEventListener("keydown", this.resume, true);
    }
}

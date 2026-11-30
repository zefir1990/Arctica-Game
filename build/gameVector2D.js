export class GameVector2D {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
    clone() {
        return new GameVector2D(this.x, this.y);
    }
}

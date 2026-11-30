import { GameMapTile } from "./gameMapTile.js";
import { GameMapTileEntity } from "./gameMapTileEntity.js";
export class GameMap {
    constructor() {
        this.tiles = {};
    }
    setTeleport(args) {
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = new GameMapTile({
            isSolid: false,
            item: GameMapTileEntity.Teleport
        });
    }
    tileAt(args) {
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        return this.tiles[key];
    }
    setShark(args) {
        const tile = new GameMapTile({
            isSolid: false,
            item: GameMapTileEntity.Shark
        });
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = tile;
    }
    setApple(args) {
        const tile = new GameMapTile({
            isSolid: false,
            item: GameMapTileEntity.Apple
        });
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = tile;
    }
    setFloor(args) {
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = this.floorTile();
    }
    setWall(args) {
        const position = args.position;
        const key = `${position.x}-${position.y}`;
        this.tiles[key] = this.wallTile();
    }
    floorTile() {
        const tile = new GameMapTile({
            isSolid: false
        });
        return tile;
    }
    wallTile() {
        const tile = new GameMapTile({
            isSolid: true
        });
        return tile;
    }
}

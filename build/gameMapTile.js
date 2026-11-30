import { GameMapTileEntity } from "./gameMapTileEntity.js";
export class GameMapTile {
    constructor(args) {
        const { item = GameMapTileEntity.None } = args;
        this.isSolid = args.isSolid;
        this.entity = item;
    }
    isTeleport() {
        return this.entity == GameMapTileEntity.Teleport;
    }
    isApple() {
        return this.entity == GameMapTileEntity.Apple;
    }
    isShark() {
        return this.entity == GameMapTileEntity.Shark;
    }
}

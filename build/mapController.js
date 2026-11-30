import { GameMap } from "./gameMap.js";
import { GameVector2D } from "./gameVector2D.js";
import { Utils } from "./utils.js";
import { Options } from "./options.js";
import { GameMapTileEntity as GameMapTileEntity } from "./gameMapTileEntity.js";
export class MapController {
    constructor() {
        this.map = new GameMap();
    }
    generateRegion(args) {
        const { overwrite = false, roomFrequency = 40 } = args;
        const bounds = args.bounds;
        for (let y = bounds.minimumY; y <= bounds.maximumY; y++) {
            for (let x = bounds.minimumX; x <= bounds.maximumX; x++) {
                if (!overwrite && this.map.tileAt({ position: new GameVector2D(x, y) })) {
                    continue;
                }
                if (args.onlyFloor) {
                    this.map.setFloor({
                        position: new GameVector2D(x, y)
                    });
                }
                else {
                    const isSolid = Utils.randomBool();
                    if (isSolid) {
                        this.map.setWall({
                            position: new GameVector2D(x, y)
                        });
                    }
                    else {
                        const isRoom = Utils.randomInt(roomFrequency) == 0;
                        if (isRoom) {
                            this.putRoomAt({
                                centerCursor: new GameVector2D(x, y)
                            });
                        }
                        else {
                            this.map.setFloor({
                                position: new GameVector2D(x, y)
                            });
                            if (Utils.randomInt(10) == 0) {
                                this.putRandomEntity({ cursor: new GameVector2D(x, y) });
                            }
                        }
                    }
                }
            }
        }
    }
    isTeleport(args) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile.isTeleport();
    }
    isKnownTile(args) {
        const position = args.position;
        return this.map.tileAt({ position: position }) != null;
    }
    isAreaWalkable(args) {
        const { position, halfSize } = args;
        const minimumX = Math.floor(position.x - halfSize + 0.5);
        const maximumX = Math.floor(position.x + halfSize + 0.5);
        const minimumY = Math.floor(position.y - halfSize + 0.5);
        const maximumY = Math.floor(position.y + halfSize + 0.5);
        for (let y = minimumY; y <= maximumY; y++) {
            for (let x = minimumX; x <= maximumX; x++) {
                const tile = this.map.tileAt({ position: new GameVector2D(x, y) });
                if (tile == null || tile.isSolid || tile.isShark()) {
                    return false;
                }
            }
        }
        return true;
    }
    isShark(args) {
        const position = args.position;
        return this.map.tileAt({ position: position }).entity == GameMapTileEntity.Shark;
    }
    isSolid(args) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile.isSolid;
    }
    isApple(args) {
        const tile = this.map.tileAt({ position: args.position });
        if (tile == null) {
            debugger;
        }
        return tile.isApple();
    }
    removeApple(args) {
        this.map.setFloor({ position: args.cursor });
    }
    removeShark(args) {
        this.map.setFloor({ position: args.cursor });
    }
    putRandomEntity(args) {
        if (Utils.randomBool()) {
            this.map.setApple({ position: args.cursor.clone() });
        }
        else {
            this.map.setShark({ position: args.cursor.clone() });
        }
    }
    putTeleportRandomly(args) {
        const startCursor = args.startCursor;
        var cursor = startCursor.clone();
        const teleportDebug = false;
        const rounds = teleportDebug ? 2 : 6 + Utils.randomInt(10);
        for (var i = 0; i < rounds; i++) {
            const cursorDirectionRandom = Utils.randomInt(4);
            switch (cursorDirectionRandom) {
                case 0:
                    cursor = this.drawLineUp({ startCursor: cursor, length: 4 + Utils.randomInt(10) });
                    break;
                case 1:
                    cursor = this.drawLineLeft({ startCursor: cursor, length: 4 + Utils.randomInt(10) });
                    break;
                case 2:
                    cursor = this.drawLineRight({ startCursor: cursor, length: 4 + Utils.randomInt(10) });
                    break;
                case 3:
                    cursor = this.drawLineDown({ startCursor: cursor, length: 4 + Utils.randomInt(10) });
                    break;
            }
        }
        this.map.setFloor({ position: cursor });
        this.map.setTeleport({ position: cursor });
    }
    drawLineUp(args) {
        const length = args.length;
        let cursor = args.startCursor.clone();
        for (var i = 0; i < length; i++) {
            this.map.setFloor({ position: cursor });
            cursor.y -= 1;
        }
        return cursor;
    }
    drawLineDown(args) {
        const length = args.length;
        let cursor = args.startCursor.clone();
        for (var i = 0; i < length; i++) {
            this.map.setFloor({ position: cursor });
            cursor.y += 1;
        }
        return cursor;
    }
    drawLineLeft(args) {
        const length = args.length;
        let cursor = args.startCursor.clone();
        for (var i = 0; i < length; i++) {
            this.map.setFloor({ position: cursor });
            cursor.x -= 1;
        }
        return cursor;
    }
    drawLineRight(args) {
        const length = args.length;
        let cursor = args.startCursor.clone();
        for (var i = 0; i < length; i++) {
            this.map.setFloor({ position: cursor });
            cursor.x += 1;
        }
        return cursor;
    }
    putRoomAt(args) {
        const centerCursor = args.centerCursor;
        const roomSizeWidth = 5 + Utils.randomInt(Options.roomSizeLimit);
        const roomSizeHeight = 5 + Utils.randomInt(Options.roomSizeLimit);
        const startCursorX = centerCursor.x - Math.floor(roomSizeWidth * 0.5);
        const startCursorY = centerCursor.y - Math.floor(roomSizeHeight * 0.5);
        for (var y = 0; y < roomSizeHeight; y++) {
            for (var x = 0; x < roomSizeWidth; x++) {
                const position = new GameVector2D(startCursorX + x, startCursorY + y);
                if (this.map.tileAt({ position: position }) != null) {
                    continue;
                }
                this.map.setFloor({ position: position });
            }
        }
    }
}

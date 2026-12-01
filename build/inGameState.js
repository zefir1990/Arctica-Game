import { debugPrint } from "./runtime.js";
import { DecorControls } from "./decorControls.js";
import { SceneObjectCommandIdle } from "./sceneObjectCommandIdle.js";
import { Names } from "./names.js";
import { GameVector3 } from "./gameVector3.js";
import { Utils } from "./utils.js";
import { InputController } from "./inputController.js";
import { GameInputMouseEvent } from "./gameInputMouseEvent.js";
import { GameInputMouseEventNames } from "./gameInputMouseEventNames.js";
import { MapController } from "./mapController.js";
import { MapAdapter } from "./mapAdapter.js";
import { GameVector2D } from "./gameVector2D.js";
import { GameMapTileEntity } from "./gameMapTileEntity.js";
import { Paths } from "./paths.js";
import { GameCover } from "./gameCover.js";
//import { float } from "./types.js"
export class InGameState {
    constructor(name, canvas, context) {
        this.projectileRotation = GameVector3.zero();
        this.projectileDistance = 0;
        this.isMoveAnimationPlaying = false;
        this.mapController = new MapController();
        this.previousHeroPosition = new GameVector2D(0, 0);
        this.previousVisionBounds = null;
        this.heroHeading = InGameState.initialHeroHeading;
        this.levelCount = 1;
        this.lastLevel = 100;
        this.applesCount = InGameState.initialApplesCount;
        this.name = name;
        this.context = context;
        this.canvas = canvas;
        this.inputController = new InputController(this.canvas, this);
        this.mapAdapter = new MapAdapter(context);
        this.gameCover = new GameCover(InGameState.gameCoverVisibleMilliseconds);
    }
    initialize() {
        // @ts-ignore
        document.__global_arctica_inGameState = this;
        this.gameCover.show();
        debugPrint("InGameState initialized");
        debugPrint(this.context);
        debugPrint(this.canvas);
        debugPrint(this.inputController);
        this.context.sceneController.addLight();
        this.initializeLevel();
    }
    fireProjectile() {
        if (this.projectile) {
            return;
        }
        if (this.applesCount > 0) {
            this.applesCount -= 1;
            this.launchProjectile("apple");
            return;
        }
        this.launchProjectile("snowball");
    }
    launchProjectile(name) {
        this.projectile = name;
        this.projectileDistance = 0;
        const startPosition = this.context.sceneController.sceneObjectPosition(Names.Hero).clone();
        startPosition.y += name == "snowball" ? InGameState.snowballHeight : InGameState.appleStartHeight;
        this.context.sceneController.moveObject({
            name: name,
            position: startPosition
        });
        this.projectileRotation = this.context.sceneController.sceneObjectRotation(Names.Hero).clone();
        this.projectileRotation.y += Utils.degreesToRadians(180);
        this.moveProjectile();
    }
    moveProjectile() {
        if (!this.projectile) {
            return;
        }
        const projectile = this.projectile;
        const isSnowball = projectile == "snowball";
        debugPrint(this.projectileRotation);
        const diffX = Math.sin(this.projectileRotation.y);
        const diffY = Math.cos(this.projectileRotation.y);
        const ratio = 0.06;
        const position = this.context.sceneController.sceneObjectPosition(projectile).clone();
        position.x += diffX * ratio;
        position.z += diffY * ratio;
        if (isSnowball) {
            this.projectileDistance += ratio;
        }
        else {
            position.y -= 0.01;
        }
        this.context.sceneController.moveObject({
            name: projectile,
            position: position
        });
        if (isSnowball && this.projectileDistance >= InGameState.snowballMaximumDistance) {
            this.hideProjectile();
            return;
        }
        if (!isSnowball && position.y <= -0.7) {
            this.hideProjectile();
            return;
        }
        const checkPositionX = Math.floor(position.x + 0.5);
        const checkPositionY = Math.floor(position.z + 0.5);
        const checkPosition = new GameVector2D(checkPositionX, checkPositionY);
        if (!this.mapController.isKnownTile({ position: checkPosition }) ||
            this.mapController.isSolid({ position: checkPosition })) {
            this.hideProjectile();
        }
        else if (this.mapController.isShark({ position: checkPosition })) {
            if (!isSnowball || Utils.randomFloat(1) < InGameState.snowballSharkRemoveProbability) {
                this.mapController.removeShark({ cursor: checkPosition });
                this.mapAdapter.removeShark({ cursor: checkPosition });
            }
            this.hideProjectile();
        }
    }
    hideProjectile() {
        const projectile = this.projectile;
        this.projectile = null;
        this.projectileDistance = 0;
        if (projectile == null) {
            return;
        }
        const position = this.context.sceneController.sceneObjectPosition(projectile);
        position.y = -2;
        this.context.sceneController.moveObject({
            name: projectile,
            position: position
        });
    }
    addHud() {
        this.hud = document.createElement('div');
        const hud = this.hud;
        hud.innerHTML = `test`;
        hud.style.color = "white";
        hud.style.backgroundColor = 'rgba(128, 128, 128, 0.5)';
        hud.style.fontSize = "53px";
        hud.style.padding = "16px";
        this.context.sceneController.addCssPlaneObject({
            name: "hud",
            div: hud,
            planeSize: {
                width: 2,
                height: 2
            },
            position: new GameVector3(-2, 5, -8),
            rotation: GameVector3.zero(),
            scale: new GameVector3(0.01, 0.01, 0.01),
            shadows: {
                receiveShadow: false,
                castShadow: false
            },
            display: {
                isTop: true,
                stickToCamera: true
            }
        });
    }
    updateHud() {
        if (!this.hud) {
            return;
        }
        this.hud.innerHTML = `Уровень ${this.levelCount}/${this.lastLevel}<br>Яблок: ${this.applesCount}`;
    }
    addFireButton() {
        const projectileButton = document.createElement('div');
        projectileButton.innerHTML = `<img onclick='document.__global_arctica_inGameState.fireProjectile()' src='${Paths.assetsDirectory}/space.demensdeum.arctica.attack.button.texture.png'/>`;
        projectileButton.style.color = "clear";
        projectileButton.style.backgroundColor = 'rgba(128, 128, 128, 0.0)';
        this.context.sceneController.addCssPlaneObject({
            name: "fireButton",
            div: projectileButton,
            planeSize: {
                width: 2,
                height: 2
            },
            position: new GameVector3(-3, -6, -10),
            rotation: GameVector3.zero(),
            scale: new GameVector3(0.01, 0.01, 0.01),
            shadows: {
                receiveShadow: false,
                castShadow: false
            },
            display: {
                isTop: true,
                stickToCamera: true
            }
        });
    }
    initializeLevel() {
        //this.projectileDistance = 0
        if (this.projectile) {
            this.hideProjectile();
        }
        this.context.sceneController.removeAllSceneObjectsExceptCamera();
        this.mapController = new MapController();
        this.mapAdapter = new MapAdapter(this.context);
        this.context.sceneController.switchSkyboxIfNeeded({
            name: "space.demensdeum.arctic.black",
            environmentOnly: false
        });
        const startHeroPosition = new GameVector3(0, 0, 0);
        this.context.sceneController.addModelAt({
            name: Names.Hero,
            modelName: "space.demensdeum.arctica.hero",
            position: startHeroPosition,
            rotation: new GameVector3(0, 0, 0),
            isMovable: true,
            controls: new DecorControls(Names.Hero, new SceneObjectCommandIdle("idle", 0), this.context.sceneController, this.context.sceneController, this.context.sceneController)
        });
        this.moveCamera();
        debugPrint(this.previousHeroPosition);
        this.previousHeroPosition = startHeroPosition;
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero);
        const heroPositionX = Math.floor(heroPosition.x);
        const heroPositionY = Math.floor(heroPosition.z);
        const centerCursor = new GameVector2D(heroPositionX, heroPositionY);
        const bounds = this.context.sceneController.visibleTileBounds();
        this.mapController.generateRegion({
            bounds,
            onlyFloor: true,
            overwrite: false
        });
        this.mapController.putTeleportRandomly({
            startCursor: centerCursor
        });
        this.previousVisionBounds = bounds;
        this.adaptMap(bounds);
        this.heroHeading = InGameState.initialHeroHeading;
        this.addFireButton();
        this.preCacheApple();
        this.preCacheSnowball();
        this.addHud();
    }
    preCacheApple() {
        this.context.sceneController.addModelAt({
            name: "apple",
            modelName: "space.demensdeum.arctica.apple",
            position: GameVector3.zeroBut({ y: -2 }),
            rotation: GameVector3.zero(),
            isMovable: true,
            controls: new DecorControls(Names.Hero, new SceneObjectCommandIdle("idle", 0), this.context.sceneController, this.context.sceneController, this.context.sceneController)
        });
    }
    preCacheSnowball() {
        this.context.sceneController.addSphereAt({
            name: "snowball",
            radius: InGameState.snowballRadius,
            color: 0xffffff,
            isMovable: true,
            position: GameVector3.zeroBut({ y: -2 })
        });
    }
    moveLight() {
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero);
        const heroRotation = this.context.sceneController.sceneObjectRotation(Names.Hero).clone();
        heroRotation.y += Utils.degreesToRadians(180);
        const directionX = Math.sin(heroRotation.y);
        const directionZ = Math.cos(heroRotation.y);
        const offset = this.lightOffset({
            origin: heroPosition,
            directionX: directionX,
            directionZ: directionZ
        });
        const lightPosition = new GameVector3(
            heroPosition.x + directionX * offset,
            heroPosition.y + InGameState.lightHeight,
            heroPosition.z + directionZ * offset
        );
        this.context.sceneController.moveLight({ position: lightPosition });
    }
    lightOffset(args) {
        const { origin, directionX, directionZ } = args;
        const stepCount = Math.floor(InGameState.maximumLightOffset / InGameState.lightOffsetStep);
        let safeOffset = 0;
        for (let stepIndex = 1; stepIndex <= stepCount; stepIndex += 1) {
            const offset = stepIndex * InGameState.lightOffsetStep;
            const x = origin.x + directionX * offset;
            const z = origin.z + directionZ * offset;
            if (!this.isLightPositionClear({ x, z })) {
                return Math.max(0, safeOffset - InGameState.lightClearance);
            }
            safeOffset = offset;
        }
        return safeOffset;
    }
    isLightPositionClear(args) {
        const tileX = Math.floor(args.x + 0.5);
        const tileY = Math.floor(args.z + 0.5);
        const tile = this.mapController.map.tileAt({ position: new GameVector2D(tileX, tileY) });
        return tile != null && !tile.isSolid && tile.entity == GameMapTileEntity.None;
    }
    moveCamera() {
        const debugCamera = false;
        const cameraY = debugCamera ? 8 : 2;
        const cameraZ = debugCamera ? 8 : 1;
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero);
        const cameraPosition = new GameVector3(heroPosition.x, heroPosition.y + cameraY, heroPosition.z + cameraZ);
        this.context.sceneController.moveAndRotateObject({
            name: Names.Camera,
            position: cameraPosition,
            rotation: new GameVector3(Utils.degreesToRadians(-65), 0, 0)
        });
    }
    updateGameCover() {
        if (!this.gameCover.shouldHide()) {
            return;
        }
        this.gameCover.hide();
    }
    step() {
        this.updateGameCover();
        this.moveProjectile();
        this.moveLight();
        this.moveCamera();
        this.updateVisibleRegion();
        this.updateHud();
        this.inputController.step();
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero);
        const heroPositionX = Math.floor(heroPosition.x);
        const heroPositionY = Math.floor(heroPosition.z);
        debugPrint(`${heroPosition.x}-${heroPosition.y}`);
        const previousHeroX = Math.floor(this.previousHeroPosition.x);
        const previousHeroY = Math.floor(this.previousHeroPosition.y);
        if (heroPositionX != previousHeroX ||
            heroPositionY != previousHeroY) {
            this.previousHeroPosition = new GameVector2D(heroPositionX, heroPositionY);
            if (this.checkTeleportEnter()) {
                return;
            }
            this.takeAppleIfNeeded();
        }
    }
    takeAppleIfNeeded() {
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero);
        {
            const x = Math.floor(heroPosition.x + 0.5);
            const y = Math.floor(heroPosition.z + 0.5);
            if (this.mapController.isApple({ position: new GameVector2D(x, y) })) {
                this.applesCount += 1;
                this.mapController.removeApple({ cursor: new GameVector2D(x, y) });
                this.mapAdapter.removeApple({ cursor: new GameVector2D(x, y) });
                return;
            }
        }
    }
    checkTeleportEnter() {
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero);
        const x = Math.floor(heroPosition.x + 0.5);
        const y = Math.floor(heroPosition.z + 0.5);
        if (this.mapController.isTeleport({ position: new GameVector2D(x, y) })) {
            this.levelCount += 1;
            if (this.levelCount > this.lastLevel) {
                this.levelCount = 1;
                this.applesCount = InGameState.initialApplesCount;
            }
            this.initializeLevel();
            return true;
        }
        return false;
    }
    updateVisibleRegion() {
        const bounds = this.context.sceneController.visibleTileBounds();
        if (this.visionBoundsEqual(bounds, this.previousVisionBounds)) {
            return;
        }
        this.previousVisionBounds = bounds;
        this.mapController.generateRegion({
            bounds,
            onlyFloor: false,
            overwrite: false,
            roomFrequency: 400
        });
        this.adaptMap(bounds);
    }
    visionBoundsEqual(firstBounds, secondBounds) {
        if (firstBounds == null || secondBounds == null) {
            return false;
        }
        return firstBounds.minimumX == secondBounds.minimumX &&
            firstBounds.maximumX == secondBounds.maximumX &&
            firstBounds.minimumY == secondBounds.minimumY &&
            firstBounds.maximumY == secondBounds.maximumY;
    }
    adaptMap(bounds = this.context.sceneController.visibleTileBounds()) {
        this.mapAdapter.adaptRegion({
            bounds,
            map: this.mapController.map
        });
    }
    inputControllerDidRequestFire(_) {
        this.fireProjectile();
    }
    inputControllerDidReceive(_, inputEvent) {
        if (inputEvent instanceof GameInputMouseEvent) {
            const inputDiffX = inputEvent.value.x;
            const inputDiffY = inputEvent.value.y;
            if (inputEvent.name == GameInputMouseEventNames.MouseMove) {
                this.moveHero({
                    directionX: inputDiffX,
                    directionY: inputDiffY
                });
            }
            else if (inputEvent.name == GameInputMouseEventNames.MouseUp) {
                this.isMoveAnimationPlaying = false;
                // this.context.sceneController.objectStopAnimation(
                //     {
                //         name: Names.Hero,
                //         animationName: "walk"
                //     }
                // )
            }
        }
    }
    moveHero(args) {
        const joystickMagnitude = Math.min(1, Math.hypot(args.directionX, args.directionY));
        if (joystickMagnitude > 0) {
            this.turnHero({
                directionX: args.directionX,
                directionY: args.directionY,
                magnitude: joystickMagnitude
            });
            this.applyHeroRotation();
        }
        const stepLength = InGameState.heroMaximumSpeed * joystickMagnitude;
        const diffX = Math.sin(this.heroHeading) * stepLength;
        const diffY = Math.cos(this.heroHeading) * stepLength;
        const heroPosition = this.context.sceneController.sceneObjectPosition(Names.Hero).clone();
        const targetPosition = heroPosition.clone();
        const horizontalPosition = targetPosition.clone();
        horizontalPosition.x += diffX;
        if (this.canOccupyPosition(horizontalPosition)) {
            targetPosition.x = horizontalPosition.x;
        }
        const verticalPosition = targetPosition.clone();
        verticalPosition.z += diffY;
        if (this.canOccupyPosition(verticalPosition)) {
            targetPosition.z = verticalPosition.z;
        }
        const movedX = targetPosition.x - heroPosition.x;
        const movedZ = targetPosition.z - heroPosition.z;
        if (movedX != 0 || movedZ != 0) {
            if (this.isMoveAnimationPlaying == false) {
                // this.context.sceneController.objectPlayAnimation(
                //     {
                //         name: Names.Hero,
                //         animationName: "walk"
                //     }
                // )
            }
            this.context.sceneController.moveObject({
                name: Names.Hero,
                position: targetPosition
            });
        }
    }
    turnHero(args) {
        const targetHeading = Math.atan2(args.directionX, args.directionY);
        const headingDifference = this.normalizedAngle(targetHeading - this.heroHeading);
        const maximumTurn = InGameState.heroMaximumTurnPerStep * args.magnitude;
        const turn = Math.max(-maximumTurn, Math.min(maximumTurn, headingDifference));
        this.heroHeading = this.normalizedAngle(this.heroHeading + turn);
    }
    normalizedAngle(radians) {
        return Math.atan2(Math.sin(radians), Math.cos(radians));
    }
    applyHeroRotation() {
        this.context.sceneController.rotateObject({
            name: Names.Hero,
            rotation: new GameVector3(0, Utils.degreesToRadians(180) + this.heroHeading, 0)
        });
    }
    canOccupyPosition(position) {
        return this.mapController.isAreaWalkable({
            position: new GameVector2D(position.x, position.z),
            halfSize: InGameState.heroCollisionHalfSize
        });
    }
}
InGameState.initialApplesCount = 20;
InGameState.appleStartHeight = -0.3;
InGameState.snowballRadius = 0.15;
InGameState.snowballHeight = 0.25;
InGameState.snowballMaximumDistance = 4;
InGameState.snowballSharkRemoveProbability = 0.25;
InGameState.heroCollisionHalfSize = 0.2;
InGameState.heroMaximumSpeed = 0.02;
InGameState.heroMaximumTurnPerStep = Utils.degreesToRadians(4);
InGameState.initialHeroHeading = Math.PI;
InGameState.lightHeight = 1.1;
InGameState.maximumLightOffset = 0.5;
InGameState.lightOffsetStep = 0.01;
InGameState.lightClearance = 0.05;
InGameState.gameCoverVisibleMilliseconds = 5000;

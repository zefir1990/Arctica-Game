export class VirtualJoystick {
    constructor(size = 180) {
        this.size = size;
        this.radius = size * 0.3125;
        this.handleRadius = size * 0.14583;
        this.center = {
            x: size * 0.5,
            y: size * 0.5
        };
        this.normalizedX = 0;
        this.normalizedY = 0;
        this.handleOffsetX = 0;
        this.handleOffsetY = 0;
        this.originX = 0;
        this.originY = 0;
        this.isDragging = false;
        this.canvas = document.createElement("canvas");
        this.context = this.canvas.getContext("2d");
        this.canvas.style.position = "fixed";
        this.canvas.style.display = "none";
        this.canvas.style.width = `${this.size}px`;
        this.canvas.style.height = `${this.size}px`;
        this.canvas.style.background = "rgba(0, 0, 0, 0.4)";
        this.canvas.style.borderRadius = "50%";
        this.canvas.style.opacity = "0.95";
        this.canvas.style.pointerEvents = "none";
        this.canvas.style.touchAction = "none";
        this.canvas.style.userSelect = "none";
        this.canvas.style.zIndex = "100000";
        const pixelRatio = window.devicePixelRatio || 1;
        this.canvas.width = Math.round(this.size * pixelRatio);
        this.canvas.height = Math.round(this.size * pixelRatio);
        this.context.scale(pixelRatio, pixelRatio);
        document.body.appendChild(this.canvas);
    }
    showAt(clientX, clientY) {
        const visualViewport = window.visualViewport;
        const viewportWidth = visualViewport ? visualViewport.width : window.innerWidth;
        const viewportHeight = visualViewport ? visualViewport.height : window.innerHeight;
        const left = Math.min(Math.max(clientX - this.size * 0.5, 0), Math.max(0, viewportWidth - this.size));
        const top = Math.min(Math.max(clientY - this.size * 0.5, 0), Math.max(0, viewportHeight - this.size));
        this.canvas.style.left = `${left}px`;
        this.canvas.style.top = `${top}px`;
        this.canvas.style.display = "block";
        this.originX = clientX;
        this.originY = clientY;
        this.isDragging = true;
        this.moveTo(clientX, clientY);
    }
    moveTo(clientX, clientY) {
        let offsetX = clientX - this.originX;
        let offsetY = clientY - this.originY;
        const distance = Math.sqrt(offsetX * offsetX + offsetY * offsetY);
        if (distance > this.radius) {
            const scale = this.radius / distance;
            offsetX *= scale;
            offsetY *= scale;
        }
        this.handleOffsetX = offsetX;
        this.handleOffsetY = offsetY;
        this.normalizedX = offsetX / this.radius;
        this.normalizedY = offsetY / this.radius;
        this.draw();
    }
    hide() {
        this.canvas.style.display = "none";
        this.isDragging = false;
        this.handleOffsetX = 0;
        this.handleOffsetY = 0;
        this.normalizedX = 0;
        this.normalizedY = 0;
        this.draw();
    }
    draw() {
        const context = this.context;
        context.clearRect(0, 0, this.size, this.size);
        context.globalAlpha = 0.9;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.radius, 0, Math.PI * 2, false);
        context.fillStyle = "rgba(255, 255, 255, 0.16)";
        context.fill();
        context.lineWidth = 3;
        context.strokeStyle = "rgba(255, 255, 255, 0.65)";
        context.stroke();
        const handleX = this.center.x + this.handleOffsetX;
        const handleY = this.center.y + this.handleOffsetY;
        const handleOpacity = this.isDragging ? 1.0 : 0.4;
        context.beginPath();
        context.arc(handleX, handleY, this.handleRadius, 0, Math.PI * 2, false);
        context.fillStyle = `rgba(255, 255, 255, ${handleOpacity})`;
        if (this.isDragging) {
            context.shadowColor = "rgba(255, 255, 255, 0.9)";
            context.shadowBlur = 18;
        }
        else {
            context.shadowColor = "rgba(0, 0, 0, 0.5)";
            context.shadowBlur = 5;
        }
        context.fill();
        context.shadowBlur = 0;
        context.globalAlpha = 1.0;
    }
}

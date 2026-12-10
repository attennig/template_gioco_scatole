import { GAME_WIDTH, GAME_HEIGHT } from "../core/constants.js";

export class Player {
    // character: one entry of core/characters.js
    constructor(character){
        // Position (top-left corner), starting in the center of the canvas
        this.x = GAME_WIDTH / 2;
        this.y = GAME_HEIGHT / 2;
        this.width = 64;
        this.height = 64;
        // Base speed in pixels per second
        this.speed = 200;

        // Multipliers (for upgrades)
        this.speedMultiplier = 1;

        this.image = new Image();
        this.image.src = character.imageB64;
    }
    // dt: seconds since last frame, keys: pressed keys,
    // exits: which sides lead to another canvas, e.g. { left: true, ... }
    update(dt, keys, exits = {}){
        // Movement direction from input (-1, 0 or 1 on each axis)
        let dx = 0, dy = 0;

        if (keys['w'] || keys['arrowup']) dy -= 1;
        if (keys['s'] || keys['arrowdown']) dy += 1;
        if (keys['a'] || keys['arrowleft']) dx -= 1;
        if (keys['d'] || keys['arrowright']) dx += 1;

        // Normalize diagonal movement
        // (so moving diagonally isn't faster than moving straight)
        if (dx || dy){
            const len = Math.sqrt(dx * dx + dy * dy);
            dx /= len;
            dy /= len;

            // Multiplying by dt makes speed independent of the frame rate
            this.x += dx * this.speed * this.speedMultiplier * dt;
            this.y += dy * this.speed * this.speedMultiplier * dt;
        }
        // Keep player in bounds, except on sides that lead to another canvas
        const minX = exits.left ? -Infinity : 0;
        const maxX = exits.right ? Infinity : GAME_WIDTH - this.width;
        const minY = exits.up ? -Infinity : 0;
        const maxY = exits.down ? Infinity : GAME_HEIGHT - this.height;
        this.x = Math.max(minX, Math.min(maxX, this.x));
        this.y = Math.max(minY, Math.min(maxY, this.y));

    }
}

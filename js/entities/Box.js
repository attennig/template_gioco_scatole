import { Item } from "./Item.js";
import { GAME_WIDTH, GAME_HEIGHT } from "../core/constants.js";

// A box standing on one Canvas. The player can open it when close enough;
// its items jump out and land around it.
export class Box {
    constructor({ x, y, color, items }){
        // Position (top-left corner), same coordinate system as the player
        this.x = x;
        this.y = y;
        this.width = 64;
        this.height = 52;
        this.color = color;
        // Ids of the objects inside (see core/items.js)
        this.contents = items;
        this.isOpen = false;
        // How close (center to center, in pixels) the player must be to open it
        this.interactRange = 110;
    }
    // True when the player is close enough to open the box
    isNear(player){
        return this.distanceTo(player) <= this.interactRange;
    }
    distanceTo(player){
        const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
        const dy = (player.y + player.height / 2) - (this.y + this.height / 2);
        return Math.hypot(dx, dy);
    }
    // Open the box once and return the Items that jump out of it
    open(){
        if (this.isOpen) return [];
        this.isOpen = true;

        const from = { x: this.x + this.width / 2, y: this.y + this.height / 2 };
        const count = this.contents.length;
        return this.contents.map((type, i) => {
            // Spread the landing spots evenly on a circle around the box
            const angle = -Math.PI / 2 + Math.PI / count + (i * 2 * Math.PI) / count;
            const radius = 130;
            // Stay inside the canvas and above the inventory bar
            const to = {
                x: clamp(from.x + Math.cos(angle) * radius, 40, GAME_WIDTH - 40),
                y: clamp(from.y + Math.sin(angle) * radius, 90, GAME_HEIGHT - 120),
            };
            return new Item(type, from, to);
        });
    }
}

function clamp(value, min, max){
    return Math.max(min, Math.min(max, value));
}

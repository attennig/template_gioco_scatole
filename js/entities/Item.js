// An object that came out of a box. It flies from the box to its landing spot,
// then waits there until the player walks over it.
export class Item {
    // type: id in core/items.js; from / to: center points of the jump
    constructor(type, from, to){
        this.type = type;
        this.from = from;
        this.to = to;
        // Center of the item
        this.x = from.x;
        this.y = from.y;
        // Jump progress, from 0 (inside the box) to 1 (landed)
        this.progress = 0;
        this.jumpSeconds = 0.5;
        this.pickupRange = 44;
    }
    get hasLanded(){
        return this.progress >= 1;
    }
    update(dt){
        if (this.hasLanded) return;
        this.progress = Math.min(1, this.progress + dt / this.jumpSeconds);
        const p = this.progress;
        this.x = this.from.x + (this.to.x - this.from.x) * p;
        // The sine term makes the item follow an arc
        this.y = this.from.y + (this.to.y - this.from.y) * p - Math.sin(p * Math.PI) * 70;
    }
    // Only items that have landed can be collected
    isTouching(player){
        if (!this.hasLanded) return false;
        const dx = (player.x + player.width / 2) - this.x;
        const dy = (player.y + player.height / 2) - this.y;
        return Math.hypot(dx, dy) <= this.pickupRange;
    }
}

// What the player has collected in the current level, and how much there is
// to collect. A new Inventory is created every time a level starts.
export class Inventory {
    constructor(world){
        const boxes = Object.values(world.boxes).flat();
        this.totalBoxes = boxes.length;
        this.totalItems = boxes.reduce((sum, box) => sum + box.items.length, 0);
        this.openedBoxes = 0;
        // How many of each kind, e.g. { gem: 2, key: 1 }
        this.counts = {};
        this.collected = 0;
        // Last item picked up, shown on screen for a moment
        this.lastType = null;
        this.messageTime = 0;
    }
    add(type){
        this.counts[type] = (this.counts[type] ?? 0) + 1;
        this.collected++;
        this.lastType = type;
        this.messageTime = 1.5; // seconds
    }
    update(dt){
        this.messageTime = Math.max(0, this.messageTime - dt);
    }
    get isComplete(){
        return this.collected === this.totalItems;
    }
}

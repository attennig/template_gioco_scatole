import { GAME_WIDTH, GAME_HEIGHT, GRID_SIZE } from "../core/constants.js";
import { canvasColor } from "../core/worlds.js";
import { ITEM_TYPES } from "../core/items.js";
import { t } from "../i18n/i18n.js";

const ICON_FONT = "'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";

// Draws everything. It owns no canvas of its own: each frame it is told
// which Canvas to draw on.
export class RenderSystem {
    constructor(){
        // Set at the start of every render() call
        this.canvas = null;
        this.ctx = null;
        // Character sprites for the selection screen, loaded once
        this.portraits = {};
    }
    // Draw one full frame onto the given Canvas.
    // nearbyBox: box the player can open (shows a prompt),
    // inventory: what has been collected, remaining: data for the minimap
    render(canvas, player, nearbyBox, inventory, remaining){
        this.canvas = canvas;
        this.ctx = canvas.ctx;
        // Background (also erases the previous frame)
        this.ctx.fillStyle = canvas.color;
        this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        // Draw order matters: later things appear on top
        this.renderGrid();
        this.renderLabel(canvas);
        this.renderBoxes(canvas.boxes, nearbyBox);
        this.renderItems(canvas.items);
        this.renderPlayer(player);
        // The interface goes last so it covers everything else
        this.renderMinimap(canvas, remaining);
        this.renderInventory(inventory);
    }
    // Draw the character selection screen: one card per character
    renderCharacterSelect(canvas, characters, selectedIndex){
        this.canvas = canvas;
        this.ctx = canvas.ctx;
        const ctx = this.ctx;

        ctx.fillStyle = canvas.color;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        ctx.textAlign = "center";
        ctx.fillStyle = "white";
        ctx.font = "bold 56px 'Courier New', monospace";
        ctx.fillText(t("ui.chooseCharacter"), GAME_WIDTH / 2, 130);

        // Cards shrink if there are many characters
        const gap = 40, cardY = 200, cardH = 380;
        const cardW = Math.min(320, (GAME_WIDTH - 80 - (characters.length - 1) * gap) / characters.length);
        const startX = (GAME_WIDTH - characters.length * cardW - (characters.length - 1) * gap) / 2;

        characters.forEach((character, i) => {
            const x = startX + i * (cardW + gap);
            const cx = x + cardW / 2;
            const selected = i === selectedIndex;
            this.renderCard(x, cardY, cardW, cardH, selected, i);

            const size = Math.min(192, cardW - 40);
            ctx.drawImage(this.getPortrait(character), cx - size / 2, cardY + 70, size, size);

            ctx.textAlign = "center";
            ctx.font = "bold 30px 'Courier New', monospace";
            ctx.fillStyle = selected ? "#ffd166" : "white";
            ctx.fillText(t(`character.${character.id}.name`), cx, cardY + cardH - 50);
        });

        this.renderMenuFooter(t("ui.characterHelp"));
    }
    getPortrait(character){
        if (!this.portraits[character.id]){
            const image = new Image();
            image.src = character.imageB64;
            this.portraits[character.id] = image;
        }
        return this.portraits[character.id];
    }
    // Background, border and number key of a selection card
    renderCard(x, y, w, h, selected, index){
        const ctx = this.ctx;
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = selected ? "#ffd166" : "rgba(255,255,255,0.2)";
        ctx.lineWidth = selected ? 6 : 2;
        ctx.strokeRect(x, y, w, h);
        ctx.textAlign = "left";
        ctx.font = "20px 'Courier New', monospace";
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.fillText(`[${index + 1}]`, x + 16, y + 30);
    }
    // Controls hint at the bottom and current language at the top right
    renderMenuFooter(help){
        const ctx = this.ctx;
        ctx.textAlign = "center";
        ctx.font = "22px 'Courier New', monospace";
        ctx.fillStyle = "#ffd166";
        ctx.fillText(help, GAME_WIDTH / 2, GAME_HEIGHT - 50);

        ctx.textAlign = "right";
        ctx.font = "20px 'Courier New', monospace";
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.fillText(t("ui.currentLanguage"), GAME_WIDTH - 30, 40);
        ctx.textAlign = "left"; // restore the default
    }
    // Draw the world selection screen: one card per world, the chosen one highlighted
    renderMenu(canvas, worlds, selectedIndex, character){
        this.canvas = canvas;
        this.ctx = canvas.ctx;
        const ctx = this.ctx;

        // Background
        ctx.fillStyle = canvas.color;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Title
        ctx.textAlign = "center";
        ctx.fillStyle = "white";
        ctx.font = "bold 56px 'Courier New', monospace";
        ctx.fillText(t("ui.chooseWorld"), GAME_WIDTH / 2, 130);

        // The chosen character, top left
        ctx.drawImage(this.getPortrait(character), 30, 20, 64, 64);

        // Cards are laid out side by side and centered as a group
        const cardW = 460, cardH = 420, gap = 60, cardY = 190;
        const totalW = worlds.length * cardW + (worlds.length - 1) * gap;
        const startX = (GAME_WIDTH - totalW) / 2;

        worlds.forEach((world, i) => {
            const x = startX + i * (cardW + gap);
            const cx = x + cardW / 2; // horizontal center of the card
            const selected = i === selectedIndex;

            this.renderCard(x, cardY, cardW, cardH, selected, i);

            // World name
            ctx.textAlign = "center";
            ctx.font = "bold 36px 'Courier New', monospace";
            ctx.fillStyle = selected ? "#ffd166" : "white";
            ctx.fillText(t(`world.${world.id}.name`), cx, cardY + 70);

            // Description, wrapped to fit inside the card
            ctx.font = "22px 'Courier New', monospace";
            ctx.fillStyle = "rgba(255,255,255,0.85)";
            this.wrapText(t(`world.${world.id}.description`), cardW - 60).forEach((row, r) => {
                ctx.fillText(row, cx, cardY + 115 + r * 30);
            });

            // Preview of the matrix: one small rectangle per canvas
            const cellW = 56, cellH = 36, cellGap = 8;
            const previewW = world.cols * (cellW + cellGap) - cellGap;
            const previewX = cx - previewW / 2;
            const previewY = cardY + 225;
            for (let row = 0; row < world.rows; row++){
                for (let col = 0; col < world.cols; col++){
                    ctx.fillStyle = canvasColor(world, row, col);
                    const px = previewX + col * (cellW + cellGap);
                    const py = previewY + row * (cellH + cellGap);
                    ctx.fillRect(px, py, cellW, cellH);
                    // Mark where the player starts
                    if (row === world.start.row && col === world.start.col){
                        ctx.strokeStyle = "white";
                        ctx.lineWidth = 2;
                        ctx.strokeRect(px, py, cellW, cellH);
                    }
                }
            }

            // Size of the world
            ctx.font = "20px 'Courier New', monospace";
            ctx.fillStyle = "rgba(255,255,255,0.6)";
            ctx.fillText(t("ui.canvasCount", { rows: world.rows, cols: world.cols }), cx, cardY + cardH - 24);
        });

        this.renderMenuFooter(t("ui.menuHelp"));
    }
    // Draw every box, with a prompt over the one that can be opened
    renderBoxes(boxes, nearbyBox){
        const ctx = this.ctx;
        for (const box of boxes){
            const { x, y, width: w, height: h } = box;
            const lidH = 16;

            // Body
            ctx.fillStyle = box.color;
            ctx.fillRect(x, y + lidH, w, h - lidH);
            ctx.strokeStyle = "white";
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y + lidH, w, h - lidH);

            if (box.isOpen){
                // Dark inside, with the lid lifted behind it
                ctx.fillStyle = "#14141f";
                ctx.fillRect(x + 5, y + lidH + 3, w - 10, 10);
                ctx.fillStyle = box.color;
                ctx.fillRect(x - 4, y - 18, w + 8, lidH);
                ctx.strokeRect(x - 4, y - 18, w + 8, lidH);
            } else {
                // Closed lid and lock
                ctx.fillStyle = box.color;
                ctx.fillRect(x - 4, y, w + 8, lidH);
                ctx.strokeRect(x - 4, y, w + 8, lidH);
                ctx.fillStyle = "#14141f";
                ctx.fillRect(x + w / 2 - 6, y + lidH - 4, 12, 14);
            }

            if (box === nearbyBox){
                ctx.textAlign = "center";
                ctx.font = "20px 'Courier New', monospace";
                ctx.fillStyle = "#ffd166";
                ctx.fillText(t("ui.openBox"), x + w / 2, y - 16);
                ctx.textAlign = "left";
            }
        }
    }
    // Items that came out of the boxes and are waiting to be collected
    renderItems(items){
        const ctx = this.ctx;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `36px ${ICON_FONT}`;
        for (const item of items){
            ctx.fillStyle = "white";
            ctx.fillText(ITEM_TYPES[item.type].icon, item.x, item.y);
        }
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
    }
    // Small map at the top: gold = something left there, white border = you are here
    renderMinimap(current, remaining){
        const ctx = this.ctx;
        const cellW = 26, cellH = 16, gap = 4;
        const startX = (GAME_WIDTH - remaining[0].length * (cellW + gap) + gap) / 2;
        remaining.forEach((row, r) => {
            row.forEach((hasSomething, c) => {
                const x = startX + c * (cellW + gap);
                const y = 16 + r * (cellH + gap);
                ctx.fillStyle = hasSomething ? "#ffd166" : "rgba(255,255,255,0.2)";
                ctx.fillRect(x, y, cellW, cellH);
                if (r === current.row && c === current.col){
                    ctx.strokeStyle = "white";
                    ctx.lineWidth = 3;
                    ctx.strokeRect(x, y, cellW, cellH);
                }
            });
        });
    }
    // Bar at the bottom with the progress and the collected objects
    renderInventory(inventory){
        const ctx = this.ctx;
        const barY = GAME_HEIGHT - 64;
        ctx.fillStyle = "rgba(10, 10, 25, 0.85)";
        ctx.fillRect(0, barY, GAME_WIDTH, 64);

        ctx.textBaseline = "middle";
        ctx.fillStyle = "white";
        ctx.font = "22px 'Courier New', monospace";
        ctx.fillText(t("ui.progress", {
            boxes: inventory.openedBoxes, totalBoxes: inventory.totalBoxes,
            items: inventory.collected, totalItems: inventory.totalItems,
        }), 20, barY + 32);

        // One icon per kind, with how many were collected
        let x = 600;
        for (const [type, count] of Object.entries(inventory.counts)){
            ctx.fillStyle = "white";
            ctx.font = `30px ${ICON_FONT}`;
            ctx.fillText(ITEM_TYPES[type].icon, x, barY + 32);
            ctx.font = "20px 'Courier New', monospace";
            ctx.fillText(`x${count}`, x + 38, barY + 34);
            x += 84;
        }

        // Message above the bar: level completed, or last object picked up
        let message = null;
        if (inventory.isComplete) message = t("ui.levelComplete");
        else if (inventory.messageTime > 0){
            message = t("ui.collected", { item: t(`item.${inventory.lastType}`) });
        }
        if (message){
            ctx.textAlign = "center";
            ctx.font = "bold 26px 'Courier New', monospace";
            ctx.fillStyle = "#ffd166";
            ctx.fillText(message, GAME_WIDTH / 2, barY - 24);
        }
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
    }
    // Split text into rows that fit in maxWidth pixels (uses the current font)
    wrapText(text, maxWidth){
        const words = text.split(" ");
        const rows = [];
        let row = "";
        for (const word of words){
            const test = row ? row + " " + word : word;
            if (row && this.ctx.measureText(test).width > maxWidth){
                rows.push(row);
                row = word;
            } else {
                row = test;
            }
        }
        if (row) rows.push(row);
        return rows;
    }
    // Show which canvas of the matrix we are in
    renderLabel(canvas){
        this.ctx.fillStyle = "rgba(255,255,255,0.5)";
        this.ctx.font = "24px 'Courier New', monospace";
        this.ctx.fillText(t("ui.canvasLabel", { row: canvas.row, col: canvas.col }), 20, 40);
        // Reminder of how to leave the world
        this.ctx.textAlign = "right";
        this.ctx.fillText(t("ui.backToMenu"), GAME_WIDTH - 20, 40);
        this.ctx.textAlign = "left";
    }
    // The player is a dark square with a white outline
    renderPlayer(player){
        /*
        this.ctx.fillStyle = "#1a1a2e";
        this.ctx.fillRect(player.x, player.y, player.width, player.height);
        this.ctx.strokeStyle = "white";
        this.ctx.strokeRect(player.x, player.y, player.width, player.height);
        */

        this.ctx.drawImage(player.image, player.x, player.y, player.width, player.height);

    }
    // Faint grid lines every GRID_SIZE pixels
    renderGrid(){
        this.ctx.strokeStyle = "rgba(255,255,255,0.1)";
        this.ctx.lineWidth = 6;

        // Vertical lines
        for (let i = 0; i < GAME_WIDTH; i += GRID_SIZE){
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, GAME_HEIGHT);
            this.ctx.stroke();
        }
        // Horizontal lines
        for (let i = 0; i < GAME_HEIGHT; i += GRID_SIZE){
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(GAME_WIDTH, i);
            this.ctx.stroke();
        }
    }
}

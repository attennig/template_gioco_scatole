// Definition of every world the player can choose from the start screen.
// Each world is a matrix of canvases (rows x cols) with its own look and boxes.
// Texts (world name, description, items' names) are NOT here:
// they live in i18n/*.js and are found through the ids used below.
//
// A box is { x, y, color, items }:
//   x, y   position inside its canvas (0..GAME_WIDTH, 0..GAME_HEIGHT)
//   color  color of the box
//   items  what comes out when it is opened (ids from core/items.js)
// A level is complete when every item of every box has been collected,
// so every "row,col" key must be inside the rows x cols matrix.

export const WORLDS = [
    {
        id: "1",
        rows: 2,
        cols: 7,
        // Canvas where the player appears
        start: { row: 1, col: 1 },
        // Colors: canvas (row, col) gets hue + index * hueStep (see canvasColor)
        hue: 200, hueStep: 25, saturation: 60, lightness: 25,
        // Boxes, keyed by "row,col" of the canvas they are on
        boxes: {
            "1,1": [{ x: 820, y: 300, color: "#e9c46a", items: ["apple", "gem"] }],
            "0,0": [{ x: 600, y: 200, color: "#e76f51", items: ["star", "star", "key"] }],
            "0,1": [{ x: 300, y: 450, color: "#2a9d8f", items: ["gem", "scroll"] }],
            "1,2": [{ x: 900, y: 500, color: "#8ecae6", items: ["fish", "fish", "fish"] }],
            "1,4": [{ x: 500, y: 350, color: "#b5838d", items: ["mushroom", "apple"] }],
        },
    },
    {
        id: "2",
        rows: 4,
        cols: 4,
        start: { row: 0, col: 0 },
        hue: 0, hueStep: 12, saturation: 55, lightness: 22,
        boxes: {
            "0,0": [{ x: 780, y: 300, color: "#f4a261", items: ["key", "apple"] }],
            "0,2": [{ x: 400, y: 420, color: "#a8dadc", items: ["shell", "shell", "fish"] }],
            "1,1": [{ x: 640, y: 200, color: "#c77dff", items: ["mushroom", "scroll", "gem"] }],
            "1,3": [{ x: 900, y: 450, color: "#ffb703", items: ["star", "key", "gem"] }],
        },
    },
    /* ISTRUZIONI PER STUDENTI: per aggiungere un nuovo mondo/livello, copiate il blocco
     * qui sotto fuori dal commento, usate come id il vostro nome e cognome (deve essere
     * unico), scegliete dimensioni, partenza, colori e scatole, e aggiungete nome e
     * descrizione del mondo in i18n/it.js e i18n/en.js.
     *
     * {
     *     id: "nome_cognome",
     *     rows: 2,
     *     cols: 2,
     *     start: { row: 0, col: 0 },
     *     hue: 0, hueStep: 12, saturation: 55, lightness: 22,
     *     boxes: {
     *         "0,0": [{ x: 780, y: 300, color: "#f4a261", items: ["gem", "key"] }],
     *         "1,1": [{ x: 640, y: 200, color: "#c77dff", items: ["apple"] }],
     *     },
     * },
     */
];

// Background color of canvas (row, col) in the given world
export function canvasColor(world, row, col){
    const hue = world.hue + (row * world.cols + col) * world.hueStep;
    return `hsl(${hue}, ${world.saturation}%, ${world.lightness}%)`;
}

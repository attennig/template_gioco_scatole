// Every kind of object that can come out of a box.
// The icon is an emoji; the name lives in i18n/*.js under "item.<id>".
// To add one: add it here, add its name in every language file, then use
// its id inside a box in core/worlds.js.
export const ITEM_TYPES = {
    gem:      { icon: "💎" },
    key:      { icon: "🔑" },
    apple:    { icon: "🍎" },
    scroll:   { icon: "📜" },
    star:     { icon: "⭐" },
    fish:     { icon: "🐟" },
    mushroom: { icon: "🍄" },
    shell:    { icon: "🐚" },
};

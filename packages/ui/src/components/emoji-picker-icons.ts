import Clock01 from "@hugeicons/core-free-icons/Clock01Icon";
import Smile from "@hugeicons/core-free-icons/SmileIcon";
import Cat from "@hugeicons/core-free-icons/CatIcon";
import Pizza01 from "@hugeicons/core-free-icons/Pizza01Icon";
import Football from "@hugeicons/core-free-icons/FootballIcon";
import Airplane01 from "@hugeicons/core-free-icons/Airplane01Icon";
import Bulb from "@hugeicons/core-free-icons/BulbIcon";
import Heart from "@hugeicons/core-free-icons/HeartIcon";
import Flag01 from "@hugeicons/core-free-icons/Flag01Icon";
import Star from "@hugeicons/core-free-icons/StarIcon";
import type { IconSvgElement } from "@geckolabs/elements/lib/icon";

const categoryIcons: Record<string, IconSvgElement> = {
  frequent: Clock01,
  people: Smile,
  nature: Cat,
  foods: Pizza01,
  activity: Football,
  places: Airplane01,
  objects: Bulb,
  symbols: Heart,
  flags: Flag01,
  custom: Star,
};

/** Emoji Mart accepts SVG markup, not React elements. Only trusted glyph data is serialised. */
export function getEmojiPickerCategoryIcons() {
  return Object.fromEntries(
    Object.entries(categoryIcons).map(([category, icon]) => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      svg.style.fill = "none"; // Override Emoji Mart's filled-icon SVG rule.
      for (const [tag, attributes] of icon) {
        const shape = document.createElementNS(svg.namespaceURI, tag);
        for (const [name, value] of Object.entries(attributes)) {
          if (name === "key") continue;
          const attribute = name.replace(
            /[A-Z]/g,
            (letter) => `-${letter.toLowerCase()}`,
          );
          shape.setAttribute(attribute, String(value));
        }
        // Match the shared Elements Hugeicons renderer's 2px stroke.
        shape.setAttribute("stroke-width", "2");
        shape.setAttribute("stroke", "currentColor");
        svg.appendChild(shape);
      }
      return [category, { svg: svg.outerHTML }];
    }),
  );
}

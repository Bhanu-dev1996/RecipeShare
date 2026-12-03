/**
 * Unit conversion, human-friendly fraction formatting, temperature conversion,
 * and multi-line ingredient quick-parser utilities.
 */

export const UNIT_OPTIONS = [
  "g",
  "kg",
  "ml",
  "l",
  "tsp",
  "tbsp",
  "cup",
  "oz",
  "lb",
  "piece",
  "pinch",
  "to_taste",
];

// Approximate ingredient density (g per ml) for volume <-> weight conversion
const DENSITY_G_PER_ML = {
  flour: 0.53,
  sugar: 0.85,
  "brown sugar": 0.9,
  butter: 0.96,
  oil: 0.92,
  "olive oil": 0.92,
  water: 1.0,
  milk: 1.03,
  broth: 1.0,
  honey: 1.42,
  rice: 0.85,
  quinoa: 0.72,
  oats: 0.43,
  parmesan: 0.42,
  yogurt: 1.03,
};

function findDensity(name = "") {
  const lower = name.toLowerCase();
  for (const [key, density] of Object.entries(DENSITY_G_PER_ML)) {
    if (lower.includes(key)) return density;
  }
  return null;
}

const FRACTION_MAP = [
  [0.125, "1/8"],
  [0.25, "1/4"],
  [0.333, "1/3"],
  [0.375, "3/8"],
  [0.5, "1/2"],
  [0.625, "5/8"],
  [0.667, "2/3"],
  [0.75, "3/4"],
  [0.875, "7/8"],
];

export function formatFraction(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  const whole = Math.floor(value);
  const frac = value - whole;

  if (frac < 0.06) return whole === 0 ? "0" : String(whole);
  if (frac > 0.94) return String(whole + 1);

  let closest = FRACTION_MAP[0];
  let bestDiff = Math.abs(frac - closest[0]);
  for (const candidate of FRACTION_MAP) {
    const diff = Math.abs(frac - candidate[0]);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = candidate;
    }
  }

  if (bestDiff <= 0.06) {
    return whole > 0 ? `${whole} ${closest[1]}` : closest[1];
  }
  return Number(value.toFixed(1)).toString();
}

export function formatDecimal(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  if (value >= 100) return String(Math.round(value));
  if (value >= 10) return String(Math.round(value * 2) / 2);
  return Number(value.toFixed(1)).toString();
}

export function convertIngredient({ quantityNum, unit, displayName }, scaleFactor, targetSystem) {
  if (unit === "to_taste" || quantityNum === null || quantityNum === undefined) {
    return {
      qtyText: "",
      unitText: unit === "to_taste" ? "to taste" : unit || "",
      numericQty: null,
      unit,
    };
  }

  const scaled = quantityNum * scaleFactor;

  if (targetSystem === "original" || !targetSystem) {
    const isMetric = ["g", "kg", "ml", "l"].includes(unit);
    return {
      qtyText: isMetric ? formatDecimal(scaled) : formatFraction(scaled),
      unitText: unit === "piece" ? "" : unit,
      numericQty: scaled,
      unit,
    };
  }

  if (targetSystem === "metric") {
    const density = findDensity(displayName);
    if (unit === "oz") {
      const g = scaled * 28.3495;
      return g >= 1000
        ? { qtyText: formatDecimal(g / 1000), unitText: "kg", numericQty: g / 1000, unit: "kg" }
        : { qtyText: formatDecimal(g), unitText: "g", numericQty: g, unit: "g" };
    }
    if (unit === "lb") {
      const g = scaled * 453.592;
      return g >= 1000
        ? { qtyText: formatDecimal(g / 1000), unitText: "kg", numericQty: g / 1000, unit: "kg" }
        : { qtyText: formatDecimal(g), unitText: "g", numericQty: g, unit: "g" };
    }
    if (unit === "cup" || unit === "tbsp" || unit === "tsp") {
      const mlFactor = unit === "cup" ? 236.588 : unit === "tbsp" ? 14.787 : 4.929;
      const ml = scaled * mlFactor;
      if (density && unit === "cup") {
        const g = ml * density;
        return { qtyText: formatDecimal(g), unitText: "g", numericQty: g, unit: "g" };
      }
      if (ml >= 1000) {
        return { qtyText: formatDecimal(ml / 1000), unitText: "l", numericQty: ml / 1000, unit: "l" };
      }
      if (ml >= 15) {
        return { qtyText: formatDecimal(ml), unitText: "ml", numericQty: ml, unit: "ml" };
      }
      return { qtyText: formatDecimal(ml), unitText: "ml", numericQty: ml, unit: "ml" };
    }
    return {
      qtyText: formatDecimal(scaled),
      unitText: unit === "piece" ? "" : unit,
      numericQty: scaled,
      unit,
    };
  }

  // targetSystem === "imperial"
  if (unit === "g" || unit === "kg") {
    const grams = unit === "kg" ? scaled * 1000 : scaled;
    const oz = grams / 28.3495;
    if (oz >= 16) {
      return { qtyText: formatFraction(oz / 16), unitText: "lb", numericQty: oz / 16, unit: "lb" };
    }
    return { qtyText: formatFraction(oz), unitText: "oz", numericQty: oz, unit: "oz" };
  }
  if (unit === "ml" || unit === "l") {
    const ml = unit === "l" ? scaled * 1000 : scaled;
    if (ml >= 60) {
      return { qtyText: formatFraction(ml / 236.588), unitText: "cup", numericQty: ml / 236.588, unit: "cup" };
    }
    if (ml >= 15) {
      return { qtyText: formatFraction(ml / 14.787), unitText: "tbsp", numericQty: ml / 14.787, unit: "tbsp" };
    }
    return { qtyText: formatFraction(ml / 4.929), unitText: "tsp", numericQty: ml / 4.929, unit: "tsp" };
  }

  return {
    qtyText: formatFraction(scaled),
    unitText: unit === "piece" ? "" : unit,
    numericQty: scaled,
    unit,
  };
}

export function formatTemperature(tempC, targetSystem) {
  if (tempC === null || tempC === undefined) return null;
  if (targetSystem === "imperial") {
    const f = Math.round((tempC * 9) / 5 + 32);
    return `${f}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return "—";
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatTimerSeconds(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Quick-paste multi-line ingredient parser:
 * e.g. "1 1/2 cups all-purpose flour, sifted"
 */
export function parseIngredientLines(rawText) {
  const unitAliases = {
    g: "g",
    gram: "g",
    grams: "g",
    kg: "kg",
    ml: "ml",
    l: "l",
    liter: "l",
    tsp: "tsp",
    teaspoon: "tsp",
    teaspoons: "tsp",
    tbsp: "tbsp",
    tablespoon: "tbsp",
    tablespoons: "tbsp",
    cup: "cup",
    cups: "cup",
    oz: "oz",
    ounce: "oz",
    ounces: "oz",
    lb: "lb",
    lbs: "lb",
    pound: "lb",
    pounds: "lb",
    pinch: "pinch",
  };

  return rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean)
    .map((line, index) => {
      const match = line.match(/^(\d+(?:\s+\d+\/\d+|\.\d+|\/\d+)?)\s+(.*)$/);
      let quantityNum = null;
      let rest = line;

      if (match) {
        const qtyStr = match[1].trim();
        rest = match[2].trim();
        if (qtyStr.includes(" ")) {
          const [w, f] = qtyStr.split(" ");
          const [n, d] = f.split("/");
          quantityNum = Number(w) + Number(n) / Number(d);
        } else if (qtyStr.includes("/")) {
          const [n, d] = qtyStr.split("/");
          quantityNum = Number(n) / Number(d);
        } else {
          quantityNum = Number(qtyStr);
        }
      }

      const words = rest.split(/\s+/);
      let unit = quantityNum ? "piece" : "to_taste";
      if (words.length > 1 && unitAliases[words[0].toLowerCase()]) {
        unit = unitAliases[words[0].toLowerCase()];
        rest = words.slice(1).join(" ");
      }

      const [namePart, ...noteParts] = rest.split(",");
      return {
        id: `parsed-${Date.now()}-${index}`,
        quantityNum,
        unit,
        displayName: namePart.trim(),
        prepNote: noteParts.join(",").trim(),
        isOptional: /\boptional\b/i.test(line),
        aisle: "Pantry & Dry Goods",
      };
    });
}

// Defaults. Once you save in the Admin page, saved values replace these.
export const TZ = "Africa/Lagos";
export const SLOTS = {
  lunch: { e: "🌞", n: "Lunch", t: "1pm – 2pm" },
  dinner: { e: "🌙", n: "Dinner", t: "6pm – 7pm" },
};
export const CATS = { all: "All", f: "Foods", p: "Proteins", d: "Drinks" };
export const HEAD = { f: "Foods", p: "Proteins", d: "Drinks" };
export const fmtH = (h) => {
  const H = Math.floor(h),
    m = Math.round((h - H) * 60);
  return (
    (H % 12 || 12) +
    (m ? ":" + String(m).padStart(2, "0") : "") +
    (H >= 12 ? "pm" : "am")
  );
};

export const DEFAULT_CFG = {
  wa: "2347036494061",
  phone: "0703 649 4061",
  address:
    "Opposite Hairsense Unisex Salon, Stella Maris, Okeodo, Tanke, Ilorin",
  portion: 500,
  discPct: 5,
  openH: 8,
  closeH: 21,
  cutH: 11.5,
  paused: false,
  banner: "",
  retentionDays: 0,
  zones: [
    ["Tanke / Oke-Odo", 500],
    ["Sango", 1000],
    ["Fate", 800],
    ["GRA", 1000],
    ["Adewole", 1000],
    ["Taiwo / Ipata", 1000],
    ["Basin / Oja-Oba", 1200],
    ["Offa Garage", 1200],
    ["Ganmo", 1500],
    ["Other area in Ilorin", 1500],
  ],

  items: [
    {
      id: "sin",
      c: "f",
      e: "🍜",
      n: "Singapore Noodles",
      d: "Savory Singapore-style noodles",
      p: 2500,
      pricing: "plate",
      img: "/food/pasta.jpg",
      on: true,
    },
    {
      id: "vil",
      c: "f",
      e: "🍝",
      n: "Village Pasta",
      d: "Delicious village-style pasta",
      p: 1000,
      pricing: "portion",
      img: "/food/pasta.jpg",
      on: true,
    },
    {
      id: "crm",
      c: "f",
      e: "🍝",
      n: "Creamy Pasta",
      d: "Rich and creamy pasta",
      p: 4000,
      pricing: "plate",
      img: "/food/pasta.jpg",
      on: true,
    },
    {
      id: "nor",
      c: "f",
      e: "🍝",
      n: "Northy Pasta",
      d: "Creamy, spicy northy-style pasta",
      p: 3500,
      pricing: "portion",
      img: "/food/pasta.jpg",
      on: true,
    },
    {
      id: "jol",
      c: "f",
      e: "🍛",
      n: "Jollof Rice",
      d: "Smoky party jollof",
      p: 1300,
      pricing: "plate",
      img: "/food/jollof.jpg",
      on: true,
    },
    {
      id: "smb",
      c: "f",
      e: "🍔",
      n: "Smash Burger",
      d: "Juicy, freshly smashed burger",
      p: 2500,
      pricing: "plate",
      img: "/food/burger.jpg",
      on: true,
    },
    {
      id: "cvs",
      c: "f",
      e: "🍝",
      n: "Chicken Vegetable Stir Fry Pasta",
      d: "Pasta stir-fried with chicken and fresh vegetables",
      p: 1000,
      pricing: "portion",
      img: "/food/pasta.jpg",
      on: true,
    },
    {
      id: "ptu",
      c: "p",
      e: "🍗",
      n: "Peppered Turkey",
      d: "Tender turkey tossed in spicy pepper sauce",
      p: 4000,
      pricing: "item",
      img: "/food/chicken.jpg",
      on: true,
    },
    {
      id: "pch",
      c: "p",
      e: "🍗",
      n: "Peppered Chicken",
      d: "Chicken coated in delicious pepper sauce",
      p: 1300,
      pricing: "item",
      img: "/food/chicken.jpg",
      on: true,
    },
    {
      id: "pbf",
      c: "p",
      e: "🥩",
      n: "Peppered Beef",
      d: "Tender beef tossed in spicy pepper sauce",
      p: 500,
      pricing: "item",
      img: "/food/chicken.jpg",
      on: true,
    },
  ],
};

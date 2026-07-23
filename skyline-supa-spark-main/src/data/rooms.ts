// Static suites data. Ready to be swapped for a Supabase query in a later phase.
export type Room = {
  slug: string;
  name: string;
  tagline: string;
  price: number; // NGN per night
  size: string;
  bed: string;
  guests: string;
  short: string;
  long: string;
  hero: string;
  images: string[];
  amenities: { icon: string; label: string }[];
  rating: number;
  reviews: number;
};

export const ROOMS: Room[] = [
  {
    slug: "presidential-sky-suite",
    name: "Presidential Sky Suite",
    tagline: "Flagship — Above the Atlantic",
    price: 750000,
    size: "120 m²",
    bed: "2 King Beds",
    guests: "4 Guests",
    short:
      "Our flagship sanctuary on the highest floor, with panoramic views of the Lekki-Ikoyi Link Bridge and the Atlantic.",
    long: "Experience the pinnacle of coastal luxury in our flagship Presidential Suite. Perched on the highest floor of Skyline Suites, this expansive sanctuary blends minimalist modernism with rich African textures. A grand master bedroom, secondary guest room, private executive study, and spacious living area — every detail curated for the modern executive.",
    hero: "https://lh3.googleusercontent.com/aida-public/AB6AXuBkXvYsksdktTYgykwFp_ThJxE05P2kniMMLPJwinF2wK8yL6oLv5P0DA2z2D_QiaoUpIzmfjx8a42WqvXPU8vwYa5jxciM0_3E51_bBtWN7gPgIbFxOEk8acB92BEuFOcCuGqItCX2oXD2ygJ49qJjoeZmFrfXjpHosL4jNC7hK7YXzz2IiSt-FLUU6xPX4Ub4-jupNJ1r-YiqajlNlYfu6novmVhLq0JrwD8bnMYm1DuiUDpwWb37",
    images: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD4oZ-Hi5mBRrdtCnDdlCM-v6eaFl_g8HnTGonTuffB6yy0E5CJ35VRAEOrbhTvQoxdqntz7v17T41hJObXj589GW1RJQaysGp9ybl6XxSEhmMckiw6eoyhcBU404zDoQyLuIwL8RHKZTjXprHMFePJEzpeI1qOdkrSI-SdGFkMAQn6Nx0YVhGuWjxrqDYS_2iLeKiO19Q9A8kPedzZBTYOpmlwT-O0AfT0n8NlgXmic0287M4J67O6",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBVJoyV9XYGFBJQrze5TWuaY67MGywEyVvvn9MbJPkQKLX-A2bWzHFkV79ucGu8oN0Xo-IrKs1TEptlbkI7vQKha01mxZcEvEH-0rZIbMKl9l9sJPvr-3h1xfPXKyiIfmXMOsgx2sI7sxP3pgIEOftKSum9LoEJToJkABDEGdY1WH5PEX0rVeQV_uy2S50jnkpVswUPbnQNxE00tn6MWgYJs3ipkO4iL0Hkl1iCRXCkDDa5XTQ3zrNY",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDKk-Zzu6ifgGp1stn0zjMCk5T7BRhdqz0yPGUxxwpv0vfNOgeZtxVX_KKWnwQu4ABncjksx-aAFc938oNdJaU05jU-lY4UuUYuYm12WONwieN6xz-b6HCW8gaKRdNy9gMTGCkI2hETs71W6XuKPUZQgA0-WM3yTPbNjTy2tDZQ8xSFY3l8KR76ML5GMdOADHvbjnul7VGlTnb8AOeLT7KL2VOI5vFkUumHGyldFRnVoAZZbqLr85lY",
    ],
    amenities: [
      { icon: "wifi", label: "High-speed WiFi" },
      { icon: "ac_unit", label: "Climate Control" },
      { icon: "liquor", label: "Premium Minibar" },
      { icon: "tv", label: "Smart Entertainment" },
      { icon: "desk", label: "Executive Desk" },
      { icon: "coffee_maker", label: "Nespresso Bar" },
      { icon: "concierge", label: "24/7 Butler" },
      { icon: "local_parking", label: "Valet Parking" },
    ],
    rating: 4.9,
    reviews: 42,
  },
  {
    slug: "executive-business-suite",
    name: "Executive Business Suite",
    tagline: "Business Elite",
    price: 185000,
    size: "60 m²",
    bed: "Queen Bed",
    guests: "2 Guests",
    short:
      "Designed for the modern executive, with a dedicated workspace and panoramic city views.",
    long: "Our Executive Suite features a dedicated office workspace with an ergonomic leather chair and solid oak desk, alongside a spacious king suite and lounge with panoramic city views. A productive yet luxurious environment finished in deep blues and metallic gold accents.",
    hero: "https://lh3.googleusercontent.com/aida-public/AB6AXuDubEOj7txNhAHq5RCqa0ehNefoQzeu18a2fQGonm8wEVmntVpTb6UF8pCQVDYIXki3qUSSkWkspkiMZ7f2Wkn4wHk8yFEffE4DPLA-VP5sgle5TNU3JCTuaXbSBhcHVKKoPRwkpY_71WKJqy3WnFklKw__GRXZow46W4IVn8CYDtPESuDsk3LnC4zUq26LG5M1EWsB0pS-9eu1r7LRN9TDsQxl9OIhNtCcWDpx4j7O5QLgzkTDQSX2",
    images: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDnwEmRyve9nKq4gIQbMTjBoAiDmIbU_FntcaadNNdeMnxGaW7yXar5Z3eWuJG_eIil3dWy-_nbyL1pg6zgtTBVqeCbzEhtt_401qlM4wDo0p1Uv4zyeAjPUcCp-APpqx7hqfsLDQB0--xG3WADYpRcm_E41Ekbg_aoDHIiqTZ5JTXA7Z2ZJcIZtqBp5euyeGU8J_2Kd21DMLlchLuydUlqHpLNT2DOk9N40dU11vCGvs0YsAcHoKad",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBdYPHS3s9qFpP8i436q7Buyk4qFSvOK-jXA7qHky0NnUqGFp98lQpkyfIwXiltWs0JuBOX6_rly6lKh75Yec-Ke9GDxHUPxRztt3kLvDOC_CSe0GGdl8tldd6YThsSuHJKcSr9N-ZZsvkbskEs-DFTfqea6PxKEEsGYURThFIUd9OBN-X4oSu_P7bSTB5Je7UA5SMH96g4dguavbbSI_Rl7MDRNDQgXG3wDt6f8D5yEJWEd59tg1-i",
    ],
    amenities: [
      { icon: "wifi", label: "High-speed WiFi" },
      { icon: "desk", label: "Executive Desk" },
      { icon: "workspace_premium", label: "Business Lounge" },
      { icon: "coffee_maker", label: "Nespresso Bar" },
      { icon: "ac_unit", label: "Climate Control" },
      { icon: "tv", label: "4K Smart TV" },
    ],
    rating: 4.8,
    reviews: 68,
  },
  {
    slug: "ocean-view-deluxe",
    name: "Ocean View Deluxe",
    tagline: "Coastal Serenity",
    price: 145000,
    size: "55 m²",
    bed: "Queen Bed",
    guests: "2 Guests",
    short:
      "A serene deluxe room framed by the Atlantic Ocean, with light oak accents and gold details.",
    long: "Our Ocean View Deluxe places the Atlantic at your window. Light oak textures, gold accents, and a private balcony create a breezy, tranquil retreat above the coastline.",
    hero: "https://lh3.googleusercontent.com/aida-public/AB6AXuCraJdjajHHLtVQZRIS7oZGcsM873QbwEypHinfKP0SyvHaQac2B5XnqRL3mssgEgRoIk6dOhJsaW2PbLgZWUWiWDoOf9AehHreD6rCjXajLG8TVMVB4ZcQVxOPUJDz-S61cdqBZ4OjwaMUtOOOuLSnuRojyvN9nEmWF9O2nikC_T5k1yG3_9v72ndnNd8PHsIBYDGAksJqvpKtEjkkYm_addku3ojlIImlpHN18_z8WFq8TgYkQDnN",
    images: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCo52pS9Do5nOYI_aMlTuRjLphIfFfgY-vUlj9rMCdZRlrQx50LDCGqFspskD8eHgtOCBGTCrdczsPg_uBQ9iHj2Wv-WSkjbCVh2i2ZXICwlpjttVuZ51wTzHK0hz2XZjEbXW9V9EWQ_yVTRK5-dzM4t4yU__8CJto394uKNlV-_qAOCPBdG_2BI3H-UCdIx7kkQFYTE6Xb9QQfyLwun48CXaWF_v-huzP2wuOuYeUo6qHVG-KgI3iV",
    ],
    amenities: [
      { icon: "balcony", label: "Private Balcony" },
      { icon: "coffee_maker", label: "Nespresso" },
      { icon: "wifi", label: "High-speed WiFi" },
      { icon: "ac_unit", label: "Climate Control" },
      { icon: "tv", label: "Smart Entertainment" },
      { icon: "bathtub", label: "Marble Bath" },
    ],
    rating: 4.9,
    reviews: 128,
  },
  {
    slug: "deluxe-room",
    name: "Deluxe Room",
    tagline: "Enhanced Comfort",
    price: 110000,
    size: "42 m²",
    bed: "King Bed",
    guests: "2 Guests",
    short: "Step up to a higher floor with a private balcony overlooking the Atlantic horizon.",
    long: "Enjoy a private balcony, upgraded amenities, and a spacious living area — a considered upgrade for travelers who value both space and view.",
    hero: "https://lh3.googleusercontent.com/aida-public/AB6AXuBwxrfM0afc5Bs-1fBlhYEvb9NNN-C7FiKRTHOLMGvWYxVRWTQUANm3XeeURkEyHo72Noy7t5Mw7evotyp5LS4n12hzSsjrl2173lXVO0UfxpCrGkg-GtI0HZZSn92vEn-ttjJYaVe-V9eaRBktZ5NJRv-N5oV0YvmszrkrpRQQY0vWvPKPNDmN2SEdkCdfW13G_AqI-9u3GuTx4kzzaV8gxm_FbJlrtCJ-iStPzEN07jYzM6J9iQ8u",
    images: [],
    amenities: [
      { icon: "balcony", label: "Private Balcony" },
      { icon: "wifi", label: "High-speed WiFi" },
      { icon: "coffee_maker", label: "Nespresso" },
      { icon: "ac_unit", label: "Climate Control" },
    ],
    rating: 4.7,
    reviews: 92,
  },
  {
    slug: "standard-room",
    name: "Standard Room",
    tagline: "Entry-Level Excellence",
    price: 85000,
    size: "32 m²",
    bed: "King Bed",
    guests: "2 Guests",
    short: "Thoughtfully designed for the modern business traveler with a Lagos city view.",
    long: "Our Standard Rooms offer a perfect blend of comfort and functionality — crisp linens, minimalist wooden furniture, a small work desk, and a considered city view.",
    hero: "https://lh3.googleusercontent.com/aida-public/AB6AXuB9pIST0S7eT99GK4W7pwJ6rj3D6gz0w4PmMXuecqBLeFY6uo7OGx7UbVKX8iRi_kY-Iw1go_9tPsns5Xwg_lLEkpMKrXFANgAuNx62cCy4okztbFY0Fke4nfXFHysp7_taXqLzXoNkky7GoxUEzAwRRACBc-U3v22HfOZG4jdDfmSxhMe0YvV5N0hnlvJersHfO558Hl0GohfZDkPD9leN3YdrKlXTt5nsSRkr-viRth_VPapZTSco",
    images: [],
    amenities: [
      { icon: "wifi", label: "High-speed WiFi" },
      { icon: "ac_unit", label: "Climate Control" },
      { icon: "tv", label: "Smart TV" },
      { icon: "coffee", label: "Coffee Bar" },
    ],
    rating: 4.6,
    reviews: 214,
  },
];

export const formatNaira = (n: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(n);

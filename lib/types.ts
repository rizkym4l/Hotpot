export type Locale = "en" | "zh";

export type LocalizedString = {
  en: string;
  zh: string;
};

export type MenuItem = {
  tag_en: string;
  tag_zh: string;
  name_en: string;
  name_zh: string;
  desc_en: string;
  desc_zh: string;
  price: string;
  spice: number;
  wide?: boolean;
  quote_en?: string;
  quote_zh?: string;
};

export type MenuCollection = { items: MenuItem[] };

export type GalleryImage = {
  src: string;
  alt: string;
};

export type GalleryCollection = { images: GalleryImage[] };

export type ContactInfo = {
  address_en: string;
  address_zh: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours_en: string;
  hours_zh: string;
  location_en: string;
  location_zh: string;
  private_en: string;
  private_zh: string;
  walkin_en: string;
  walkin_zh: string;
};

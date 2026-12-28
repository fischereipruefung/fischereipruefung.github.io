import images from "./images.json";

/** Freies Bild aus `public/arten` mit Nachweis. */
export interface SpeciesImage {
  /** Name der Art, erscheint nur im Bildnachweis. */
  species: string;
  file: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

export const IMAGES: Partial<Record<string, SpeciesImage>> = images;

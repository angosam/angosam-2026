export type PixelCrop = { x: number; y: number; width: number; height: number };

export type AttendeeInput = {
  photo?: HTMLImageElement | null;
  crop?: PixelCrop | null;
  name: string;
  setYear?: string;
};

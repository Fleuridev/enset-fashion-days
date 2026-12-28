import type { PrismaClient } from "@prisma/client";

export interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
}

export type BarcodeDetectorConstructor = new (options?: {
  formats?: string[];
}) => BarcodeDetectorLike;

declare global {
  interface Navigator {
    standalone?: boolean;
  }

  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor;
  }

  var prismaGlobal: PrismaClient | undefined;
}

export {};

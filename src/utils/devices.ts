export type DeviceType = 'desktop' | 'mobile' | 'tablet' | 'responsive';

export interface Device {
  name: string;
  width: number | '100%';
  height: number | '100%';
  type: DeviceType;
  scale?: number;
}

export const DEVICES: Device[] = [
  { name: 'Responsive', width: '100%', height: '100%', type: 'responsive' },
  { name: 'Desktop (Full)', width: 1920, height: 1080, type: 'desktop' },
  { name: 'Laptop', width: 1366, height: 768, type: 'desktop' },
  { name: 'iPhone 14 Pro', width: 393, height: 852, type: 'mobile' },
  { name: 'iPhone SE', width: 375, height: 667, type: 'mobile' },
  { name: 'iPad Pro', width: 834, height: 1194, type: 'tablet' },
  { name: 'Android Pixel', width: 412, height: 915, type: 'mobile' },
];
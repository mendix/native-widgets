// react-native-nitro-geolocation ships TypeScript source instead of .d.ts files, so `skipLibCheck` does not apply
// and its source fails this widget's `noUnusedLocals`/`noUnusedParameters` checks. tsconfig.json maps the module to
// this file, which declares only the API the widget uses. Keep it in sync with the library when upgrading.

export interface GeocodedLocation {
    latitude: number;
    longitude: number;
    accuracy?: number;
}

export function geocode(address: string): Promise<GeocodedLocation[]>;

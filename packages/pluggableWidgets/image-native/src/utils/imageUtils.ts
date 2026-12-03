import { ValueStatus, DynamicValue, NativeIcon, NativeImage } from "mendix";
import { Dispatch, SetStateAction } from "react";
import { Image as RNImage, ImageURISource, Platform } from "react-native";
import { DatasourceEnum } from "../../typings/ImageProps";
import { DimensionsType } from "../components/ImageIconSVG";
import { calculateSvgDimensions } from "./svgUtils";
export declare interface GlyphIcon {
    readonly type: "glyph";
    readonly iconClass: string;
}
export declare interface NativeImageIcon {
    readonly type: "image";
    readonly iconUrl: Readonly<ImageURISource | string>;
}

export type CustomImageProps = ImageURISource | GlyphIcon | NativeImageIcon | number | string | undefined;
export declare interface CustomImageObjectProps {
    type: string | undefined;
    image: CustomImageProps;
}

function getBundledAssetSource(value: NativeImage | Readonly<ImageURISource | string> | undefined): number | undefined {
    if (typeof value === "number") {
        return value;
    }

    if (typeof value === "object" && value && "uri" in value && typeof value.uri === "number") {
        return value.uri;
    }

    return undefined;
}

function toAndroidUri(uri: string): string {
    // Online images are served by the Mendix runtime as http(s) URLs and must be requested as
    // such so cookies are attached; only local file paths need the file:/// scheme prepended.
    return Platform.OS === "android" && !/^https?:\/\//i.test(uri) ? `file:///${uri}` : uri;
}

/**
 * Resolves the image source synchronously, so the image does not start with an empty render.
 * Returns undefined only for SVG urls, whose content has to be fetched first (see convertImageProps).
 */
export function getImageSource(
    datasource: DatasourceEnum,
    imageIcon: DynamicValue<NativeIcon> | undefined,
    imageObject: DynamicValue<NativeImage> | undefined,
    imageUrl: DynamicValue<string> | undefined,
    defaultImageDynamic: DynamicValue<NativeImage> | undefined
): CustomImageObjectProps | undefined {
    const fallback: CustomImageObjectProps = {
        type: undefined,
        image: undefined
    };
    switch (datasource) {
        case "image": {
            const imageSource =
                imageObject?.status === ValueStatus.Available
                    ? imageObject
                    : imageObject?.status === ValueStatus.Unavailable &&
                      defaultImageDynamic?.status === ValueStatus.Available
                    ? defaultImageDynamic
                    : null;

            if (!imageSource) {
                return fallback;
            }

            const imageValue = imageSource.value;
            const bundledAssetSource = getBundledAssetSource(imageValue);

            if (bundledAssetSource) {
                return {
                    type: "staticImage",
                    image: bundledAssetSource
                };
            }

            if (typeof imageValue === "string") {
                return {
                    type: "staticSVG", // Static image SVG
                    image: imageValue
                };
            } else if (typeof imageValue === "object" && imageValue?.uri && imageValue?.name?.endsWith(".svg")) {
                return {
                    type: "dynamicSVG", // Dynamic image SVG
                    image: toAndroidUri(imageValue.uri as string)
                };
            } else if (typeof imageValue === "object" && imageValue?.uri) {
                return {
                    type: "dynamicImage", // Dynamic image
                    image: {
                        ...imageValue,
                        uri: toAndroidUri(imageValue.uri as string)
                    }
                };
            }
            return fallback;
        }
        case "imageUrl":
            if (imageUrl?.status === ValueStatus.Available) {
                if (imageUrl.value?.endsWith(".svg")) {
                    return undefined;
                }
                return {
                    type: "dynamicImage",
                    image: { uri: imageUrl.value }
                };
            }
            return fallback;
        case "icon": {
            if (imageIcon?.status === ValueStatus.Available) {
                if (imageIcon.value?.type === "glyph") {
                    return {
                        type: "icon",
                        image: imageIcon.value
                    };
                }
                if (imageIcon.value?.type === "image") {
                    const bundledAssetSource = getBundledAssetSource(imageIcon.value.iconUrl);

                    return {
                        type: "staticImage",
                        image: bundledAssetSource ?? imageIcon.value.iconUrl
                    };
                }
            }
            return fallback;
        }
        default:
            return fallback;
    }
}

export async function convertImageProps(
    datasource: DatasourceEnum,
    imageIcon: DynamicValue<NativeIcon> | undefined,
    imageObject: DynamicValue<NativeImage> | undefined,
    imageUrl: DynamicValue<string> | undefined,
    defaultImageDynamic: DynamicValue<NativeImage> | undefined
): Promise<CustomImageObjectProps> {
    const source = getImageSource(datasource, imageIcon, imageObject, imageUrl, defaultImageDynamic);
    if (source) {
        return source;
    }
    return {
        type: "staticSVG",
        image: await (await fetch(imageUrl?.value as string)).text()
    };
}

/** Identifies the image a source points to, so state measured for one image is not reused for another. */
export function getSourceKey(source: CustomImageObjectProps | undefined): string | undefined {
    const image = source?.image;
    if (!source?.type || image === undefined || image === "") {
        return undefined;
    }
    if (typeof image === "object") {
        const value = "uri" in image ? image.uri : "iconClass" in image ? image.iconClass : JSON.stringify(image);
        return `${source.type}:${value}`;
    }
    return `${source.type}:${image}`;
}

export function toDimensions(width: number, height: number): DimensionsType {
    return { width, height, aspectRatio: width / height };
}

// Natural sizes of remote and local images, kept for the app session. Lists unmount or recycle items while
// scrolling; without this every remounted image would be measured again and grow from zero height, which
// shifts the content above the viewport when scrolling up.
const MAX_CACHED_DIMENSIONS = 500;
const imageDimensionsCache = new Map<string, DimensionsType>();

export function cacheImageDimensions(source: CustomImageObjectProps, width: number, height: number): void {
    const key = getSourceKey(source);
    if (!key || !width || !height) {
        return;
    }
    if (imageDimensionsCache.size >= MAX_CACHED_DIMENSIONS && !imageDimensionsCache.has(key)) {
        const oldestKey = imageDimensionsCache.keys().next().value;
        if (oldestKey !== undefined) {
            imageDimensionsCache.delete(oldestKey);
        }
    }
    imageDimensionsCache.set(key, toDimensions(width, height));
}

// Width available to an image, per image widget. Every item of a list renders the same widget at the same width,
// so the width measured for one item lets the next items render at their final size right away.
const MAX_CACHED_LAYOUT_WIDTHS = 100;
const layoutWidthCache = new Map<string, number>();

export function cacheLayoutWidth(widgetName: string, width: number): void {
    if (!width) {
        return;
    }
    if (layoutWidthCache.size >= MAX_CACHED_LAYOUT_WIDTHS && !layoutWidthCache.has(widgetName)) {
        const oldestKey = layoutWidthCache.keys().next().value;
        if (oldestKey !== undefined) {
            layoutWidthCache.delete(oldestKey);
        }
    }
    layoutWidthCache.set(widgetName, width);
}

export function getCachedLayoutWidth(widgetName: string): number | undefined {
    return layoutWidthCache.get(widgetName);
}

export function clearImageCaches(): void {
    imageDimensionsCache.clear();
    layoutWidthCache.clear();
}

/** Returns the natural size of an image when it is available without loading the image. */
export function getKnownImageDimensions(source: CustomImageObjectProps): DimensionsType | undefined {
    switch (source.type) {
        case "staticImage": {
            const resolvedAssetSource = RNImage.resolveAssetSource(source.image as ImageURISource | number);
            const { width, height } = resolvedAssetSource ?? {};
            return width && height ? toDimensions(width, height) : undefined;
        }
        case "staticSVG": {
            const { width, height } = calculateSvgDimensions(source.image as string);
            return width && height ? toDimensions(width, height) : undefined;
        }
        case "dynamicImage": {
            const key = getSourceKey(source);
            return key ? imageDimensionsCache.get(key) : undefined;
        }
        default:
            return undefined;
    }
}

export function getImageDimensions(source: CustomImageObjectProps): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
        switch (source?.type) {
            case "staticImage": {
                const resolvedAssetSource = RNImage.resolveAssetSource(source?.image as ImageURISource | number);
                const width = resolvedAssetSource?.width ?? 0;
                const height = resolvedAssetSource?.height ?? 0;

                resolve({
                    width,
                    height
                });
                break;
            }
            case "dynamicImage":
                const uri = (source?.image as ImageURISource)?.uri as string;
                if (uri) {
                    RNImage.getSize(
                        uri,
                        (width, height) => {
                            resolve({ width, height });
                        },
                        reject
                    );
                } else {
                    resolve({ width: 0, height: 0 });
                }
                break;
            case "staticSVG":
                resolve(calculateSvgDimensions(source.image as string));
                break;
            case "dynamicSVG":
                resolve({ width: 0, height: 0 });
                break;
            default:
                resolve({ width: 0, height: 0 });
                break;
        }
    });
}

export function onLayoutSetDimensions(
    width: number,
    height: number,
    setDimensions: Dispatch<SetStateAction<DimensionsType | undefined>>,
    initialDimensions?: DimensionsType
): void {
    const optimumDimensions = getScaledDimensions(width, height, initialDimensions);
    if (optimumDimensions) {
        setDimensions(optimumDimensions);
    }
}

export function getScaledDimensions(
    width: number,
    height: number,
    initialDimensions?: DimensionsType
): DimensionsType | undefined {
    if (initialDimensions?.width && initialDimensions?.height) {
        let newWidth;
        let newHeight;
        const heightScale = height ? height / initialDimensions.height : 1;
        const widthScale = width ? width / initialDimensions.width : 1;

        if (widthScale < heightScale) {
            newWidth = widthScale < 1 ? width : initialDimensions.width;
            newHeight = widthScale < 1 ? initialDimensions.height * widthScale : initialDimensions.height;
        } else if (widthScale > heightScale) {
            newWidth = heightScale < 1 ? initialDimensions.width * heightScale : initialDimensions.width;
            newHeight = heightScale < 1 ? height : initialDimensions.height;
        } else {
            // If scales are equal
            newWidth = widthScale < 1 ? initialDimensions.width * widthScale : initialDimensions.width;
            newHeight = heightScale < 1 ? initialDimensions.height * heightScale : initialDimensions.height;
        }

        return {
            width: newWidth,
            height: newHeight
        };
    }
}

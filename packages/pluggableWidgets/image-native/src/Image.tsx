import { FunctionComponent, useState, useEffect, useCallback, useMemo } from "react";
import { flattenStyles, Style } from "@mendix/piw-native-utils-internal";
import { DefaultImageStyle, defaultImageStyle } from "./ui/Styles";
import { ImageProps } from "../typings/ImageProps";
import { DimensionsType } from "./components/ImageIconSVG";
import {
    cacheImageDimensions,
    convertImageProps,
    CustomImageObjectProps,
    getImageDimensions,
    getImageSource,
    getKnownImageDimensions,
    getSourceKey,
    toDimensions
} from "./utils/imageUtils";
import { BackgroundImage } from "./components/BackgroundImage";
import { ImageViewer } from "./components/ImageComponents";

const emptySource: CustomImageObjectProps = { type: "", image: "" };

export const Image: FunctionComponent<ImageProps<Style>> = props => {
    const styles = flattenStyles(defaultImageStyle, props.style) as DefaultImageStyle;
    const onClick = useCallback(() => props.onClick?.execute(), [props.onClick]);
    const { datasource, imageIcon, imageObject, imageUrl, defaultImageDynamic } = props;

    // Resolved during render, so the image does not start with an empty render and grow afterwards
    const syncSource = useMemo(
        () => getImageSource(datasource, imageIcon, imageObject, imageUrl, defaultImageDynamic),
        [datasource, imageIcon, imageObject, imageUrl, defaultImageDynamic]
    );
    // Only SVG urls need their content fetched before they can be rendered
    const [fetchedSource, setFetchedSource] = useState<CustomImageObjectProps>();

    useEffect(() => {
        if (syncSource) {
            return;
        }
        let cancelled = false;
        convertImageProps(datasource, imageIcon, imageObject, imageUrl, defaultImageDynamic)
            .then(convertedImageProps => {
                if (!cancelled) {
                    setFetchedSource(convertedImageProps);
                }
            })
            .catch(e => console.error(e instanceof Error ? e.message : String(e)));
        return () => {
            cancelled = true;
        };
    }, [syncSource, datasource, imageIcon, imageObject, imageUrl, defaultImageDynamic]);

    const source = syncSource ?? fetchedSource ?? emptySource;
    const sourceKey = getSourceKey(source);

    // Dimensions that are known without loading the image (bundled images, SVG markup, or cached from an earlier load)
    const knownDimensions = useMemo(() => getKnownImageDimensions(source), [source]);
    // Dimensions loaded or measured for a source; tied to its key so a recycled list item does not reuse them
    const [loadedDimensions, setLoadedDimensions] = useState<{ key: string; dimensions: DimensionsType }>();
    const initialDimensions =
        knownDimensions ?? (loadedDimensions?.key === sourceKey ? loadedDimensions?.dimensions : undefined);

    useEffect(() => {
        if (!sourceKey || source.type !== "dynamicImage" || knownDimensions) {
            return;
        }
        let cancelled = false;
        getImageDimensions(source)
            .then(({ width, height }) => {
                if (width && height) {
                    cacheImageDimensions(source, width, height);
                    if (!cancelled) {
                        setLoadedDimensions({ key: sourceKey, dimensions: toDimensions(width, height) });
                    }
                }
            })
            .catch(e => console.error(e instanceof Error ? e.message : String(e)));
        return () => {
            cancelled = true;
        };
    }, [source, sourceKey, knownDimensions]);

    const setMeasuredDimensions = useCallback(
        (dimensions: DimensionsType) => {
            if (sourceKey) {
                setLoadedDimensions({ key: sourceKey, dimensions });
            }
        },
        [sourceKey]
    );

    return !props.isBackgroundImage ? (
        <ImageViewer
            name={props.name}
            accessible={props.accessible === "yes"}
            screenReaderCaption={props.screenReaderCaption}
            screenReaderHint={props.screenReaderHint}
            source={source}
            onClick={onClick}
            onClickType={props.onClickType}
            customWidth={props.widthUnit === "points" ? props.customWidth : undefined}
            customHeight={props.heightUnit === "points" ? props.customHeight : undefined}
            iconSize={props.iconSize}
            initialDimensions={initialDimensions}
            setInitialDimensions={setMeasuredDimensions}
            styles={styles}
        />
    ) : (
        <BackgroundImage
            name={props.name}
            accessible={props.accessible === "yes"}
            screenReaderCaption={props.screenReaderCaption}
            screenReaderHint={props.screenReaderHint}
            source={source}
            initialDimensions={initialDimensions}
            resizeMode={props.resizeMode}
            opacity={props.opacity}
            styles={styles}
        >
            {props.children}
        </BackgroundImage>
    );
};

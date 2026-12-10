import { useCallback, useEffect, useState, JSX } from "react";
import { defaultWelcomeScreenStyle, IntroScreenStyle } from "./ui/Styles";
import { IntroScreenProps } from "../typings/IntroScreenProps";
import { View } from "react-native";
import { DynamicValue, ValueStatus } from "mendix";
import { SwipeableContainer } from "./SwipeableContainer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import deepmerge from "deepmerge";
import { executeAction } from "@mendix/piw-utils-internal";
import { MxOverlay } from "@mendix/piw-native-utils-internal";
import { useDeviceMetrics } from "@mendix/piw-native-utils-internal/dist/deviceMetrics";

// The popup container draws its own dimmed background, so the overlay backdrop must not add a second one
const transparentBackdrop = { backgroundColor: "transparent" };

export function IntroScreen(props: IntroScreenProps<IntroScreenStyle>): JSX.Element {
    const [visible, setVisible] = useState(false);
    const { hasNotch } = useDeviceMetrics();
    const notchStyle = hasNotch ? { paginationContainer: { bottom: 22 } } : {};
    const customStyles = props.style ? props.style.filter(o => o != null) : [];
    const styles = deepmerge.all<IntroScreenStyle>([defaultWelcomeScreenStyle, notchStyle, ...customStyles]);

    useEffect(() => {
        let isMounted = true;

        if (props.identifier) {
            AsyncStorage.getItem(props.identifier).then(value => {
                if (isMounted) {
                    setVisible(value === "" || value === null);
                }
            });
        } else {
            if (isMounted) {
                // eslint-disable-next-line react-hooks/set-state-in-effect -- Setting initial visibility from AsyncStorage, guarded by isMounted
                setVisible(true);
            }
        }

        return () => {
            isMounted = false;
        };
    }, [props.identifier]);

    const hideModal = useCallback((): void => {
        if (props.identifier) {
            AsyncStorage.setItem(props.identifier, "gone").then(() => setVisible(false));
        } else {
            setVisible(false);
        }
    }, [props.identifier]);

    const onDone = useCallback(() => {
        hideModal();
        executeAction(props.onDone);
    }, [hideModal, props.onDone]);

    const onSlideChange = useCallback(() => executeAction(props.onSlideChange), [props.onSlideChange]);

    const onSkip = useCallback(() => {
        hideModal();
        executeAction(props.onSkip);
    }, [hideModal, props.onSkip]);

    const checkLabel = (label?: DynamicValue<string>): string | undefined => {
        if (label && label.value && label.status === ValueStatus.Available) {
            return label.value;
        }
        return undefined;
    };

    const showSkipPrevious = props.buttonPattern === "all";
    const showNextDone = props.buttonPattern !== "none";

    return (
        <MxOverlay
            visible={visible}
            placement="fullscreen"
            transparent={props.showMode === "popup"}
            supportedOrientations={["portrait"]}
            dismissOnBackPress={false}
            dismissOnBackdropPress={false}
            backdropStyle={transparentBackdrop}
            animationDuration={0}
            respectSafeArea={false}
            statusBarTranslucent={false}
        >
            <View style={props.showMode === "fullscreen" ? styles.fullscreenContainer : styles.popupContainer}>
                <SwipeableContainer
                    testID={props.name}
                    slides={props.slides}
                    onDone={onDone}
                    onSlideChange={onSlideChange}
                    onSkip={onSkip}
                    bottomButton={props.slideIndicators !== "between"}
                    numberOfButtons={props.buttonPattern === "nextDone" ? 1 : 2}
                    showSkipButton={showSkipPrevious}
                    showNextButton={showNextDone}
                    showPreviousButton={showSkipPrevious}
                    showDoneButton={showNextDone}
                    hidePagination={props.slideIndicators === "never"}
                    skipLabel={checkLabel(props.skipCaption)}
                    skipIcon={props.skipIcon}
                    skipAccessibilityLabel={checkLabel(props.skipAccessibilityLabel)}
                    previousLabel={checkLabel(props.previousCaption)}
                    previousIcon={props.previousIcon}
                    previousAccessibilityLabel={checkLabel(props.previousAccessibilityLabel)}
                    nextLabel={checkLabel(props.nextCaption)}
                    nextIcon={props.nextIcon}
                    nextAccessibilityLabel={checkLabel(props.nextAccessibilityLabel)}
                    doneLabel={checkLabel(props.doneCaption)}
                    doneIcon={props.doneIcon}
                    doneAccessibilityLabel={checkLabel(props.doneAccessibilityLabel)}
                    slidePositionLabel={checkLabel(props.slidePositionLabel)}
                    styles={styles}
                    activeSlide={props.activeSlideAttribute}
                    hideIndicatorLastSlide={props.hideIndicatorLastSlide}
                />
            </View>
        </MxOverlay>
    );
}

# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

-   The Has notification permission and Request notification permission actions no longer depend on Firebase. Apps that only use local notifications no longer need Firebase configuration files.
-   The Get push notification token action now registers the device for remote messages on iOS if needed, which was previously done by the Request notification permission action.
-   We refactored the GetDeviceInfo action to use the shared device metrics utility instead of directly importing react-native-device-info.

## [13.0.0] Native Mobile Resources - 2026-11-25

### Fixed

-   Fixed an issue where actions using decimal values threw a "Big is not defined" error at runtime.

### Changed

-   Replaced @notifee/react-native with react-native-notify-kit library.
-   We switched to a new sound library for the Play sound action to support react-native 0.84+.
-   The Play sound action now plays audio files from online (network) documents on Android by downloading them to a version-based cache before playback.
-   We have fixed the biometric authentication issue where it was not working on Android and crashing on iOS.
-   Fixed an issue where the `TakePicture` and `TakePictureAdvanced` actions failed to capture photos on Android.
-   Fixed an issue where the `TakePicture` and `TakePictureAdvanced` actions did not properly clean up temporary files.
-   Replaced @notifee/react-native with react-native-notify-kit library.
-   We bumped the `brace-expansion` package to v5.0.12 to fix a denial-of-service vulnerability.
-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated react-native-blob-util from version v0.24.7 to v0.24.11.
-   The [backgroundColor], [translucent] and [networkActivityIndicatorVisible] parameters of the Change status bar action no longer have any effect, because react-native v0.88 removed support for them.

### Added

-   We added mendix-native as a dependency to provide native file system.

## [2.5.0] Accordion

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.5.0] ActivityIndicator

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [3.5.0] Animation

### Changed

-   We updated react-native-animatable to 1.4.0.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [5.2.0] AppEvents

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.4.0] BackgroundGradient

### Changed

-   We removed the library of `react-native-linear-gradient` in favor of a react-native View with linear-gradient type background.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.4.0] BackgroundImage

-   Fixed background image widget not visible when there is no content inside it.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.5.0] Badge

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [3.4.0] BarChart

### Changed

-   We updated victory-native to 36.9.2.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [4.6.0] BarcodeScanner

-   We added support for QR of available remaining types including pdf417 in barcode scanner functinality.
-   We fixed the barcode mask not visible issue and selection logic of QR code.

### BREAKING

-   We updated react-native-vision-camera from v4.7.3 to v5.2.3. On Android, barcodes are now scanned with react-native-vision-camera-barcode-scanner v5.2.3 (Google ML Kit). On iOS, barcodes are still scanned with Apple's built-in scanner, as before. This version requires Make It Native version 11.12.3 or above. Older versions of Make It Native cannot run this version of the widget.
-   For Native Template builds, Native Template version 20.0.2 or above is required.

### Added

-   We added a `scan delay` property that delays scanning by the specified number of seconds, giving the end user time to position the scanner over the code.

### Fixed

-   We fixed barcodes with patterned backgrounds not being scanned correctly on Android.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [5.4.0] BottomSheet

### Added

-   Added an `On change` event that triggers when the `Trigger attribute` value changes, allowing detection of bottom sheet dismissal (e.g. by outside click).

### Fixed

-   Fixed the keyboard covering text inputs on iOS in a modal bottom sheet with custom rendering, and in an expanding bottom sheet. The sheet now moves above the keyboard when an input inside it is focused, and back down once the keyboard is dismissed. A sheet too tall to fit above the keyboard scrolls the focused input into view instead. Closing a modal bottom sheet while the keyboard is open now always closes it, and collapsing an expanding bottom sheet dismisses the keyboard its own content raised.
-   Replaced a deprecated prop 'containerHeight' with the respective 'containerLayoutState' option.
-   Fixed iOS orientation change when opening the bottom sheet modal on devices in landscape mode.
-   Fixed the app becoming unresponsive to touches after a modal bottom sheet (basic or custom rendering) was closed while it was still opening, e.g. when opening and closing it quickly. A sheet whose trigger attribute is set to false while it is opening now also closes once it has opened.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated react-native-gesture-handler from version v2.31.2 to v2.33.0.
-   Updated react-native-reanimated from version v4.3.1 to v4.7.1.
-   Updated react-native-worklets from version v0.8.3 to v0.13.0.

## [4.0.0] Carousel

### Changed

-   We replaced react-native-snap-carousel with a built-in carousel component, removing the dependency on it and on deprecated-react-native-prop-types.
-   Updated react-native from version v0.84.1 to v0.88.0.

### Fixed

-   Carousel is now accessible: TalkBack and VoiceOver users can jump straight to a slide via its pagination dot, or step through slides one at a time; only the active slide is ever read out, instead of all of them at once.

## [2.4.1] ColorPicker

### Added

-   We added screen reader label properties for the hue, saturation, brightness and transparency sliders.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   We updated tinycolor2 to 1.6.0.
-   We replaced react-native-slider and react-native-color with built-in components, and removed deprecated-react-native-prop-types.

### Fixed

-   We fixed the sliders not announcing their value to screen readers. They can now also be adjusted with VoiceOver and TalkBack.
-   We fixed the other sliders moving slightly while one slider is dragged, and hue and saturation being lost when the color becomes black or white.

## [2.4.0] ColumnChart

### Changed

-   We updated victory-native to 36.9.2.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [3.7.0] Feedback

### Changed

-   We pinned querystringify to 2.2.0.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [4.4.0] FloatingActionButton

-   We have removed the 'react-native-reanimated' library and used Animated API of react native for animation purpose.
-   We fixed an issue of secondary button's caption not displayed if its horizontal position is center.
-   We refactored code and migrated to functional component.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.4.0] Gallery

### Fixed

-   We've fixed an issue where Gallery widget does not display data.
-   We've fixed an issue where items in a horizontally scrolling Gallery would stretch to the full screen width instead of sizing to their content.

### Added

-   Added horizontal item sizing options to fit items to their content or divide the Gallery width into configurable columns.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.2.0] GalleryTextFilter

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [3.2.0] Image

### Changed

-   The enlarged image is now presented through the shared MxOverlay component. Screen readers now treat it as a modal, move focus to the enlarged image when it opens and return focus to the image when it closes.

### Fixed

-   We fixed an issue that caused images from entities to not render on Android in Online Synchronization mode

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated @react-native-vector-icons/common from version v12.4.2 to v13.0.3.
-   Updated @react-native-vector-icons/get-image from version v12.3.0 to v13.0.1.

## [4.6.1] IntroScreen

### Changed

-   The IntroScreen is now presented through the shared MxOverlay component. Its appearance and behaviour, including blocking the Android back button, are unchanged.

### Added

-   We added an "Accessibility" group with a label for the slide position announcement, and an accessibility label for each of the Skip, Previous, Next and Done buttons, so screen reader text can be translated.

### Fixed

-   We fixed an issue where the IntroScreen did not show the slide set by the active slide attribute, and where swiping between slides did not work reliably on slower Android devices.
-   We fixed the layout of the intro screen, which broke because react-native v0.88 removed StyleSheet.absoluteFillObject.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

-   We fixed an issue where screen readers (TalkBack and VoiceOver) read out every pagination dot as a separate button. The dots are now announced once as a page indicator (for example "Slide 2 of 4"), which can be adjusted to change slide.

## [3.4.0] LineChart

### Changed

-   We updated victory-native to 36.9.2.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [3.6.0] ListViewSwipe

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated react-native-gesture-handler from version v2.31.2 to v2.33.0.

## [5.3.0] Maps

### Changed

-   We pinned prop-types to 15.8.1.
-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated react-native-maps from version v1.20.1 to v1.27.2.

## [5.4.0] Notifications

### Changed

-   Replaced @notifee/react-native with react-native-notify-kit library.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.4.0] PieDoughnutChart

### Changed

-   We updated victory-native to 36.9.2.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [4.2.0] PopupMenu

### Changed

-   We pinned react-native-material-menu to 1.2.0.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [4.5.0] ProgressBar

### Changed

-   Removed the react-native-progress dependency. There is no change in appearance or behavior.
-   Updated react-native from version v0.84.1 to v0.88.0.

### Added

-   The progress bar now announces itself to screen readers with a progress bar role and its current value.

## [3.4.0] ProgressCircle

### Changed

-   Removed the react-native-progress dependency. There is no change in appearance or behavior.
-   Updated react-native from version v0.84.1 to v0.88.0.

### Added

-   The progress circle now announces itself to screen readers with a progress bar role and its current value.

## [4.2.0] QRCode

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [1.4.0] RadioButtons

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [3.1.0] RangeSlider

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   We replaced @miblanchard/react-native-slider with a built-in slider component.

### Fixed

-   We fixed the range slider thumbs not announcing their values or being adjustable with VoiceOver and TalkBack.

## [5.4.0] Rating

### Changed

-   We removed @react-native-vector-icons/common dependency.
-   We removed @react-native-vector-icons/get-image depedency.
-   We added react-native-svg dependency and fixed the issue of rating icons not visible if user sets empty star and selected star as none in studio pro.
-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.5.0] Repeater

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [3.3.0] SafeAreaView

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated @react-navigation/bottom-tabs from version v7.15.2 to v7.20.0.
-   Updated react-native-safe-area-context from version v5.7.0 to v5.8.1.

## [3.1.0] Signature

### Added

-   Added direct image upload to System.Image object using the type `image` with `allowUpload` set to true.
-   Renamed `onSave` action to `onSignEnd` to match web signature widget naming convention
-   We added mendix-native as a dependency to provide native file system.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [4.1.0] Slider

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   We replaced @miblanchard/react-native-slider with a built-in slider component.

### Fixed

-   We fixed the slider not announcing its value or being adjustable with VoiceOver and TalkBack.

## [1.3.0] Switch

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.6.0] ToggleButtons

### Changed

-   Replaced external dependency `react-native-segmented-control-tab` with in-house SegmentedControl component.
-   Updated react-native from version v0.84.1 to v0.88.0.

### Fixed

-   Toggle button now uses modern React Native accessibility props (`accessibilityRole="tab"`, `accessibilityState.selected`) instead of deprecated `accessibilityTraits` and `accessibilityComponentType`.

## [6.5.1] VideoPlayer

### Added

-   We added mendix-native as a dependency to provide platform utilities.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated @react-native-vector-icons/material-icons from version v12.4.1 to v13.1.4.
-   Updated react-native-video from version v6.19.2 to 6.19.3.

### Changed

-   The Android fullscreen video is now presented through the shared MxOverlay component. Screen readers now treat it as a modal, and focus returns to the fullscreen button when you leave fullscreen.
-   Updated react-native-video from version v6.19.2 to v6.19.3.

## [4.5.0] WebView

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [12.1.0] Native Mobile Resources - 2026-6-10

-   Updated react-native from version 0.83.4 to 0.84.1.
-   Updated @sbaiahmed1/react-native-biometrics from version v0.10.0 to v0.15.0.

## [3.2.1] BarChart

### Fixed

-   We have resolved an issue preventing Bar chart from rendering correctly.

## [5.3.0] BottomSheet

### Changed

-   Updated react-native-gesture-handler from version v2.30.0 to v2.31.2.
-   Updated react-native-reanimated from version v4.2.2 to v4.3.1.
-   Updated react-native-worklets from version v0.7.4 to v0.8.3.
-   Updated @gorhom/bottom-sheet from version v5.2.8 to v5.2.14.
-   Updated @shopify/flash-list from version v2.2.2 to v2.3.1.

## [2.2.1] ColumnChart

### Fixed

-   We have resolved an issue preventing Column chart from rendering correctly

## [3.6.1] Feedback

### Changed

-   Updated react-native-view-shot from version v4.0.3 to 5.1.0.

## [4.2.1] FloatingActionButton

### Changed

-   Replaced `react-native-action-button` library with custom implementation using React Native's Animated API for better maintainability and reduced bundle size.

-   Removed deprecated `react-native-prop-types` dependency.

## [2.2.1] Gallery

### Changed

-   Updated @shopify/flash-list from version v2.2.2 to v2.3.1.

## [2.1.1] GalleryTextFilter

### Changed

-   Updated react-native-svg from version v15.15.3 to v15.15.4.

## [3.1.1] Image

### Changed

-   Updated react-native-svg from version v15.15.3 to v15.15.4.
-   Updated @react-native-vector-icons/common from version v12.4.0 to v12.4.2.

## [4.4.1] IntroScreen

### Changed

-   Updated @shopify/flash-list from version v2.2.2 to v2.3.1.

## [3.5.0] ListViewSwipe

### Changed

-   Updated react-native-gesture-handler from version v2.30.0 to v2.31.2.

## [4.1.1] QRCode

### Changed

-   Updated react-native-svg from version v15.15.3 to v15.15.4.

## [5.2.1] Rating

### Changed

-   Updated @react-native-vector-icons/common from version v12.4.0 to v12.4.2.

## [6.4.1] VideoPlayer

### Changed

-   Updated react-native-video from version v6.19.0 to v6.19.2.

## [12.0.0] Native Mobile Resources - 2026-5-15

### Changed

-   We replaced the deprecated CameraRoll.saveToCameraRoll with CameraRoll.saveAsset in SaveToPictureLibrary activity.
-   Add await to API calls updated to async in recent update
-   Updated @react-native-camera-roll/camera-roll from version v7.4.0 to v7.10.2.
-   Updated @sbaiahmed1/react-native-biometrics from version v0.4.0 to v0.10.0.
-   Updated @swan-io/react-native-browser from version v0.4.1 to v1.0.1.
-   Updated react-native-blob-util from version v0.21.2 to v0.24.7.
-   Updated react-native-device-info from version v14.0.4 to v15.0.2.
-   Updated react-native-file-viewer-turbo from version v0.6.0 to v0.7.4.
-   Updated react-native-localize from version v3.2.1 to v3.7.0.
-   Updated react-native-permissions from version v5.4.2 to v5.5.1.

## [5.1.0] AppEvents

### Changed

-   Updated @react-native-community/netinfo from version v11.4.1 to v11.5.2.

## [3.6.0] Feedback

### Changed

-   Replaced the deprecated InteractionManager in Feedback widget.

### Added

-   Translation support for all widget text through configurable properties in Studio Pro.
-   Visible label above feedback input field to ensure WCAG compliance.

### Fixed

-   Fixed logo overlap issue where custom logo appeared on top of default icon instead of replacing it.

## [2.1.0] GalleryTextFilter

### Changed

-   Updated react-native-svg from version v15.12.1 to v15.15.3.

## [3.1.0] Image

### Changed

-   Updated @d11/react-native-fast-image from version v8.11.1 to v8.13.0.
-   Updated react-native-svg from version v15.12.1 to v15.15.3.

## [4.4.0] IntroScreen

### Fixed

-   We fixed an issue with the TalkBack/VoiceOver traversal in the IntroScreen widget, where the order was not correct.

## [3.4.0] ListViewSwipe

### Changed

-   Updated react-native-gesture-handler from version v2.24.0 to v2.30.0.

## [5.2.0] Maps

### Changed

-   Updated react-native-maps from version v1.14.0 to v1.20.1.

## [4.1.0] QRCode

### Changed

-   Updated react-native-svg from version v15.12.1 to v15.15.3.

## [3.2.0] SafeAreaView

### Changed

-   Updated @react-navigation/bottom-tabs from version v6.6.1 to v7.15.2.
-   Updated react-native-safe-area-context from version v5.2.0 to v5.7.0.

## [2.4.0] Signature

### Changed

-   Updated react-native-webview from version v13.13.2 to v13.16.1.

## [6.4.0] VideoPlayer

### Changed

-   Updated react-native-video from version v6.10.2 to v6.19.0.

## [4.4.0] WebView

### Changed

-   Updated react-native-webview from version v13.13.2 to v13.16.1.

## [11.4.1] Native Mobile Resources - 2026-3-14

## [2.0.2] GalleryTextFilter

### Fixed

-   Fixed VoiceOver/TalkBack not announcing the clear text button.

## [1.1.1] Switch

### Added

-   Added the ability to change the position of the label in horizontal view from the left side of the switch to the right side.

### Fixed

-   We fixed an issue where the validation message was rendered inside the view container of the switch, which caused incorrect styling of the switch.
-   Fixed an issue where two overlapping tracks were seen in IOS, giving a inconsistent look to switch.

## [11.4.0] Native Mobile Resources - 2026-3-5

-   We fixed native file system module reference.

## [11.3.5] Native Mobile Resources - 2026-2-4

-   Changed a caption for the existing "Download file" action to "Download native file".

## [11.3.4] Native Mobile Resources - 2026-1-22

## [3.0.3] Image

### Changed

-   We fixed image enlargement issue on Android.

## [11.3.3] Native Mobile Resources - 2026-1-19

## [2.2.1] BackgroundGradient

-   We fixed an issue where the `background-gradient-native` widget would not render correctly with the new RN architecture upgrade.

## [4.2.1] IntroScreen

### Fixed

-   We fixed an issue where using the conditional visibility on the IntroScreen would cause the widget not to render.

## [4.0.1] PopupMenu

-   We fixed an iOS issue where native Popup Menu icons were not tappable and failed to open the menu.

## [11.3.2] Native Mobile Resources - 2025-12-23

## [4.2.2] BarcodeScanner

-   We expanded the barcode-scanner configuration in Vision Camera to support all available `CodeType` formats, including QR, Aztec, Data Matrix, PDF-417, EAN, UPC, GS1 DataBar, ITF, and Code barcodes.
-   We updated react-native-vision-camera from version v4.7.1 to v4.7.3.

## [11.3.1] Native Mobile Resources - 2025-12-15

## [5.0.3] BottomSheet

-   Updated react-native-reanimated to v3.17.5. This addresses compatibility issues with React Native 0.78 and later versions.

## [2.0.1] GalleryTextFilter

-   Updated react-native-svg to v15.12.1. This addresses compatibility issues with React Native 0.78 and later versions.

## [3.0.2] Image

-   Updated react-native-svg to v15.12.1. This addresses compatibility issues with React Native 0.78 and later versions.

## [4.0.1] QRCode

-   Updated react-native-svg to v15.12.1. This addresses compatibility issues with React Native 0.78 and later versions.

## [11.3.0] Native Mobile Resources - 2025-12-15

## [5.1.0] Notifications

## BREAKING

-   Updated the react-native-firebase to v20.1.0. Ensure that the Native Template and Native Builder are updated accordingly.

## [5.1.0] Notifications

### BREAKING

-   Updated the react-native-firebase to v20.1.0. Ensure that the Native Template and Native Builder are updated accordingly.

## [11.2.0] Native Mobile Resources - 2025-10-17

## [2.0.2] Gallery

### Fixed

-   We've fixed an issue where the Gallery widget would not properly load more items when scrolling down quickly.

## [6.3.1] VideoPlayer

-   We have updated `react-native-video` version to 6.10.2.
-   We have fixed an issue where videos were muted in iOS silent mode. The video player now plays sound even when the device is set to silent.

## [11.1.1] Native Mobile Resources - 2025-10-7

## [4.2.0] BarcodeScanner

-   We migrated to react-native-vision-camera from react-native-camera.

## [11.1.0] Native Mobile Resources - 2025-10-2

-   We migrated from react-native-sound to react-native-track-player.
-   We updated react-native-permissions to 5.4.2.
-   We removed react-native-schedule-exact-alarm-permission since it's no longer required.
-   Updated react-native from version 0.75.4 to 0.77.3.
-   We migrated from react-native-file-viewer to react-native-file-viewer-turbo for new architecture compatibility
-   File viewer now uses modal to display content
-   We migrated from react-native-biometrics to @sbaiahmed1/react-native-biometrics for new architecture compatibility

## [5.0.2] BottomSheet

-   Updated react-native-reanimated to v3.16.7

## [3.0.1] Image

### Changed

-   We have migrated from react-native-fast-image to @d11/react-native-fast-image for new architecture compatibility.

## [6.3.0] VideoPlayer

### Changed

-   We have removed react-native-system-navigation-bar and deprecated-react-native-prop-types dependencies. Navigation bar visibility is now handled by the react-native-video package.

## [11.0.0] Native Mobile Resources - 2025-7-7

## [2.2.0] BackgroundGradient

-   Updated react-native-linear-gradient to latest version.

## [5.0.1] BottomSheet

-   Updated react-native-device-info to latest version.

## [4.1.0] IntroScreen

-   Updated react-native-device-info to latest version.

### Fixed

-   We have fixed defaultProps deprecation warning.

## [5.0.0] Notifications

-   The widget has been migrated to notifee.

## [3.1.0] SafeAreaView

-   We fixed the issue where the header is going outside of page in some android versions.

## [2.3.0] Signature

-   Updated react-native-webview from version v13.12.5 to latest

## [4.3.0] WebView

-   Updated react-native-webview from version v13.12.5 to latest to support react-native 0.77

## [10.0.0] Native Mobile Resources - 2025-3-31

-   We migrated from react-native-inappbrowser-reborn to @swan-io/react-native-browser to prevent issues for next rn upgrade.

-   We migrated from @react-native-community/cameraroll to @react-native-camera-roll/camera-roll to prevent issues for next rn upgrade.

-   We also updated several dependencies such as react-native-blob-util, react-native-image-picker to their latest version.

## [5.0.0] AppEvents

### Changed

-   Updated @react-native-community/netinfo from version v5.9.7 to v11.4.1.

## [5.0.0] BottomSheet

### Changed

-   Rewrote all bottomsheet widgets (customModalSheet, ExpandingDrawer, and NativeBottomSheet) using @gorhom/bottom-sheet.

## [3.4.0] Feedback

### Changed

-   Updated react-native-view-shot from version v3.1.2 to v4.0.3.

## [3.3.0] ListViewSwipe

-   Updated react-native-gesture-handler from version v2.16.2 to 2.24.0

## [2.2.0] Signature

### Changed

-   Updated react-native-webview from version v9.0.0 to v10.15.0.

## [4.2.0] WebView

### Changed

-   Updated react-native-webview from version v11.26.1 to v13.13.2

## [9.3.2] Native Mobile Resources - 2025-3-24

## [5.1.1] Maps

### Fixed

-   We fixed an issue where non interactive map was flickering on Android platform

## [9.3.1] Native Mobile Resources - 2025-3-18

## [3.1.1] BarChart

### Fixed

-   We have resolved an issue preventing Bar chart from rendering correctly.

## [2.1.1] ColumnChart

### Fixed

-   We have resolved an issue preventing Column chart from rendering correctly

## [3.1.1] LineChart

### Fixed

-   We have resolved an issue preventing Line chart from rendering correctly

## [2.1.1] PieDoughnutChart

### Fixed

-   We have resolved an issue preventing Pie chart from rendering correctly

## [9.3.0] Native Mobile Resources - 2025-2-7

## [3.0.1] SafeAreaView

## Fixed

-   We reverted latest SafeAreaView change since it was causing another issue which the SafeAreaView wasn't covering whole screen.

## [9.2.1] Native Mobile Resources - 2025-2-7

## [4.0.1] BottomSheet

### Changed

-   Updated react-native-modal from version v11.4.5 to v13.0.1 in order to fix random crashes in custom-bottom-sheet widget.

## [9.2.0] Native Mobile Resources - 2025-2-7

## [4.3.1] ProgressBar

-   Bumped the version of the react-native-progress to fix black background issues.

## [3.2.1] ProgressCircle

-   Bumped the version of the react-native-progress to fix black background issues.

## [9.1.0] Native Mobile Resources - 2024-12-18

## [1.2.0] RadioButtons

### Fixed

-   The accessibility role has been changed to radio.

## [3.0.0] SafeAreaView

## Fixed

-   We fixed the issue where the user closed popup, safe area view wasn't working properly.

## [9.0.0] Native Mobile Resources - 2024-12-3

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   Updated react-native from version 0.73.8 to 0.75.4.
-   Switched from @react-native-community/async-storage from @react-native-async-storage/async-storage.

### Added

-   We have upgraded React Native Permissions to 4.5.1

## [2.3.0] Accordion

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.3.0] ActivityIndicator

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [3.2.0] Animation

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [4.1.0] AppEvents

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.1.0] BackgroundGradient

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.2.0] BackgroundImage

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.3.0] Badge

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [3.1.0] BarChart

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [4.1.0] BarcodeScanner

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [4.0.0] BottomSheet

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   Updated react-native-device-info from version v11.1.0 to v13.0.0.

## [3.1.0] Carousel

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.1.0] ColorPicker

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.1.0] ColumnChart

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [3.3.0] Feedback

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [4.1.0] FloatingActionButton

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.0.0] Gallery

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   Updated react-native-device-info from version v11.1.0 to v13.0.0.

## [2.0.0] GalleryTextFilter

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   Updated react-native-svg from version v12.3.0 to v15.7.1.

## [3.0.0] Image

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.
-   Updated react-native-vector-icons from version v10.0.3 to v10.2.0.

### BREAKING

-   Updated react-native-svg from version v12.3.0 to v15.7.1.

## [4.0.0] IntroScreen

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   Updated react-native-svg from version v12.3.0 to v15.7.1.
-   Updated react-native-device-info from version v11.1.0 to v13.0.0.
-   Switched from @react-native-community/async-storage to @react-native-async-storage/async-storage.

## [3.1.0] LineChart

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [3.2.0] ListViewSwipe

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [5.1.0] Maps

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### Changed

-   We updated the `react-native-maps` version to `1.14.0`

## [4.1.0] Notifications

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.1.0] PieDoughnutChart

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [4.0.0] PopupMenu

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   We've renamed renderMode property to popupRenderMode in order to avoid conflicts with a newly introduced renderMode system option. To use the new version of the widget, update its property in Studio Pro.

## [4.3.0] ProgressBar

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [3.2.0] ProgressCircle

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### Added

-   Support device font size for responsive progress circle sizing.

## [4.0.0] QRCode

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   Updated react-native-svg from version v12.3.0 to v15.7.1.

## [1.1.0] RadioButtons

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.3.0] RangeSlider

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [5.1.0] Rating

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.
-   Updated react-native-vector-icons from version v10.0.3 to v10.2.0.

## [2.3.0] Repeater

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.3.0] SafeAreaView

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.1.0] Signature

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [3.1.0] Slider

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [1.1.0] Switch

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [2.3.0] ToggleButtons

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [6.1.0] VideoPlayer

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.
-   Updated react-native-vector-icons from version v10.0.3 to v10.2.0.

### Changed

-   We have updated `react-native-video` version to 6.4.5

## [4.1.0] WebView

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

## [8.0.1] Native Mobile Resources - 2024-8-29

### Fixed

-   We fixed an issue where the `RequestNotificationPermission` action incorrectly returned 'true' after the user previously selected 'Don't Allow' on iOS and Android.

## [2.2.1] Accordion

### Fixed

-   Fixed a bug where the accordion state was not updating correctly when the "Collapsed" attribute was selected.

-   Resolved an issue where the accordion's dynamic content was not updating its height after the initial render.

## [3.3.0] BottomSheet

### Added

-   We have upgraded React Native Device Info to version 11.1.0.

## [1.1.0] Gallery

### Added

-   We have upgraded React Native Device Info to version 11.1.0.

### Fixed

-   We've resolved an issue where the loading indicator was triggered when pulling down the list, even in the absence of a pull-down event.

## [3.3.0] IntroScreen

### Added

-   We have upgraded React Native Device Info to version 11.1.0.

## [3.1.0] ListViewSwipe

### Added

-   We have upgraded React Native Gesture Handler to version 2.16.2.

## [5.0.1] Rating

### Changed

-   We have updated the rating native widget to replace the use of AnimatableProps from the react-native-animatable library with AnimatableProperties.

### BREAKING

-   We made the widget compatible with React Native 0.73.8

## [5.0.1] VideoPlayer

### Fixed

-   We have fixed an issue where the video player was not functioning on iOS devices.

## [8.0.0] Native Mobile Resources - 2024-07-30

### BREAKING

-   We have upgraded React Native to version 0.73.8.

## [7.0.0] Native Mobile Resources - 2024-07-08

-   We have fixed an issue with checking blocked permissions on iOS
-   We have fixed an issue with `useNavigation` support in widgets.

### BREAKING

-   We have upgraded React Native Device Info to version 11.1.0.

## [6.1.0] Native Mobile Resources - 2024-05-28

### Changed

-   Added CheckGenericPermission and updated RequestGenericPermission to support SCHEDULE_EXACT_ALARM_ANDROID permission for Android (relevant for Android 14).

## [6.0.3] Native Mobile Resources - 2024-04-05

## [4.0.1] FloatingActionButton

### Fixed

-   We have fixed an issue where icons within Floating Action Buttons were not properly centered.

## [6.0.2] Native Mobile Resources - 2024-03-29

### Fixed

-   Fixed an Android issue in Download file action with encrypted files enabled projects.

## [6.0.1] Native Mobile Resources - 2024-02-05

### Changed

## [2.2.1] - Accordion

### Fixed

-   Fixed a bug where the accordion state was not updating correctly when the "Collapsed" attribute was selected.

-   Resolved an issue where the accordion's dynamic content was not updating its height after the initial render.

## [1.0.3] - Gallery

### Fixed

-   We've resolved an issue where the loading indicator was triggered when pulling down the list, even in the absence of a pull-down event.

## [6.0.0] Native Mobile Resources - 2024-01-24

## BREAKING

-   We have upgrade React Native to version 0.72.7

## [2.0.0] Image

## BREAKING

-   We made the widget compatible with React Native 0.72.7

### Changed

-   Updated dependency `react-native-vector-icons` from version 9.1.0 to 10.0.3

## [4.0.0] Rating

## BREAKING

-   We made the widget compatible with React Native 0.72.7

## [5.0.0] - VideoPlayer

### Changed

-   Updated dependency `react-native-vector-icons` from version 9.1.0 to 10.0.3

## BREAKING

-   We have upgraded react-native-system-navigation-bar to version 2.6.3

## [5.1.2] Native Mobile Resources - 2023-10-31

### Fixed

-   We have added push notification permission request support for Android API level>=33.

## [5.1.1] Native Mobile Resources - 2023-10-24

## [4.0.1] FloatingActionButton

### Fixed

-   We have fixed an error related to useNativeDriver.

## [5.1.0] Native Mobile Resources - 2023-10-11

## [1.1.0] Image

### Added

-   Added accessibility.

## [5.0.2] Native Mobile Resources - 2023-8-22

### Fixed

-   We updated the default presentation mode for both "Take Picture" and "Take Picture Advanced" to full screen.

## [2.0.2] ColumnChart

### Fixed

-   We fixed an issue when running with Mx10 crashes the app.

## [5.0.1] Native Mobile Resources - 2023-7-31

## [3.0.2] BarChart

### Fixed

-   We fixed an issue when running with Mx10 crashes the app.

## [5.0.0] Native Mobile Resources - 2023-6-9

### Added

-   We changed the JS actions and widgets icons.

## [4.0.3] Native Mobile Resources - 2023-5-24

### Fixed

-   We've updated react-native-device-info library.

## [3.2.2] BottomSheet

### Fixed

-   We've updated react-native-device-info library.

## [1.0.2] Gallery

### Fixed

-   We've updated react-native-device-info library.

## [3.2.3] IntroScreen

### Fixed

-   We've updated react-native-device-info library.

## [4.0.2] Native Mobile Resources - 2023-5-17

## [3.0.1] BarChart

### Fixed

-   We fixed an issue where height or width with a value of 0 crash the app.

## [2.0.1] ColumnChart

### Fixed

-   We fixed an issue where height or width with a value of 0 crash the app.

## [3.0.1] LineChart

### Fixed

-   We fixed an issue where height or width with a value of 0 crash the app.

## [2.0.1] PieDoughnutChart

### Fixed

-   We fixed an issue where height or width with a value of 0 crash the app.

## [4.0.0] Native Mobile Resources - 2023-3-28

-   We made widgets compatible with React Native 0.70.7

## [4.0.0] AppEvents

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [3.0.0] BarChart

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [4.0.0] BarcodeScanner

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [3.0.0] Carousel

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [2.0.0] ColorPicker

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [2.0.0] ColumnChart

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [4.0.0] FloatingActionButton

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [3.0.0] LineChart

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [3.0.0] ListViewSwipe

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [4.0.0] Maps

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [4.0.0] Notifications

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [2.0.0] PieDoughnutChart

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [3.0.0] PopupMenu

### Added

-   Added id for testing

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [4.2.1] ProgressBar

### Changed

-   Bumped react-native-progress dependency

## [3.1.1] ProgressCircle

### Changed

-   Bumped react-native-progress dependency

## [3.0.0] Rating

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [2.0.0] Signature

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [3.0.0] Slider

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [4.0.0] VideoPlayer

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [4.0.0] WebView

## BREAKING

-   We made the widget compatible with React Native 0.70.7

## [3.13.1] Native Mobile Resources - 2022-12-28

### Changed

-   We reduced the widget file size by reducing the dependencies list file size.

## [3.13.0] Native Mobile Resources - 2022-11-10

## [3.2.2] Notifications

### Fixed

-   We fixed an issue where push notifications do not work on Android 12. This change may break your native app unless you update it to the latest version. Ensure that your native template depends on the same version.

## [3.12.1] Native Mobile Resources - 2022-11-4

### Fixed

-   We removed the `_WidgetExporter` snippet which was forcing Push notifications entitlement for iOS apps. Ticket #167685

## [3.12.0] Native Mobile Resources - 2022-10-26

## [1.0.0] Gallery

### Added

-   We introduced the widget

## [3.11.3] Native Mobile Resources - 2022-10-10

## [2.2.3] Carousel

### Fixed

-   Improved the snapping behavior on Android.

## [3.11.2] Native Mobile Resources - 2022-10-5

## [3.2.2] Feedback

### Fixed

-   We have fixed layout issue with the landscape mode and ipad devices

## [3.11.1] Native Mobile Resources - 2022-9-20

## Added

-   We introduced a new [Download File] action to download document files stored in Mendix to native device storage.

## [3.1.1] Animation

### Removed

-   We removed animated GIFs from the README file.

### Added

-   We added structure mode preview.

## [3.2.1] BottomSheet

### Changed

-   Correction to README.md file.

### Fixed

-   We fixed an issue that happens during opening modal on ios

## [2.2.2] Carousel

### Fixed

-   Console errors were removed.

## [1.0.2] Image

### Changed

-   Readme.md file reformatted.

## [3.2.2] IntroScreen

### Removed

-   We removed animated GIFs from the README file.

## [2.1.1] ListViewSwipe

### Removed

-   We removed animated GIFs from the README file.

## [1.1.1] PieDoughnutChart

### Changed

-   Readme.md file reformatted.

## [2.2.1] Repeater

### Changed

-   Readme.md file reformatted.

## [3.3.1] VideoPlayer

### Changed

-   Updated the README file.

## [3.11.0] Native Mobile Resources - 2022-8-18

### Added

-   We introduce a new "RequestGenericPermission" action for requesting any desired available device permission.

## [3.10.0] Native Mobile Resources - 2022-7-11

## [2.0.0] BackgroundGradient

### Breaking

-   We added Atlas styling support for this widget. Regarding this change, you should update your [Background gradient] widgets' design properties. Please visit the [Mendix Docs](https://docs.mendix.com/refguide/mobile/designing-mobile-user-interfaces/widget-styling-guide/#1131-background-gradient) for more information on customization via Atlas.

## [3.9.1] Native Mobile Resources - 2022-6-16

## [2.2.1] BarChart

### Fixed

-   Update structure mode.
-   Update sort description.

## [2.2.1] Carousel

### Changed

-   Improved testability of widget

## [1.0.0] ColumnChart

### Added

-   Create this widget.

## [3.2.1] IntroScreen

### Fixed

-   Fixed a bug where the `On slide change` event did not always fire when swiping slides.

## [3.8.0] Native Mobile Resources - 2022-4-13

## [1.0.0] BackgroundGradient

### Added

-   We added this widget.

## [3.2.1] Notifications

### Fixed

-   We fixed an issue that occured on Android devices when using the Make it Native app to preview a page containing the Notifications widget.

## [3.7.0] Native Mobile Resources - 2022-4-7

## [2.2.0] Accordion

### Added

-   Structure mode preview

## [2.2.0] ActivityIndicator

### Added

-   We added dark mode to structure mode preview.

## [3.2.0] AppEvents

### Added

-   Structure mode preview.

## [2.2.0] BarChart

### Added

-   Structure mode preview.

## [3.2.0] BottomSheet

### Added

-   Structure mode preview

## [2.2.0] Carousel

### Added

-   Structure mode preview

## [3.2.0] IntroScreen

### Added

-   Structure mode preview.

## [2.2.0] LineChart

### Added

-   Structure mode preview.

## [3.1.1] Maps

### Changed

-   We changed the map image in Structure Preview.

## [3.2.0] Notifications

### Added

-   Structure mode preview

## [2.2.0] PopupMenu

### Added

-   Structure mode preview

## [2.2.1] RangeSlider

### Changed

-   We changed the SVG file for the structure mode preview.

## [2.2.0] Repeater

### Added

-   Structure mode preview

## [2.2.0] SafeAreaView

### Added

-   Structure mode preview

### Fixed

-   We fixed the notch area background color.

## [2.2.0] ToggleButtons

### Added

-   Structure mode preview.

## [3.2.0] WebView

### Added

-   Structure mode preview

## [3.6.0] Native Mobile Resources - 2022-3-28

## [3.2.1] Feedback

### Changed

-   Added test id

## [3.1.1] QRCode

### Added

-   Added test id

## [3.3.0] VideoPlayer

### Added

-   Android full screen support. Full screen icon can be found on top left of the video if show controls property is set to `true`, when the icon is pressed the video will continue working on an overlay modal.

## [3.5.2] Native Mobile Resources - 2022-3-22

### Fixed

-   Reduce module size by removing unused dependencies. This should speed up interaction with Team Server.

## [3.5.1] Native Mobile Resources - 2022-3-9

## [3.2.0] Feedback

### Changed

-   We have updated the feedback API

## [3.1.1] Notifications

### Fixed

-   We fixed the 'On open' action being triggered twice when tapping a notification while the app was in a background or quit state.

## [3.5.0] Native Mobile Resources - 2022-2-21

### Fixed

-   We updated the `HasNotificationPermission` action to prevent an incorrect result when permission was not yet requested on iOS. This is due to a change in the hasPermission method in react-native-firebase.

### Added

-   Dark theme icons for JS Actions

## [2.1.1] Accordion

### Fixed

-   All accordion groups will now be expanded when the widget is configured as non-collapsible.

## [2.2.0] Badge

### Added

-   Structure mode preview

## [3.2.0] BarcodeScanner

### Added

-   Structure mode preview

## [1.2.0] ColorPicker

### Added

-   Structure mode preview

## [4.2.0] ProgressBar

### Added

-   Structure mode preview

## [2.2.0] RangeSlider

### Added

-   Structure mode preview

## [2.2.0] Slider

### Added

-   Structure mode preview

## [3.2.0] VideoPlayer

### Added

-   Structure mode preview

## [3.1.1] WebView

### Fixed

-   Fixed 'Open links externally' behavior. Webview no longer directly opens externally when this option is selected and url contains unexpected capitals (in http(s) part) or does not end with a slash.

### Added

-   More test ids

## [3.4.2] Native Mobile Resources - 2022-2-7

### Fixed

-   Rating and Image widgets have been updated.

## [1.0.1] Image

### Fixed

-   The version of a react-native-vector-icons now matches that which is included in Native Template.

## [2.1.1] Rating

### Fixed

-   The widget has been refactored and now includes a version of react-native-vector-icons that matches Native Template.

## [3.4.0] Native Mobile Resources - 2022-1-24

## [2.1.0] Accordion

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] ActivityIndicator

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] Animation

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] AppEvents

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] BackgroundImage

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] Badge

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] BarChart

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] BarcodeScanner

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] BottomSheet

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] Carousel

### Added

-   Update light and dark theme icons for Tile and List view.

## [1.1.0] ColorPicker

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] Feedback

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] FloatingActionButton

### Added

-   Dark theme icons for Tile and List view.

## [1.0.0] Image

### Added

-   We introduced the widget

## [3.1.0] IntroScreen

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] LineChart

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] ListViewSwipe

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] Maps

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] Notifications

### Added

-   Dark theme icons for Tile and List view.

## [1.1.0] PieDoughnutChart

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] PopupMenu

### Added

-   Dark theme icons for Tile and List view.

## [4.1.0] ProgressBar

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] ProgressCircle

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] QRCode

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] RangeSlider

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] Rating

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] Repeater

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] SafeAreaView

### Added

-   Dark theme icons for Tile and List view.

## [2.1.0] Signature

### Added

-   Light and dark theme icons for Tile and List view.

## [2.1.0] Slider

### Added

-   Dark theme icons for Tile and List view.

## [1.0.0] Switch

### Added

-   We added this widget.

## [2.1.0] ToggleButtons

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] VideoPlayer

### Added

-   Dark theme icons for Tile and List view.

## [3.1.0] WebView

### Added

-   Dark theme icons for Tile and List view.

## [1.0.0] Radio Buttons

### Added

-   We introduced this widget.

## [3.3.1] Native Mobile Resources - 2021-10-25

### Fixed

-   We removed some unwanted files from the module.
-   We added a check to avoid a superfluous warning message on iOS regarding Push Notifications.

## [3.3.0] Native Mobile Resources - 2021-10-14

## [1.0.0] Pie Doughnut Chart

### Added

-   We added this new chart widget to display data in Pie or Doughnut chart representation.

## [3.2.0] Native Mobile Resources - 2021-9-28

## [2.0.0] Accordion

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] ActivityIndicator

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] Animation

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] AppEvents

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] BackgroundImage

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] Badge

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] BarChart

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] BarcodeScanner

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] BottomSheet

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] Carousel

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [1.0.0] ColorPicker

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] Feedback

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] FloatingActionButton

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] IntroScreen

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] LineChart

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] ListViewSwipe

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] Maps

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] Notifications

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] PopupMenu

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [4.0.0] ProgressBar

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] ProgressCircle

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] QRCode

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] RangeSlider

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] Rating

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] Repeater

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] SafeAreaView

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] Slider

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.0.0] ToggleButtons

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] VideoPlayer

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] WebView

### Added

-   We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.1.4] Native Mobile Resources - 2021-09-21

### Changed

-   The version of Native Mobile Resources is now stored in `themesource` directory in a file named `.version`. When this module is added to your Mendix project, the `.version` file will appear in `themesource/nativemobileresources` directory. Previously, the version was stored in a constant, seen in Studio Pro's Project Explorer.

### Fixed

-   We fixed an issue with some widget bundles erroneously including react-dom and thus were very large.
-   We fixed an issue with native release (production) bundles that were being mangled incorrectly, causing runtime errors.

### [1.0.1] Bar Chart

#### Fixed

-   We have fixed the data source consistency check for MX 9.2 and above.

### [1.0.1] Line Chart

#### Fixed

-   We have fixed the data source consistency check for MX 9.2 and above.

### [2.1.2] Maps

#### Fixed

-   We fixed an issue where dynamic markers added on the fly were not added to the maps.
-   We fixed an issue where latitude or longitude with a value of 0 gave unexpected results.

### [1.1.0] Slider

#### Fixed

-   We fixed an issue where the widget sometimes threw a validation error when the step size property included decimals.

## [3.1.0] Native Mobile Resources - 2021-08-26

### [2.1.0] Notifications widget

#### Added

-   handle local notification "On open" actions. Note: local notification's do not handle "On receive" actions, despite being able to configure these in Studio Pro.

#### Fixed

-   a configured "Actions" property will receive the correct value; a concatenation of matching action names.

## [3.0.0] Native Mobile Resources - 2021-07-14

### Changed

-   TakePicture and TakePictureAdvanced actions support Android 11.
-   TakePicture and TakePictureAdvanced actions no longer support 'either' as a value for the parameter "pictureSource". You can model an action sheet using the Bottom sheet widget in the case where you want to offer to users "take picture" or "choose picture from image library" functionality.

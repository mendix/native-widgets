# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

-   We fixed an issue where scrolling up in a list view or gallery containing images was laggy or got stuck, because images started without a size and grew after loading.

## [3.2.0] - 2026-11-25

### Changed

-   The enlarged image is now presented through the shared MxOverlay component. Screen readers now treat it as a modal, move focus to the enlarged image when it opens and return focus to the image when it closes.

### Fixed

-   We fixed an issue that caused images from entities to not render on Android in Online Synchronization mode

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated @react-native-vector-icons/common from version v12.4.2 to v13.0.3.
-   Updated @react-native-vector-icons/get-image from version v12.3.0 to v13.0.1.

## [3.1.1] - 2026-6-10

### Changed

-   Updated react-native-svg from version v15.15.3 to v15.15.4.
-   Updated @react-native-vector-icons/common from version v12.4.0 to v12.4.2.

## [3.1.0] - 2026-5-15

### Changed

-   Updated @d11/react-native-fast-image from version v8.11.1 to v8.13.0.
-   Updated react-native-svg from version v15.12.1 to v15.15.3.

## [3.0.3] - 2026-1-22

### Changed

-   We fixed image enlargement issue on Android.

## [3.0.2] - 2025-12-15

-   Updated react-native-svg to v15.12.1. This addresses compatibility issues with React Native 0.78 and later versions.

## [3.0.1] - 2025-10-2

### Changed

-   We have migrated from react-native-fast-image to @d11/react-native-fast-image for new architecture compatibility.

## [3.0.0] - 2024-12-3

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.
-   Updated react-native-vector-icons from version v10.0.3 to v10.2.0.

### BREAKING

-   Updated react-native-svg from version v12.3.0 to v15.7.1.

## [2.0.0] - 2023-01-24

## BREAKING

-   We made the widget compatible with React Native 0.72.7

### Changed

-   Updated dependency `react-native-vector-icons` from version 9.1.0 to 10.0.3

## [1.1.0] - 2023-10-11

### Added

-   Added accessibility.

## [1.0.2] - 2022-9-20

### Changed

-   Readme.md file reformatted.

## [1.0.1] - 2022-02-02

### Fixed

-   The version of a react-native-vector-icons now matches that which is included in Native Template.

## [1.0.0] - 2022-01-24

### Added

-   We introduced the widget

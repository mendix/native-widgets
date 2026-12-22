# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

-   We've fixed an issue where pull to refresh did not work when the Gallery widget had no items and only showed the empty placeholder.
-   We've fixed an issue where scrolling up in the Gallery widget got stuck or jumped when its items contained images.

### Changed

-   Migrated device metrics utility to shared package for better code reusability.

## [2.4.0] - 2026-11-25

### Fixed

-   We've fixed an issue where Gallery widget does not display data.
-   We've fixed an issue where items in a horizontally scrolling Gallery would stretch to the full screen width instead of sizing to their content.

### Added

-   Added horizontal item sizing options to fit items to their content or divide the Gallery width into configurable columns.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.

## [2.2.1] - 2026-6-10

### Changed

-   Updated @shopify/flash-list from version v2.2.2 to v2.3.1.

## [2.1.0] - 2026-4-9

### Changed

-   We migrated from using the native FlatList to @shopify/flash-list.
-   Updated react-native-device-info from version v14.0.4 to v15.0.2.

## [2.0.2] - 2025-10-17

### Fixed

-   We've fixed an issue where the Gallery widget would not properly load more items when scrolling down quickly.

## [2.0.1] - 2025-8-5

-   Updated react-native-device-info to latest version.

## [2.0.0] - 2024-12-3

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   Updated react-native-device-info from version v11.1.0 to v13.0.0.

## [1.1.0] - 2024-8-29

### Added

-   We have upgraded React Native Device Info to version 11.1.0.

### Fixed

-   We've resolved an issue where the loading indicator was triggered when pulling down the list, even in the absence of a pull-down event.

## [1.0.2] - 2023-5-24

### Fixed

-   We've updated react-native-device-info library.

## [1.0.0] - 2022-10-26

### Added

-   We introduced the widget

# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

-   Migrated the "Geocode" action from the unmaintained `react-native-geocoder` to `react-native-nitro-geolocation` on native. When native geocoding fails or finds no results and a geocoding provider and API key are configured, the action now falls back to that provider.
-   Migrated the "Reverse geocode" action from the unmaintained `react-native-geocoder` to `react-native-nitro-geolocation` on native. When native reverse geocoding fails or returns no address and a geocoding provider and API key are configured, the action now falls back to that provider. On iOS, the returned address is now composed by `react-native-nitro-geolocation` and can be formatted differently than before.
-   We added `react-native-blob-util` v0.24.11 as an explicit dependency.

## [8.0.1] Nanoflow Commons - 2026-11-25

### Fixed

-   Fixed an issue where the "Get straight line distance" action threw an error at runtime.
-   Fixed a resource leak in `Get current location with minimum accuracy` where the timeout and location watcher were not cleared on error.
-   Fixed an issue where base64-to-image decoding was failing.
-   Fixed an issue where actions using decimal values threw a "Big is not defined" error at runtime.

### Added

-   We added mendix-native as a dependency to provide native file system.

### Changed

-   Migrated the geolocation actions from `@react-native-community/geolocation` to `react-native-nitro-geolocation`.
-   We bumped the `brace-expansion` package to v5.0.12 to fix a denial-of-service vulnerability.

### Changed

-   Updated react-native from version v0.84.1 to v0.88.0.
-   Updated react-native-nitro-modules from version v0.36.1 to v0.36.2.
-   Updated react-native-nitro-geolocation from version v1.4.3 to v2.0.3. This fixes an Android startup crash (`cannot locate symbol "__cxa_init_primary_exception"`) caused by an NDK mismatch.

## [7.2.0] Nanoflow Commons - 2026-7-3

-   Close offline database connection before navigating between pages with OpenURL nanoflow action.

## [7.1.0] Nanoflow Commons - 2026-6-5

### Changed

-   Updated react-native from version 0.83.4 to 0.84.1.

## [7.0.0] Nanoflow Commons - 2026-5-12

### Changed

-   Updated @react-native-async-storage/async-storage from version v2.0.0 to v2.2.0.
-   Updated react-native-permissions from version v5.4.2 to v5.5.1.

## [6.3.0] Nanoflow Commons - 2026-2-3

-   Added a "Download web file" nanoflow action that triggers file download for web applications.

## [6.2.1] Nanoflow Commons - 2026-1-22

-   We've migrated from using @react-native-community/geolocation to react-native-permissions for handling location permissions.

## [6.1.1] Nanoflow Commons - 2025-10-7

### Fixed

-   We've fixed location permission issue on iOS.
-   We've fixed isConnectedToServer succeeding without internet on offline apps when service worker is enabled.

### Changed

-   We've updated the minimum Mendix version to 10.21.

## [5.1.0] Nanoflow Commons - 2025-3-26

### Fixed

-   We've updated @react-native-community/geolocation to version 3.4.0 to resolve location-related issues.

## [5.0.0] Nanoflow Commons - 2024-12-3

### Changed

-   Updated @mendix/pluggable-widgets-tools from version v9.0.0 to v10.15.0.

### BREAKING

-   Updated react-native from version 0.73.8 to 0.75.4.
-   Updated react-native-device-info from version v11.1.0 to v13.0.0.
-   Updated react-native-localize from version v1.4.2 to v3.2.1.

## [4.0.4] Nanoflow Commons - 2024-8-8

-   We've added support for the token-based authentication with the SignIn action. This authentication method allows users to remain signed in until the expiration time of the token. You can read more about this behavior on this documentation page https://docs.mendix.com/refguide/session-management/#2-authentication-token

To enable it you can set the new SignIn action parameter `useAuthToken` to `true`.

## [4.0.3] Nanoflow Commons - 2024-3-19

### Fixed

-   We have fixed an issue in base64encode action.

## [4.0.2] Nanoflow Commons - 2024-1-17

### Removed

-   Removed the constant holding the version number from within the module.

## [4.0.1] Nanoflow Commons - 2023-10-13

### Fixed

-   Resolve studio warning CW9503

## [4.0.0] Nanoflow Commons - 2023-6-9

### Added

-   We changed the JS actions and widgets icons.

## [3.0.0] Native Mobile Resources - 2023-3-28

-   We made widgets compatible with React Native 0.70.7

## [2.6.1] Nanoflow Commons - 2022-9-23

### Fixed

-   We fixed issue with Base64 actions throwing error

## [2.6.0] Nanoflow Commons - 2022-8-31

### Breaking

-   We removed next actions:
    -   SetCookie (will be available in Web Actions module)
    -   ReadCookie (will be available in Web Actions module)
    -   SetFavicon (will be available in Web Actions module)
    -   ScrollToClass
    -   AddMilliseconds
    -   AddTime
-   "Is connected" action is renamed to "Is connected to server"
-   Parameter names are changed for next actions:
    -   Base64Decode
    -   Base64DecodeToImage
    -   Base64Encode
    -   GetStraightLineDistance
-   New "Enum_DistanceUnit" enum is introduce for GetStraightLineDistance action

## [2.5.0] Nanoflow Commons - 2022-7-25

### Added

-   We introduced a new set of actions:
    -   AddMilliseconds
    -   AddTime
    -   Base64Decode
    -   Base64DecodeToImage
    -   Base64Encode
    -   ClearLocalStorage
    -   FindObjectWithGUID
    -   GetCurrentLocation
    -   GetRemoteUrl
    -   GetStraightLineDistance
    -   IsConnected
    -   ReadCookie
    -   ScrollToClass
    -   SetCookie
    -   SetFavicon
    -   TimeBetween

## [2.4.0] Nanoflow Commons - 2022-6-28

### Added

-   We introduced a new [Clear cached session data] action to clear the cached session data from local storage.
-   We introdcued a new [Reload] action that reloads the app.

### Breaking

-   [Clear cached session data] action would only be compatible with Mendix client `9.14` or above.

## [2.3.1] Nanoflow Commons - 2022-3-22

### Fixed

-   Reduce module size by removing unused dependencies. This should speed up interaction with Team Server.

## [2.3.0] Nanoflow Commons - 2022-3-9

### Fixed

-   We fixed the timeout error while getting the current location.
-   We fixed a timeout issue while getting the current location with minimum accuracy.

### Breaking

-   iOS: We changed the library that uses [android.location API](https://developer.android.com/reference/android/location/package-summary), to the new library that uses the [Google Location Services API](https://developer.android.com/training/location/). Regarding this change, you should use `Request location permission` action before using `Get current location` and `Get current location with minimum accuracy` action.
-   Get current location with minimum accuracy: For good user experience, disable the nanoflow during action using property `Disabled during action` if you’re using `Call a nanoflow button` to run JS Action `Get current location with minimum accuracy`.

## [2.2.0] Nanoflow Commons - 2022-2-21

### Added

-   We introduce a new `Get current location with minimum accuracy` action to acquire more precise locations.
-   Dark theme icons for JS Actions

### Fixed

-   We fixed a bug where the `Speed` was not being defined while using `Get current location` action.
-   We removed some unwanted files from the module.

## [2.1.2] Nanoflow Commons - 2021-10-25

### Fixed

-   We fixed a problem with toggle sidebar action when executed in Native apps.
-   We removed some unwanted files from the module.

## [2.1.0] Nanoflow Commons - 2021-9-28

### Added

-   We added a toolbox tile image for all JS actions in Studio & Studio Pro.

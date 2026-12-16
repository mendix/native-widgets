import { Maps, Props } from "../Maps";
import { render, act } from "@testing-library/react-native";
import { dynamicValue } from "@mendix/piw-utils-internal";
import { Big } from "big.js";
import { Marker } from "react-native-maps";
import { geocode } from "react-native-nitro-geolocation";

// Mock react-native-maps
// Without this, the Maps component renders only an empty AIRMap component without markers
jest.mock("react-native-maps", () => {
    const React = require("react");
    const { View } = require("react-native");

    const MapView = React.forwardRef((props: any, ref: any) => {
        // Simulate onMapReady being called after component mounts
        React.useEffect(() => {
            if (props.onMapReady) {
                Promise.resolve().then(() => props.onMapReady());
            }
        }, [props.onMapReady]);

        // Add ref methods that the Maps component expects
        React.useImperativeHandle(ref, () => ({
            fitToCoordinates: jest.fn(),
            animateCamera: jest.fn(),
            setCamera: jest.fn(),
            getCamera: jest.fn(() =>
                Promise.resolve({
                    center: { latitude: 0, longitude: 0 },
                    zoom: 10,
                    altitude: 1000
                })
            )
        }));

        return <View {...props} />;
    });

    return {
        __esModule: true,
        default: MapView,
        Marker: (props: any) => <View {...props} />,
        Callout: (props: any) => <View {...props} />
    };
});

// Nitro modules load their native implementation on import, which is not available in Jest
jest.mock("react-native-nitro-geolocation", () => ({
    geocode: jest.fn(() => Promise.resolve([]))
}));

const mockGeocode = geocode as jest.MockedFunction<typeof geocode>;

describe("<Maps />", () => {
    let defaultProps: Props;

    beforeEach(() => {
        mockGeocode.mockClear();
        defaultProps = {
            name: "maps-test",
            style: [],
            markers: [],
            dynamicMarkers: [],
            fitToMarkers: true,
            defaultZoomLevel: "city",
            minZoomLevel: "city",
            maxZoomLevel: "streets",
            mapType: "standard",
            provider: "default",
            interactive: true,
            showsUserLocation: false
        };
    });

    it("renders", async () => {
        defaultProps.markers = [
            {
                locationType: "latlng", // Tokyo
                latitude: dynamicValue(new Big(35.6895), false),
                longitude: dynamicValue(new Big(139.6917), false),
                iconSize: 1,
                iconColor: "red"
            },
            {
                locationType: "latlng", // Amsterdam
                latitude: dynamicValue(new Big(52.3702), false),
                longitude: dynamicValue(new Big(4.8952), false),
                iconSize: 1,
                iconColor: "red"
            }
        ];

        const component = render(<Maps {...defaultProps} />);

        // Wait for async operations to complete within <Maps />
        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 0));
        });

        expect(component.toJSON()).toMatchSnapshot();
    });

    it("places a marker defined by an address at the geocoded coordinates", async () => {
        mockGeocode.mockResolvedValueOnce([
            { latitude: 52.3731, longitude: 4.8926 },
            { latitude: 1, longitude: 1 }
        ]);
        defaultProps.markers = [
            {
                locationType: "address",
                address: dynamicValue("Dam, Amsterdam", false),
                iconSize: 1,
                iconColor: "red"
            }
        ];

        const component = render(<Maps {...defaultProps} />);

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 0));
        });

        expect(mockGeocode).toHaveBeenCalledTimes(1);
        expect(mockGeocode).toHaveBeenCalledWith("Dam, Amsterdam");
        // The first result is used
        expect(component.UNSAFE_getByType(Marker).props.coordinate).toEqual({
            latitude: 52.3731,
            longitude: 4.8926
        });
    });
});

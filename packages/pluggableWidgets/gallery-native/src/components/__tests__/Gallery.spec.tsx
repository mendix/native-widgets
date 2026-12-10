import { Text, TextInput } from "react-native";
import { ObjectItem, GUID, DynamicValue, ValueStatus } from "mendix";
import { render, fireEvent, act } from "@testing-library/react-native";
import { Gallery, GalleryProps } from "../Gallery";

jest.mock("@mendix/piw-native-utils-internal/dist/deviceMetrics", () => ({
    useDeviceMetrics: () => ({ isTablet: false })
}));
jest.mock("@shopify/flash-list"); // Mocking FlashList API because it causes issues with the test renderer

const itemWrapperFunction =
    ({ onClick }: { onClick?: () => void }): GalleryProps<ObjectItem>["itemRenderer"] =>
    (wrapper, item) =>
        wrapper(item.id, onClick);

const defaultProps: GalleryProps<ObjectItem> = {
    hasMoreItems: true,
    itemRenderer: itemWrapperFunction({}),
    items: [
        { id: "11" as GUID },
        { id: "22" as GUID },
        { id: "33" as GUID },
        { id: "44" as GUID },
        { id: "55" as GUID },
        { id: "66" as GUID },
        { id: "77" as GUID },
        { id: "88" as GUID },
        { id: "99" as GUID }
    ],
    loadMoreItems: jest.fn(),
    name: "gallery-test",
    pagination: "virtualScrolling",
    phoneColumns: 2,
    scrollDirection: "vertical",
    horizontalItemSizing: "fullWidth",
    style: { container: {} },
    tabletColumns: 3
};

describe("Gallery", () => {
    describe("rendering", () => {
        it("renders correctly", () => {
            const gallery = render(<Gallery {...defaultProps} />);
            expect(gallery).toMatchSnapshot();
        });

        it("renders correctly horizontal", () => {
            const gallery = render(<Gallery {...defaultProps} scrollDirection="horizontal" />);
            expect(gallery).toMatchSnapshot();
        });

        it("preserves full-width horizontal items by default", () => {
            const gallery = render(<Gallery {...defaultProps} scrollDirection="horizontal" />);
            const list = gallery.getByTestId("gallery-test-list");
            const firstItem = gallery.getByTestId("gallery-test-list-item-11");

            expect(list.props.ItemSeparatorComponent).toBeUndefined();
            expect(firstItem.props.style).toEqual({ width: 750 });
        });

        it("does not constrain or separate fit-content horizontal items", () => {
            const gallery = render(
                <Gallery {...defaultProps} scrollDirection="horizontal" horizontalItemSizing="fitContent" />
            );
            const list = gallery.getByTestId("gallery-test-list");
            const firstItem = gallery.getByTestId("gallery-test-list-item-11");

            expect(list.props.ItemSeparatorComponent).toBeUndefined();
            expect(firstItem.props.style).toBeUndefined();
        });

        it("divides the available width between horizontal columns", () => {
            const gallery = render(
                <Gallery {...defaultProps} scrollDirection="horizontal" horizontalItemSizing="fillColumns" />
            );

            fireEvent(gallery.getByTestId("gallery-test"), "layout", {
                nativeEvent: { layout: { width: 750, height: 100, x: 0, y: 0 } }
            });

            expect(gallery.getByTestId("gallery-test-list-item-11").props.style).toEqual({ width: 375 });
            expect(gallery.getByTestId("gallery-test-list").props.ItemSeparatorComponent).toBeUndefined();
        });

        it("renders correctly with empty list and custom placeholder", () => {
            const gallery = render(
                <Gallery
                    {...defaultProps}
                    pullDownIsExecuting={false}
                    emptyPlaceholder={<Text>Empty list...</Text>}
                    hasMoreItems={false}
                    items={[]}
                />
            );
            expect(gallery).toMatchSnapshot();
            const emptyPlaceholder = gallery.getByText("Empty list...");
            expect(emptyPlaceholder).toBeDefined();
        });

        it("renders correctly with filter", () => {
            const gallery = render(<Gallery {...defaultProps} filters={<TextInput />} />);
            expect(gallery).toMatchSnapshot();
        });

        describe("rendering with load more button", () => {
            it("renders correctly", () => {
                const gallery = render(<Gallery {...defaultProps} pagination="buttons" />);
                expect(gallery).toMatchSnapshot();
            });

            it("renders correctly with custom paging button title", () => {
                const loadMoreButtonCaption: DynamicValue<string> = {
                    status: ValueStatus.Available,
                    value: "Show more"
                };
                const gallery = render(
                    <Gallery {...defaultProps} loadMoreButtonCaption={loadMoreButtonCaption} pagination="buttons" />
                );
                expect(gallery).toMatchSnapshot();

                const customPagingText = gallery.getByText("Show more");
                expect(customPagingText).toBeDefined();
            });

            it("it shouldn't render the paging button if hasn't more item", () => {
                const loadMoreButtonCaption: DynamicValue<string> = {
                    status: ValueStatus.Available,
                    value: "Load more"
                };
                const gallery = render(
                    <Gallery
                        {...defaultProps}
                        loadMoreButtonCaption={loadMoreButtonCaption}
                        hasMoreItems={false}
                        pagination="buttons"
                    />
                );
                expect(gallery).toMatchSnapshot();

                const loadMoreButtonText = gallery.queryByText("Load more");
                expect(loadMoreButtonText).toBeNull();
            });
        });
    });

    describe("events", () => {
        it("item on click action", () => {
            const onClick = jest.fn();
            const gallery = render(<Gallery {...defaultProps} itemRenderer={itemWrapperFunction({ onClick })} />);
            const galleryFirstItem = gallery.getByTestId("gallery-test-list-item-22");
            fireEvent.press(galleryFirstItem);
            expect(onClick).toHaveBeenCalledTimes(1);
        });

        it("triggers pull down action", async () => {
            const pullDown = jest.fn();
            const galleryComponent = render(
                <Gallery {...defaultProps} scrollDirection="vertical" pullDown={pullDown} pullDownIsExecuting />
            );
            const galleryFlatList = galleryComponent.getByTestId("gallery-test-list");
            expect(galleryFlatList).toBeDefined();

            const { refreshControl } = galleryFlatList.props;
            await act(async () => {
                refreshControl.props.onRefresh();
            });
            expect(pullDown).toHaveBeenCalledTimes(1);
        });

        it("triggers pull down action when list is empty", async () => {
            const pullDown = jest.fn();
            const galleryComponent = render(
                <Gallery
                    {...defaultProps}
                    scrollDirection="vertical"
                    items={[]}
                    hasMoreItems={false}
                    emptyPlaceholder={<Text>Empty list...</Text>}
                    pullDown={pullDown}
                    pullDownIsExecuting={false}
                />
            );
            const emptyPlaceholder = galleryComponent.getByTestId("gallery-test-empty-placeholder");
            expect(galleryComponent.getByText("Empty list...")).toBeDefined();

            const { refreshControl } = emptyPlaceholder.props;
            await act(async () => {
                refreshControl.props.onRefresh();
            });
            expect(pullDown).toHaveBeenCalledTimes(1);
        });

        it("triggers load more items events on end reached", () => {
            const gallery = render(<Gallery {...defaultProps} />);
            const galleryList = gallery.getByTestId("gallery-test-list");
            fireEvent(galleryList, "onEndReached");
            expect(defaultProps.loadMoreItems).toHaveBeenCalledTimes(1);
        });

        it("it shouldn't triggers the load more items event when item list empty", () => {
            const gallery = render(<Gallery {...defaultProps} items={[]} hasMoreItems={false} />);
            const galleryList = gallery.queryByTestId("gallery-test-list");
            expect(galleryList).toBeNull();
            expect(defaultProps.loadMoreItems).not.toHaveBeenCalled();
        });

        describe("with pagination button", () => {
            it("triggers load more items event on click load more items button", () => {
                const gallery = render(<Gallery {...defaultProps} pagination="buttons" />);
                const loadMoreItemsButton = gallery.getByTestId("gallery-test-pagination-button");
                fireEvent.press(loadMoreItemsButton);
                expect(defaultProps.loadMoreItems).toHaveBeenCalledTimes(1);
            });
        });
    });
});

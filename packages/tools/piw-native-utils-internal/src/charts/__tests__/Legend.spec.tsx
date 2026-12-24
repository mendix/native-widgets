import { render } from "@testing-library/react-native";

import { ChartLegend } from "../Legend";

describe("ChartLegend", () => {
    const style = {
        container: { flexDirection: "row" as const },
        item: { margin: 2 },
        indicator: { width: 10 },
        label: { fontSize: 11 }
    };

    it("shows the name of every named series, in order", () => {
        const { getAllByText } = render(
            <ChartLegend items={[{ name: "Revenue" }, { name: "Costs" }]} itemColors={["red", "blue"]} style={style} />
        );

        expect(getAllByText(/Revenue|Costs/).map(n => n.props.children)).toEqual(["Revenue", "Costs"]);
    });

    it("leaves out series without a name, and renders nothing when none has one", () => {
        const some = render(<ChartLegend items={[{}, { name: "B" }]} itemColors={["red", "blue"]} />);
        const none = render(<ChartLegend items={[{}, {}]} itemColors={["red", "blue"]} />);

        expect(some.queryByText("B")).toBeTruthy();
        expect(none.toJSON()).toBeNull();
    });

    it("colours each indicator with its own item colour, then the indicator style", () => {
        const { toJSON } = render(<ChartLegend items={[{ name: "A" }]} itemColors={["#123456"]} style={style} />);

        expect(JSON.stringify(toJSON())).toContain("#123456");
    });

    it("follows changes to the colours and the style, not only to the items", () => {
        const items = [{ name: "A" }];
        const view = render(<ChartLegend items={items} itemColors={["red"]} style={style} />);
        expect(JSON.stringify(view.toJSON())).toContain("red");

        // same `items` array on purpose: the legend must still notice the new colours and style
        view.rerender(
            <ChartLegend items={items} itemColors={["green"]} style={{ ...style, label: { fontSize: 20 } }} />
        );
        const json = JSON.stringify(view.toJSON());

        expect(json).toContain("green");
        expect(json).not.toContain("red");
        expect(json).toContain('"fontSize":20');
    });
});

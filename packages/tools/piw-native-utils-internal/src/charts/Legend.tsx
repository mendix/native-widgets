import { ReactElement, useMemo } from "react";
import { Text, TextStyle, View, ViewStyle } from "react-native";

export interface ChartLegendStyle {
    container?: ViewStyle;
    item?: ViewStyle;
    indicator?: ViewStyle;
    label?: TextStyle;
}

export interface ChartLegendItem {
    name?: string;
}

export interface ChartLegendProps {
    items: ChartLegendItem[];
    style?: ChartLegendStyle;
    /** One colour per item, in the same order. */
    itemColors: string[];
}

/** The legend of a chart: a coloured indicator and a name per series. Series without a name are left out. */
export function ChartLegend(props: ChartLegendProps): ReactElement | null {
    const { items, style, itemColors } = props;

    const legendItems = useMemo(
        () =>
            items
                .map((series, index) =>
                    series.name !== undefined ? (
                        <View key={index} style={style?.item}>
                            <View style={[{ backgroundColor: itemColors[index] }, style?.indicator]} />
                            <Text style={style?.label}>{series.name}</Text>
                        </View>
                    ) : null
                )
                .filter(Boolean),
        [items, itemColors, style]
    );

    return legendItems.length > 0 ? <View style={style?.container}>{legendItems}</View> : null;
}

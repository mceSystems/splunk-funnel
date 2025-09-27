export interface FunnelStep {
    /** The value that determines the bar width */
    value: number;
    /** The display text for the step */
    text: string;
    /** The color of the bar (CSS color string) */
    color: string;
    /** Hover text to display on mouse over (supports basic HTML if allowHtml is true) */
    hoverText?: string;
    /** Allow basic HTML in hover text (use with caution) */
    allowHtml?: boolean;
}

export interface FunnelChartProps {
    /** Array of funnel steps to display */
    steps: FunnelStep[];
    /** Vertical spacing between bars in pixels */
    spacing?: number;
    /** Maximum width of the widest bar in pixels */
    maxWidth?: number;
    /** Height of each bar in pixels */
    barHeight?: number;
    /** Whether to show step values on the bars */
    showValues?: boolean;
    /** Custom class name for styling */
    className?: string;
}

# MCE Funnel Chart - Custom Splunk Visualization

A professional funnel chart visualization for Splunk dashboards. This custom visualization displays conversion funnels with rectangular segments connected by trapezoid connectors, perfect for analyzing step-by-step processes and conversion rates.

## Features

- **Rectangular Segments with Trapezoid Connectors**: Clean rectangular funnel sections connected by tapered connectors
- **Dashboard Integration**: Embed directly in any Splunk dashboard
- **Interactive HTML Tooltips**: Rich HTML-enabled hover tooltips with formatting support
- **Dynamic Data Binding**: Automatically processes search results with flexible field mapping
- **Configurable Appearance**: Customizable dimensions, colors, connectors, and display options
- **Responsive Design**: Adapts to different dashboard panel sizes with minimum width enforcement
- **Accessibility**: ARIA-compliant with proper semantic markup
- **Self-Documenting**: Built-in help system accessible via help button

## Installation

1. Upload the `mce-funnel-1.0.64.spl` package to your Splunk instance
2. Restart Splunk when prompted
3. The visualization will be available as "MCE Funnel Chart" in dashboard editors

## Usage in Dashboards

### Basic Dashboard Panel

```xml
<viz type="mce_funnel_viz">
  <search>
    <query>
      | makeresults count=5
      | eval step_order=(_time % 5) + 1
      | eval value=case(
          step_order=1, 100,
          step_order=2, 75,
          step_order=3, 56,
          step_order=4, 24,
          step_order=5, 18
        )
      | eval title=tostring(value)
      | eval subtitle=case(
          step_order=1, "Visited Website",
          step_order=2, "Downloaded Trial", 
          step_order=3, "Contacted Support",
          step_order=4, "Subscribed",
          step_order=5, "Renewed"
        )
      | eval color=case(
          step_order=1, "#4ade80",
          step_order=2, "#3b82f6",
          step_order=3, "#1e40af", 
          step_order=4, "#7c3aed",
          step_order=5, "#f59e0b"
        )
      | sort step_order
      | fields value, title, subtitle, color
    </query>
  </search>
</viz>
```

### Configuration Options

All configuration is handled through Splunk dashboard options using the `display.visualizations.custom.mce_funnel_viz.*` namespace.

### Data Structure

The visualization expects data with the following structure:

```typescript
interface FunnelStep {
    /** Numeric value that determines segment width and proportionality */
    value: number;
    /** Main display text (typically the value with formatting) */
    title: string;
    /** Secondary descriptive text */
    subtitle: string;
    /** Optional hex color for the segment */
    color?: string;
    /** Optional hover tooltip content */
    hoverText?: string;
    /** Optional flag to enable HTML in hover tooltips */
    allowHtml?: boolean;
}
```

## Styling

The component uses Splunk's theme variables for consistent styling:

- Colors adapt to the current Splunk theme
- Proper contrast ratios for accessibility
- Consistent spacing and typography
- Smooth hover transitions and animations

## Self-Documentation Feature

The visualization includes a built-in help system accessible via a help button (?) in the top-right corner when no data is available. This provides:

- Interactive configuration examples
- Field requirements and descriptions
- Usage instructions
- Troubleshooting tips

## Best Practices

1. **Data Ordering**: Arrange steps in logical order (typically descending values for conversion funnels)
2. **Color Selection**: Use colors that progress logically (e.g., red to green for conversion steps)
3. **Meaningful Labels**: Keep text concise but descriptive
4. **Hover Content**: Use HTML in hover tooltips for rich formatting (set `allowHtml=true`)
5. **Value Formatting**: Format values appropriately in your search query
6. **Minimum Values**: Very small values (like 3%) automatically get minimum width for readability
7. **Text Overflow**: Text extends beyond segment boundaries when needed to remain readable

## Design Philosophy

This visualization uses **rectangular segments with trapezoid connectors** rather than traditional tapered funnels for several reasons:

- **Better readability**: Text remains horizontal and fully readable
- **Proportional accuracy**: Width directly represents value proportions
- **Visual clarity**: Clean separation between data and connectors
- **Responsive design**: Adapts better to different screen sizes

## Examples

### Recruitment Funnel Example
```spl
| makeresults count=5
| streamstats count as step_order
| eval value=case(step_order=1, 100, step_order=2, 100, step_order=3, 90, step_order=4, 30, step_order=5, 3)
| eval title=tostring(value) + "%"
| eval subtitle=case(step_order=1, "Applied", step_order=2, "Resume Qualified", step_order=3, "Initial Approach", step_order=4, "Interview", step_order=5, "Hired")
| eval color=case(step_order=1, "#e74c3c", step_order=2, "#f39c12", step_order=3, "#3498db", step_order=4, "#9b59b6", step_order=5, "#2ecc71")
| eval hoverText="<strong>" + subtitle + "</strong><br/>Conversion Rate: " + round((value/100)*100, 1) + "%"
| eval allowHtml=true
| sort step_order
| fields value, title, subtitle, color, hoverText, allowHtml
```

### Sales Pipeline Example
```spl
| makeresults count=4
| eval value=case(_iter=1, 1000, _iter=2, 750, _iter=3, 300, _iter=4, 120)
| eval title="$" + tostring(value)
| eval subtitle=case(_iter=1, "Leads", _iter=2, "Qualified", _iter=3, "Proposals", _iter=4, "Closed")
| eval color=case(_iter=1, "#3498db", _iter=2, "#9b59b6", _iter=3, "#f39c12", _iter=4, "#2ecc71")
| eval hoverText="<strong>" + subtitle + "</strong><br/>Value: $" + tostring(value) + "<br/>Conversion: " + round((value/1000)*100, 1) + "%"
| eval allowHtml=true
| fields value, title, subtitle, color, hoverText, allowHtml
```

## Integration with Splunk Classic Dashboards

This component is designed to work with Splunk Classic Dashboards only (Dashboard Studio does not support custom visualizations):

1. Add the visualization to your dashboard XML
2. Connect it to your Splunk search results  
3. Configure the visualization properties via dashboard options
4. The component automatically handles theming and responsive design

For more information about using custom visualizations in Classic Dashboards, refer to the Splunk documentation.

## Splunk Dashboard Configuration

When using this visualization in Splunk dashboards, you can configure the following options:

### Layout & Sizing
- `display.visualizations.custom.mce_funnel_viz.maxWidth` - Maximum width of the funnel container (default: 500)
- `display.visualizations.custom.mce_funnel_viz.barHeight` - Height of each funnel segment (default: 70)
- `display.visualizations.custom.mce_funnel_viz.showValues` - Show values in segments (default: true)

### Visual Styling
- `display.visualizations.custom.mce_funnel_viz.backgroundColor` - Background color of the funnel container (default: #2c3e50)
- `display.visualizations.custom.mce_funnel_viz.textColor` - Color of text in funnel segments (default: #ffffff)
- `display.visualizations.custom.mce_funnel_viz.fontFamily` - Font family for text (default: system fonts)

### Connector Styling
- `display.visualizations.custom.mce_funnel_viz.connectorHeight` - Height of trapezoid connectors between segments (default: 10)
- `display.visualizations.custom.mce_funnel_viz.connectorColor` - Color of the trapezoid connectors (default: #34495e)

### Data Fields
Your search query should return data with these fields:

**Required Fields:**
- `value` - Numeric value for each funnel step (determines segment width and proportionality)
- `title` - Main display text (usually the numeric value as string)
- `subtitle` - Secondary text (step description like "Applied", "Interview", etc.)

**Optional Fields:**
- `color` - Hex color code for the step (defaults to preset colors: #e74c3c, #f39c12, #3498db, #9b59b6, #2ecc71)
- `hoverText` - Content for tooltip on hover (supports HTML when allowHtml is true)
- `allowHtml` - Set to true to enable HTML rendering in hoverText (default: false)

**Field Name Aliases:**
The component accepts multiple field name variations:
- `value`: also accepts `count`, `total`
- `title`: also accepts `text`, `label`, `step`, `name`
- `subtitle`: also accepts `description`, `sublabel`
- `color`: also accepts `colour`
- `hoverText`: also accepts `tooltip`, `hover`

**Advanced Features:**
- **Minimum Width Enforcement**: Segments with very small values automatically get a minimum width of 60px for readability
- **Text Overflow Protection**: Text extends beyond segment boundaries when necessary to remain fully readable
- **Proportional Sizing**: Segment widths are calculated proportionally based on values relative to the maximum value

### Example Search Query (matching recruitment funnel data)
```spl
| makeresults count=5
| streamstats count as step_order
| eval value=case(
    step_order=1, 100,
    step_order=2, 100,
    step_order=3, 90,
    step_order=4, 30,
    step_order=5, 3
  )
| eval title=tostring(value) + "%"
| eval subtitle=case(
    step_order=1, "Applied",
    step_order=2, "Resume Qualified",
    step_order=3, "Initial Approach",
    step_order=4, "Interview",
    step_order=5, "Hired"
  )
| eval color=case(
    step_order=1, "#e74c3c",
    step_order=2, "#f39c12",
    step_order=3, "#3498db",
    step_order=4, "#9b59b6",
    step_order=5, "#2ecc71"
  )
| eval hoverText="<strong>" . subtitle . "</strong><br/>Count: " . tostring(value) . "<br/>Conversion Rate: " . round((value/100)*100, 1) . "%"
| eval allowHtml=true
| sort step_order
| fields value, title, subtitle, color, hoverText, allowHtml
```

### Simple Test Query
```spl
| makeresults count=3
| streamstats count as step_order
| eval value=case(step_order=1, 100, step_order=2, 60, step_order=3, 30)
| eval title=tostring(value)
| eval subtitle=case(step_order=1, "Applied", step_order=2, "Interviewed", step_order=3, "Hired")
| eval color=case(step_order=1, "#e74c3c", step_order=2, "#3498db", step_order=3, "#2ecc71")
| fields value, title, subtitle, color
```

### Example Configuration in Dashboard XML
```xml
<viz type="mce-splunk-funnel.mce_funnel_viz">
  <search>
    <query>
      | makeresults count=5
      | streamstats count as step_order
      | eval value=case(step_order=1, 100, step_order=2, 100, step_order=3, 90, step_order=4, 30, step_order=5, 3)
      | eval title=tostring(value) + "%"
      | eval subtitle=case(step_order=1, "Applied", step_order=2, "Resume Qualified", step_order=3, "Initial Approach", step_order=4, "Interview", step_order=5, "Hired")
      | eval color=case(step_order=1, "#e74c3c", step_order=2, "#f39c12", step_order=3, "#3498db", step_order=4, "#9b59b6", step_order=5, "#2ecc71")
      | sort step_order
      | fields value, title, subtitle, color
    </query>
  </search>
  <option name="display.visualizations.custom.mce_funnel_viz.backgroundColor">#2c3e50</option>
  <option name="display.visualizations.custom.mce_funnel_viz.textColor">#ffffff</option>
  <option name="display.visualizations.custom.mce_funnel_viz.maxWidth">600</option>
  <option name="display.visualizations.custom.mce_funnel_viz.barHeight">80</option>
  <option name="display.visualizations.custom.mce_funnel_viz.connectorColor">#34495e</option>
  <option name="display.visualizations.custom.mce_funnel_viz.connectorHeight">15</option>
</viz>
```

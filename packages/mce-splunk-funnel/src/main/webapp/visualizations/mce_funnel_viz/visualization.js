// MCE Funnel Visualization v1.0.64 - Cache Buster: 2025-09-27-19:15
define([
    'jquery',
    'underscore'
], function($, _) {

    // Minimal Backbone-compatible visualization base

    // Function to detect if we're in edit mode
    function detectEditMode() {
        try {
            // Method 1: Check URL for edit indicators
            const url = window.location.href;
            if (url.includes('/dj/') || url.includes('edit=true') || url.includes('mode=edit')) {
                return true;
            }
            
            // Method 2: Check for edit-specific DOM elements
            const editElements = document.querySelectorAll('.dashboard-edit-mode, .edit-mode, [data-edit-mode="true"]');
            if (editElements.length > 0) {
                return true;
            }
            
            // Method 3: Check body classes for edit mode indicators
            const bodyClasses = document.body.className;
            if (bodyClasses.includes('edit-mode') || bodyClasses.includes('dashboard-edit')) {
                return true;
            }
            
            // Method 4: Check for presence of edit toolbar or buttons
            const editToolbar = document.querySelector('.dashboard-toolbar, .edit-toolbar, .dashboard-edit-bar');
            if (editToolbar) {
                return true;
            }
            
            // Method 5: Check for Splunk's dashboard edit indicators
            const splunkEditElements = document.querySelectorAll('.dashboard-element-edit, .viz-edit-mode');
            if (splunkEditElements.length > 0) {
                return true;
            }
            
            // Default to false (view mode) if no edit indicators found
            return false;
        } catch (e) {
            console.log('Error detecting edit mode:', e);
            // Default to showing help button if detection fails
            return true;
        }
    }

    // Function to inherit dashboard theme properties
    function inheritDashboardTheme() {
        const theme = {
            backgroundColor: '#2c3e50',  // Default fallback
            textColor: '#ffffff',        // Default fallback
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        };

        try {
            // Method 1: Check dashboard container for theme classes
            const dashboardContainer = document.querySelector('.dashboard-body, .dashboard-content, .dashboard-main, body');
            if (dashboardContainer) {
                const computedStyle = window.getComputedStyle(dashboardContainer);
                
                // Extract background color
                const bgColor = computedStyle.backgroundColor;
                if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
                    theme.backgroundColor = bgColor;
                    console.log('📊 Inherited dashboard background color:', bgColor);
                }
                
                // Extract text color
                const textColor = computedStyle.color;
                if (textColor && textColor !== 'rgba(0, 0, 0, 0)') {
                    theme.textColor = textColor;
                    console.log('📊 Inherited dashboard text color:', textColor);
                }
                
                // Extract font family
                const fontFamily = computedStyle.fontFamily;
                if (fontFamily) {
                    theme.fontFamily = fontFamily;
                    console.log('📊 Inherited dashboard font family:', fontFamily);
                }
            }

            // Method 2: Check for Splunk theme classes
            const bodyClasses = document.body.className;
            if (bodyClasses.includes('splThemeLight') || bodyClasses.includes('light-theme')) {
                theme.backgroundColor = '#ffffff';
                theme.textColor = '#333333';
                console.log('📊 Detected light theme');
            } else if (bodyClasses.includes('splThemeDark') || bodyClasses.includes('dark-theme')) {
                theme.backgroundColor = '#1e1e1e';
                theme.textColor = '#ffffff';
                console.log('📊 Detected dark theme');
            }

            // Method 3: Check dashboard XML theme attribute
            const dashboardElement = document.querySelector('[data-theme], .dashboard[theme]');
            if (dashboardElement) {
                const themeAttr = dashboardElement.getAttribute('data-theme') || dashboardElement.getAttribute('theme');
                if (themeAttr === 'light') {
                    theme.backgroundColor = '#ffffff';
                    theme.textColor = '#333333';
                    console.log('📊 Dashboard XML theme: light');
                } else if (themeAttr === 'dark') {
                    theme.backgroundColor = '#1e1e1e';
                    theme.textColor = '#ffffff';
                    console.log('📊 Dashboard XML theme: dark');
                }
            }

            // Method 4: Check panel background for context
            const panelElement = document.querySelector('.panel-body, .dashboard-panel, .panel');
            if (panelElement) {
                const panelStyle = window.getComputedStyle(panelElement);
                const panelBg = panelStyle.backgroundColor;
                if (panelBg && panelBg !== 'rgba(0, 0, 0, 0)' && panelBg !== 'transparent') {
                    // Use the actual panel background color (don't darken for funnel)
                    theme.backgroundColor = panelBg;
                    console.log('📊 Inherited from panel background:', panelBg);
                }
            }

        } catch (e) {
            console.log('Error inheriting dashboard theme:', e.message);
        }

        console.log('📊 Final inherited theme:', theme);
        return theme;
    }

    // Helper function to adjust color brightness
    function adjustColorBrightness(color, percent) {
        try {
            // Convert color to RGB values
            const rgb = color.match(/\d+/g);
            if (!rgb || rgb.length < 3) return color;
            
            const r = Math.max(0, Math.min(255, parseInt(rgb[0]) + (parseInt(rgb[0]) * percent)));
            const g = Math.max(0, Math.min(255, parseInt(rgb[1]) + (parseInt(rgb[1]) * percent)));
            const b = Math.max(0, Math.min(255, parseInt(rgb[2]) + (parseInt(rgb[2]) * percent)));
            
            return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
        } catch (e) {
            return color;
        }
    }

    // Self-contained funnel chart implementation
    function createFunnelChart(container, data, config) {
        // Inherit dashboard theme first, then allow overrides
        const inheritedTheme = inheritDashboardTheme();
        
        const maxWidth = parseInt(config.maxWidth) || 500;
        const barHeight = parseInt(config.barHeight) || 70;
        const showValues = config.showValues !== 'false';
        // Use inherited theme as fallback, allow config overrides
        const backgroundColor = config.backgroundColor || inheritedTheme.backgroundColor;
        const textColor = config.textColor || inheritedTheme.textColor;
        const fontFamily = config.fontFamily || inheritedTheme.fontFamily;
        const connectorHeight = parseInt(config.connectorHeight) || 10;
        const connectorColor = config.connectorColor || '#34495e';

        if (!data || data.length === 0) {
            container.innerHTML = `
                <div class="no-data" style="background-color: ${backgroundColor}; color: ${textColor}; font-family: ${fontFamily};">
                    <h3>📊 MCE Funnel Chart - No Data</h3>
                    <div style="font-size: 12px; color: rgba(255,255,255,0.7); margin-bottom: 15px;">Version 1.0.59</div>
                    <div style="text-align: left; max-width: 600px; margin: 0 auto;">
                        <p><strong>Required Fields:</strong></p>
                        <ul>
                            <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">value</code> - Numeric value (determines segment width)</li>
                            <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">title</code> - Main display text (e.g., "120")</li>
                            <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">subtitle</code> - Secondary text (e.g., "Applied")</li>
                        </ul>
                        <p><strong>Optional Fields:</strong></p>
                        <ul>
                            <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">color</code> - Hex color (defaults to preset colors)</li>
                            <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">hoverText</code> - HTML tooltip content</li>
                            <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">allowHtml</code> - Enable HTML in tooltips (true/false)</li>
                        </ul>
                        <p><strong>Example Query:</strong></p>
                        <pre style="background: rgba(0,0,0,0.3); padding: 10px; border-radius: 4px; font-size: 12px; overflow-x: auto;">| makeresults count=3
| eval value=case(_time%3=0, 100, _time%3=1, 60, 1=1, 30)
| eval title=tostring(value)
| eval subtitle=case(_time%3=0, "Applied", _time%3=1, "Interviewed", 1=1, "Hired")
| eval color=case(_time%3=0, "#e74c3c", _time%3=1, "#3498db", 1=1, "#2ecc71")
| fields value, title, subtitle, color</pre>
                        <p><strong>💡 To customize colors/sizes:</strong> Edit dashboard → Source → Add options like:<br>
                        <code style="background: rgba(52, 152, 219, 0.2); color: #3498db; font-size: 11px;">&lt;option name="display.visualizations.custom.mce_funnel_viz.connectorColor"&gt;#e74c3c&lt;/option&gt;</code></p>
                    </div>
                </div>
            `;
            return;
        }

        // Helper function for default colors (matching your image)
        function getDefaultColor(index) {
            const defaultColors = [
                '#e74c3c', // Red (Applied)
                '#f39c12', // Orange (Resume Qualified)  
                '#3498db', // Blue (Initial Approach)
                '#9b59b6', // Purple (Interview)
                '#2ecc71', // Green (Hired)
                '#34495e', // Dark blue-gray
                '#e67e22', // Dark orange
                '#1abc9c'  // Teal
            ];
            return defaultColors[index % defaultColors.length];
        }

        // Create main container with background
        const funnelContainer = document.createElement('div');
        funnelContainer.className = 'funnel-container';
        funnelContainer.style.cssText = `
            background-color: ${backgroundColor};
            max-width: ${maxWidth}px;
            font-family: ${fontFamily};
            --funnel-bg-color: ${backgroundColor};
            --funnel-max-width: ${maxWidth}px;
            --connector-height: ${connectorHeight}px;
            --connector-color: ${connectorColor};
            position: relative;
            width: 100%;
            height: 100%;
        `;
        
        // Check if we're in edit mode - only show help button during edit
        const isEditMode = detectEditMode();
        console.log('🔧 Edit mode detected:', isEditMode);
        
        if (isEditMode) {
            // Add help button in top-right corner (only in edit mode)
            const helpButton = document.createElement('div');
            helpButton.className = 'funnel-help-button';
            helpButton.innerHTML = '❓';
            helpButton.title = 'Click for help and documentation';
            helpButton.style.cssText = `
                position: absolute;
                top: 10px;
                right: 10px;
                width: 24px;
                height: 24px;
                background: rgba(255,255,255,0.1);
                border: 1px solid rgba(255,255,255,0.3);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 12px;
                color: ${textColor};
                transition: all 0.2s ease;
                z-index: 100;
            `;
            
            helpButton.addEventListener('mouseenter', function() {
                this.style.background = 'rgba(255,255,255,0.2)';
                this.style.transform = 'scale(1.1)';
            });
            
            helpButton.addEventListener('mouseleave', function() {
                this.style.background = 'rgba(255,255,255,0.1)';
                this.style.transform = 'scale(1)';
            });
            
            helpButton.addEventListener('click', function() {
                showHelp(container, backgroundColor, textColor, fontFamily);
            });
            
            funnelContainer.appendChild(helpButton);
        }
        
        // Calculate proportional widths based on values
        const maxValue = Math.max(...data.map(d => d.value));
        const minWidthPercent = 5; // Much smaller minimum width for better proportionality
        const maxWidthPercent = 90; // Maximum width for largest segment
        
        console.log('Width calculation debug:');
        console.log('- maxValue:', maxValue);
        console.log('- minWidthPercent:', minWidthPercent);
        console.log('- maxWidthPercent:', maxWidthPercent);
        
        data.forEach((step, index) => {
            // Calculate proportional width based on value
            const valueRatio = step.value / maxValue;
            let widthPercent = minWidthPercent + (valueRatio * (maxWidthPercent - minWidthPercent));

            // Ensure minimum segment width for readability (60px minimum)
            const minSegmentWidth = 60; // pixels
            const calculatedWidth = widthPercent * maxWidth / 100;
            if (calculatedWidth < minSegmentWidth && step.value > 0) {
                widthPercent = (minSegmentWidth / maxWidth) * 100;
                console.log(`Step ${index}: Adjusted narrow segment from ${((minWidthPercent + (valueRatio * (maxWidthPercent - minWidthPercent))) * maxWidth / 100).toFixed(1)}px to ${minSegmentWidth}px for readability`);
            }

            console.log(`Step ${index}: value=${step.value}, ratio=${valueRatio.toFixed(3)}, width=${widthPercent.toFixed(1)}%`);

            // Create funnel segment (rectangular)
            const segment = document.createElement('div');
            segment.className = 'funnel-segment';
            segment.style.cssText = `
                background-color: ${step.color || getDefaultColor(index)};
                height: ${barHeight}px;
                width: ${widthPercent}%;
                color: ${textColor};
                font-family: ${fontFamily};
                margin: 0 auto;
                border-radius: 4px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                position: relative;
                cursor: pointer;
                pointer-events: auto;
                display: flex;
                align-items: center;
                justify-content: center;
            `;
            segment.setAttribute('data-index', index);
            
            // Create text content with proper title/subtitle structure
            const textDiv = document.createElement('div');
            textDiv.className = 'funnel-text';
            textDiv.style.color = textColor;

            // Use title as main text (should be the value), subtitle as secondary
            // Priority: title > value for main text, subtitle for secondary
            const mainText = step.title || step.value || step.text || `Step ${index + 1}`;
            const subText = step.subtitle || step.text || '';

            textDiv.innerHTML = `
                <div class="funnel-value">${mainText}</div>
                <div class="funnel-label">${subText}</div>
            `;

            console.log(`Segment ${index}: value=${step.value}, title="${step.title}", subtitle="${step.subtitle}", mainText="${mainText}", subText="${subText}"`);
            console.log(`Segment ${index} width: ${widthPercent}% (${widthPercent * maxWidth / 100}px), text width needed: ~${Math.max(mainText.length, subText.length) * 8}px`);

            segment.appendChild(textDiv);
            
            // Add tooltip (always add one for testing, use hoverText if available)
                const tooltip = document.createElement('div');
            tooltip.className = 'funnel-tooltip';
            tooltip.id = `tooltip-${index}`;
            
            // Use provided hoverText or create default
            const hoverContent = step.hoverText || `${step.title || step.value} - ${step.subtitle || 'Step ' + (index + 1)}`;

            // Handle HTML content properly
            console.log(`🖱️ Segment ${index} allowHtml: ${step.allowHtml}, hoverContent: "${hoverContent}"`);
            if (step.allowHtml && hoverContent) {
                tooltip.innerHTML = hoverContent;
                console.log(`🖱️ HTML tooltip for segment ${index}:`, hoverContent);
            } else {
                tooltip.textContent = hoverContent;
                console.log(`🖱️ Text tooltip for segment ${index}:`, hoverContent);
            }
            
            segment.appendChild(tooltip);
            
            // Add hover event listeners with better positioning
            segment.addEventListener('mouseenter', function(e) {
                console.log(`🖱️ HOVER ENTER: Segment ${index}: ${hoverContent}`);
                tooltip.classList.add('visible');
                tooltip.style.display = 'block';
                tooltip.style.position = 'absolute';
                tooltip.style.left = '50%';
                tooltip.style.transform = 'translateX(-50%)';
                tooltip.style.zIndex = '1000';
                
                // Smart positioning: check if this is the top segment or if there's enough space above
                const segmentRect = segment.getBoundingClientRect();
                const containerRect = container.getBoundingClientRect();
                const tooltipHeight = 60; // Estimated tooltip height
                const spaceAbove = segmentRect.top - containerRect.top;
                
                if (index === 0 || spaceAbove < tooltipHeight + 16) {
                    // Position below for top segment or when insufficient space above
                    tooltip.style.top = '100%';
                    tooltip.style.bottom = 'auto';
                    tooltip.style.marginTop = '8px';
                    tooltip.style.marginBottom = '0';
                    tooltip.classList.add('tooltip-below'); // Add class for upward arrow
                    console.log(`🖱️ Positioning tooltip BELOW segment ${index} (spaceAbove: ${spaceAbove}px)`);
                } else {
                    // Position above for other segments
                    tooltip.style.bottom = '100%';
                    tooltip.style.top = 'auto';
                    tooltip.style.marginBottom = '8px';
                    tooltip.style.marginTop = '0';
                    tooltip.classList.remove('tooltip-below'); // Remove class for downward arrow
                    console.log(`🖱️ Positioning tooltip ABOVE segment ${index} (spaceAbove: ${spaceAbove}px)`);
                }
            });
            
            segment.addEventListener('mouseleave', function(e) {
                console.log(`🖱️ HOVER LEAVE: Segment ${index}`);
                tooltip.classList.remove('visible');
                tooltip.style.display = 'none';
            });
            
            // Ensure tooltip stays visible when hovering over it
            tooltip.addEventListener('mouseenter', function(e) {
                tooltip.classList.add('visible');
            });
            
            tooltip.addEventListener('mouseleave', function(e) {
                tooltip.classList.remove('visible');
            });
            
            funnelContainer.appendChild(segment);
            
            // Add trapezoid connector between segments (except after the last one)
            if (index < data.length - 1) {
                const connector = document.createElement('div');
                connector.className = 'funnel-connector';
                connector.style.cssText = `
                    height: ${connectorHeight}px;
                    background: ${connectorColor};
                    margin: 2px auto;
                    width: 60%;
                    clip-path: polygon(20% 0%, 80% 0%, 70% 100%, 30% 100%);
                `;
                funnelContainer.appendChild(connector);
            }
        });
        
        // Clear container completely first
        container.innerHTML = '';
        
        // Add data validation warnings if needed
        const warnings = validateData(data);
        if (warnings.length > 0) {
            const warningDiv = document.createElement('div');
            warningDiv.style.cssText = `
                background: rgba(243, 156, 18, 0.1);
                border: 1px solid #f39c12;
                color: #f39c12;
                padding: 10px;
                margin-bottom: 10px;
                    border-radius: 4px;
                    font-size: 12px;
                font-family: ${fontFamily};
            `;
            warningDiv.innerHTML = `
                <strong>⚠️ Data Quality Warnings:</strong>
                <ul style="margin: 5px 0; padding-left: 20px;">
                    ${warnings.map(w => `<li>${w}</li>`).join('')}
                </ul>
            `;
            container.appendChild(warningDiv);
        }
        
        // Add new funnel
        container.appendChild(funnelContainer);
        
        // Helper function to validate data quality
        function validateData(data) {
            const warnings = [];
            
            data.forEach((step, index) => {
                if (!step.value || step.value <= 0) {
                    warnings.push(`Step ${index + 1}: Missing or invalid 'value' field`);
                }
                if (!step.text && !step.subtitle) {
                    warnings.push(`Step ${index + 1}: Missing 'title' or 'subtitle' field`);
                }
                if (step.color && !step.color.match(/^#[0-9A-Fa-f]{6}$/)) {
                    warnings.push(`Step ${index + 1}: Invalid color format '${step.color}' (use hex format like #ff0000)`);
                }
            });
            
            // Check for decreasing values (typical funnel pattern) - only if values are meaningful numbers
            if (data.length > 1) {
                const hasDecreasingPattern = data.every((step, i) => {
                    if (i === 0) return true;
                    return step.value <= data[i-1].value;
                });
                
                // Only warn if values are significantly increasing and seem like real funnel data
                if (!hasDecreasingPattern && data[0].value > 10) {
                    const increasingSteps = [];
                    for (let i = 1; i < data.length; i++) {
                        if (data[i].value > data[i-1].value) {
                            increasingSteps.push(`Step ${i + 1}: ${data[i].value} > ${data[i-1].value}`);
                        }
                    }
                    if (increasingSteps.length > 0) {
                        warnings.push(`Unusual funnel pattern - values increasing: ${increasingSteps.join(', ')}`);
                    }
                }
            }
            
            return warnings;
        }
        
        // Helper function to show interactive help
        function showHelp(container, backgroundColor, textColor, fontFamily) {
            const helpOverlay = document.createElement('div');
            helpOverlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.8);
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: ${fontFamily};
            `;
            
            const helpContent = document.createElement('div');
            helpContent.style.cssText = `
                background: ${backgroundColor};
                color: ${textColor};
                padding: 30px;
                border-radius: 8px;
                max-width: 700px;
                max-height: 80vh;
                overflow-y: auto;
                position: relative;
                border: 1px solid rgba(255,255,255,0.2);
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            `;
            
            helpContent.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <div>
                        <h2 style="margin: 0; color: ${textColor};">📊 MCE Funnel Chart Help</h2>
                        <div style="font-size: 12px; color: rgba(255,255,255,0.7); margin-top: 4px;">Version 1.0.64</div>
                    </div>
                    <button id="closeHelp" style="background: none; border: 1px solid rgba(255,255,255,0.3); color: ${textColor}; padding: 5px 10px; border-radius: 4px; cursor: pointer;">✕ Close</button>
                </div>
                
                <div style="text-align: left;">
                    <h3>Required Fields</h3>
                    <ul>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">value</code> - Numeric value (determines segment width)</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">title</code> - Main display text (e.g., "120")</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">subtitle</code> - Secondary text (e.g., "Applied")</li>
                    </ul>
                    
                    <h3>Optional Fields</h3>
                    <ul>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">color</code> - Hex color code (e.g., "#e74c3c")</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">hoverText</code> - HTML tooltip content</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">allowHtml</code> - Enable HTML in tooltips (true/false)</li>
                    </ul>
                    
                    <h3>Example Search Query</h3>
                    <pre style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 4px; font-size: 12px; overflow-x: auto; white-space: pre-wrap;">| makeresults count=5
| eval step_order=(_time % 5) + 1
| eval value=case(
    step_order=1, 120,
    step_order=2, 63, 
    step_order=3, 38,
    step_order=4, 24,
    step_order=5, 8
  )
| eval title=tostring(value)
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
| sort step_order
| fields value, title, subtitle, color</pre>
                    
                    <h3>Configuration Options</h3>
                    <ul>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">backgroundColor</code> - Container background color (e.g., "#2c3e50")</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">textColor</code> - Text color for all segments (e.g., "#ffffff")</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">fontFamily</code> - Font family for text</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">maxWidth</code> - Maximum funnel width in pixels (e.g., 600)</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">barHeight</code> - Height of each segment in pixels (e.g., 80)</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">connectorHeight</code> - Height of trapezoid connectors in pixels (e.g., 15)</li>
                        <li><code style="background: rgba(52, 152, 219, 0.2); color: #3498db;">connectorColor</code> - Color of trapezoid connectors (e.g., "#e74c3c")</li>
                    </ul>
                    
                    <h3>🔧 How to Configure in Classic Dashboard</h3>
                    <div style="background: rgba(46, 204, 113, 0.1); border-left: 4px solid #2ecc71; padding: 15px; border-radius: 4px; margin: 15px 0;">
                        <p><strong>Method 1: Dashboard Source Editor (Recommended)</strong></p>
                        <ol style="margin: 10px 0; padding-left: 20px; line-height: 1.6;">
                            <li>In your dashboard, click <strong>"Edit"</strong> → <strong>"Source"</strong></li>
                            <li>Find your visualization panel and add options:</li>
                        </ol>
                        <pre style="background: rgba(0,0,0,0.3); padding: 10px; border-radius: 4px; font-size: 11px; overflow-x: auto; margin: 10px 0;">&lt;viz type="mce_funnel_viz"&gt;
  &lt;search&gt;
    &lt;query&gt;| your search query here&lt;/query&gt;
  &lt;/search&gt;
  &lt;option name="display.visualizations.custom.mce_funnel_viz.connectorColor"&gt;#e74c3c&lt;/option&gt;
  &lt;option name="display.visualizations.custom.mce_funnel_viz.connectorHeight"&gt;15&lt;/option&gt;
  &lt;option name="display.visualizations.custom.mce_funnel_viz.backgroundColor"&gt;#2c3e50&lt;/option&gt;
  &lt;option name="display.visualizations.custom.mce_funnel_viz.textColor"&gt;#ffffff&lt;/option&gt;
  &lt;option name="display.visualizations.custom.mce_funnel_viz.maxWidth"&gt;600&lt;/option&gt;
  &lt;option name="display.visualizations.custom.mce_funnel_viz.barHeight"&gt;80&lt;/option&gt;
&lt;/viz&gt;</pre>
                        <p><strong>Method 2: Format Menu</strong><br>
                        Click <strong>"Format"</strong> → <strong>"General"</strong> (limited options available)</p>
                    </div>
                    
                    <p style="margin-top: 20px; padding: 10px; background: rgba(52, 152, 219, 0.1); border-left: 4px solid #3498db; border-radius: 4px;">
                        <strong>💡 Tip:</strong> Funnel segments are automatically sized proportional to their values. Hover over segments to see tooltips if configured.
                    </p>
                </div>
            `;
            
            helpOverlay.appendChild(helpContent);
            document.body.appendChild(helpOverlay);
            
            // Close help when clicking close button or outside
            helpContent.querySelector('#closeHelp').addEventListener('click', function() {
                document.body.removeChild(helpOverlay);
            });
            
            helpOverlay.addEventListener('click', function(e) {
                if (e.target === helpOverlay) {
                    document.body.removeChild(helpOverlay);
                }
            });
        }
    }

    function FunnelVisualization(element, appName, vizName, options) {
        // Splunk calls: new FunnelVisualization(domElement, 'mce-funnel', 'mce_funnel_viz', [options])
        console.log('FunnelVisualization constructor called with args:', arguments);
        
        // First argument is the DOM element directly
        this.el = element;
        this.$el = $(this.el);
        
        // Fourth argument contains the options array
        this.options = (options && options[0]) || {};

        console.log('Resolved element:', this.el);
        console.log('Resolved options:', this.options);
        console.log('Options 4th argument:', options);

        // Store the raw options for later access
        this._rawOptions = options;
        
        // Backbone-compatible event system
        this._events = {};
        
        // Required Splunk visualization methods
        this.initialize.apply(this, arguments);
    }

    FunnelVisualization.prototype = {
        // Backbone-compatible methods
        listenTo: function() { return this; },
        stopListening: function() { return this; },
        trigger: function() { return this; },
        on: function() { return this; },
        off: function() { return this; },
        
        // Splunk Visualization API methods
        setCurrentData: function(data) { 
            this._currentData = data;
            return this; 
        },
        getCurrentData: function() { 
            return this._currentData; 
        },
        setCurrentConfig: function(config) { 
            this._currentConfig = config;
            return this; 
        },
        getCurrentConfig: function() { 
            return this._currentConfig; 
        },
        invalidateUpdateView: function() { 
            return this; 
        },
        combineData: function(data) {
            // Default: just return the data as-is
            return data;
        },
        setupView: function() {
            // Basic setup - element should already be set in constructor
            console.log('setupView called, current this.el:', this.el);
            console.log('setupView options:', this.options);
            
            // Element should already be properly set, but just in case
            if (this.el && !this.$el) {
                this.$el = $(this.el);
            }
            
            return this;
        },
        reflow: function() {
            // Basic reflow - trigger a re-render if we have data
            if (this._currentData && this._currentConfig) {
                this.updateView(this._currentData, this._currentConfig);
            }
            return this;
        },
        
        remove: function() {
            // Clean up method for Splunk framework
            this.stopListening();
            if (this.el) {
                this.el.innerHTML = '';
            }
            return this;
        },
        
        initialize: function() {
            // Custom initialization
            console.log('🚀 FunnelVisualization initialized - VERSION 1.0.64 - CACHE BUSTER');
            console.log('📊 Visualization registered as: mce_funnel_viz');
            console.log('🔄 Build timestamp:', new Date().toISOString());
            
            // Store raw options for debugging
            this._rawOptions = arguments;
            console.log('🔍 Initialize arguments:', arguments);
            console.log('🔍 Arguments length:', arguments.length);
            
            // Log all arguments in detail
            for (let i = 0; i < arguments.length; i++) {
                console.log(`🔍 Argument ${i}:`, arguments[i]);
                if (arguments[i] && typeof arguments[i] === 'object') {
                    console.log(`🔍 Argument ${i} keys:`, Object.keys(arguments[i]));
                    
                    // Look for any keys that might contain our configuration
                    const keys = Object.keys(arguments[i]);
                    for (const key of keys) {
                        if (key.includes('display') || key.includes('custom') || key.includes('mce') || key.includes('connector') || key.includes('background')) {
                            console.log(`🎯 Potential config key found in arg ${i}: ${key} = ${arguments[i][key]}`);
                        }
                    }
                }
            }
            
            // Also check this.options if it exists at initialization
            if (this.options) {
                console.log('🔍 this.options at initialization:', this.options);
                if (typeof this.options === 'object') {
                    console.log('🔍 this.options keys:', Object.keys(this.options));
                }
                if (typeof this.options.get === 'function') {
                    console.log('🔍 this.options.get is available');
                    try {
                        const testValue = this.options.get('display.visualizations.custom.mce_funnel_viz.connectorColor');
                        console.log('🔍 Test get connectorColor:', testValue);
                    } catch (e) {
                        console.log('🔍 Error testing options.get:', e);
                    }
                }
            }
        },

        getInitialDataParams: function() {
            const params = {
                outputMode: 'json',
                count: 10000
            };
            console.log('🔧 getInitialDataParams returning:', params);
            return params;
        },

        getDataParams: function() {
            const params = {
                outputMode: 'json',
                count: 10000
            };
            console.log('🔧 getDataParams returning:', params);
            return params;
        },

        formatData: function(data, config) {
            console.log('formatData called with data:', data);
            console.log('formatData called with config:', config);
            
            // Deep inspection of data structure
            if (data) {
                console.log('Data keys:', Object.keys(data));
                if (data.primary) {
                    console.log('data.primary keys:', Object.keys(data.primary));
                    console.log('data.primary.rows length:', data.primary.rows ? data.primary.rows.length : 'undefined');
                    console.log('data.primary.fields length:', data.primary.fields ? data.primary.fields.length : 'undefined');
                    if (data.primary.rows && data.primary.rows.length > 0) {
                        console.log('First row sample:', data.primary.rows[0]);
                    }
                    if (data.primary.fields && data.primary.fields.length > 0) {
                        console.log('Fields sample:', data.primary.fields);
                    }
                }
                
                // Check other possible data locations
                ['results', 'data', 'columns', 'meta', 'fields', 'rows'].forEach(function(key) {
                    if (data[key]) {
                        console.log('Found data.' + key + ':', data[key]);
                    }
                });
            }
            
            try {
                // Handle various Splunk data structures
                let actualData = data;
                let fields = [];
                let rows = [];
                
                // Case 1: Standard Splunk format with primary
                if (data && data.primary && (data.primary.rows || data.primary.results)) {
                    console.log('Found nested data structure, using data.primary');
                    actualData = data.primary;
                    fields = actualData.fields || [];
                    rows = actualData.rows || actualData.results || [];
                    console.log('Using data.primary.results with', rows.length, 'rows');
                    if (rows.length > 0) {
                        console.log('First row sample:', rows[0]);
                        console.log('Row type:', typeof rows[0]);
                    }
                }
                // Case 2: Direct data format
                else if (data && data.rows) {
                    console.log('Found direct data.rows format');
                    fields = data.fields || [];
                    rows = data.rows || [];
                }
                // Case 3: Results array format
                else if (data && data.results && Array.isArray(data.results)) {
                    console.log('Found data.results format');
                    rows = data.results;
                    // Try to infer fields from first result object
                    if (rows.length > 0 && typeof rows[0] === 'object') {
                        fields = Object.keys(rows[0]).map(function(key) {
                            return { name: key };
                        });
                        // Convert object rows to array rows
                        rows = rows.map(function(row) {
                            return fields.map(function(field) {
                                return row[field.name];
                            });
                        });
                    }
                }
                // Case 4: Array of objects (direct JSON)
                else if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
                    console.log('Found array of objects format');
                    rows = data;
                    // Infer fields from first object
                    fields = Object.keys(data[0]).map(function(key) {
                        return { name: key };
                    });
                    // Convert object rows to array rows
                    rows = data.map(function(row) {
                        return fields.map(function(field) {
                            return row[field.name];
                        });
                    });
                }
                // Case 5: Empty array
                else if (Array.isArray(data) && data.length === 0) {
                    console.log('Received empty array, no data to process');
                        return [];
                    }
                
                if (!rows || rows.length === 0) {
                    console.log('No data rows found after trying all formats');
                    console.log('Final actualData structure:', actualData);
                    return [];
                }

                console.log('Data has', rows.length, 'rows');
                console.log('Fields:', fields);

                const steps = rows.map(function(row, index) {
                    console.log('Processing row', index, ':', row);
                    const step = {};

                    // Handle different data formats
                    if (typeof row === 'object' && !Array.isArray(row)) {
                        // Direct object format: {value: '75', title: '75', subtitle: 'Downloaded Trial', ...}
                        console.log('Processing as object format');
                        step.value = parseFloat(row.value || row.count || row.total) || 0;
                        step.title = String(row.title || row.text || row.label || row.name || '');
                        step.subtitle = String(row.subtitle || row.description || row.sublabel || '');
                        step.color = String(row.color || this.getDefaultColor(index));
                        step.hoverText = String(row.hoverText || row.tooltip || row.hover || '');
                        step.allowHtml = Boolean(row.allowHtml || row.html);
                    } else if (Array.isArray(row)) {
                        // Array format: [value, title, subtitle, color, ...]
                        console.log('Processing as array format');
                    fields.forEach(function(field, fieldIndex) {
                        const fieldName = field.name.toLowerCase();
                        const value = row[fieldIndex];
                        console.log(`Field ${fieldName} (${fieldIndex}):`, value);

                        switch(fieldName) {
                            case 'value':
                            case 'count':
                            case 'total':
                                step.value = parseFloat(value) || 0;
                                break;
                            case 'text':
                            case 'label':
                            case 'step':
                            case 'name':
                                case 'title':
                                    step.title = String(value || '');
                                    break;
                                case 'subtitle':
                                case 'description':
                                case 'sublabel':
                                    step.subtitle = String(value || '');
                                break;
                            case 'color':
                                step.color = String(value || this.getDefaultColor(index));
                                break;
                            case 'hovertext':
                            case 'tooltip':
                                case 'hover':
                                step.hoverText = String(value || '');
                                break;
                            case 'allowhtml':
                            case 'html':
                                step.allowHtml = Boolean(value);
                                break;
                        }
                    }.bind(this));
                    }

                    // Auto-detect HTML in hoverText if allowHtml is not explicitly set
                    if (step.hoverText && !step.allowHtml && step.hoverText.match(/<[^>]+>/)) {
                        step.allowHtml = true;
                        console.log(`Auto-detected HTML in hoverText for step ${index}, setting allowHtml=true`);
                    }

                    // Set defaults only if truly missing
                    if (!step.value && step.value !== 0) step.value = index + 1;
                    if (!step.title && !step.subtitle) step.title = `Step ${index + 1}`;
                    if (!step.color) step.color = this.getDefaultColor(index);

                    console.log(`After processing step ${index}:`, step);
                    return step;
                }.bind(this));

                console.log('formatData returning', steps.length, 'steps:', steps);
                return steps;
            } catch (error) {
                console.error('Error in formatData:', error);
                throw error;
            }
        },

        getDefaultColor: function(index) {
            const colors = [
                '#4ade80', '#3b82f6', '#1e40af', 
                '#7c3aed', '#f59e0b', '#ef4444',
                '#06b6d4', '#8b5cf6', '#f97316'
            ];
            return colors[index % colors.length];
        },

        updateView: function(data, config) {
            console.log('=== updateView called ===');
            console.log('updateView data type:', typeof data);
            console.log('updateView data:', data);
            console.log('updateView config:', config);

            // Debug: Check if options are passed via different method
            console.log('this.options before updateView:', this.options);
            if (this.options && this.options.options) {
                console.log('this.options.options:', this.options.options);
                console.log('this.options.options keys:', Object.keys(this.options.options));
            }

            // Check if options are in this.options.options.display
            if (this.options && this.options.options && this.options.options.display) {
                console.log('this.options.options.display:', this.options.options.display);
            }

            // Check if config is available via this.options.get()
            if (this.options && typeof this.options.get === 'function') {
                console.log('Trying this.options.get() method...');
                try {
                    const optConnectorColor = this.options.get('display.visualizations.custom.mce_funnel_viz.connectorColor');
                    const optConnectorHeight = this.options.get('display.visualizations.custom.mce_funnel_viz.connectorHeight');
                    console.log('this.options.get connectorColor:', optConnectorColor);
                    console.log('this.options.get connectorHeight:', optConnectorHeight);
                    
                    // Try alternative namespaces
                    const altConnectorColor = this.options.get('connectorColor');
                    const altConnectorHeight = this.options.get('connectorHeight');
                    console.log('this.options.get (direct) connectorColor:', altConnectorColor);
                    console.log('this.options.get (direct) connectorHeight:', altConnectorHeight);
                } catch (e) {
                    console.log('Error with this.options.get():', e);
                }
            }
            
            // Log search-related config
            const searchConfig = Object.keys(config).filter(key => key.includes('search') || key.includes('query'));
            if (searchConfig.length > 0) {
                console.log('Search-related config:', searchConfig.map(key => key + ': ' + config[key]));
            }
            
            // Check if this is the initial call with no data
            if (Array.isArray(data) && data.length === 0) {
                console.warn('⚠️ DEBUGGING: Received empty array. This usually means:');
                console.warn('1. Search query is not executing');
                console.warn('2. Search query returns no results');
                console.warn('3. Data is not being passed from Splunk correctly');
                console.warn('4. Try running the search query directly in Splunk Search app first');
                
                // Show a helpful message to the user
                if (this.el) {
                    this.el.innerHTML = `
                        <div style="padding: 20px; text-align: center; border: 2px dashed #ccc; background: #f9f9f9;">
                            <h3 style="color: #666; margin-bottom: 10px;">🔍 No Data Received</h3>
                            <div style="font-size: 12px; color: #999; margin-bottom: 10px;">Version 1.0.59</div>
                            <p style="color: #666; margin-bottom: 15px;">The visualization is not receiving data from your search.</p>
                            <div style="background: #fff; padding: 15px; border-radius: 5px; text-align: left; margin: 10px 0;">
                                <strong>Debugging Steps:</strong>
                                <ol style="margin: 10px 0; padding-left: 20px;">
                                    <li>Test your search query directly in Splunk's Search app</li>
                                    <li>Ensure the search returns data with fields: <code>value</code>, <code>text</code>, <code>color</code></li>
                                    <li>Check browser console for errors</li>
                                    <li>Verify the app is properly installed and Splunk was restarted</li>
                                </ol>
                            </div>
                            <p style="font-size: 12px; color: #999;">Check browser console for detailed logs</p>
                        </div>
                    `;
                }
                return this;
            }
            
            try {
                // Store current data and config
                this.setCurrentData(data);
                this.setCurrentConfig(config);
                
                // Ensure we have an element to render to
                if (!this.el) {
                    console.error('FunnelVisualization: No element available for rendering');
                    return this;
                }
                
                const steps = this.formatData(data, config);
                console.log('formatData returned steps:', steps);
                
                // Debug: Log all config keys to see what's available
                console.log('All config keys:', Object.keys(config));
                console.log('Full config object:', config);

                // Also check this.options for configuration
                console.log('Checking this.options for config:', this.options);
                console.log('this.options keys:', this.options ? Object.keys(this.options) : 'null');
                if (this.options && typeof this.options.toJSON === 'function') {
                    const optionsData = this.options.toJSON();
                    console.log('this.options.toJSON() contains:', optionsData);
                    console.log('this.options.toJSON() keys:', Object.keys(optionsData));
                }

                // Debug: Check if options has display property
                if (this.options && this.options.display) {
                    console.log('this.options.display exists:', this.options.display);
                    console.log('this.options.display keys:', Object.keys(this.options.display));
                    if (this.options.display.visualizations) {
                        console.log('this.options.display.visualizations exists:', this.options.display.visualizations);
                        console.log('this.options.display.visualizations keys:', Object.keys(this.options.display.visualizations));
                        if (this.options.display.visualizations.custom) {
                            console.log('this.options.display.visualizations.custom exists:', this.options.display.visualizations.custom);
                            console.log('this.options.display.visualizations.custom keys:', Object.keys(this.options.display.visualizations.custom));
                        }
                    }
                }

                // Debug: Check for visualization-specific options
                console.log('Looking for viz options in config...');
                console.log('- display.visualizations.custom.mce_funnel_viz.connectorColor:', config['display.visualizations.custom.mce_funnel_viz.connectorColor']);
                console.log('- display.visualizations.custom.mce_funnel_viz.connectorHeight:', config['display.visualizations.custom.mce_funnel_viz.connectorHeight']);
                console.log('- display.visualizations.custom.mce-splunk-funnel.mce_funnel_viz.connectorColor:', config['display.visualizations.custom.mce-splunk-funnel.mce_funnel_viz.connectorColor']);
                console.log('- display.visualizations.custom.mce-splunk-funnel.mce_funnel_viz.connectorHeight:', config['display.visualizations.custom.mce-splunk-funnel.mce_funnel_viz.connectorHeight']);
                console.log('- Checking options object for connectorColor:', this.options && this.options.connectorColor);
                console.log('- Checking options object for connectorHeight:', this.options && this.options.connectorHeight);
                
                // NEW: Test the exact format from Splunk documentation (without display.visualizations.custom prefix)
                console.log('🔍 TESTING DOCUMENTATION FORMAT (app.viz.property):');
                console.log('- mce-splunk-funnel.mce_funnel_viz.connectorColor:', config['mce-splunk-funnel.mce_funnel_viz.connectorColor']);
                console.log('- mce-splunk-funnel.mce_funnel_viz.connectorHeight:', config['mce-splunk-funnel.mce_funnel_viz.connectorHeight']);

                // Try to get options from this.options.options
                if (this.options && this.options.options) {
                    console.log('Checking this.options.options for connectorColor:', this.options.options.connectorColor);
                    console.log('Checking this.options.options for connectorHeight:', this.options.options.connectorHeight);
                    console.log('Checking this.options.options for display.visualizations.custom:', this.options.options['display.visualizations.custom']);

                    // Try to access the options from the nested structure
                    if (this.options.options.display && this.options.options.display.visualizations && this.options.options.display.visualizations.custom) {
                        console.log('Found display.visualizations.custom in this.options.options');
                        console.log('display.visualizations.custom keys:', Object.keys(this.options.options.display.visualizations.custom));
                    }
                }

                // Try accessing options from the constructor argument (4th parameter)
                const constructorArgs = arguments;
                if (constructorArgs && constructorArgs[3] && constructorArgs[3][0]) {
                    const vizOptions = constructorArgs[3][0];
                    console.log('Constructor 4th argument (options):', vizOptions);
                    console.log('Constructor options keys:', Object.keys(vizOptions));

                    // Check if options are nested deeper
                    if (vizOptions.display && vizOptions.display.visualizations && vizOptions.display.visualizations.custom) {
                        console.log('Found display.visualizations.custom in constructor options');
                        console.log('display.visualizations.custom keys:', Object.keys(vizOptions.display.visualizations.custom));
                    }
                }

                // Get configuration values with multiple fallback methods
                const getConfigValue = (key, defaultValue) => {
                    const ns = this.getPropertyNamespaceInfo().propertyNamespace;
                    const namespacedKey = ns + key;

                    // Method 1: Try the standard namespaced key
                    if (Object.prototype.hasOwnProperty.call(config, namespacedKey) && config[namespacedKey] !== undefined) {
                        console.log(`✅ Found config ${key} via namespaced key: ${namespacedKey} = ${config[namespacedKey]}`);
                        return config[namespacedKey];
                    }

                    // Method 2: Try direct key
                    if (Object.prototype.hasOwnProperty.call(config, key) && config[key] !== undefined) {
                        console.log(`✅ Found config ${key} via direct key: ${key} = ${config[key]}`);
                        return config[key];
                    }

                    // Method 3: Try this.options.get() with namespaced key
                    if (this.options && typeof this.options.get === 'function') {
                        try {
                            const namespacedValue = this.options.get(namespacedKey);
                            if (namespacedValue !== undefined) {
                                console.log(`✅ Found config ${key} via this.options.get(${namespacedKey}): ${namespacedValue}`);
                                return namespacedValue;
                            }
                            
                            const optionValue = this.options.get(key);
                            if (optionValue !== undefined) {
                                console.log(`✅ Found config ${key} via this.options.get(${key}): ${optionValue}`);
                                return optionValue;
                            }
                        } catch (e) {
                            console.log(`Error accessing this.options.get(${key}):`, e.message);
                        }
                    }

                    // Method 4: Try with different namespace variations in config
                    const alternativeKeys = [
                        `display.visualizations.custom.${key}`,
                        `mce_funnel_viz.${key}`,
                        `mce-splunk-funnel.mce_funnel_viz.${key}`,
                        `${key}`
                    ];

                    for (const altKey of alternativeKeys) {
                        if (Object.prototype.hasOwnProperty.call(config, altKey) && config[altKey] !== undefined) {
                            console.log(`✅ Found config ${key} via alternative key: ${altKey} = ${config[altKey]}`);
                            return config[altKey];
                        }
                    }

                    // Method 5: Try alternative keys with this.options.get()
                    if (this.options && typeof this.options.get === 'function') {
                        for (const altKey of alternativeKeys) {
                            try {
                                const altValue = this.options.get(altKey);
                                if (altValue !== undefined) {
                                    console.log(`✅ Found config ${key} via this.options.get(${altKey}): ${altValue}`);
                                    return altValue;
                                }
                            } catch (e) {
                                // Continue to next key
                            }
                        }
                    }

                    // Method 5.5: Try accessing through DOM data attributes and element inspection
                    try {
                        console.log(`🔍 Checking DOM and element data attributes for ${key}`);
                        
                        // Check if the visualization element has data attributes
                        if (this.el && this.el.dataset) {
                            console.log(`🔍 Element dataset keys:`, Object.keys(this.el.dataset));
                            for (const [dataKey, dataValue] of Object.entries(this.el.dataset)) {
                                console.log(`🔍 Dataset ${dataKey}: ${dataValue}`);
                                if (dataKey.includes(key) || dataKey.includes('config') || dataKey.includes('option')) {
                                    console.log(`✅ Found potential config ${key} in dataset.${dataKey}: ${dataValue}`);
                                    return dataValue;
                                }
                            }
                        }
                        
                        // Check element attributes
                        if (this.el && this.el.attributes) {
                            console.log(`🔍 Element has ${this.el.attributes.length} attributes`);
                            for (let i = 0; i < this.el.attributes.length; i++) {
                                const attr = this.el.attributes[i];
                                console.log(`🔍 Attribute ${attr.name}: ${attr.value}`);
                                if (attr.name.includes(key) || attr.name.includes('config') || attr.name.includes('option')) {
                                    console.log(`✅ Found potential config ${key} in attribute ${attr.name}: ${attr.value}`);
                                    return attr.value;
                                }
                            }
                        }
                        
                        // Check parent elements for configuration
                        let parent = this.el ? this.el.parentElement : null;
                        let level = 0;
                        while (parent && level < 5) {
                            console.log(`🔍 Checking parent level ${level}: ${parent.tagName} ${parent.className}`);
                            
                            // Check parent dataset
                            if (parent.dataset) {
                                for (const [dataKey, dataValue] of Object.entries(parent.dataset)) {
                                    if (dataKey.includes(key) || dataKey.includes('config') || dataKey.includes('option')) {
                                        console.log(`✅ Found config ${key} in parent dataset.${dataKey}: ${dataValue}`);
                                        return dataValue;
                                    }
                                }
                            }
                            
                            // Check parent attributes
                            if (parent.attributes) {
                                for (let i = 0; i < parent.attributes.length; i++) {
                                    const attr = parent.attributes[i];
                                    if (attr.name.includes(key) || attr.name.includes('config') || attr.name.includes('option')) {
                                        console.log(`✅ Found config ${key} in parent attribute ${attr.name}: ${attr.value}`);
                                        return attr.value;
                                    }
                                }
                            }
                            
                            parent = parent.parentElement;
                            level++;
                        }
                        
                        // Check if there's a global Splunk configuration object
                        if (typeof window !== 'undefined') {
                            console.log(`🔍 Checking global window objects for ${key}`);
                            
                            // Check common Splunk global objects
                            const globalObjects = ['Splunk', 'splunkjs', '$C', 'splunkConfig'];
                            for (const globalName of globalObjects) {
                                if (window[globalName]) {
                                    console.log(`🔍 Found global ${globalName} object`);
                                    try {
                                        // Try to find configuration in global object
                                        const globalObj = window[globalName];
                                        if (globalObj && typeof globalObj === 'object') {
                                            const searchInObject = (obj, path = globalName) => {
                                                if (typeof obj !== 'object' || obj === null) return;
                                                
                                                for (const [objKey, objValue] of Object.entries(obj)) {
                                                    if (objKey.includes(key) || objKey.includes('config') || objKey.includes('option')) {
                                                        console.log(`✅ Found potential config ${key} in ${path}.${objKey}: ${objValue}`);
                                                        if (typeof objValue === 'string' || typeof objValue === 'number') {
                                                            return objValue;
                                                        }
                                                    }
                                                    
                                                    // Don't recurse too deep to avoid infinite loops
                                                    if (path.split('.').length < 3 && typeof objValue === 'object' && objValue !== null) {
                                                        const result = searchInObject(objValue, `${path}.${objKey}`);
                                                        if (result !== undefined) return result;
                                                    }
                                                }
                                            };
                                            
                                            const result = searchInObject(globalObj);
                                            if (result !== undefined) return result;
                                        }
                                    } catch (e) {
                                        console.log(`🔍 Error searching global ${globalName}:`, e.message);
                                    }
                                }
                            }
                        }
                        
                    } catch (e) {
                        console.log(`Error checking DOM and global objects for ${key}:`, e);
                    }

                    // Method 6: Try this.options as plain object
                    if (this.options && this.options[key] !== undefined) {
                        console.log(`✅ Found config ${key} via this.options[key]: ${this.options[key]}`);
                        return this.options[key];
                    }

                    // Method 7: Try nested options access (for Splunk dashboard options)
                    if (this.options && this.options.display && this.options.display.visualizations &&
                        this.options.display.visualizations.custom && this.options.display.visualizations.custom.mce_funnel_viz &&
                        this.options.display.visualizations.custom.mce_funnel_viz[key] !== undefined) {
                        const value = this.options.display.visualizations.custom.mce_funnel_viz[key];
                        console.log(`✅ Found config ${key} via nested options: ${value}`);
                        return value;
                    }

                    // Method 8: Try different app name variations
                    if (this.options && this.options.display && this.options.display.visualizations &&
                        this.options.display.visualizations.custom && this.options.display.visualizations.custom['mce-splunk-funnel'] &&
                        this.options.display.visualizations.custom['mce-splunk-funnel'].mce_funnel_viz &&
                        this.options.display.visualizations.custom['mce-splunk-funnel'].mce_funnel_viz[key] !== undefined) {
                        const value = this.options.display.visualizations.custom['mce-splunk-funnel'].mce_funnel_viz[key];
                        console.log(`✅ Found config ${key} via mce-splunk-funnel namespace: ${value}`);
                        return value;
                    }

                    // Method 9: Try full qualified name access
                    if (this.options && this.options.display && this.options.display.visualizations &&
                        this.options.display.visualizations.custom && this.options.display.visualizations.custom['mce-splunk-funnel'] &&
                        this.options.display.visualizations.custom['mce-splunk-funnel'].mce_funnel_viz &&
                        this.options.display.visualizations.custom['mce-splunk-funnel'].mce_funnel_viz[key] !== undefined) {
                        const value = this.options.display.visualizations.custom['mce-splunk-funnel'].mce_funnel_viz[key];
                        console.log(`✅ Found config ${key} via full qualified name: ${value}`);
                        return value;
                    }

                    // Method 10: Try direct access on options object
                    if (this.options && this.options[key] !== undefined) {
                        console.log(`✅ Found config ${key} via direct options access: ${this.options[key]}`);
                        return this.options[key];
                    }

                    // Method 11: Try config object with different key formats
                    const configAlternativeKeys = [
                        `display.visualizations.custom.${key}`,
                        `mce_funnel_viz.${key}`,
                        `mce-splunk-funnel.${key}`,
                        `mce_funnel_viz_${key}`,
                        `display.visualizations.custom.mce-splunk-funnel.${key}`,
                        `mce-splunk-funnel.mce_funnel_viz.${key}`
                    ];

                    for (const altKey of configAlternativeKeys) {
                        if (Object.prototype.hasOwnProperty.call(config, altKey) && config[altKey] !== undefined) {
                            console.log(`✅ Found config ${key} via alternative config key: ${altKey} = ${config[altKey]}`);
                            return config[altKey];
                        }
                    }

                    // Method 12: Try raw options array
                    if (this._rawOptions && this._rawOptions[0]) {
                        const rawOpts = this._rawOptions[0];
                        if (Object.prototype.hasOwnProperty.call(rawOpts, namespacedKey) && rawOpts[namespacedKey] !== undefined) {
                            console.log(`✅ Found config ${key} via raw options namespaced key: ${namespacedKey} = ${rawOpts[namespacedKey]}`);
                            return rawOpts[namespacedKey];
                        }

                        if (Object.prototype.hasOwnProperty.call(rawOpts, key) && rawOpts[key] !== undefined) {
                            console.log(`✅ Found config ${key} via raw options direct key: ${key} = ${rawOpts[key]}`);
                            return rawOpts[key];
                        }

                        for (const altKey of configAlternativeKeys) {
                            if (Object.prototype.hasOwnProperty.call(rawOpts, altKey) && rawOpts[altKey] !== undefined) {
                                console.log(`✅ Found config ${key} via raw options alternative key: ${altKey} = ${rawOpts[altKey]}`);
                                return rawOpts[altKey];
                            }
                        }
                    }

                    console.log(`⚠️ Config ${key} not found, using default: ${defaultValue}`);
                    return defaultValue;
                };
                
                const configOptions = {
                    maxWidth: getConfigValue('maxWidth', '500'),
                    barHeight: getConfigValue('barHeight', '70'),
                    showValues: getConfigValue('showValues', 'true') !== 'false',
                    backgroundColor: getConfigValue('backgroundColor', '#2c3e50'),
                    textColor: getConfigValue('textColor', '#ffffff'),
                    fontFamily: getConfigValue('fontFamily', '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'),
                    connectorHeight: getConfigValue('connectorHeight', '10'),
                    connectorColor: getConfigValue('connectorColor', '#34495e')
                };
                
                console.log('Final config options:', configOptions);

                createFunnelChart(this.el, steps, configOptions);
                console.log('Funnel chart creation completed');
                return this;
            } catch (error) {
                console.error('Error in updateView:', error);
                // Show error message in the element
                if (this.el) {
                    this.el.innerHTML = '<div style="padding: 20px; text-align: center; color: #d32f2f;">Error rendering funnel chart: ' + error.message + '</div>';
                }
                return this;
            }
        },

        getPropertyNamespaceInfo: function() {
            // According to Splunk documentation, use full app.viz format
            return {
                propertyNamespace: 'display.visualizations.custom.mce-splunk-funnel.mce_funnel_viz.'
            };
        }
    };

    return FunnelVisualization;
});

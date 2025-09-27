# Splunk Enterprise Deployment Guide

## 📦 Packaging Your Funnel Chart App

### Prerequisites
- Completed build: `yarn workspace @mcesystems/mce-splunk-funnel run build`
- Tar utility available (included in Windows 10+, Git Bash, or WSL)

> **Note**: The `.spl` package files are automatically excluded from version control via `.gitignore`. They should be generated fresh for each release.

### Option 1: Automated Packaging (Recommended)

```cmd
cd packages\mce-splunk-funnel
package-splunk-app.bat
```

This creates: `dist/mce-funnel-1.0.57.spl`

### Option 2: Manual Packaging

```bash
cd packages/mce-splunk-funnel
mkdir temp-package
mkdir temp-package/mce-funnel
cp -r stage/* temp-package/mce-funnel/
cd temp-package
tar czf ../dist/mce-funnel-1.0.57.spl *
cd ..
rm -rf temp-package
```

> **Important**: Splunk requires the .spl archive to contain exactly one top-level directory with the app name. The automated script handles this structure automatically.

## 🚀 Installing in Splunk Enterprise

### Method 1: Web UI Installation
1. **Access Splunk Web** - Log in as admin to your Splunk instance
2. **Navigate to Apps** - Go to "Apps" → "Manage Apps"
3. **Install App** - Click "Install app from file"
4. **Upload Package** - Select your `mce-funnel-1.0.57.spl` file
5. **Restart Splunk** - Restart when prompted
6. **Verify Installation** - Look for "MCE Funnel Chart" in your apps

### Method 2: Command Line Installation
```bash
# Copy to Splunk apps directory
cp mce-funnel-1.0.57.spl $SPLUNK_HOME/etc/apps/

# Extract the app
cd $SPLUNK_HOME/etc/apps/
tar -xzf mce-funnel-1.0.57.spl
mv mce-funnel-1.0.19 mce-funnel

# Restart Splunk
$SPLUNK_HOME/bin/splunk restart
```

## 📋 App Structure

Your packaged app contains:

```
mce-funnel/
├── appserver/
│   ├── static/pages/MyPage.js     # Compiled React component
│   └── templates/MyPage.html      # HTML template
├── default/
│   ├── app.conf                   # App configuration
│   ├── data/ui/
│   │   ├── nav/default.xml        # Navigation menu
│   │   └── views/MyPage.xml       # View definition
│   └── splunk_create.conf         # Splunk Create config
└── README/
    └── splunk_create.conf.spec    # Configuration spec
```

## ✅ Verification Steps

### 1. App Appears in Apps List
- Navigate to "Apps" in Splunk Web
- Verify "MCE Funnel Chart" is listed and enabled

### 2. Demo Page Works
- Click on "MCE Funnel Chart" app
- You should see the "Website Conversions" funnel demo

### 3. Component Available in Dashboards
- Create a new dashboard
- Add a visualization
- Look for "Funnel Chart" in custom visualizations

## 🛠️ Using the Component in Dashboards

### Basic Usage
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

### Advanced Configuration with Tooltips
```xml
<viz type="mce_funnel_viz">
  <search>
    <query>
      | inputlookup your_funnel_data.csv
      | table value, text, color, hoverText, allowHtml
    </query>
  </search>
  <option name="display.visualizations.custom.mce_funnel_viz.maxWidth">600</option>
  <option name="display.visualizations.custom.mce_funnel_viz.barHeight">80</option>
  <option name="display.visualizations.custom.mce_funnel_viz.showValues">true</option>
</viz>
```

### Real-World Example
```xml
<viz type="mce_funnel_viz">
  <search>
    <query>
      index=web_analytics
      | stats count as value by funnel_step
      | eval title=tostring(value)
      | eval subtitle=case(
          funnel_step="visit", "Website Visitors",
          funnel_step="signup", "Sign-ups",
          funnel_step="trial", "Trial Users",
          funnel_step="purchase", "Customers"
        )
      | eval color=case(
          funnel_step="visit", "#10b981",
          funnel_step="signup", "#3b82f6", 
          funnel_step="trial", "#8b5cf6",
          funnel_step="purchase", "#f59e0b"
        )
      | eval hoverText="<strong>" + value + "</strong> users<br/>Conversion rate: " + round((value/10000)*100, 1) + "%"
      | eval allowHtml=1
      | sort funnel_step
      | table value, text, color, hoverText, allowHtml
    </query>
  </search>
</viz>
```

## 🔧 Customization

### Required Data Fields
The visualization expects search results with these fields:
- `value` (required) - Numeric value for each funnel step
- `text` (required) - Display label for each step
- `color` (required) - Hex color code for the step (e.g., "#3b82f6")

### Optional Data Fields  
- `hoverText` - HTML tooltip content (requires `allowHtml=1`)
- `allowHtml` - Set to 1 to enable HTML in tooltips (default: 0)

### Configuration Options
Set these options in your dashboard XML:
- `display.visualizations.custom.mce_funnel_viz.maxWidth` - Maximum width (default: 500)
- `display.visualizations.custom.mce_funnel_viz.barHeight` - Height of each funnel section (default: 70) 
- `display.visualizations.custom.mce_funnel_viz.showValues` - Show values below funnel (default: true)

### Data Preparation Tips
```spl
# Sort your data in funnel order (largest to smallest)
| sort -value

# Create consistent colors
| eval color=case(
    step_order=1, "#10b981",  # Green
    step_order=2, "#3b82f6",  # Blue  
    step_order=3, "#8b5cf6",  # Purple
    1=1, "#6b7280"            # Default gray
  )

# Add conversion rate tooltips
| eval hoverText="<strong>" + subtitle + "</strong><br/>Count: " + tostring(value, "commas") + "<br/>Rate: " + round(conversion_rate*100, 1) + "%"
| eval allowHtml=1
```

## 🚨 Troubleshooting

### App Doesn't Appear
- Check Splunk logs: `$SPLUNK_HOME/var/log/splunk/splunkd.log`
- Verify file permissions are correct
- Ensure app.conf syntax is valid

### Component Not Loading
- Check browser developer console for JavaScript errors
- Verify all static assets are properly deployed
- Confirm React bundle compiled correctly

### Permission Issues
```bash
# Fix ownership (Linux/Unix)
chown -R splunk:splunk $SPLUNK_HOME/etc/apps/mce-funnel

# Fix permissions
chmod -R 755 $SPLUNK_HOME/etc/apps/mce-funnel
```

## 📈 Distribution

### Internal Distribution
- Share the `.spl` file with other Splunk administrators
- Include this deployment guide
- Consider version control for app updates

### Splunk App Store
- Follow [Splunk App Certification](https://dev.splunk.com/enterprise/docs/releaseapps/) guidelines
- Include comprehensive documentation
- Test on multiple Splunk versions

## 🔄 Updates

To update the app:
1. Build new version: `yarn build`
2. Package with new version number
3. Install over existing app (Splunk will prompt for restart)
4. Clear browser cache if needed

---

**Need help?** Check the [Splunk Developer Portal](https://dev.splunk.com/) for additional resources.

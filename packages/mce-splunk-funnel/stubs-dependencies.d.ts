// TODO(SUI-8002): Remove this file when the types are available in react-page and splunk-utils packages
declare module '@splunk/react-page/18' {
    const layout: (component: ReactElement, options: Record<string, unknown>) => void;
    export default layout;
}

declare module '@splunk/react-page' {
    const layout: (component: ReactElement, options: Record<string, unknown>) => void;
    export default layout;
}

declare module '@splunk/splunk-utils/themes' {
    function getUserTheme(): Promise<string>;
}

import styled from 'styled-components';
import { variables, mixins } from '@splunk/themes';

export interface FunnelContainerProps {
    spacing: number;
}

export interface FunnelBarProps {
    topWidth: number;
    bottomWidth: number;
    maxWidth: number;
    barHeight: number;
    color: string;
    isLast?: boolean;
}

export const FunnelContainer = styled.div<FunnelContainerProps>`
    ${mixins.reset('inline')};
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0px;
    padding: ${variables.spacingLarge};
    position: relative;
`;

export const FunnelStepWrapper = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    position: relative;
`;

export const FunnelBar = styled.div<FunnelBarProps>`
    height: ${props => props.barHeight}px;
    width: ${props => props.maxWidth}px;
    background-color: ${props => props.color};
    position: relative;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: -1px;
    
    /* Create funnel shape using clip-path */
    clip-path: polygon(
        ${props => (50 - (props.topWidth / props.maxWidth) * 50)}% 0%,
        ${props => (50 + (props.topWidth / props.maxWidth) * 50)}% 0%,
        ${props => (50 + (props.bottomWidth / props.maxWidth) * 50)}% 100%,
        ${props => (50 - (props.bottomWidth / props.maxWidth) * 50)}% 100%
    );
    
    &:hover {
        opacity: 0.9;
        filter: brightness(1.1);
    }
`;

export const FunnelBarText = styled.div`
    color: white;
    font-weight: bold;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
    text-align: center;
    padding: 0 ${variables.spacingSmall};
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    line-height: 1.2;
`;

export const FunnelValueText = styled.div`
    color: ${variables.brandColor};
    font-size: ${variables.fontSizeSmall};
    margin-top: ${variables.spacingSmall};
    font-weight: normal;
`;

export const TooltipWrapper = styled.div`
    position: relative;
    display: inline-block;
`;

export const Tooltip = styled.div`
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    background-color: ${variables.backgroundColorSection};
    color: ${variables.brandColor};
    padding: ${variables.spacingSmall};
    border-radius: ${variables.borderRadius};
    font-size: ${variables.fontSizeSmall};
    max-width: 300px;
    white-space: normal;
    box-shadow: ${variables.overlayShadow};
    z-index: 1000;
    margin-bottom: ${variables.spacingSmall};
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
    line-height: 1.4;

    /* Allow basic formatting in HTML mode */
    strong {
        font-weight: bold;
    }
    
    em {
        font-style: italic;
    }
    
    br {
        line-height: 1.4;
    }

    a {
        color: ${variables.brandColor};
        text-decoration: underline;
        
        &:hover {
            opacity: 0.8;
        }
    }

    &::after {
        content: '';
        position: absolute;
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        border: 5px solid transparent;
        border-top-color: ${variables.backgroundColorSection};
    }

    &.visible {
        opacity: 1;
    }
`;

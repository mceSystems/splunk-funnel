import styled from 'styled-components';
import { variables, mixins } from '@splunk/themes';

export const StyledContainer = styled.div`
    ${mixins.reset('inline')};
    display: block;
    font-size: ${variables.fontSizeLarge};
    line-height: 200%;
    margin: ${variables.spacingXXLarge} ${variables.spacingXXLarge};
    min-height: 100vh;
`;

export const StyledTitle = styled.h1`
    color: ${variables.brandColor};
    font-size: ${variables.fontSizeXXLarge};
    font-weight: bold;
    margin-bottom: ${variables.spacingLarge};
    text-align: center;
`;

export const StyledDemo = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    padding: ${variables.spacingLarge};
    background-color: ${variables.backgroundColorSection};
    border-radius: ${variables.borderRadius};
    box-shadow: ${variables.overlayShadow};
`;

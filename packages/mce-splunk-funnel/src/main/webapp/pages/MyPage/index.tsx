import React from 'react';
import layout from '@splunk/react-page/18';
import { getUserTheme } from '@splunk/splunk-utils/themes';
import { FunnelChart } from '../../components';
import { StyledContainer, StyledTitle, StyledDemo } from './Styles';

// Sample data for the funnel
const sampleFunnelData = [
    {
        value: 10000,
        text: 'Website Visitors',
        color: '#1e40af',
        hoverText: 'Total unique visitors this month'
    },
    {
        value: 7500,
        text: 'Product Views',
        color: '#3b82f6',
        hoverText: 'Visitors who viewed at least one product'
    },
    {
        value: 3000,
        text: 'Added to Cart',
        color: '#60a5fa',
        hoverText: 'Visitors who added items to their cart'
    },
    {
        value: 1200,
        text: 'Started Checkout',
        color: '#93c5fd',
        hoverText: 'Visitors who began the checkout process'
    },
    {
        value: 800,
        text: 'Completed Purchase',
        color: '#dbeafe',
        hoverText: 'Visitors who successfully completed their purchase'
    }
];

getUserTheme()
    .then((theme) => {
        layout(
            <StyledContainer>
                <StyledTitle>Splunk Funnel Chart Component</StyledTitle>
                <StyledDemo>
                    <FunnelChart 
                        steps={sampleFunnelData}
                        spacing={20}
                        maxWidth={500}
                        barHeight={60}
                        showValues={true}
                    />
                </StyledDemo>
            </StyledContainer>,
            {
                theme,
            }
        );
    })
    .catch((e) => {
        const errorEl = document.createElement('span');
        errorEl.innerHTML = e;
        document.body.appendChild(errorEl);
    });

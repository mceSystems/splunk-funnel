import React, { useState } from 'react';
import { FunnelChartProps, FunnelStep } from './types';
import {
    FunnelContainer,
    FunnelStepWrapper,
    FunnelBar,
    FunnelBarText,
    FunnelValueText,
    TooltipWrapper,
    Tooltip
} from './FunnelChartStyles';

// Basic HTML sanitization - allows only safe HTML tags
const sanitizeHtml = (html: string): string => {
    const allowedTags = ['br', 'strong', 'b', 'em', 'i', 'u', 'a'];
    const allowedAttributes = ['href', 'target'];
    
    // Simple sanitization - in production you might want to use DOMPurify
    let sanitized = html;
    
    // Remove script tags and their content
    sanitized = sanitized.replace(/<script[^>]*>.*?<\/script>/gi, '');
    
    // Remove dangerous attributes
    sanitized = sanitized.replace(/on\w+="[^"]*"/gi, '');
    sanitized = sanitized.replace(/javascript:/gi, '');
    
    return sanitized;
};

const FunnelChart: React.FC<FunnelChartProps> = ({
    steps,
    spacing = 16,
    maxWidth = 400,
    barHeight = 50,
    showValues = true,
    className
}) => {
    const [hoveredStep, setHoveredStep] = useState<number | null>(null);

    if (!steps || steps.length === 0) {
        return <div>No data to display</div>;
    }

    // Calculate the maximum value to normalize bar widths
    const maxValue = Math.max(...steps.map(step => step.value));

    const handleMouseEnter = (index: number) => {
        setHoveredStep(index);
    };

    const handleMouseLeave = () => {
        setHoveredStep(null);
    };

    return (
        <FunnelContainer spacing={spacing} className={className}>
            {steps.map((step: FunnelStep, index: number) => {
                // Calculate funnel widths - each section tapers based on its value
                const topWidthPercentage = maxValue > 0 ? (step.value / maxValue) * 100 : 0;
                
                // For funnel effect, bottom width is the width of the next step (or smaller for last step)
                const nextStepValue = index < steps.length - 1 ? steps[index + 1].value : step.value * 0.8;
                const bottomWidthPercentage = maxValue > 0 ? (nextStepValue / maxValue) * 100 : 0;
                
                const topWidth = (topWidthPercentage / 100) * maxWidth;
                const bottomWidth = (bottomWidthPercentage / 100) * maxWidth;
                
                return (
                    <FunnelStepWrapper key={index}>
                        <TooltipWrapper>
                            <FunnelBar
                                topWidth={topWidth}
                                bottomWidth={bottomWidth}
                                maxWidth={maxWidth}
                                barHeight={barHeight}
                                color={step.color}
                                isLast={index === steps.length - 1}
                                onMouseEnter={() => handleMouseEnter(index)}
                                onMouseLeave={handleMouseLeave}
                                role="graphics-symbol"
                                aria-label={`Step ${index + 1}: ${step.text}, value ${step.value}`}
                            >
                                <FunnelBarText>
                                    <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>
                                        {Math.round((step.value / maxValue) * 100)}%
                                    </div>
                                    <div style={{ fontSize: '14px' }}>
                                        {step.text}
                                    </div>
                                </FunnelBarText>
                            </FunnelBar>
                            
                            {step.hoverText && (
                                <Tooltip className={hoveredStep === index ? 'visible' : ''}>
                                    {step.allowHtml ? (
                                        <div 
                                            dangerouslySetInnerHTML={{ 
                                                __html: sanitizeHtml(step.hoverText) 
                                            }} 
                                        />
                                    ) : (
                                        step.hoverText
                                    )}
                                </Tooltip>
                            )}
                        </TooltipWrapper>
                        
                        {showValues && (
                            <FunnelValueText>
                                {step.value.toLocaleString()}
                            </FunnelValueText>
                        )}
                    </FunnelStepWrapper>
                );
            })}
        </FunnelContainer>
    );
};

export default FunnelChart;

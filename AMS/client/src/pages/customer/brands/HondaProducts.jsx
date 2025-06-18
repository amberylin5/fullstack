import React, { useState } from 'react';
import { Box, Typography, Container, Button, MenuItem, Select, FormControl } from '@mui/material';
import { styled } from '@mui/material/styles';
import '../../../styles/PageLayout.css';

const StyledSelect = styled(Select)(({ theme }) => ({
    backgroundColor: '#f5f5f5',
    borderRadius: '4px',
    '& .MuiOutlinedInput-notchedOutline': {
        border: 'none',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
        border: 'none',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        border: 'none',
    },
}));

const ProgressIndicatorButton = styled(Button)(({ theme, active }) => ({
    minWidth: '40px',
    height: '40px',
    borderRadius: '4px 4px 0 0',
    position: 'relative',
    backgroundColor: active ? '#E21E27' : '#D9D9D9',
    color: active ? 'white' : '#6D6D6D',
    fontWeight: 'bold',
    zIndex: 1,
    '&:after': {
        content: '""',
        position: 'absolute',
        left: 0,
        bottom: '-10px',
        width: 0,
        height: 0,
        borderLeft: '20px solid transparent',
        borderRight: '20px solid transparent',
        borderTop: active ? '10px solid #E21E27' : '10px solid #D9D9D9',
        zIndex: 1
    },
    '&:hover': {
        backgroundColor: active ? '#E21E27' : '#D9D9D9',
    }
}));

const ProductsPage = () => {
    const [activeStep, setActiveStep] = useState(1);
    const [displacement, setDisplacement] = useState('');

    const handleDisplacementChange = (event) => {
        setDisplacement(event.target.value);
    };

    const displacementRanges = [
        '~ 124 cc',
        '125 ~ 349 cc',
        '350 ~ 699 cc',
        '700 ~ 1099 cc',
        '1100 cc ~'
    ];

    const stepLabels = [
        'Displacement',
        'Parts Category',
        'Year',
        'Model',
        'Country',
        'View Diagram'
    ];

    const renderSteps = () => {
        return (
            <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                mb: 6, // Increased from mb:4
                width: '100%',
                position: 'relative',
            }}>
                {/* Dotted line connector - perfectly aligned */}
                <Box sx={{
                    position: 'absolute',
                    top: '20px',
                    left: '50px', // Start after first step
                    right: '50px', // End before last step
                    height: '2px',
                    backgroundImage: 'linear-gradient(to right, #6D6D6D 50%, transparent 50%)',
                    backgroundSize: '10px 2px',
                    zIndex: 0,
                }} />

                <Box sx={{
                    display: 'flex',
                    position: 'relative',
                    width: '100%',
                    alignItems: 'flex-start',
                }}>
                    {/* Step 1 - Fixed at start */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        position: 'relative',
                        flex: '0 0 auto',
                        mr: 'auto'
                    }}>
                        <ProgressIndicatorButton
                            active={activeStep === 1}
                            onClick={() => setActiveStep(1)}
                        >
                            1
                        </ProgressIndicatorButton>
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 'bold',
                                color: activeStep === 1 ? '#E21E27' : '#6D6D6D',
                                textAlign: 'center',
                                mt: '15px',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {stepLabels[0]}
                        </Typography>
                    </Box>

                    {/* Steps 2-5 - Evenly spaced */}
                    <Box sx={{
                        display: 'flex',
                        flex: 1,
                        justifyContent: 'space-between',
                        mx: 5
                    }}>
                        {[2, 3, 4, 5].map((step) => (
                            <Box
                                key={step}
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    position: 'relative',
                                    flex: 1
                                }}
                            >
                                <ProgressIndicatorButton
                                    active={activeStep === step}
                                    onClick={() => setActiveStep(step)}
                                >
                                    {step}
                                </ProgressIndicatorButton>
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        fontWeight: 'bold',
                                        color: activeStep === step ? '#E21E27' : '#6D6D6D',
                                        textAlign: 'center',
                                        mt: '15px',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {stepLabels[step - 1]}
                                </Typography>
                            </Box>
                        ))}
                    </Box>

                    {/* Step 6 - Fixed at end */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        position: 'relative',
                        flex: '0 0 auto',
                        ml: 'auto'
                    }}>
                        <ProgressIndicatorButton
                            active={activeStep === 6}
                            onClick={() => setActiveStep(6)}
                        >
                            6
                        </ProgressIndicatorButton>
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 'bold',
                                color: activeStep === 6 ? '#E21E27' : '#6D6D6D',
                                textAlign: 'center',
                                mt: '15px',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {stepLabels[5]}
                        </Typography>
                    </Box>
                </Box>
            </Box>
        );
    };

    return (
        <Container maxWidth="lg">
            <div className="breadcrumb" style={{ marginBottom: '55px' }}> {/* Added marginBottom */}
                <a href="/">Home</a> &nbsp;&gt;&nbsp;
                <a href="/ourproducts">Our Products</a> &nbsp;&gt;&nbsp;
                <span>Honda</span>
            </div>

            {renderSteps()}

            <Typography variant="h5" component="h2" sx={{ mb: 0.5, fontWeight: 'bold' }}> {/* Increased from mb:2 */}
                HONDA Motorcycle
            </Typography>
            <Typography variant="subtitle1" sx={{ mb: 5 }}>
                Choose the displacement of your Motorcycle
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: '400px' }}>
                {displacementRanges.map((range) => (
                    <FormControl key={range} fullWidth>
                        <StyledSelect
                            value={displacement === range ? range : ''}
                            onChange={handleDisplacementChange}
                            displayEmpty
                            renderValue={(selected) => selected || `Displacement: ${range}`}
                        >
                            <MenuItem value={range}>
                                Displacement: {range}
                            </MenuItem>
                        </StyledSelect>
                    </FormControl>
                ))}
            </Box>
        </Container>
    );
};

export default ProductsPage;
import React, { useState } from 'react';
import { Box, Typography, Container, Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import '../../../styles/PageLayout.css';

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

const OptionButton = styled(Button)(({ theme, selected }) => ({
    borderRadius: '20px',
    backgroundColor: selected ? '#E21E27' : '#FBFBFB',
    color: selected ? 'white' : 'black',
    padding: '8px 16px',
    margin: '4px',
    minWidth: '80px',
    fontWeight: selected ? 'bold' : 'normal',
    boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
    border: '1px solid rgba(0,0,0,0.1)',
    textTransform: 'none',
    '&:hover': {
        backgroundColor: selected ? '#E21E27' : '#e0e0e0',
    }
}));

const NextButton = styled(Button)(({ theme }) => ({
    backgroundColor: '#225095',
    color: 'white',
    padding: '8px 24px',
    borderRadius: '4px',
    fontWeight: 'bold',
    '&:hover': {
        backgroundColor: '#1a407a',
    }
}));

const BackButton = styled(Button)(({ theme }) => ({
    backgroundColor: 'white',
    color: '#225095',
    padding: '8px 24px',
    borderRadius: '4px',
    fontWeight: 'bold',
    border: '1px solid #225095',
    marginRight: '16px',
    '&:hover': {
        backgroundColor: '#f0f0f0',
    }
}));

const ProductsPage = () => {
    const [activeStep, setActiveStep] = useState(1);
    const [selectedDisplacement, setSelectedDisplacement] = useState('');
    const [selectedPartsCategory, setSelectedPartsCategory] = useState('');
    const [selectedYear, setSelectedYear] = useState('');
    const [expandedRange, setExpandedRange] = useState(null);
    const [expandedDecade, setExpandedDecade] = useState(null);

    const formatOption = (option) => {
        if (option === 'Electric') return 'Electric';
        return option.toLowerCase();
    };

    const displacementOptions = {
        '~ 124 cc': ['Electric', '25 cc', '50 cc', '54 cc', '55 cc', '60 cc', '63 cc', '65 cc', '70 cc', '75 cc', '80 cc', '85 cc', '89 cc', '90 cc', '96 cc', '100 cc', '110 cc', '123 cc'],
        '125 ~ 349 cc': ['125 cc', '135 cc', '145 cc', '150 cc', '154 cc', '155 cc', '160 cc', '170 cc', '173 cc', '175 cc', '185 cc', '190 cc', '200 cc', '220 cc', '223 cc', '230 cc', '240 cc', '250 cc', '258 cc', '260 cc', '300 cc', '305 cc', '349 cc'],
        '350 ~ 699 cc': ['350 cc', '360 cc', '400 cc', '450 cc', '480 cc', '500 cc', '550 cc', '600 cc', '650 cc'],
        '700 ~ 1099 cc': ['700 cc', '750 cc', '800 cc', '900 cc', '1000 cc'],
        '1100 cc ~': ['1100 cc', '1200 cc', '1300 cc', '1500 cc', '1800 cc']
    };

    const partsCategories = [
        'Engine', 'Transmission', 'Frame', 'Suspension',
        'Brakes', 'Electrical', 'Fuel System', 'Exhaust',
        'Bodywork', 'Wheels & Tires', 'Accessories'
    ];

    const yearOptions = {
        '1970s - 1980s': [1971, 1972, 1973, 1974, 1975, 1976, 1978, 1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989],
        '1990s': [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999],
        '2000s': [2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007],
        '2010s': [2013, 2014, 2015, 2016, 2017, 2018, 2019],
        '2020s': [2020, 2021, 2022, 2023, 2024, 2025]
    };

    const stepLabels = [
        'Displacement',
        'Parts Category',
        'Year',
        'Model',
        'Country',
        'View Diagram'
    ];

    const toggleRange = (range) => {
        if (expandedRange === range) {
            setExpandedRange(null);
        } else {
            setExpandedRange(range);
        }
    };

    const toggleDecade = (decade) => {
        if (expandedDecade === decade) {
            setExpandedDecade(null);
        } else {
            setExpandedDecade(decade);
        }
    };

    const handleOptionSelect = (option) => {
        if (activeStep === 1) {
            setSelectedDisplacement(option);
        } else if (activeStep === 2) {
            setSelectedPartsCategory(option);
        } else if (activeStep === 3) {
            setSelectedYear(option);
        }
    };

    const handleNext = () => {
        if (activeStep < 6) {
            setActiveStep(activeStep + 1);
        }
    };

    const handleBack = () => {
        if (activeStep > 1) {
            setActiveStep(activeStep - 1);
        }
    };

    const renderSteps = () => {
        return (
            <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                mb: 6,
                width: '100%',
                position: 'relative',
            }}>
                <Box sx={{
                    position: 'absolute',
                    top: '20px',
                    left: '50px',
                    right: '50px',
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

    const renderDisplacementStep = () => (
        <>
            <Typography variant="h5" component="h2" sx={{ mb: 0.5, fontWeight: 'bold', textAlign: 'center' }}>
                <span style={{ color: '#E21E27' }}>HONDA</span> Motorcycle
            </Typography>
            <Typography variant="subtitle1" sx={{ mb: 3, textAlign: 'center' }}>
                Choose the displacement of your Motorcycle
            </Typography>

            <Box sx={{
                width: '100%',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                mb: 4
            }}>
                {Object.keys(displacementOptions).map((range) => (
                    <Box key={range} sx={{ borderBottom: '1px solid #e0e0e0' }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '12px 16px',
                                backgroundColor: '#f5f5f5',
                                cursor: 'pointer',
                                '&:hover': {
                                    backgroundColor: '#e0e0e0'
                                }
                            }}
                            onClick={() => toggleRange(range)}
                        >
                            <Typography>Displacement: {range}</Typography>
                            <Typography>{expandedRange === range ? '▲' : '▼'}</Typography>
                        </Box>

                        {expandedRange === range && (
                            <Box sx={{
                                padding: '16px',
                                display: 'flex',
                                flexWrap: 'wrap',
                                maxHeight: '300px',
                                overflowY: 'auto'
                            }}>
                                {displacementOptions[range].map((option) => (
                                    <OptionButton
                                        key={option}
                                        selected={selectedDisplacement === option}
                                        onClick={() => handleOptionSelect(option)}
                                    >
                                        {formatOption(option)}
                                    </OptionButton>
                                ))}
                            </Box>
                        )}
                    </Box>
                ))}
            </Box>
        </>
    );

    const renderPartsCategoryStep = () => (
        <>
            <Typography variant="h5" component="h2" sx={{ mb: 0.5, fontWeight: 'bold', textAlign: 'center' }}>
                <span style={{ color: '#E21E27' }}>HONDA</span> Motorcycle
            </Typography>
            <Typography variant="subtitle1" sx={{ mb: 3, textAlign: 'center' }}>
                Choose the parts category
            </Typography>

            <Box sx={{
                width: '100%',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                mb: 4,
                padding: '16px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center'
            }}>
                {partsCategories.map((category) => (
                    <OptionButton
                        key={category}
                        selected={selectedPartsCategory === category}
                        onClick={() => handleOptionSelect(category)}
                    >
                        {category}
                    </OptionButton>
                ))}
            </Box>
        </>
    );

    const renderYearStep = () => (
        <>
            <Typography variant="h5" component="h2" sx={{ mb: 0.5, fontWeight: 'bold', textAlign: 'center' }}>
                <span style={{ color: '#E21E27' }}>HONDA</span> Motorcycle
            </Typography>
            <Typography variant="subtitle1" sx={{ mb: 3, textAlign: 'center' }}>
                Choose the Year of your Motorcycle
            </Typography>

            <Box sx={{
                width: '100%',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                mb: 4
            }}>
                {Object.keys(yearOptions).map((decade) => (
                    <Box key={decade} sx={{ borderBottom: '1px solid #e0e0e0' }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '12px 16px',
                                backgroundColor: '#f5f5f5',
                                cursor: 'pointer',
                                '&:hover': {
                                    backgroundColor: '#e0e0e0'
                                }
                            }}
                            onClick={() => toggleDecade(decade)}
                        >
                            <Typography>Year: {decade}</Typography>
                            <Typography>{expandedDecade === decade ? '▲' : '▼'}</Typography>
                        </Box>

                        {expandedDecade === decade && (
                            <Box sx={{
                                padding: '16px',
                                display: 'flex',
                                flexWrap: 'wrap',
                                maxHeight: '300px',
                                overflowY: 'auto'
                            }}>
                                {yearOptions[decade].map((year) => (
                                    <OptionButton
                                        key={year}
                                        selected={selectedYear === year}
                                        onClick={() => handleOptionSelect(year)}
                                    >
                                        {year}
                                    </OptionButton>
                                ))}
                            </Box>
                        )}
                    </Box>
                ))}
            </Box>
        </>
    );

    const renderCurrentStep = () => {
        switch (activeStep) {
            case 1:
                return renderDisplacementStep();
            case 2:
                return renderPartsCategoryStep();
            case 3:
                return renderYearStep();
            case 4:
                return (
                    <Typography variant="h5" component="h2" sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center' }}>
                        Model Selection (Coming Soon)
                    </Typography>
                );
            case 5:
                return (
                    <Typography variant="h5" component="h2" sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center' }}>
                        Country Selection (Coming Soon)
                    </Typography>
                );
            case 6:
                return (
                    <Typography variant="h5" component="h2" sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center' }}>
                        View Diagram (Coming Soon)
                    </Typography>
                );
            default:
                return renderDisplacementStep();
        }
    };

    return (
        <Container maxWidth="lg" sx={{ pl: 0 }}>
            <div className="breadcrumb" style={{ marginBottom: '55px', marginLeft: '-150px' }}>
                <a href="/">Home</a> &nbsp;&gt;&nbsp;
                <a href="/ourproducts">Our Products</a> &nbsp;&gt;&nbsp;
                <span>Honda</span>
            </div>

            {renderSteps()}

            <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                maxWidth: '950px',
                margin: '0 auto',
                position: 'relative',
                pb: 8
            }}>
                {renderCurrentStep()}

                <Box sx={{
                    position: { xs: 'static', sm: 'absolute' },
                    right: { sm: '-20px', md: '-40px', lg: '-60px' },
                    bottom: 0,
                    mt: { xs: 2, sm: 0 },
                    alignSelf: { xs: 'flex-end', sm: 'auto' },
                    px: { xs: 2, sm: 0 },
                    display: 'flex'
                }}>
                    {activeStep > 1 && (
                        <BackButton onClick={handleBack}>
                            Back
                        </BackButton>
                    )}
                    <NextButton onClick={handleNext} disabled={
                        (activeStep === 1 && !selectedDisplacement) ||
                        (activeStep === 2 && !selectedPartsCategory) ||
                        (activeStep === 3 && !selectedYear)
                    }>
                        {activeStep === 6 ? 'View Diagram' : 'Next'}
                    </NextButton>
                </Box>
            </Box>
        </Container>
    );
};

export default ProductsPage;
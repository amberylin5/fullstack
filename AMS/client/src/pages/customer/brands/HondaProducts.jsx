import React, { useState, useEffect } from 'react';
import { Box, Typography, Container, Button, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, TextField, } from '@mui/material';
import { styled } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import '../../../styles/PageLayout.css';
import axios from 'axios';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const API_BASE = 'http://localhost:3001';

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

const NumberButton = styled(Button)(({ theme }) => ({
    position: 'absolute',
    width: '32px',
    height: '32px',
    minWidth: '32px',
    borderRadius: '50%',
    backgroundColor: '#E21E27',
    color: 'white',
    fontWeight: 'bold',
    padding: 0,
    '&:hover': {
        backgroundColor: '#C00E17',
    }
}));

const PartItem = styled(Box)(({ theme, selected }) => ({
    display: 'flex',
    flexDirection: 'column',
    border: selected ? '2px solid #E21E27' : '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '16px',
    backgroundColor: selected ? '#FFEBEE' : '#f9f9f9',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
}));

const ModelCard = styled(Box)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '16px',
    backgroundColor: '#f9f9f9',
    width: '30%',
    margin: '0 1.5% 16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'box-shadow 0.3s ease',
    position: 'relative', // Add this line
    '&:hover': {
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    }
}));

const ColorOption = styled(Box)(({ theme }) => ({
    width: '30%',
    height: '60px',
    border: '1px solid #a9a9a9',
    borderRadius: '4px',
    marginBottom: '8px',
    cursor: 'pointer',
    '&:hover': {
        borderColor: '#E21E27',
    }
}));

const ViewDiagramButton = styled(Button)(({ theme }) => ({
    backgroundColor: '#225095',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '20px', // Changed from '4px' to '20px' for rounded corners
    fontWeight: 'bold',
    marginTop: '8px',
    width: '100%',
    '&:hover': {
        backgroundColor: '#1a407a',
    }
}));

const ExpandedColorPopup = styled(Box)(({ theme }) => ({
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
}));

const PopupContent = styled(Box)(({ theme }) => ({
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    position: 'relative',
    maxWidth: '80%',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
}));

const CloseButton = styled(IconButton)(({ theme }) => ({
    position: 'absolute',
    top: '8px',
    right: '8px',
    color: '#666',
    '&:hover': {
        backgroundColor: 'rgba(0,0,0,0.1)',
    },
}));

const ProductsPage = () => {
    const [activeStep, setActiveStep] = useState(1);
    const [selectedDisplacement, setSelectedDisplacement] = useState('');
    const [selectedPartsCategory, setSelectedPartsCategory] = useState('');
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedModel, setSelectedModel] = useState('');
    const [expandedRange, setExpandedRange] = useState(null);
    const [expandedDecade, setExpandedDecade] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [currentPart, setCurrentPart] = useState(null);
    const [sortOption, setSortOption] = useState('default');
    const [expandedColorImage, setExpandedColorImage] = useState(null);
    const [selectedPart, setSelectedPart] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [posting, setPosting] = useState(false);
    const [cartDialogOpen, setCartDialogOpen] = useState(false);
    const [productDestination, setProductDestination] = useState('');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    const [successSnackbar, setSuccessSnackbar] = useState(false);
    const [errorSnackbar, setErrorSnackbar] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const userEmail = localStorage.getItem('userEmail');

    const handleAddToCart = async (e) => {
        if (e && e.preventDefault) { 
            e.preventDefault();
        }

        if (!userEmail) {
            setErrorMsg('Please log in to add items to cart.');
            setErrorSnackbar(true);
            return;
        }

        setPosting(true);
        try {
            await axios.post(`${API_BASE}/api/cart`, {
            email: userEmail,
            partId: selectedPart.id,
            quantity
            });

            setSuccessSnackbar(true);
        } catch (err) {
            console.error('Add to cart failed:', err);
            setErrorMsg('Failed to add item to cart.');
            setErrorSnackbar(true);
        } finally {
            setPosting(false);
        }
    };

    const partsData = [
        {
            id: 1,
            name: "HEADLIGHT ASSY",
            code: "33100-MLR-D41",
            price: 241.60,
            description: "Complete headlight assembly with housing and wiring"
        },
        {
            id: 2,
            name: "COLLAR",
            code: "33111-MLR-D00",
            price: 162.00,
            description: "Spacer collar for headlight assembly"
        },
        {
            id: 3,
            name: "RUBBER",
            code: "33112-MLR-D00",
            price: 2.43,
            description: "Vibration dampening rubber mount"
        },
        {
            id: 4,
            name: "BOLT-WASHER, 6X25",
            code: "93404-0602508",
            price: 3.05,
            description: "Hex bolt with integrated washer, 6mm diameter, 25mm length"
        }

    ];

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

    const yearOptions = {
        '1970s - 1980s': [1971, 1972, 1973, 1974, 1975, 1976, 1978, 1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989],
        '1990s': [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999],
        '2000s': [2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007],
        '2010s': [2013, 2014, 2015, 2016, 2017, 2018, 2019],
        '2020s': [2020, 2021, 2022, 2023, 2024, 2025]
    };

    const modelOptions = [
        'CB', 'CBF', 'CBR', 'CL', 'CR', 'CX',
        'FT', 'GB', 'GL', 'NX', 'REBEL', 'SHADOW',
        'VF', 'VT', 'XBR', 'XL', 'XR'
    ];

    const stepLabels = [
        'Displacement',
        'Parts Category',
        'Year',
        'Model',
        'Country',
        'View Diagram'
    ];

    const motorcycleModels = [
        // First row
        {
            name: "NX 400",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB400XAR",
            color: "NHB53 / NH436",
            mainImage: "/models_images/NX/CB400XAR - Singapore (NHB53).png",
            colorOptions: [
                "/models_images/NX/CB400XAR - Singapore (NHB53).png",
                "/models_images/NX/CB400XAR - Singapore (NHA56).png"
            ],
            country: "Singapore",
            flag: "/flags/Singapore.png"
        },
        {
            name: "NX 500",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB500XAR",
            color: "R380 / NHB61",
            mainImage: "/models_images/NX/CB500XAR - Chile (R380).png",
            colorOptions: [
                "/models_images/NX/CB500XAR - Chile (R380).png",
                "/models_images/NX/CB500XAR - Chile (NHB61).png"
            ],
            country: "Chile",
            flag: "/flags/Chile.png"
        },
        {
            name: "NX 500",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB500XAR",
            color: "R380 / NHB61 / NH436",
            mainImage: "/models_images/NX/CB500XAR - Chile (R380).png",
            colorOptions: [
                "/models_images/NX/CB500XAR - Chile (R380).png",
                "/models_images/NX/CB500XAR - Chile (NHB61).png",
                "models_images/NX/CB500XAR - Europe (NH436).png"
            ],
            country: "Europe",
            flag: "/flags/Europe.png"
        },
        // Second row
        {
            name: "NX 500",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB500XAR",
            color: "R380 / NHB61 / NH436",
            mainImage: "/models_images/NX/CB500XAR - Chile (R380).png",
            colorOptions: [
                "/models_images/NX/CB500XAR - Chile (R380).png",
                "/models_images/NX/CB500XAR - Chile (NHB61).png",
                "models_images/NX/CB500XAR - Europe (NH436).png"
            ],
            country: "Indonesia",
            flag: "/flags/Indonesia.png"
        },
        {
            name: "NX 500",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB500XAR",
            color: "NHB61 / NH436",
            mainImage: "/models_images/NX/CB500XAR - Chile (R380).png",
            colorOptions: [
                "/models_images/NX/CB500XAR - Chile (R380).png",
                "/models_images/NX/CB500XAR - Chile (NHB61).png",
                "models_images/NX/CB500XAR - Europe (NH436).png"
            ],
            country: "Korea",
            flag: "/flags/Korea.png"
        },
        {
            name: "NX 500",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB500XAR",
            color: "R380 / NHB61 / NH436",
            mainImage: "/models_images/NX/CB500XAR - Chile (R380).png",
            colorOptions: [
                "/models_images/NX/CB500XAR - Chile (R380).png",
                "/models_images/NX/CB500XAR - Chile (NHB61).png",
                "models_images/NX/CB500XAR - Europe (NH436).png"
            ],
            country: "Malaysia",
            flag: "/flags/Malaysia.png"
        },
        // Third row
        {
            name: "NX 500",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB500XAR",
            color: "NHB61 / NH436",
            mainImage: "/models_images/NX/CB400XAR - Singapore (NHB53).png",
            colorOptions: [
                "/models_images/NX/CB400XAR - Singapore (NHB53).png",
                "/models_images/NX/CB400XAR - Singapore (NHA56).png"
            ],
            country: "Philippines",
            flag: "/flags/Philippines.png"
        },
        {
            name: "NX 500",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB500XAR",
            color: "R380 / NHB61 / NH436",
            mainImage: "/models_images/NX/CB500XAR - Chile (R380).png",
            colorOptions: [
                "/models_images/NX/CB500XAR - Chile (R380).png",
                "/models_images/NX/CB500XAR - Chile (NHB61).png",
                "models_images/NX/CB500XAR - Europe (NH436).png"
            ],
            country: "Australia",
            flag: "/flags/Australia.png"
        },
        {
            name: "NX 500",
            model: "Honda NX",
            displacement: "500 cc",
            year: "2024",
            modelCode: "CB500XAR",
            color: "NHB61 / NH436",
            mainImage: "/models_images/NX/CB500XAR - Chile (R380).png",
            colorOptions: [
                "/models_images/NX/CB500XAR - Chile (R380).png",
                "/models_images/NX/CB500XAR - Chile (NHB61).png",
                "models_images/NX/CB500XAR - Europe (NH436).png"
            ],
            country: "Vietnam",
            flag: "/flags/Vietnam.png"
        }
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
        } else if (activeStep === 4) {
            setSelectedModel(option);
        }
    };



    const handleBack = () => {
        if (activeStep > 1) {
            setActiveStep(activeStep - 1);
        }
    };

    const handleOpenDialog = (part) => {
        setCurrentPart(part);
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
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
                Choose the Displacement of your Motorcycle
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

    const renderPartsCategoryStep = () => {

        // Function to determine destination based on selected part
        const getDestination = (partName) => {
            // Engine parts
            const engineParts = [
                "CYLINDER HEAD COVER", "CYLINDER HEAD", "CAMSHAFT / VALVE", "CAM CHAIN / TENSIONER",
                "RIGHT CRANKCASE COVER", "CLUTCH", "STARTING CLUTCH", "A.C. GENERATOR COVER",
                "GENERATOR", "WATER PUMP", "STARTER MOTOR", "OIL PAN / OIL PUMP", "CRANKCASE",
                "CRANKSHAFT / PISTON", "TRANSMISSION (MAINSHAFT)", "TRANSMISSION (COUNTERSHAFT)",
                "GEARSHIFT DRUM", "THERMOSTAT", "THROTTLE BODY"
            ];
            
            // Frame parts
            const frameParts = [
                "HEADLIGHT", "METER", "MIRROR", "HANDLE LEVER / SWITCH / CABLE",
                "FRONT BRAKE MASTER CYLINDER", "ABS MODULATOR", "BRAKE PIPE", "HANDLE PIPE / TOP BRIDGE",
                "STEERING STEM", "FRONT FENDER", "FRONT FORK", "FRONT BRAKE CALIPER", "FRONT WHEEL",
                "REAR BRAKE CYLINDER (MASTER)", "REAR BRAKE CALIPER", "REAR WHEEL", "FUEL TANK / FUEL PUMP",
                "SEAT", "REAR COWL", "SIDE COVER", "AIR CLEANER", "AIR INJECTION SOLENOID VALVE",
                "CANISTER", "EXHAUST MUFFLER", "PEDAL", "STEP", "SIDE STAND", "SWINGARM",
                "REAR CUSHION", "REAR FENDER", "WINKER", "TAILLIGHT", "BATTERY", "WIRE HARNESS",
                "IGNITION COIL", "FRAME BODY", "RADIATOR", "UPPER COVER / WINDSCREEN", "MIDDLE COWL",
                "TOOLS", "CAUTION LABEL", "MARK / STRIPE"
            ];

            if (engineParts.includes(partName)) {
                return "Parts Category - Engine";
            } else if (frameParts.includes(partName)) {
                return "Parts Category - Frame";
            }
            return "Parts Category";
        };

        // Fetch products based on destination
        const fetchProducts = async (destination) => {
            setLoading(true);
            try {
                const response = await fetch(`http://localhost:3002/api/products?destination=${encodeURIComponent(destination)}`);
                if (response.ok) {
                    const data = await response.json();
                    setProducts(data);
                } else {
                    console.error('Failed to fetch products');
                    setProducts([]);
                }
            } catch (error) {
                console.error('Error fetching products:', error);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        // Update destination when part is selected and fetch products
        const handlePartSelection = (partName) => {
            setSelectedPart(partName);
            const destination = getDestination(partName);
            setProductDestination(destination);
            fetchProducts(destination);
        };

        return (
            <>
                <Typography variant="h5" component="h2" sx={{ mb: 0.5, fontWeight: 'bold', textAlign: 'center' }}>
                    <span style={{ color: '#E21E27' }}>HONDA</span> Motorcycle
                </Typography>
                <Typography variant="subtitle1" sx={{ mb: 3, textAlign: 'center' }}>
                    Choose the Parts Category of your Motorcycle
                </Typography>

                <Box sx={{
                    width: '100%',
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    mb: 4
                }}>
                    {/* Engine Category */}
                    <Box sx={{ borderBottom: '1px solid #e0e0e0' }}>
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
                            onClick={() => setSelectedPartsCategory(selectedPartsCategory === 'Engine' ? '' : 'Engine')}
                        >
                            <Typography>Engine</Typography>
                            <Typography>{selectedPartsCategory === 'Engine' ? '▲' : '▼'}</Typography>
                        </Box>
                        {selectedPartsCategory === 'Engine' && (
                            <>
                            {/* Fetched Products from DB */}
                            <Box sx={{ padding: '16px', borderBottom: '1px solid #ddd' }}>
                                {loading ? (
                                    <Typography>Loading products...</Typography>
                                ) : products.length === 0 ? (
                                    <Typography>No products found.</Typography>
                                ) : (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                        {products.map((product) => (
                                            <Box
                                                key={product.id}
                                                sx={{
                                                    border: '1px solid #ccc',
                                                    borderRadius: '8px',
                                                    padding: '12px',
                                                    width: '200px',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                                }}
                                            >
                                                <img
                                                    src={product.image}
                                                    alt={product.title}
                                                    style={{ width: '100%', height: 'auto', objectFit: 'contain' }}
                                                />
                                                <Typography sx={{ fontWeight: 'bold', mt: 1 }}>{product.title}</Typography>
                                                <Typography>${product.price?.toFixed(2)}</Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </Box>

                            {/* Static Engine Parts Grid */}
                            <Box sx={{
                                padding: '16px',
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: 'space-between',
                                gap: '16px'
                            }}>
                                {[
                                    { img: "/parts/engine/Cylinder_Head_Cover.png", name: "CYLINDER HEAD COVER" },
                                    { img: "/parts/engine/Cylinder_Head.png", name: "CYLINDER HEAD" },
                                    { img: "/parts/engine/Camshaft_Valve.png", name: "CAMSHAFT / VALVE" },
                                    { img: "/parts/engine/Cam_Chain_Tensioner.png", name: "CAM CHAIN / TENSIONER" },
                                    { img: "/parts/engine/Right_Crankcase_Cover.png", name: "RIGHT CRANKCASE COVER" },
                                    { img: "/parts/engine/Clutch.png", name: "CLUTCH" },
                                    { img: "/parts/engine/Starting_Clutch.png", name: "STARTING CLUTCH" },
                                    { img: "/parts/engine/AC_Generator_Cover.png", name: "A.C. GENERATOR COVER" },
                                    { img: "/parts/engine/Generator.png", name: "GENERATOR" },
                                    { img: "/parts/engine/Water_Pump.png", name: "WATER PUMP" },
                                    { img: "/parts/engine/Starter_Motor.png", name: "STARTER MOTOR" },
                                    { img: "/parts/engine/Oil_Pan_Oil_Pump.png", name: "OIL PAN / OIL PUMP" },
                                    { img: "/parts/engine/Crankcase.png", name: "CRANKCASE" },
                                    { img: "/parts/engine/Crankshaft_Piston.png", name: "CRANKSHAFT / PISTON" },
                                    { img: "/parts/engine/Transmission_Mainshaft.png", name: "TRANSMISSION (MAINSHAFT)" },
                                    { img: "/parts/engine/Transmission_Countershaft.png", name: "TRANSMISSION (COUNTERSHAFT)" },
                                    { img: "/parts/engine/Gearshift_Drum.png", name: "GEARSHIFT DRUM" },
                                    { img: "/parts/engine/Thermostat.png", name: "THERMOSTAT" },
                                    { img: "/parts/engine/Throttle_Body.png", name: "THROTTLE BODY" }
                                ].map((part, index) => (
                                    <Box
                                        key={index}
                                        sx={{
                                            width: '30%',
                                            border: selectedPart === part.name ? '2px solid #E21E27' : '1px solid #e0e0e0',
                                            borderRadius: '8px',
                                            overflow: 'hidden',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            cursor: 'pointer',
                                            backgroundColor: selectedPart === part.name ? '#FFEBEE' : '#fbfbfb',
                                            transition: 'all 0.3s ease',
                                        }}
                                        onClick={() => handlePartSelection(part.name)}
                                    >
                                        <Box sx={{
                                            padding: '8px',
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            height: '120px',
                                            backgroundColor: selectedPart === part.name ? '#FFEBEE' : '#fbfbfb',
                                        }}>
                                            <img
                                                src={part.img}
                                                alt={part.name}
                                                style={{
                                                    maxWidth: '100%',
                                                    maxHeight: '100%',
                                                    objectFit: 'contain'
                                                }}
                                            />
                                        </Box>
                                        <Box sx={{
                                            borderTop: '1px solid #000000',
                                            padding: '12px',
                                            backgroundColor: selectedPart === part.name ? '#FFEBEE' : '#f9f9f9'
                                        }}>
                                            <Typography variant="body2" sx={{
                                                textAlign: 'center',
                                                fontWeight: '500',
                                                color: selectedPart === part.name ? '#E21E27' : 'inherit',
                                            }}>
                                                {part.name}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ))}
                            </Box>
                        </>
                        )}
                    </Box>

                    {/* Frame Category */}
                    <Box sx={{ borderBottom: '1px solid #e0e0e0' }}>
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
                            onClick={() => setSelectedPartsCategory(selectedPartsCategory === 'Frame' ? '' : 'Frame')}
                        >
                            <Typography>Frame</Typography>
                            <Typography>{selectedPartsCategory === 'Frame' ? '▲' : '▼'}</Typography>
                        </Box>

                        {selectedPartsCategory === 'Frame' && (
                            <>
                                {/* Fetched Products for "Parts Category - Frame" */}
                                <Box sx={{ padding: '16px', borderBottom: '1px solid #ddd' }}>
                                    {loading ? (
                                        <Typography>Loading products...</Typography>
                                    ) : products.length === 0 ? (
                                        <Typography>No products found.</Typography>
                                    ) : (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                            {products.map((product) => (
                                                <Box
                                                    key={product._id}
                                                    sx={{
                                                        border: '1px solid #ccc',
                                                        borderRadius: '8px',
                                                        padding: '12px',
                                                        width: '200px',
                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                                    }}
                                                >
                                                    <img
                                                        src={product.image}
                                                        alt={product.title}
                                                        style={{ width: '100%', height: 'auto', objectFit: 'contain' }}
                                                    />
                                                    <Typography sx={{ fontWeight: 'bold', mt: 1 }}>{product.title}</Typography>
                                                    <Typography>${product.price?.toFixed(2)}</Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    )}
                                </Box>

                                {/* Hardcoded frame parts below */}
                                <Box sx={{
                                    padding: '16px',
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    gap: '16px'
                                }}>
                                    {[ /* your array of frame part objects like { img, name } */ ].map((part, index) => (
                                        <Box
                                            key={index}
                                            sx={{
                                                width: '30%',
                                                border: selectedPart === part.name ? '2px solid #E21E27' : '1px solid #e0e0e0',
                                                borderRadius: '8px',
                                                overflow: 'hidden',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                cursor: 'pointer',
                                                backgroundColor: selectedPart === part.name ? '#FFEBEE' : '#fbfbfb',
                                                transition: 'all 0.3s ease',
                                            }}
                                            onClick={() => handlePartSelection(part.name)}
                                        >
                                            <Box sx={{
                                                padding: '8px',
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                height: '120px',
                                                backgroundColor: selectedPart === part.name ? '#FFEBEE' : '#fbfbfb',
                                            }}>
                                                <img
                                                    src={part.img}
                                                    alt={part.name}
                                                    style={{
                                                        maxWidth: '100%',
                                                        maxHeight: '100%',
                                                        objectFit: 'contain'
                                                    }}
                                                />
                                            </Box>
                                            <Box sx={{
                                                borderTop: '1px solid #000000',
                                                padding: '12px',
                                                backgroundColor: selectedPart === part.name ? '#FFEBEE' : '#f9f9f9'
                                            }}>
                                                <Typography variant="body2" sx={{
                                                    textAlign: 'center',
                                                    fontWeight: '500',
                                                    color: selectedPart === part.name ? '#E21E27' : 'inherit',
                                                }}>
                                                    {part.name}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>
                            </>
                        )}
                    </Box>
                </Box>

                {/* Products Display Section */}
                {selectedPart && (
                    <Box sx={{ mt: 4 }}>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                            Products for {selectedPart}
                        </Typography>
                        
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                <Typography>Loading products...</Typography>
                            </Box>
                        ) : products.length === 0 ? (
                            <Box sx={{ 
                                textAlign: 'center', 
                                py: 4, 
                                backgroundColor: '#f5f5f5', 
                                borderRadius: '8px' 
                            }}>
                                <Typography variant="body1" color="textSecondary">
                                    No products found for this part category.
                                </Typography>
                            </Box>
                        ) : (
                            <Box sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                                gap: '24px',
                                mt: 2
                            }}>
                                {products.map((product) => (
                                    <Box
                                        key={product._id}
                                        sx={{
                                            border: '1px solid #e0e0e0',
                                            borderRadius: '12px',
                                            overflow: 'hidden',
                                            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                                            backgroundColor: '#fff',
                                            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                                            cursor: 'pointer',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: '0 8px 16px rgba(0,0,0,0.15)'
                                            }
                                        }}
                                        onClick={() => {
                                            // Handle product click - navigate to product detail page
                                            console.log('Navigate to product:', product._id);
                                        }}
                                    >
                                        {/* Product Image */}
                                        <Box sx={{
                                            height: '200px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: '#f8f8f8',
                                            overflow: 'hidden'
                                        }}>
                                            {product.image ? (
                                                <img
                                                    src={`http://localhost:3002/uploads/${product.image}`}
                                                    alt={product.title}
                                                    style={{
                                                        maxWidth: '100%',
                                                        maxHeight: '100%',
                                                        objectFit: 'contain'
                                                    }}
                                                />
                                            ) : (
                                                <Typography variant="body2" color="textSecondary">
                                                    No Image
                                                </Typography>
                                            )}
                                        </Box>

                                        {/* Product Details */}
                                        <Box sx={{ p: 2 }}>
                                            <Typography 
                                                variant="h6" 
                                                sx={{ 
                                                    fontWeight: 'bold',
                                                    mb: 1,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                {product.title}
                                            </Typography>
                                            
                                            {product.description && (
                                                <Typography 
                                                    variant="body2" 
                                                    color="textSecondary" 
                                                    sx={{ 
                                                        mb: 2,
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient: 'vertical'
                                                    }}
                                                >
                                                    {product.description}
                                                </Typography>
                                            )}

                                            <Box sx={{ 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                alignItems: 'center',
                                                mt: 'auto'
                                            }}>
                                                <Typography 
                                                    variant="h6" 
                                                    sx={{ 
                                                        color: '#E21E27', 
                                                        fontWeight: 'bold' 
                                                    }}
                                                >
                                                    ${product.price}
                                                </Typography>
                                                
                                                <Typography 
                                                    variant="caption" 
                                                    sx={{ 
                                                        backgroundColor: '#f0f0f0',
                                                        padding: '4px 8px',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem'
                                                    }}
                                                >
                                                    {product.destination.replace('Parts Category - ', '')}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                ))}
                            </Box>
                        )}
                    </Box>
                )}
            </>
        );
    };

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

    const renderModelStep = () => (
        <>
            <Typography variant="h5" component="h2" sx={{ mb: 0.5, fontWeight: 'bold', textAlign: 'center' }}>
                <span style={{ color: '#E21E27' }}>HONDA</span> Motorcycle
            </Typography>
            <Typography variant="subtitle1" sx={{ mb: 3, textAlign: 'center' }}>
                Choose the Model of your Motorcycle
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
                {modelOptions.map((model) => (
                    <OptionButton
                        key={model}
                        selected={selectedModel === model}
                        onClick={() => handleOptionSelect(model)}
                        sx={{ minWidth: '100px', margin: '8px' }}
                    >
                        {model}
                    </OptionButton>
                ))}
            </Box>
        </>
    );

    const renderCountryStep = () => (
        <>
            <Typography variant="h5" component="h2" sx={{ mb: 0.5, fontWeight: 'bold', textAlign: 'center' }}>
                <span style={{ color: '#E21E27' }}>HONDA</span> Motorcycle
            </Typography>
            <Typography variant="subtitle1" sx={{
                mb: 3, textAlign: 'center', paddingBottom: '16px', // Add some padding
                borderBottom: '1px solid #000000' // Add the border line }}> 
            }}>
                Born in a post- war garage, Honda turned simple dreams into legendary bikes. The Super Cub put the world on two wheels, while
                the CB750 rewrote the rules. Today, from bulletproof commuters to track weapons, every Honda carries the same promise: <br></br>
                Ride harder, ride longer.
            </Typography>

            <Box sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                mb: 2,
                alignItems: 'center',
                width: '100%',
                paddingRight: '28px' // Add some right padding for better spacing
            }}>
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px' // Adds consistent spacing between elements
                }}>
                    <Typography variant="body2" sx={{
                        fontWeight: 500,
                        color: 'text.secondary'
                    }}>
                        Filters
                    </Typography>
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '4px',
                        padding: '6px 12px',
                        '&:hover': {
                            borderColor: 'text.primary'
                        }
                    }}>
                        <Typography variant="body2" sx={{
                            mr: 1,
                            color: 'text.secondary'
                        }}>
                            Sort by:
                        </Typography>
                        <select
                            value={sortOption}
                            onChange={(e) => setSortOption(e.target.value)}
                            style={{
                                border: 'none',
                                outline: 'none',
                                backgroundColor: 'transparent',
                                cursor: 'pointer',
                                color: 'inherit',
                                fontSize: '0.875rem',
                                fontFamily: 'inherit'
                            }}
                        >
                            <option value="default">Default</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="name-asc">Name: A-Z</option>
                            <option value="name-desc">Name: Z-A</option>
                        </select>
                    </Box>
                </Box>
            </Box>

            {/* First row */}
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                width: '100%',
                mb: 3
            }}>
                {motorcycleModels.slice(0, 3).map((model, index) => (
                    <ModelCard key={index}>
                        {/* Add this Box at the beginning of each ModelCard */}
                        <Box sx={{
                            position: 'absolute',
                            top: '5px',
                            right: '5px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            zIndex: 1
                        }}>
                            <Box sx={{
                                width: '33px',
                                height: '33px',
                                borderRadius: '50%',
                                backgroundColor: 'white',
                                border: '1px solid #a9a9a9',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                overflow: 'hidden'
                            }}>
                                <img
                                    src={`/flags/${model.country}.png`} // Assuming you add countryCode to your model data
                                    alt={model.country}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                            </Box>
                            <Typography variant="caption" sx={{
                                fontSize: '0.6rem',
                                fontWeight: 'bold',
                                color: '#000000',
                                textAlign: 'center',
                                mt: '2px'
                            }}>
                                {model.country}
                            </Typography>
                        </Box>

                        <Box sx={{
                            width: '100%',
                            height: '180px',
                            mb: 2,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            overflow: 'hidden'
                        }}>
                            <img
                                src={model.mainImage}
                                alt={model.name}
                                style={{
                                    maxWidth: '100%',
                                    maxHeight: '100%',
                                    objectFit: 'contain'
                                }}
                            />
                        </Box>
                        <Box sx={{
                            display: 'flex',
                            width: '100%',
                            mb: 2,
                            justifyContent: model.colorOptions.length === 2 ? 'center' : 'space-between',
                            gap: '5%'
                        }}>
                            {model.colorOptions.map((colorImg, idx) => (
                                <React.Fragment key={idx}>
                                    <ColorOption onClick={() => setExpandedColorImage(colorImg)}>
                                        <img
                                            src={colorImg}
                                            alt={`Color ${idx + 1}`}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    </ColorOption>
                                    {expandedColorImage === colorImg && (
                                        <ExpandedColorPopup>
                                            <PopupContent>
                                                <CloseButton onClick={() => setExpandedColorImage(null)}>
                                                    <CloseIcon />
                                                </CloseButton>
                                                <img
                                                    src={colorImg}
                                                    alt={`Expanded Color ${idx + 1}`}
                                                    style={{
                                                        maxWidth: '100%',
                                                        maxHeight: 'calc(80vh - 60px)',
                                                        objectFit: 'contain'
                                                    }}
                                                />
                                            </PopupContent>
                                        </ExpandedColorPopup>
                                    )}
                                </React.Fragment>
                            ))}
                        </Box>
                        <Typography variant="h6" sx={{
                            fontWeight: 'bold',
                            mb: -1, // Reduced margin bottom to close gap with Honda NX
                            textAlign: 'left',
                            fontSize: '1.05rem' // Slightly smaller than default h6
                        }}>
                            {model.name}
                        </Typography>
                        <Typography variant="body2" sx={{
                            fontWeight: 'bold', // Made bold
                            mb: 1.5, // Increased margin bottom to create space before displacement
                            textAlign: 'left',
                            fontSize: '1.05rem' // Same size as model name
                        }}>
                            {model.model}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Displacement: {model.displacement}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Year: {model.year}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Model code: {model.modelCode}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                            Colour: {model.color}
                        </Typography>
                        <ViewDiagramButton onClick={() => setActiveStep(6)}>
                            View Diagram
                        </ViewDiagramButton>
                    </ModelCard>
                ))}
            </Box>

            {/* Second row */}
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                width: '100%',
                mb: 3
            }}>
                {motorcycleModels.slice(3, 6).map((model, index) => (
                    <ModelCard key={index + 3}>
                        {/* Add this Box at the beginning of each ModelCard */}
                        <Box sx={{
                            position: 'absolute',
                            top: '5px',
                            right: '5px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            zIndex: 1
                        }}>
                            <Box sx={{
                                width: '33px',
                                height: '33px',
                                borderRadius: '50%',
                                backgroundColor: 'white',
                                border: '1px solid #a9a9a9',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                overflow: 'hidden'
                            }}>
                                <img
                                    src={`/flags/${model.country}.png`} // Assuming you add countryCode to your model data
                                    alt={model.country}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                            </Box>
                            <Typography variant="caption" sx={{
                                fontSize: '0.6rem',
                                fontWeight: 'bold',
                                color: '#000000',
                                textAlign: 'center',
                                mt: '2px'
                            }}>
                                {model.country}
                            </Typography>
                        </Box>
                        <Box sx={{
                            width: '100%',
                            height: '180px',
                            mb: 2,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            overflow: 'hidden'
                        }}>
                            <img
                                src={model.mainImage}
                                alt={model.name}
                                style={{
                                    maxWidth: '100%',
                                    maxHeight: '100%',
                                    objectFit: 'contain'
                                }}
                            />
                        </Box>
                        <Box sx={{
                            display: 'flex',
                            width: '100%',
                            mb: 2,
                            justifyContent: model.colorOptions.length === 2 ? 'center' : 'space-between',
                            gap: '5%'
                        }}>
                            {model.colorOptions.map((colorImg, idx) => (
                                <React.Fragment key={idx}>
                                    <ColorOption onClick={() => setExpandedColorImage(colorImg)}>
                                        <img
                                            src={colorImg}
                                            alt={`Color ${idx + 1}`}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    </ColorOption>
                                    {expandedColorImage === colorImg && (
                                        <ExpandedColorPopup>
                                            <PopupContent>
                                                <CloseButton onClick={() => setExpandedColorImage(null)}>
                                                    <CloseIcon />
                                                </CloseButton>
                                                <img
                                                    src={colorImg}
                                                    alt={`Expanded Color ${idx + 1}`}
                                                    style={{
                                                        maxWidth: '100%',
                                                        maxHeight: 'calc(80vh - 60px)',
                                                        objectFit: 'contain'
                                                    }}
                                                />
                                            </PopupContent>
                                        </ExpandedColorPopup>
                                    )}
                                </React.Fragment>
                            ))}
                        </Box>
                        <Typography variant="h6" sx={{
                            fontWeight: 'bold',
                            mb: -1,
                            textAlign: 'left',
                            fontSize: '1.05rem'
                        }}>
                            {model.name}
                        </Typography>
                        <Typography variant="body2" sx={{
                            fontWeight: 'bold',
                            mb: 1.5,
                            textAlign: 'left',
                            fontSize: '1.05rem'
                        }}>
                            {model.model}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Displacement: {model.displacement}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Year: {model.year}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Model code: {model.modelCode}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                            Colour: {model.color}
                        </Typography>
                        <ViewDiagramButton onClick={() => setActiveStep(6)}>
                            View Diagram
                        </ViewDiagramButton>
                    </ModelCard>
                ))}
            </Box>

            {/* Third row */}
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                width: '100%',
                mb: 3
            }}>
                {motorcycleModels.slice(6, 9).map((model, index) => (
                    <ModelCard key={index + 6}>
                        {/* Add this Box at the beginning of each ModelCard */}
                        <Box sx={{
                            position: 'absolute',
                            top: '5px',
                            right: '5px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            zIndex: 1
                        }}>
                            <Box sx={{
                                width: '33px',
                                height: '33px',
                                borderRadius: '50%',
                                backgroundColor: 'white',
                                border: '1px solid #a9a9a9',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                overflow: 'hidden'
                            }}>
                                <img
                                    src={`/flags/${model.country}.png`} // Assuming you add countryCode to your model data
                                    alt={model.country}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                            </Box>
                            <Typography variant="caption" sx={{
                                fontSize: '0.6rem',
                                fontWeight: 'bold',
                                color: '#000000',
                                textAlign: 'center',
                                mt: '2px'
                            }}>
                                {model.country}
                            </Typography>
                        </Box>
                        <Box sx={{
                            width: '100%',
                            height: '180px',
                            mb: 2,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            overflow: 'hidden'
                        }}>
                            <img
                                src={model.mainImage}
                                alt={model.name}
                                style={{
                                    maxWidth: '100%',
                                    maxHeight: '100%',
                                    objectFit: 'contain'
                                }}
                            />
                        </Box>
                        <Box sx={{
                            display: 'flex',
                            width: '100%',
                            mb: 2,
                            justifyContent: model.colorOptions.length === 2 ? 'center' : 'space-between',
                            gap: '5%'
                        }}>
                            {model.colorOptions.map((colorImg, idx) => (
                                <React.Fragment key={idx}>
                                    <ColorOption onClick={() => setExpandedColorImage(colorImg)}>
                                        <img
                                            src={colorImg}
                                            alt={`Color ${idx + 1}`}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    </ColorOption>
                                    {expandedColorImage === colorImg && (
                                        <ExpandedColorPopup>
                                            <PopupContent>
                                                <CloseButton onClick={() => setExpandedColorImage(null)}>
                                                    <CloseIcon />
                                                </CloseButton>
                                                <img
                                                    src={colorImg}
                                                    alt={`Expanded Color ${idx + 1}`}
                                                    style={{
                                                        maxWidth: '100%',
                                                        maxHeight: 'calc(80vh - 60px)',
                                                        objectFit: 'contain'
                                                    }}
                                                />
                                            </PopupContent>
                                        </ExpandedColorPopup>
                                    )}
                                </React.Fragment>
                            ))}
                        </Box>
                        <Typography variant="h6" sx={{
                            fontWeight: 'bold',
                            mb: -1,
                            textAlign: 'left',
                            fontSize: '1.05rem'
                        }}>
                            {model.name}
                        </Typography>
                        <Typography variant="body2" sx={{
                            fontWeight: 'bold',
                            mb: 1.5,
                            textAlign: 'left',
                            fontSize: '1.05rem'
                        }}>
                            {model.model}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Displacement: {model.displacement}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Year: {model.year}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Model code: {model.modelCode}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                            Colour: {model.color}
                        </Typography>
                        <ViewDiagramButton onClick={() => setActiveStep(6)}>
                            View Diagram
                        </ViewDiagramButton>
                    </ModelCard>
                ))}
            </Box>
        </>
    );

    // Move this array outside of the JSX to avoid syntax errors
    const buttonAndPopupPositions = [
        { // Button 1
            button: { top: '33.5%', left: '68%' },
            popup: { top: 'calc(33.5% - 60px)', left: 'calc(68% + 120px)' }
        },
        { // Button 2 - first instance
            button: { top: '77%', left: '49.5%' },
            popup: { top: 'calc(77% - 60px)', left: 'calc(49.5% + 120px)' }
        },
        { // Button 2 - second instance
            button: { top: '60%', left: '45%' },
            popup: { top: 'calc(60% - 60px)', left: 'calc(40% + 120px)' }
        },
        { // Button 2 - third instance
            button: { top: '45%', left: '35%' },
            popup: { top: 'calc(45% - 60px)', left: 'calc(35% + 120px)' }
        },
        { // Button 3 - first instance
            button: { top: '14.5%', left: '63%' },
            popup: { top: 'calc(14.5% - 60px)', left: 'calc(63% + 120px)' }
        },
        { // Button 3 - second instance
            button: { top: '20%', left: '60%' },
            popup: { top: 'calc(20% - 60px)', left: 'calc(60% + 120px)' }
        },
        { // Button 3 - third instance
            button: { top: '25%', left: '65%' },
            popup: { top: 'calc(25% - 60px)', left: 'calc(65% + 120px)' }
        },
        { // Button 4 - first instance
            button: { top: '70%', left: '77.5%' },
            popup: { top: 'calc(70% - 60px)', left: 'calc(77.5% + 120px)' }
        },
        { // Button 4 - second instance
            button: { top: '65%', left: '80%' },
            popup: { top: 'calc(65% - 60px)', left: 'calc(80% + 120px)' }
        },
        { // Button 4 - third instance
            button: { top: '60%', left: '75%' },
            popup: { top: 'calc(60% - 60px)', left: 'calc(75% + 120px)' }
        }
    ];

    const renderViewDiagramStep = () => {
        // Define all button and popup positions in one array
        const partPositions = [
            // Part 1 (only one instance)
            {
                partId: 1,
                button: { top: '33.5%', left: '68%' },
                popup: { top: 'calc(33.5% - 60px)', left: 'calc(68% + 120px)' }
            },
            // Part 2 (three instances)
            {
                partId: 2,
                button: { top: '77%', left: '49.5%' },
                popup: { top: 'calc(77% - 60px)', left: 'calc(49.5% + 120px)' }
            },
            {
                partId: 2,
                button: { top: '91.5%', left: '61%' },
                popup: { top: 'calc(91.5% - 60px)', left: 'calc(61% + 120px)' }
            },
            {
                partId: 2,
                button: { top: '11%', left: '69%' },
                popup: { top: 'calc(11% - 60px)', left: 'calc(69% + 120px)' }
            },
            // Part 3 (three instances)
            {
                partId: 3,
                button: { top: '14.5%', left: '64%' },
                popup: { top: 'calc(14.5% - 60px)', left: 'calc(63% + 120px)' }
            },
            {
                partId: 3,
                button: { top: '81%', left: '55%' },
                popup: { top: 'calc(81% - 60px)', left: 'calc(55% + 120px)' }
            },
            {
                partId: 3,
                button: { top: '87.5%', left: '44%' },
                popup: { top: 'calc(87.5% - 60px)', left: 'calc(44% + 120px)' }
            },
            // Part 4 (three instances)
            {
                partId: 4,
                button: { top: '70%', left: '77.3%' },
                popup: { top: 'calc(70% - 60px)', left: 'calc(77.3% + 120px)' }
            },
            {
                partId: 4,
                button: { top: '34.5%', left: '20.8%' },
                popup: { top: 'calc(34.5% - 60px)', left: 'calc(20.8% + 120px)' }
            },
            {
                partId: 4,
                button: { top: '47%', left: '15.3%' },
                popup: { top: 'calc(47% - 60px)', left: 'calc(15.3% + 120px)' }
            }
        ];

        return (
            <>
                <Typography variant="h4" component="h2" sx={{
                    mb: 3,
                    fontWeight: 'bold',
                    textAlign: 'center',
                    fontSize: '1.8rem',
                    color: '#333'
                }}>
                    HEADLIGHT
                </Typography>

                <Box sx={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: '800px',
                    margin: '0 auto',
                    mb: 4
                }}>
                    {/* Diagram image */}
                    <img
                        src="/parts/frame/Headlight.png"
                        alt="Headlight Diagram"
                        style={{
                            width: '100%',
                            height: 'auto',
                            border: '1px solid #a9a9a9',
                            borderRadius: '8px'
                        }}
                    />

                    {/* Render buttons for each part position */}
                    {partPositions.map((position, index) => {
                        const part = partsData.find(p => p.id === position.partId);
                        return (
                            <NumberButton
                                key={`${position.partId}-${index}`}
                                style={{
                                    top: position.button.top,
                                    left: position.button.left,
                                    transform: 'translate(-50%, -50%)'
                                }}
                                onClick={() => setSelectedPart({
                                    ...part,
                                    positionIndex: index,
                                    buttonPosition: position.button,
                                    popupPosition: position.popup
                                })}
                            >
                                {position.partId}
                            </NumberButton>
                        );
                    })}

                        {/* Render popup for selected part */}
                        {selectedPart && (
                        <>
                            {/* Connecting line */}
                            <Box sx={{
                                position: 'absolute',
                                top: selectedPart.buttonPosition.top,
                                left: selectedPart.buttonPosition.left,
                                width: '120px',
                                height: '2px',
                                backgroundColor: '#E21E27',
                                transform: 'translate(16px, -1px)',
                                zIndex: 1
                            }} />

                            {/* Popup */}
                            <Box sx={{
                                position: 'absolute',
                                top: selectedPart.popupPosition.top,
                                left: selectedPart.popupPosition.left,
                                width: '280px',
                                border: '1px solid #e0e0e0',
                                borderRadius: '8px',
                                padding: '16px',
                                backgroundColor: '#f9f9f9',
                                zIndex: 2,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    top: '50%',
                                    left: '-10px',
                                    width: '0',
                                    height: '0',
                                    borderTop: '10px solid transparent',
                                    borderBottom: '10px solid transparent',
                                    borderRight: '10px solid #e0e0e0',
                                    transform: 'translateY(-50%)'
                                },
                                '&::after': {
                                    content: '""',
                                    position: 'absolute',
                                    top: '50%',
                                    left: '-9px',
                                    width: '0',
                                    height: '0',
                                    borderTop: '10px solid transparent',
                                    borderBottom: '10px solid transparent',
                                    borderRight: '10px solid #f9f9f9',
                                    transform: 'translateY(-50%)'
                                }
                            }}>
                                <Typography variant="h6" sx={{
                                    fontWeight: 'bold',
                                    mb: 1,
                                    fontSize: '1rem'
                                }}>
                                    {selectedPart.name}
                                </Typography>
                                <Typography variant="body2" sx={{
                                    mb: 1,
                                    fontSize: '0.9rem',
                                    color: '#555'
                                }}>
                                    {selectedPart.code}
                                </Typography>
                                <Typography variant="h6" sx={{
                                    fontWeight: 'bold',
                                    mb: 1,
                                    fontSize: '1.1rem',
                                    color: '#E21E27'
                                }}>
                                    ${selectedPart.price.toFixed(2)}
                                </Typography>
                                <Typography variant="body2" sx={{
                                    color: '#666',
                                    mb: 2,
                                    fontSize: '0.8rem'
                                }}>
                                    Unit Price Ind. Tax
                                </Typography>
                                <Box sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px'
                                }}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        backgroundColor: 'white',
                                        borderRadius: '20px',
                                        padding: '4px 8px',
                                        border: '1px solid #e0e0e0'
                                    }}>
                                        <Button
                                            variant="text"
                                            onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                                            sx={{
                                                minWidth: '32px',
                                                padding: '4px',
                                                color: '#E21E27',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(226, 30, 39, 0.1)'
                                                }
                                            }}
                                        >
                                            -
                                        </Button>
                                        <input
                                            type="number"
                                            value={quantity}
                                            onChange={(e) => {
                                                const value = parseInt(e.target.value);
                                                if (!isNaN(value) && value >= 1) {
                                                    setQuantity(value);
                                                }
                                            }}
                                            min="1"
                                            style={{
                                                width: '40px',
                                                textAlign: 'center',
                                                border: 'none',
                                                outline: 'none',
                                                fontSize: '1rem',
                                                padding: '4px'
                                            }}
                                        />
                                        <Button
                                            variant="text"
                                            onClick={() => setQuantity(prev => prev + 1)}
                                            sx={{
                                                minWidth: '32px',
                                                padding: '4px',
                                                color: '#E21E27',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(226, 30, 39, 0.1)'
                                                }
                                            }}
                                        >
                                            +
                                        </Button>
                                    </Box>
                                    
                                    <Box sx={{ marginLeft: '8px' }}>
                                        <IconButton onClick={() => {
                                        handleAddToCart();
                                        }} sx={{ p: 0 }}>
                                        <img src="/Add_To_Cart.png" alt="Add to Cart" style={{ height: '40px' }} />
                                        </IconButton>


                                    </Box>
                                </Box>
                            </Box>
                        </>
                    )}
                </Box>
            </>
        );
    };

    const renderCurrentStep = () => {
        switch (activeStep) {
            case 1:
                return renderDisplacementStep();
            case 2:
                return renderPartsCategoryStep();
            case 3:
                return renderYearStep();
            case 4:
                return renderModelStep();
            case 5:
                return renderCountryStep();
            case 6:
                return renderViewDiagramStep();
            default:
                return renderDisplacementStep();
        }
    };

    return (
        <Container maxWidth="lg" sx={{ pl: 0 }}>
            <div className="breadcrumb" style={{ marginBottom: '55px', marginLeft: '-90px' }}>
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

                {activeStep < 6 && (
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
                        {(activeStep >= 1 && activeStep <= 4) && (
                            <NextButton
                                onClick={() => setActiveStep(activeStep + 1)}
                                sx={{ ml: activeStep > 1 ? 2 : 0 }}
                            >
                                Next
                            </NextButton>
                        )}
                    </Box>
                )}

                {activeStep === 6 && (
                    <Box sx={{
                        position: { xs: 'static', sm: 'absolute' },
                        right: { sm: '-20px', md: '-40px', lg: '-60px' },
                        bottom: 0,
                        mt: { xs: 2, sm: 0 },
                        alignSelf: { xs: 'flex-end', sm: 'auto' },
                        px: { xs: 2, sm: 0 },
                        display: 'flex'
                    }}>
                        <BackButton onClick={handleBack}>
                            Back
                        </BackButton>
                    </Box>
                )}
            </Box>

                <Snackbar
                open={successSnackbar}
                autoHideDuration={2500}
                onClose={() => setSuccessSnackbar(false)}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                <Alert severity="success" sx={{ width: '100%' }}>
                    Item added to cart successfully!
                </Alert>
                </Snackbar>

                <Snackbar
                open={errorSnackbar}
                autoHideDuration={3500}
                onClose={() => setErrorSnackbar(false)}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                <Alert severity="error" sx={{ width: '100%' }}>
                    {errorMsg}
                </Alert>
                </Snackbar>
        </Container>
    );
};

export default ProductsPage;
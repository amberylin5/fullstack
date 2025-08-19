import React, { useState, useEffect } from 'react';
import { Box, Typography, Container, Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import '../../../styles/PageLayout.css';
import axios from 'axios';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { motion } from "framer-motion";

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

const ProductsPage = () => {
    const [activeStep, setActiveStep] = useState(1);
    const [selectedDisplacement, setSelectedDisplacement] = useState('');
    const [selectedPartsCategory, setSelectedPartsCategory] = useState('');
    const [selectedYear, setSelectedYear] = useState('');
    const [expandedRange, setExpandedRange] = useState(null);
    const [expandedDecade, setExpandedDecade] = useState(null);
    const [selectedPart, setSelectedPart] = useState(null);
    const [posting, setPosting] = useState(false);
    const [successSnackbar, setSuccessSnackbar] = useState(false);
    const [errorSnackbar, setErrorSnackbar] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const userEmail = localStorage.getItem('userEmail');
    const [engineProducts, setEngineProducts] = useState([]);
    const [frameProducts, setFrameProducts] = useState([]);

    const fetchProductsByCategory = async (category) => {
        try {
            const response = await fetch(`http://localhost:3001/api/products?destination=${encodeURIComponent(category)}`);
            if (!response.ok) throw new Error('Failed to fetch products');
            const data = await response.json();

            if (category === "Parts Category: Engine") {
                setEngineProducts(data);
            } else if (category === "Parts Category: Frame") {
                setFrameProducts(data);
            }
        } catch (err) {
            console.error('Error fetching category products:', err);
        }
    };

    useEffect(() => {
        if (selectedPartsCategory === "Engine" && engineProducts.length === 0) {
            fetchProductsByCategory("Parts Category: Engine");
        } else if (selectedPartsCategory === "Frame" && frameProducts.length === 0) {
            fetchProductsByCategory("Parts Category: Frame");
        }
    }, [selectedPartsCategory, engineProducts.length, frameProducts.length]);

    const formatOption = (option) => {
        if (option === 'Electric') return 'Electric';
        return option.toLowerCase();
    };

    const displacementOptions = [
        { label: '< 200 cc', value: 130 },
        { label: '201 - 400 cc', value: 400 },
        { label: '401 - 1000 cc', value: 700 },
        { label: '> 1000 cc', value: 1200 }
    ];

    const yearOptions = (() => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let year = currentYear; year >= currentYear - 19; year--) {
            years.push(year);
        }
        return years;
    })();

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
                {/* Dotted line - modified to be shorter and dotted */}
                <Box sx={{
                    position: 'absolute',
                    top: '20px',
                    left: '200px',  // Adjusted to start after first step
                    right: '200px', // Adjusted to end before last step
                    height: '2px',
                    backgroundImage: 'repeating-linear-gradient(to right, #6D6D6D 0, #6D6D6D 4px, transparent 4px, transparent 8px)',
                    zIndex: 0,
                }} />

                <Box sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    position: 'relative',
                    width: '100%',
                    alignItems: 'flex-start',
                    gap: '300px' // Add gap between steps
                }}>
                    {[1, 2, 3].map((step) => (
                        <Box
                            key={step}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center', // Align items to the left
                                position: 'relative',
                                flex: '0 0 auto'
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
                                {step === 1 && "Motor Details"}
                                {step === 2 && "Parts Category"}
                                {step === 3 && "View Diagram"}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        );
    };

    const renderCombinedStep = () => {
        // Separate handlers for each selection type
        const handleDisplacementSelect = (option) => {
            setSelectedDisplacement(option);
        };

        const handleYearSelect = (option) => {
            setSelectedYear(option);
        };

        return (
            <>
                <Typography variant="h5" component="h2" sx={{ mb: 0.5, fontWeight: 'bold', textAlign: 'center' }}>
                    <span style={{ color: '#E21E27' }}>HONDA</span> Motorcycle
                </Typography>
                <Typography variant="subtitle1" sx={{ mb: 3, textAlign: 'center' }}>
                    Select your motorcycle specifications
                </Typography>

                {/* Engine Size Section */}
                <Typography variant="h6" component="h3" sx={{ mb: 2, fontWeight: 'bold', textAlign: 'left' }}>
                    1. Select Engine Size (Displacement)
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
                    flexDirection: 'column',
                    alignItems: 'center'
                }}>
                    {/* Speedometer */}
                    <Box sx={{
                        position: 'relative',
                        width: '300px',
                        height: '150px',
                        marginBottom: '20px'
                    }}>
                        {/* Speedometer background */}
                        <svg width="300" height="150" viewBox="0 0 300 150">
                            {/* Background arc */}
                            <path
                                d="M50,150 A100,100 0 0,1 250,150"
                                fill="none"
                                stroke="#e0e0e0"
                                strokeWidth="30"
                            />
                            {/* Color-coded segments - clockwise from left to right */}
                            <path
                                d="M50,150 A100,100 0 0,1 90,70"
                                fill="none"
                                stroke="#F44336" // Red (<200)
                                strokeWidth="30"
                                strokeLinecap="round"
                            />
                            <path
                                d="M85,75 A100,100 0 0,1 150,50"
                                fill="none"
                                stroke="#FFC107" // Yellow (201-400)
                                strokeWidth="30"
                                strokeLinecap="round"
                            />
                            <path
                                d="M150,50 A100,100 0 0,1 215,75"
                                fill="none"
                                stroke="#4CAF50" // Green (401-1000)
                                strokeWidth="30"
                                strokeLinecap="round"
                            />
                            <path
                                d="M213,75 A100,100 0 0,1 250,150"
                                fill="none"
                                stroke="#2196F3" // Blue (>1000)
                                strokeWidth="30"
                                strokeLinecap="round"
                            />
                        </svg>

                        {/* Needle - rotating clockwise from left (-90deg) to right (90deg) */}
                        <motion.div
                            style={{
                                position: 'absolute',
                                left: '150px',
                                top: '150px',
                                width: '3px',
                                height: '80px',
                                backgroundColor: '#E21E27',
                                originY: 0,
                                transformOrigin: 'bottom center',
                                transform: 'rotate(-90deg)' // Start position (pointing left)
                            }}
                            animate={{
                                rotate: selectedDisplacement
                                    ? 90 + (selectedDisplacement.value / 1200 * 180) // Positive rotation for clockwise
                                    : 90
                            }}
                            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        />

                        {/* Center circle */}
                        <div style={{
                            position: 'absolute',
                            left: '145px',
                            top: '145px',
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: '#E21E27'
                        }} />
                    </Box>

                    {/* Displacement buttons */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
                        {displacementOptions.map((option) => (
                            <OptionButton
                                key={option.label}
                                selected={selectedDisplacement?.label === option.label}
                                onClick={() => setSelectedDisplacement(option)}
                            >
                                {option.label}
                            </OptionButton>
                        ))}
                    </Box>
                </Box>

                {/* Year Section */}
                <Typography variant="h6" component="h3" sx={{ mb: 2, fontWeight: 'bold', textAlign: 'left' }}>
                    2. Select Manufacturing Year
                </Typography>
                <Box sx={{
                    width: '100%',
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    mb: 4,
                    padding: '16px'
                }}>
                    <Box sx={{
                        display: 'flex',
                        overflowX: 'auto',
                        gap: '8px',
                        paddingBottom: '8px',
                        scrollbarWidth: 'thin',
                        '&::-webkit-scrollbar': {
                            height: '6px'
                        },
                        '&::-webkit-scrollbar-thumb': {
                            backgroundColor: '#E21E27',
                            borderRadius: '3px'
                        }
                    }}>
                        {yearOptions.map((year) => (
                            <motion.div
                                key={year}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <OptionButton
                                    selected={selectedYear === year}
                                    onClick={() => setSelectedYear(year)}
                                    sx={{
                                        minWidth: '90px',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}
                                >
                                    {year === new Date().getFullYear() && (
                                        <motion.div
                                            style={{
                                                position: 'absolute',
                                                top: '-10px',
                                                right: '-10px',
                                                backgroundColor: '#E21E27',
                                                color: 'white',
                                                fontSize: '10px',
                                                fontWeight: 'bold',
                                                padding: '2px 8px',
                                                borderRadius: '10px',
                                                transform: 'rotate(15deg)'
                                            }}
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ delay: 0.2 }}
                                        >
                                        </motion.div>
                                    )}
                                    {year}
                                </OptionButton>
                            </motion.div>
                        ))}
                    </Box>
                </Box>
            </>
        );
    };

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
                return "Parts Category: Engine";
            } else if (frameParts.includes(partName)) {
                return "Parts Category: Frame";
            }
            return "Parts Category";
        };

        // Update destination when part is selected and fetch products
        const handlePartSelection = (partName) => {
            setSelectedPart(partName);
            const destination = getDestination(partName);
            fetchProductsByCategory(destination);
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
                                {/* Fetched Products from DB - Engine */}
                                {engineProducts.length > 0 && (
                                    <Box sx={{ padding: '16px', borderBottom: '1px solid #ddd' }}>
                                        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>Available Products</Typography>
                                        <Box sx={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            justifyContent: 'space-between',
                                            gap: '16px'
                                        }}>
                                            {engineProducts.map((product) => (
                                                <Box
                                                    key={product.id}
                                                    sx={{
                                                        width: '30%',
                                                        border: selectedPart === product.title ? '2px solid #E21E27' : '1px solid #e0e0e0',
                                                        borderRadius: '8px',
                                                        overflow: 'hidden',
                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        cursor: 'pointer',
                                                        backgroundColor: selectedPart === product.title ? '#FFEBEE' : '#fbfbfb',
                                                        transition: 'all 0.3s ease',
                                                        mb: 2,
                                                    }}
                                                    onClick={() => {
                                                        setSelectedPart(product.title);
                                                    }}
                                                >
                                                    <Box sx={{
                                                        padding: '8px',
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        height: '120px',
                                                        backgroundColor: selectedPart === product.title ? '#FFEBEE' : '#fbfbfb',
                                                    }}>
                                                        <img
                                                            src={`http://localhost:3001/uploads/${product.image}`}
                                                            alt={product.title}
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
                                                        backgroundColor: selectedPart === product.title ? '#FFEBEE' : '#f9f9f9'
                                                    }}>
                                                        <Typography variant="body2" sx={{
                                                            textAlign: 'center',
                                                            fontWeight: 'bold',
                                                            color: selectedPart === product.title ? '#E21E27' : 'inherit',
                                                            mb: 1
                                                        }}>
                                                            {product.title}
                                                            {product.description && product.description !== product.title && (
                                                                <>
                                                                    <br />
                                                                    <span style={{
                                                                        fontWeight: 'normal',
                                                                        fontSize: '0.8rem',
                                                                        color: '#666'
                                                                    }}>
                                                                        {product.description.replace(/"/g, '')}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </Typography>
                                                        <ViewDiagramButton
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedPart(product.title);
                                                                setActiveStep(3);
                                                            }}
                                                            sx={{
                                                                mt: 2,
                                                                backgroundColor: selectedPart === product.title ? '#E21E27' : '#225095',
                                                                '&:hover': {
                                                                    backgroundColor: selectedPart === product.title ? '#C00E17' : '#1a407a',
                                                                }
                                                            }}
                                                        >
                                                            View Diagram
                                                        </ViewDiagramButton>
                                                    </Box>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                )}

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
                                {/* Fetched Products from DB - Frame */}
                                {frameProducts.length > 0 && (
                                    <Box sx={{ padding: '16px', borderBottom: '1px solid #ddd' }}>
                                        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>Available Products</Typography>
                                        <Box sx={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            justifyContent: 'space-between',
                                            gap: '16px'
                                        }}>
                                            {frameProducts.map((product) => (
                                                <Box
                                                    key={product.id}
                                                    sx={{
                                                        width: '30%',
                                                        border: selectedPart === product.title ? '2px solid #E21E27' : '1px solid #e0e0e0',
                                                        borderRadius: '8px',
                                                        overflow: 'hidden',
                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        cursor: 'pointer',
                                                        backgroundColor: selectedPart === product.title ? '#FFEBEE' : '#fbfbfb',
                                                        transition: 'all 0.3s ease',
                                                        mb: 2,
                                                    }}
                                                    onClick={() => {
                                                        setSelectedPart(product.title);
                                                    }}
                                                >
                                                    <Box sx={{
                                                        padding: '8px',
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        height: '120px',
                                                        backgroundColor: selectedPart === product.title ? '#FFEBEE' : '#fbfbfb',
                                                    }}>
                                                        <img
                                                            src={`http://localhost:3001/uploads/${product.image}`}
                                                            alt={product.title}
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
                                                        backgroundColor: selectedPart === product.title ? '#FFEBEE' : '#f9f9f9'
                                                    }}>
                                                        <Typography variant="body2" sx={{
                                                            textAlign: 'center',
                                                            fontWeight: 'bold', // Make title bold
                                                            color: selectedPart === product.title ? '#E21E27' : 'inherit',
                                                            mb: 1 // Add margin bottom
                                                        }}>
                                                            {product.title}
                                                            {product.description && product.description !== product.title && (
                                                                <>
                                                                    <br />
                                                                    <span style={{
                                                                        fontWeight: 'normal',
                                                                        fontSize: '0.8rem',
                                                                        color: '#666'
                                                                    }}>
                                                                        {product.description.replace(/"/g, '')}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </Typography>
                                                        <ViewDiagramButton
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedPart(product.title);
                                                                setActiveStep(3);
                                                            }}
                                                            sx={{
                                                                mt: 2,
                                                                backgroundColor: selectedPart === product.title ? '#E21E27' : '#225095',
                                                                '&:hover': {
                                                                    backgroundColor: selectedPart === product.title ? '#C00E17' : '#1a407a',
                                                                }
                                                            }}
                                                        >
                                                            View Diagram
                                                        </ViewDiagramButton>
                                                    </Box>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                )}

                                {/* Hardcoded frame parts below */}
                                <Box sx={{
                                    padding: '16px',
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    gap: '16px'
                                }}>
                                    {[
                                        { img: "/parts/frame/Headlight.png", name: "HEADLIGHT" },
                                        { img: "/parts/frame/Meter.png", name: "METER" },
                                        { img: "/parts/frame/Mirror.png", name: "MIRROR" },
                                        { img: "/parts/frame/Handle_Lever_Switch_Cable.png", name: "HANDLE LEVER / SWITCH / CABLE" },
                                        { img: "/parts/frame/Front_Brake_Master_Cylinder.png", name: "FRONT BRAKE MASTER CYLINDER" },
                                        { img: "/parts/frame/ABS_Modulator.png", name: "ABS MODULATOR" },
                                        { img: "/parts/frame/Brake_Pipe.png", name: "BRAKE PIPE" },
                                        { img: "/parts/frame/Handle_Pipe_Top_Bridge.png", name: "HANDLE PIPE / TOP BRIDGE" },
                                        { img: "/parts/frame/Steering_Stem.png", name: "STEERING STEM" },
                                        { img: "/parts/frame/Front_Fender.png", name: "FRONT FENDER" },
                                        { img: "/parts/frame/Front_Fork.png", name: "FRONT FORK" },
                                        { img: "/parts/frame/Front_Brake_Caliper.png", name: "FRONT BRAKE CALIPER" },
                                        { img: "/parts/frame/Front_Wheel.png", name: "FRONT WHEEL" },
                                        { img: "/parts/frame/Rear_Brake_Cylinder_Master.png", name: "REAR BRAKE CYLINDER (MASTER)" },
                                        { img: "/parts/frame/Rear_Brake_Caliper.png", name: "REAR BRAKE CALIPER" },
                                        { img: "/parts/frame/Rear_Wheel.png", name: "REAR WHEEL" },
                                        { img: "/parts/frame/Fuel_Tank_Fuel_Pump.png", name: "FUEL TANK / FUEL PUMP" },
                                        { img: "/parts/frame/Seat.png", name: "SEAT" },
                                        { img: "/parts/frame/Rear_Cowl.png", name: "REAR COWL" },
                                        { img: "/parts/frame/Side_Cover.png", name: "SIDE COVER" },
                                        { img: "/parts/frame/Air_Cleaner.png", name: "AIR CLEANER" },
                                        { img: "/parts/frame/Air_Injection_Solenoid_Valve.png", name: "AIR INJECTION SOLENOID VALVE" },
                                        { img: "/parts/frame/Canister.png", name: "CANISTER" },
                                        { img: "/parts/frame/Exhaust_Muffler.png", name: "EXHAUST MUFFLER" },
                                        { img: "/parts/frame/Pedal.png", name: "PEDAL" },
                                        { img: "/parts/frame/Step.png", name: "STEP" },
                                        { img: "/parts/frame/Side_Stand.png", name: "SIDE STAND" },
                                        { img: "/parts/frame/Swingarm.png", name: "SWINGARM" },
                                        { img: "/parts/frame/Rear_Cushion.png", name: "REAR CUSHION" },
                                        { img: "/parts/frame/Rear_Fender.png", name: "REAR FENDER" },
                                        { img: "/parts/frame/Winker.png", name: "WINKER" },
                                        { img: "/parts/frame/Taillight.png", name: "TAILLIGHT" },
                                        { img: "/parts/frame/Battery.png", name: "BATTERY" },
                                        { img: "/parts/frame/Wire_Harness.png", name: "WIRE HARNESS" },
                                        { img: "/parts/frame/Ignition_Coil.png", name: "IGNITION COIL" },
                                        { img: "/parts/frame/Frame_Body.png", name: "FRAME BODY" },
                                        { img: "/parts/frame/Radiator.png", name: "RADIATOR" },
                                        { img: "/parts/frame/Upper_Cover_Windscreen.png", name: "UPPER COVER / WINDSCREEN" },
                                        { img: "/parts/frame/Middle_Cowl.png", name: "MIDDLE COWL" },
                                        { img: "/parts/frame/Tools.png", name: "TOOLS" },
                                        { img: "/parts/frame/Caution_Label.png", name: "CAUTION LABEL" },
                                        { img: "/parts/frame/Mark_stripe.png", name: "MARK / STRIPE" }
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
                </Box>
            </>
        );
    };

    // Add missing state for DB-driven diagram popup
    const [dbPopupHotspot, setDbPopupHotspot] = React.useState(null);
    const [dbPopupQuantity, setDbPopupQuantity] = React.useState(1);
    const dbPopupRef = React.useRef();

    const renderViewDiagramStep = () => {
        // Defensive: find selected DB product for diagram (Frame/Engine)
        let diagramProduct = null;
        if (selectedPartsCategory === 'Engine' && engineProducts.length > 0) {
            diagramProduct = engineProducts.find(p => p.title === selectedPart && p.image && (p.hotspots || p.textBoxes));
        } else if (selectedPartsCategory === 'Frame' && frameProducts.length > 0) {
            diagramProduct = frameProducts.find(p => p.title === selectedPart && p.image && (p.hotspots || p.textBoxes));
        }

        // Show DB-driven diagram if available
        return (
            <>
                {/* DB-driven interactive diagram */}
                {diagramProduct && diagramProduct.image && (
                    <Box sx={{ position: 'relative', width: '100%', maxWidth: '900px', margin: '0 auto', mb: 4 }}>
                        <img
                            src={diagramProduct.imageUrl || `http://localhost:3001/uploads/${diagramProduct.image}`}
                            alt="Diagram"
                            style={{ width: '100%', height: 'auto', border: '1px solid #a9a9a9', borderRadius: '8px', display: 'block' }}
                        />
                        {/* Hotspots */}
                        {(diagramProduct.hotspots || []).map((hotspot, i) => (
                            <Box
                                key={hotspot.id || i}
                                sx={{
                                    position: 'absolute',
                                    left: `${hotspot.x}%`,
                                    top: `${hotspot.y}%`,
                                    transform: 'translate(-50%, -50%)',
                                    width: 30,
                                    height: 30,
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: hotspot.style?.backgroundColor || '#E21E27',
                                    color: hotspot.style?.color || '#fff',
                                    fontWeight: 'bold',
                                    zIndex: 2,
                                    border: '2px solid #fff',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                    cursor: 'pointer'
                                }}
                                onClick={e => {
                                    e.stopPropagation();
                                    setDbPopupHotspot(hotspot);
                                    setDbPopupQuantity(1); // Reset quantity when opening popup
                                }}
                            >
                                {hotspot.number}
                            </Box>
                        ))}
                        {/* Popup TextBox and red line */}
                        {dbPopupHotspot && (() => {
                            const tb = (diagramProduct.textBoxes || []).find(tb => String(tb.hotspotNumber) === String(dbPopupHotspot.number));
                            if (!tb) return null;
                            // Defensive: check for undefined x/y
                            const hotspotX = dbPopupHotspot.x ?? 0;
                            const hotspotY = dbPopupHotspot.y ?? 0;
                            const popupX = tb.x ?? 0;
                            const popupY = tb.y ?? 0;

                            // Add to Cart handler for popup
                            const handlePopupAddToCart = async () => {
                                if (!userEmail) {
                                    setErrorMsg('Please log in to add items to cart.');
                                    setErrorSnackbar(true);
                                    return;
                                }
                                setPosting(true);
                                try {
                                    const res = await axios.get(`${API_BASE}/api/parts/by-number/${tb.partNumber}`);
                                    const part = res.data;

                                    await axios.post(`${API_BASE}/api/cart`, {
                                        email: userEmail,
                                        partId: part.id,
                                        quantity: dbPopupQuantity,
                                        subPartPrice: tb.price
                                    });
                                    setSuccessSnackbar(true);
                                    setDbPopupHotspot(null); // Optionally close popup
                                } catch (err) {
                                    console.error('Add to cart failed:', err);
                                    setErrorMsg('Failed to add item to cart.');
                                    setErrorSnackbar(true);
                                } finally {
                                    setPosting(false);
                                }
                            };

                            return (
                                <>
                                    {/* Red line from hotspot to textbox */}
                                    <svg
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: '100%',
                                            pointerEvents: 'none',
                                            zIndex: 5
                                        }}
                                    >
                                        <line
                                            x1={`${hotspotX}%`}
                                            y1={`${hotspotY}%`}
                                            x2={`${popupX}%`}
                                            y2={`${popupY}%`}
                                            stroke="#E21E27"
                                            strokeWidth="2.5"
                                        />
                                    </svg>
                                    {/* Popup textbox */}
                                    <Box
                                        ref={dbPopupRef}
                                        sx={{
                                            position: 'absolute',
                                            left: `calc(${popupX}% + 20px)`,
                                            top: `${popupY}%`,
                                            width: '280px',
                                            border: '1px solid #e0e0e0',
                                            borderRadius: '8px',
                                            padding: '16px',
                                            backgroundColor: '#f9f9f9',
                                            zIndex: 10,
                                            boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
                                            transform: 'translateY(-50%)',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, fontSize: '1rem', color: '#000000' }}>{tb.partName}</Typography>
                                            <Box sx={{ cursor: 'pointer', color: '#E21E27', ml: 1 }} onClick={() => setDbPopupHotspot(null)}>
                                                ×
                                            </Box>
                                        </Box>
                                        <Typography variant="body2" sx={{ mb: 1, fontSize: '0.9rem', color: '#555' }}>{tb.partNumber}</Typography>
                                        {tb.price && (
                                            <>
                                                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, fontSize: '1.1rem', color: '#E21E27' }}>
                                                    ${tb.price}
                                                </Typography>
                                                <Typography variant="body2" sx={{ color: '#666', mb: 2, fontSize: '0.8rem' }}>Unit Price Ind. Tax</Typography>
                                            </>
                                        )}
                                        {/* Quantity selector and Add to Cart */}
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px', mt: 2 }}>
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
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDbPopupQuantity(q => Math.max(1, q - 1));
                                                    }}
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
                                                    value={dbPopupQuantity}
                                                    onChange={(e) => {
                                                        e.stopPropagation();
                                                        const value = parseInt(e.target.value);
                                                        if (!isNaN(value)) {
                                                            setDbPopupQuantity(Math.max(1, value));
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
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDbPopupQuantity(q => q + 1);
                                                    }}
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
                                            <Box
                                                sx={{
                                                    backgroundImage: 'url("/Add_To_Cart.png")',
                                                    backgroundSize: 'contain',
                                                    backgroundRepeat: 'no-repeat',
                                                    width: '40px',
                                                    height: '40px',
                                                    cursor: 'pointer',
                                                    '&:hover': {
                                                        opacity: 0.8
                                                    }
                                                }}
                                                onClick={handlePopupAddToCart}
                                            />
                                        </Box>
                                    </Box>
                                </>
                            );
                        })()}
                    </Box>
                )}
            </>
        );
    };

    const renderCurrentStep = () => {
        switch (activeStep) {
            case 1:
                return renderCombinedStep();
            case 2:
                return renderPartsCategoryStep();
            case 3:
                return renderViewDiagramStep();
            default:
                return renderCombinedStep();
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

                {activeStep < 3 && (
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
                        <NextButton
                            onClick={() => setActiveStep(activeStep + 1)}
                            sx={{ ml: activeStep > 1 ? 2 : 0 }}
                            disabled={activeStep === 1 && (!selectedDisplacement || !selectedYear)}
                        >
                            Next
                        </NextButton>
                    </Box>
                )}

                {activeStep === 3 && (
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
import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    Paper,
    Snackbar,
    Alert,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Slider,
    Divider,
    InputAdornment,
    Collapse
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useParams, useNavigate } from 'react-router-dom';

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Basic form states
    const [image, setImage] = useState(null);
    const [title, setTitle] = useState('');
    const [productDestination, setProductDestination] = useState('');
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [productsMenuOpen, setProductsMenuOpen] = useState(null);
    const [colors, setColors] = useState(['', '', '']);
    const [colourImages, setColourImages] = useState([null, null, null]);
    const [additionalFields, setAdditionalFields] = useState({
        displacement: '',
        year: '',
        modelCode: '',
        colorCode: '',
    });

    const displacementOptions = [
        { display: '~124 cc', value: 'Displacement: ~124 cc' },
        { display: '125 ~ 349 cc', value: 'Displacement: 125 ~ 349 cc' },
        { display: '350 ~ 699 cc', value: 'Displacement: 350 ~ 699 cc' },
        { display: '700 ~ 1099 cc', value: 'Displacement: 700 ~ 1099 cc' },
        { display: '1100 cc ~', value: 'Displacement: 1100 cc ~' }
    ];

    const partsCategoryOptions = [
        { display: 'Engine', value: 'Parts Category: Engine' },
        { display: 'Frame', value: 'Parts Category: Frame' }
    ];

    // Editor states
    const [hotspots, setHotspots] = useState([]);
    const [lines, setLines] = useState([]);
    const [textBoxes, setTextBoxes] = useState([]);
    const [isAddingHotspot, setIsAddingHotspot] = useState(false);
    const [isAddingLine, setIsAddingLine] = useState(false);
    const [isAddingTextBox, setIsAddingTextBox] = useState(false);
    const [currentLine, setCurrentLine] = useState(null);
    const [selectedHotspot, setSelectedHotspot] = useState(null);
    const [selectedTextBox, setSelectedTextBox] = useState(null);
    const [hotspotDialogOpen, setHotspotDialogOpen] = useState(false);
    const [textBoxDialogOpen, setTextBoxDialogOpen] = useState(false);
    const [hotspotData, setHotspotData] = useState({
        number: '',
        partName: '',
        partNumber: '',
        price: '',
        quantity: 1
    });
    const [textBoxData, setTextBoxData] = useState({
        hotspotNumber: '',
        partName: '',
        partNumber: '',
        price: '',
        quantity: 1
    });
    const [zoomLevel, setZoomLevel] = useState(80);
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [draggingHotspot, setDraggingHotspot] = useState(null);
    const [draggingLine, setDraggingLine] = useState(null);
    const [draggingTextBox, setDraggingTextBox] = useState(null);
    const imageContainerRef = useRef(null);
    const imageRef = useRef(null);

    // Fetch product data on component mount
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`http://localhost:3001/api/products/${id}`);
                if (!response.ok) throw new Error('Network response was not ok');
                const data = await response.json();

                setTitle(data.title);
                setProductDestination(data.destination);
                setImage(data.imageUrl);
                setHotspots(data.hotspots || []);
                setLines(data.lines || []);
                setTextBoxes(data.textBoxes || []);

                // Set additional fields for Country destination
                if (data.destination === 'Country') {
                    setAdditionalFields({
                        displacement: data.displacement || '',
                        year: data.year || '',
                        modelCode: data.modelCode || '',
                        colorCode: data.colorCode || ''
                    });
                    setColors(data.colors || ['', '']);
                    // You would need to fetch color images here if they're stored separately
                }
            } catch (error) {
                console.error('Error fetching product:', error);
                setSnackbarMessage('Error loading product data');
                setSnackbarSeverity('error');
                setSnackbarOpen(true);
            }
        };

        fetchProduct();
    }, [id]);

    // Handle image load to get dimensions and container size
    useEffect(() => {
        if (imageRef.current && image) {
            const img = new Image();
            img.onload = () => {
                setImageSize({
                    width: img.width,
                    height: img.height
                });

                if (imageContainerRef.current) {
                    setContainerSize({
                        width: imageContainerRef.current.offsetWidth,
                        height: imageContainerRef.current.offsetHeight
                    });
                }
            };
            img.src = image;
        }
    }, [image]);

    // Update container size on resize
    useEffect(() => {
        const handleResize = () => {
            if (imageContainerRef.current) {
                setContainerSize({
                    width: imageContainerRef.current.offsetWidth,
                    height: imageContainerRef.current.offsetHeight
                });
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const url = URL.createObjectURL(e.target.files[0]);
            setImage(url);
            setHotspots([]);
            setLines([]);
            setTextBoxes([]);
        }
    };

    const handleColourImageChange = (e, index) => {
        if (e.target.files && e.target.files[0]) {
            const url = URL.createObjectURL(e.target.files[0]);
            const newColourImages = [...colourImages];
            newColourImages[index] = url;
            setColourImages(newColourImages);
        }
    };

    const handleColourImageDrop = (e, index) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const url = URL.createObjectURL(e.dataTransfer.files[0]);
            const newColourImages = [...colourImages];
            newColourImages[index] = url;
            setColourImages(newColourImages);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const url = URL.createObjectURL(e.dataTransfer.files[0]);
            setImage(url);
            setHotspots([]);
            setLines([]);
            setTextBoxes([]);
        }
    };

    // Calculate position based on zoom level
    const getPosition = (e) => {
        if (!imageContainerRef.current) return { x: 0, y: 0 };

        const rect = imageContainerRef.current.getBoundingClientRect();
        const scale = zoomLevel / 100;
        const offsetX = (containerSize.width - (imageSize.width * scale)) / 2;
        const offsetY = (containerSize.height - (imageSize.height * scale)) / 2;

        const x = ((e.clientX - rect.left - offsetX) / (imageSize.width * scale)) * 100;
        const y = ((e.clientY - rect.top - offsetY) / (imageSize.height * scale)) * 100;

        return { x, y };
    };

    const handleImageClick = (e) => {
        if (!image || !productDestination.startsWith('Parts Category')) return;

        const { x, y } = getPosition(e);

        if (isAddingHotspot) {
            const newHotspot = {
                id: Date.now(),
                x,
                y,
                number: hotspotData.number || hotspots.length + 1,
                partName: hotspotData.partName,
                partNumber: hotspotData.partNumber,
                price: hotspotData.price,
                quantity: hotspotData.quantity,
                style: {
                    backgroundColor: '#E21E27',
                    color: 'white'
                }
            };
            setHotspots([...hotspots, newHotspot]);
            setIsAddingHotspot(false);
            setSelectedHotspot(newHotspot);
            setHotspotData({
                number: '',
                partName: '',
                partNumber: '',
                price: '',
                quantity: 1
            });
        }
        else if (isAddingLine) {
            if (!currentLine) {
                setCurrentLine({
                    startX: x,
                    startY: y,
                    endX: x,
                    endY: y
                });
            } else {
                const newLine = {
                    id: Date.now(),
                    startX: currentLine.startX,
                    startY: currentLine.startY,
                    endX: x,
                    endY: y,
                    color: '#E21E27'
                };
                setLines([...lines, newLine]);
                setCurrentLine(null);
                setIsAddingLine(false);
            }
        }
        else if (isAddingTextBox) {
            const newTextBox = {
                id: Date.now(),
                x,
                y,
                hotspotNumber: hotspotData.number || textBoxData.hotspotNumber,
                partName: hotspotData.partName || textBoxData.partName,
                partNumber: hotspotData.partNumber || textBoxData.partNumber,
                price: hotspotData.price || textBoxData.price,
                quantity: hotspotData.quantity || textBoxData.quantity || 1
            };
            setTextBoxes([...textBoxes, newTextBox]);
            setIsAddingTextBox(false);
            setSelectedTextBox(newTextBox);
            setHotspotData({
                number: '',
                partName: '',
                partNumber: '',
                price: '',
                quantity: 1
            });
            setTextBoxData({
                hotspotNumber: '',
                partName: '',
                partNumber: '',
                price: '',
                quantity: 1
            });
        }
    };

    const handleImageMouseMove = (e) => {
        const { x, y } = getPosition(e);

        if (currentLine) {
            setCurrentLine({
                ...currentLine,
                endX: x,
                endY: y
            });
        }

        if (draggingHotspot) {
            setHotspots(hotspots.map(h =>
                h.id === draggingHotspot.id ? { ...h, x, y } : h
            ));
        }

        if (draggingLine) {
            const deltaX = x - draggingLine.mouseX;
            const deltaY = y - draggingLine.mouseY;

            setLines(lines.map(l => {
                if (l.id === draggingLine.id) {
                    return {
                        ...l,
                        startX: l.startX + deltaX,
                        startY: l.startY + deltaY,
                        endX: l.endX + deltaX,
                        endY: l.endY + deltaY
                    };
                }
                return l;
            }));

            setDraggingLine({
                ...draggingLine,
                mouseX: x,
                mouseY: y
            });
        }

        if (draggingTextBox) {
            setTextBoxes(textBoxes.map(t =>
                t.id === draggingTextBox.id ? { ...t, x, y } : t
            ));
        }
    };

    const handleMouseUp = () => {
        setDraggingHotspot(null);
        setDraggingLine(null);
        setDraggingTextBox(null);
    };

    const startDraggingHotspot = (hotspot, e) => {
        e.stopPropagation();
        setDraggingHotspot(hotspot);
    };

    const startDraggingLine = (line, e) => {
        e.stopPropagation();
        const { x, y } = getPosition(e);
        setDraggingLine({
            id: line.id,
            mouseX: x,
            mouseY: y
        });
    };

    const startDraggingTextBox = (textBox, e) => {
        e.stopPropagation();
        setDraggingTextBox(textBox);
    };

    const handleHotspotEdit = (hotspot) => {
        setSelectedHotspot(hotspot);
        setHotspotData({
            number: hotspot.number,
            partName: hotspot.partName,
            partNumber: hotspot.partNumber,
            price: hotspot.price,
            quantity: hotspot.quantity
        });
        setHotspotDialogOpen(true);
    };

    const handleTextBoxEdit = (textBox) => {
        setSelectedTextBox(textBox);
        setTextBoxData({
            hotspotNumber: textBox.hotspotNumber,
            partName: textBox.partName,
            partNumber: textBox.partNumber,
            price: textBox.price,
            quantity: textBox.quantity
        });
        setTextBoxDialogOpen(true);
    };

    const handleHotspotSave = () => {
        const updatedHotspots = hotspots.map(h =>
            h.id === selectedHotspot.id ? {
                ...h,
                number: hotspotData.number,
                partName: hotspotData.partName,
                partNumber: hotspotData.partNumber,
                price: hotspotData.price,
                quantity: hotspotData.quantity
            } : h
        );
        setHotspots(updatedHotspots);

        // Update any textboxes linked to this hotspot
        setTextBoxes(textBoxes.map(t =>
            t.hotspotNumber === selectedHotspot.number ? {
                ...t,
                hotspotNumber: hotspotData.number,
                partName: hotspotData.partName,
                partNumber: hotspotData.partNumber,
                price: hotspotData.price,
                quantity: hotspotData.quantity
            } : t
        ));

        setHotspotDialogOpen(false);
    };

    const handleTextBoxSave = () => {
        const updatedTextBoxes = textBoxes.map(t =>
            t.id === selectedTextBox.id ? {
                ...t,
                hotspotNumber: textBoxData.hotspotNumber,
                partName: textBoxData.partName,
                partNumber: textBoxData.partNumber,
                price: textBoxData.price,
                quantity: textBoxData.quantity
            } : t
        );
        setTextBoxes(updatedTextBoxes);

        // Update the linked hotspot if it exists
        setHotspots(hotspots.map(h =>
            h.number === selectedTextBox.hotspotNumber ? {
                ...h,
                number: textBoxData.hotspotNumber,
                partName: textBoxData.partName,
                partNumber: textBoxData.partNumber,
                price: textBoxData.price,
                quantity: textBoxData.quantity
            } : h
        ));

        setTextBoxDialogOpen(false);
    };

    const handleHotspotDelete = (id) => {
        setHotspots(hotspots.filter(h => h.id !== id));
        setLines(lines.filter(l =>
            !hotspots.find(h => h.id === id &&
                (l.startX === h.x && l.startY === h.y || l.endX === h.x && l.endY === h.y))
        ));
    };

    const handleLineDelete = (id) => {
        setLines(lines.filter(l => l.id !== id));
    };

    const handleTextBoxDelete = (id) => {
        setTextBoxes(textBoxes.filter(t => t.id !== id));
    };

    const addColorField = () => {
        setColors([...colors, '']);
    };

    const removeColorField = (index) => {
        const newColors = [...colors];
        newColors.splice(index, 1);
        setColors(newColors);

        const newColourImages = [...colourImages];
        newColourImages.splice(index, 1);
        setColourImages(newColourImages);
    };

    const handleColorChange = (index, value) => {
        const newColors = [...colors];
        newColors[index] = value;
        setColors(newColors);
    };

    const handleSubmit = async () => {
        setConfirmDialogOpen(true);
    };

    const confirmSubmit = async () => {
        setConfirmDialogOpen(false);
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('destination', productDestination);
            formData.append('hotspots', JSON.stringify(hotspots));
            formData.append('lines', JSON.stringify(lines));
            formData.append('textBoxes', JSON.stringify(textBoxes));

            // Add additional fields for Country destination
            if (productDestination === 'Country') {
                formData.append('displacement', additionalFields.displacement);
                formData.append('year', additionalFields.year);
                formData.append('modelCode', additionalFields.modelCode);
                formData.append('colorCode', additionalFields.colorCode);
                formData.append('colors', JSON.stringify(colors.filter(c => c !== '')));

                // Append all color images
                for (let i = 0; i < colourImages.length; i++) {
                    if (colourImages[i]) {
                        const blob = await fetch(colourImages[i]).then(r => r.blob());
                        formData.append(`colourImage${i}`, blob, `colour${i}.jpg`);
                    }
                }
            }

            const fileInput = document.getElementById('image-upload');
            if (fileInput.files[0]) {
                formData.append('image', fileInput.files[0]);
            }

            const response = await fetch(`http://localhost:3001/api/products/${id}`, {
                method: 'PUT',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Network response was not ok');
            }

            const data = await response.json();
            console.log('Success:', data);

            setSnackbarMessage('Product updated successfully!');
            setSnackbarSeverity('success');
            setSnackbarOpen(true);

            // Navigate back after successful update
            navigate(-1);
        } catch (error) {
            console.error('Error:', error);
            setSnackbarMessage(error.message || 'Error updating product');
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
        }
    };

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') return;
        setSnackbarOpen(false);
    };

    // Calculate scaled dimensions and offsets for proper positioning
    const scaledWidth = (imageSize.width * zoomLevel) / 100;
    const scaledHeight = (imageSize.height * zoomLevel) / 100;
    const offsetX = (containerSize.width - scaledWidth) / 2;
    const offsetY = (containerSize.height - scaledHeight) / 2;

    // Check if image upload should be shown
    const showImageUpload = !productDestination.startsWith('Displacement') &&
        productDestination !== 'Year' &&
        productDestination !== 'Model';

    return (
        <Box sx={{ maxWidth: 800, margin: 'auto', padding: 5 }}>
            <Typography variant="h3" component="h1" gutterBottom sx={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.8rem', mb: 3 }}>
                Edit Product
            </Typography>

            {/* Product Destination */}
            <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 2 }}>
                Select Product Destination *
            </Typography>
            <FormControl fullWidth sx={{ mb: 4, position: 'relative' }}>
                <InputLabel id="product-destination-label">Destination</InputLabel>
                <Select
                    labelId="product-destination-label"
                    id="product-destination"
                    value={productDestination}
                    label="Destination *"
                    onChange={(e) => setProductDestination(e.target.value)}
                    renderValue={(selected) => {
                        if (selected.startsWith('Displacement:') || selected.startsWith('Parts Category:')) {
                            return selected;
                        }
                        return selected;
                    }}
                    required
                    sx={{
                        backgroundColor: '#fff',
                        borderRadius: '3px',
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#ccc',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#225095',
                        },
                    }}
                >
                    <MenuItem value="Brands We Carry">Brands We Carry</MenuItem>

                    {/* Displacement dropdown */}
                    <Box
                        onMouseEnter={() => setProductsMenuOpen('displacement')}
                        onMouseLeave={() => setProductsMenuOpen(null)}
                        sx={{ position: 'relative' }}
                    >
                        <MenuItem
                            sx={{
                                textDecoration: 'none',
                                color: 'inherit',
                                backgroundColor: productsMenuOpen === 'displacement' ? '#f5f5f5' : 'inherit'
                            }}
                        >
                            Displacement
                            {productsMenuOpen === 'displacement' ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </MenuItem>

                        {productsMenuOpen === 'displacement' && (
                            <Box
                                sx={{
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    zIndex: 1,
                                    backgroundColor: '#f5f5f5',
                                    boxShadow: '0px 4px 5px -2px rgba(0,0,0,0.2)'
                                }}
                                onMouseEnter={() => setProductsMenuOpen('displacement')}
                                onMouseLeave={() => setProductsMenuOpen(null)}
                            >
                                {displacementOptions.map((option) => (
                                    <MenuItem
                                        key={option.value}
                                        onClick={() => {
                                            setProductDestination(option.value);
                                            setProductsMenuOpen(null);
                                        }}
                                        sx={{
                                            pl: 6,
                                            textDecoration: 'none',
                                            color: 'inherit',
                                            backgroundColor: '#f5f5f5',
                                            '&:hover': {
                                                backgroundColor: '#bdbdbd',
                                            }
                                        }}
                                    >
                                        {option.display}
                                    </MenuItem>
                                ))}
                            </Box>
                        )}
                    </Box>

                    {/* Parts Category dropdown */}
                    <Box
                        onMouseEnter={() => setProductsMenuOpen('partsCategory')}
                        onMouseLeave={() => setProductsMenuOpen(null)}
                        sx={{ position: 'relative' }}
                    >
                        <MenuItem
                            sx={{
                                textDecoration: 'none',
                                color: 'inherit',
                                backgroundColor: productsMenuOpen === 'partsCategory' ? '#f5f5f5' : 'inherit'
                            }}
                        >
                            Parts Category
                            {productsMenuOpen === 'partsCategory' ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </MenuItem>

                        {productsMenuOpen === 'partsCategory' && (
                            <Box
                                sx={{
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    zIndex: 1,
                                    backgroundColor: '#f5f5f5',
                                    boxShadow: '0px 4px 5px -2px rgba(0,0,0,0.2)'
                                }}
                                onMouseEnter={() => setProductsMenuOpen('partsCategory')}
                                onMouseLeave={() => setProductsMenuOpen(null)}
                            >
                                {partsCategoryOptions.map((option) => (
                                    <MenuItem
                                        key={option.value}
                                        onClick={() => {
                                            setProductDestination(option.value);
                                            setProductsMenuOpen(null);
                                        }}
                                        sx={{
                                            pl: 6,
                                            textDecoration: 'none',
                                            color: 'inherit',
                                            backgroundColor: '#f5f5f5',
                                            '&:hover': {
                                                backgroundColor: '#bdbdbd',
                                            }
                                        }}
                                    >
                                        {option.display}
                                    </MenuItem>
                                ))}
                            </Box>
                        )}
                    </Box>

                    {/* Other options */}
                    <MenuItem value="Year">Year</MenuItem>
                    <MenuItem value="Model">Model</MenuItem>
                    <MenuItem value="Country">Country</MenuItem>
                </Select>
            </FormControl>

            {/* Title */}
            <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 2 }}>
                Title *
            </Typography>
            <TextField
                fullWidth
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                multiline
                maxRows={3}
                label="Title"
                sx={{
                    mb: 4,
                    '& .MuiOutlinedInput-root': {
                        backgroundColor: '#fff',
                        '& fieldset': {
                            borderColor: '#ccc',
                        },
                        '&:hover fieldset': {
                            borderColor: '#225095',
                        },
                    },
                }}
            />

            {/* Country-specific fields */}
            {productDestination === 'Country' && (
                <>
                    <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 2 }}>
                        Additional Information
                    </Typography>
                    <TextField
                        fullWidth
                        label="Displacement"
                        value={additionalFields.displacement}
                        onChange={(e) => setAdditionalFields({ ...additionalFields, displacement: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        fullWidth
                        label="Year"
                        value={additionalFields.year}
                        onChange={(e) => setAdditionalFields({ ...additionalFields, year: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        fullWidth
                        label="Model Code"
                        value={additionalFields.modelCode}
                        onChange={(e) => setAdditionalFields({ ...additionalFields, modelCode: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        fullWidth
                        label="Colour Code"
                        value={additionalFields.colorCode}
                        onChange={(e) => setAdditionalFields({ ...additionalFields, colorCode: e.target.value })}
                        sx={{ mb: 4 }}
                    />

                    {/* Upload Image and Colour Images Row */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
                        <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 2 }}>
                            Upload Colour Images
                        </Typography>
                        {colors.map((color, index) => (
                            <Box key={`colour-${index}`}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 400, fontSize: '1rem', mb: 1 }}>
                                        {index === 0 ? 'Main Colour' : `Colour ${index}`}
                                    </Typography>
                                    {index >= 2 && (
                                        <IconButton
                                            onClick={() => removeColorField(index)}
                                            sx={{ color: '#E21E27' }}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    )}
                                </Box>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        mb: 2,
                                        border: '2px dashed #ccc',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        backgroundColor: colourImages[index] ? 'transparent' : '#fafafa',
                                        minHeight: 150,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        transition: 'min-height 0.2s',
                                        minWidth: 0,
                                        ...(colourImages[index] && { minHeight: 400 }),
                                        position: 'relative'
                                    }}
                                    onDragOver={handleDragOver}
                                    onDrop={e => handleColourImageDrop(e, index)}
                                    onClick={() => document.getElementById(`colour-upload-${index}`).click()}
                                >
                                    {colourImages[index] ? (
                                        <img
                                            src={colourImages[index]}
                                            alt={index === 0 ? 'Main Colour' : `Colour ${index}`}
                                            style={{
                                                width: '100%',
                                                height: '380px',
                                                objectFit: 'contain',
                                                margin: '0 auto 8px auto'
                                            }}
                                        />
                                    ) : (
                                        <>
                                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
                                                <CloudUploadIcon sx={{ fontSize: 60, color: 'action.active', mb: 1 }} />
                                            </Box>
                                            <Typography variant="body1" gutterBottom>
                                                Drag and drop an image here or
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Browse File
                                            </Typography>
                                        </>
                                    )}
                                    <input
                                        id={`colour-upload-${index}`}
                                        type="file"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={e => handleColourImageChange(e, index)}
                                    />
                                </Paper>
                            </Box>
                        ))}
                    </Box>
                    <Button
                        variant="outlined"
                        onClick={addColorField}
                        startIcon={<AddIcon />}
                        sx={{ mb: 4 }}
                    >
                        Add Colour Option
                    </Button>
                </>
            )}

            {/* Image Upload - Only show for certain destinations */}
            {showImageUpload && productDestination !== 'Country' && (
                <>
                    <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 2 }}>
                        Upload Image
                    </Typography>
                    <Paper
                        variant="outlined"
                        sx={{
                            p: 2,
                            mb: 2,
                            height: 150,
                            border: '2px dashed #ccc',
                            textAlign: 'center',
                            cursor: 'pointer',
                            backgroundColor: image ? 'transparent' : '#fafafa',
                            '&:hover': {
                                backgroundColor: '#f5f5f5',
                                borderColor: '#225095',
                            },
                        }}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onClick={() => document.getElementById('image-upload').click()}
                    >
                        {image ? (
                            <Typography variant="body2" color="text.secondary">
                                Click to change image
                            </Typography>
                        ) : (
                            <>
                                <CloudUploadIcon sx={{ fontSize: 60, color: 'action.active', mb: 1 }} />
                                <Typography variant="body1" gutterBottom>
                                    Drag and drop an image here or
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Browse File
                                </Typography>
                            </>
                        )}
                        <input
                            id="image-upload"
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={handleImageChange}
                        />
                    </Paper>
                </>
            )}

            {image && (
                <>
                    {/* Editor Controls - Only show when Parts Category is selected */}
                    {productDestination.startsWith('Parts Category') && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                            <Box>
                                <Button
                                    variant={isAddingHotspot ? 'contained' : 'outlined'}
                                    onClick={() => {
                                        setIsAddingHotspot(!isAddingHotspot);
                                        setIsAddingLine(false);
                                        setIsAddingTextBox(false);
                                        setCurrentLine(null);
                                    }}
                                    sx={{ mr: 1 }}
                                    startIcon={<FiberManualRecordIcon />}
                                >
                                    {isAddingHotspot ? 'Click to Place Hotspot' : 'Add Hotspot'}
                                </Button>
                                <Button
                                    variant={isAddingLine ? 'contained' : 'outlined'}
                                    onClick={() => {
                                        setIsAddingLine(!isAddingLine);
                                        setIsAddingHotspot(false);
                                        setIsAddingTextBox(false);
                                    }}
                                    startIcon={<ArrowRightAltIcon />}
                                    sx={{ mr: 1 }}
                                >
                                    {isAddingLine ? 'Click to Draw Line' : 'Add Line'}
                                </Button>
                                <Button
                                    variant={isAddingTextBox ? 'contained' : 'outlined'}
                                    onClick={() => {
                                        setIsAddingTextBox(!isAddingTextBox);
                                        setIsAddingHotspot(false);
                                        setIsAddingLine(false);
                                        setCurrentLine(null);
                                    }}
                                    startIcon={<TextFieldsIcon />}
                                >
                                    {isAddingTextBox ? 'Click to Place Text Box' : 'Add Text Box'}
                                </Button>
                            </Box>
                            <Box sx={{ width: 150 }}>
                                <Typography variant="body2" gutterBottom>
                                    Zoom: {zoomLevel}%
                                </Typography>
                                <Slider
                                    value={zoomLevel}
                                    onChange={(e, newValue) => setZoomLevel(newValue)}
                                    min={25}
                                    max={200}
                                    step={25}
                                />
                            </Box>
                        </Box>
                    )}

                    {/* Image Editor */}
                    <Box
                        ref={imageContainerRef}
                        sx={{
                            position: 'relative',
                            border: '1px solid #ccc',
                            overflow: 'auto',
                            height: 800,
                            backgroundColor: 'white',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center'
                        }}
                        onClick={handleImageClick}
                        onMouseMove={productDestination.startsWith('Parts Category') ? handleImageMouseMove : undefined}
                        onMouseUp={productDestination.startsWith('Parts Category') ? handleMouseUp : undefined}
                        onMouseLeave={productDestination.startsWith('Parts Category') ? handleMouseUp : undefined}
                    >
                        <div style={{
                            position: 'relative',
                            width: `${scaledWidth}px`,
                            height: `${scaledHeight}px`
                        }}>
                            <img
                                ref={imageRef}
                                src={image}
                                alt="Preview"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'contain'
                                }}
                            />

                            {/* Render hotspots */}
                            {productDestination.startsWith('Parts Category') && hotspots.map((hotspot) => (
                                <Box
                                    key={hotspot.id}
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
                                        cursor: 'move',
                                        backgroundColor: hotspot.style.backgroundColor,
                                        color: hotspot.style.color,
                                        fontWeight: 'bold',
                                        '&:hover': {
                                            transform: 'translate(-50%, -50%) scale(1.2)'
                                        }
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleHotspotEdit(hotspot);
                                    }}
                                    onMouseDown={(e) => startDraggingHotspot(hotspot, e)}
                                >
                                    {hotspot.number}
                                </Box>
                            ))}

                            {/* Render lines */}
                            {productDestination.startsWith('Parts Category') && lines.map((line) => (
                                <svg
                                    key={line.id}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        pointerEvents: 'none'
                                    }}
                                >
                                    <line
                                        x1={`${line.startX}%`}
                                        y1={`${line.startY}%`}
                                        x2={`${line.endX}%`}
                                        y2={`${line.endY}%`}
                                        stroke={line.color || '#E21E27'}
                                        strokeWidth="2"
                                        pointerEvents="visibleStroke"
                                        onMouseDown={(e) => startDraggingLine(line, e)}
                                        style={{ cursor: 'move' }}
                                    />
                                    <foreignObject
                                        x={`${(line.startX + line.endX) / 2 - 1}%`}
                                        y={`${(line.startY + line.endY) / 2 - 1}%`}
                                        width="20"
                                        height="20"
                                        style={{ pointerEvents: 'all' }}
                                    >
                                        <Box
                                            sx={{
                                                width: 20,
                                                height: 20,
                                                backgroundColor: '#E21E27',
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer'
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleLineDelete(line.id);
                                            }}
                                        >
                                            <CloseIcon sx={{ color: 'white', fontSize: 14 }} />
                                        </Box>
                                    </foreignObject>
                                </svg>
                            ))}

                            {/* Render current line being drawn */}
                            {currentLine && (
                                <svg
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        pointerEvents: 'none'
                                    }}
                                >
                                    <line
                                        x1={`${currentLine.startX}%`}
                                        y1={`${currentLine.startY}%`}
                                        x2={`${currentLine.endX}%`}
                                        y2={`${currentLine.endY}%`}
                                        stroke="#E21E27"
                                        strokeWidth="2"
                                        strokeDasharray="5,5"
                                    />
                                </svg>
                            )}

                            {/* Render text boxes */}
                            {productDestination.startsWith('Parts Category') && textBoxes.map((textBox) => (
                                <Box
                                    key={textBox.id}
                                    sx={{
                                        position: 'absolute',
                                        left: `${textBox.x}%`,
                                        top: `${textBox.y}%`,
                                        transform: 'translate(-50%, -50%)',
                                        minWidth: 150,
                                        backgroundColor: 'white',
                                        border: '1px solid #E21E27',
                                        borderRadius: 1,
                                        p: 1,
                                        cursor: 'move',
                                        '&:hover': {
                                            boxShadow: '0 0 0 2px #E21E27'
                                        }
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleTextBoxEdit(textBox);
                                    }}
                                    onMouseDown={(e) => startDraggingTextBox(textBox, e)}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                                            {textBox.hotspotNumber || 'No hotspot'}
                                        </Typography>
                                        <IconButton
                                            size="small"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleTextBoxDelete(textBox.id);
                                            }}
                                            sx={{ p: 0, color: '#E21E27' }}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Box>
                                    <Divider sx={{ my: 0.5 }} />
                                    <Typography variant="body2">
                                        {textBox.partName || 'No part name'}
                                    </Typography>
                                    <Typography variant="body2">
                                        {textBox.partNumber || 'No part number'}
                                    </Typography>
                                    <Typography variant="body2">
                                        {textBox.price ? `$${textBox.price}` : 'No price'}
                                    </Typography>
                                    <Typography variant="body2">
                                        Qty: {textBox.quantity || 1}
                                    </Typography>
                                </Box>
                            ))}
                        </div>
                    </Box>
                </>
            )}

            {/* Hotspot Dialog */}
            <Dialog open={hotspotDialogOpen} onClose={() => setHotspotDialogOpen(false)}>
                <DialogTitle>Edit Hotspot</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Hotspot Number"
                        fullWidth
                        variant="outlined"
                        value={hotspotData.number}
                        onChange={(e) => setHotspotData({ ...hotspotData, number: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Part Name"
                        fullWidth
                        variant="outlined"
                        value={hotspotData.partName}
                        onChange={(e) => setHotspotData({ ...hotspotData, partName: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Part Number"
                        fullWidth
                        variant="outlined"
                        value={hotspotData.partNumber}
                        onChange={(e) => setHotspotData({ ...hotspotData, partNumber: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Price"
                        fullWidth
                        variant="outlined"
                        value={hotspotData.price}
                        onChange={(e) => setHotspotData({ ...hotspotData, price: e.target.value })}
                        InputProps={{
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                        }}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Quantity"
                        fullWidth
                        variant="outlined"
                        type="number"
                        value={hotspotData.quantity}
                        onChange={(e) => setHotspotData({ ...hotspotData, quantity: parseInt(e.target.value) || 1 })}
                        sx={{ mb: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setHotspotDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleHotspotSave} variant="contained">Save</Button>
                </DialogActions>
            </Dialog>

            {/* Text Box Dialog */}
            <Dialog open={textBoxDialogOpen} onClose={() => setTextBoxDialogOpen(false)}>
                <DialogTitle>Edit Text Box</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Hotspot Number"
                        fullWidth
                        variant="outlined"
                        value={textBoxData.hotspotNumber}
                        onChange={(e) => setTextBoxData({ ...textBoxData, hotspotNumber: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Part Name"
                        fullWidth
                        variant="outlined"
                        value={textBoxData.partName}
                        onChange={(e) => setTextBoxData({ ...textBoxData, partName: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Part Number"
                        fullWidth
                        variant="outlined"
                        value={textBoxData.partNumber}
                        onChange={(e) => setTextBoxData({ ...textBoxData, partNumber: e.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Price"
                        fullWidth
                        variant="outlined"
                        value={textBoxData.price}
                        onChange={(e) => setTextBoxData({ ...textBoxData, price: e.target.value })}
                        InputProps={{
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                        }}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        margin="dense"
                        label="Quantity"
                        fullWidth
                        variant="outlined"
                        type="number"
                        value={textBoxData.quantity}
                        onChange={(e) => setTextBoxData({ ...textBoxData, quantity: parseInt(e.target.value) || 1 })}
                        sx={{ mb: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setTextBoxDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleTextBoxSave} variant="contained">Save</Button>
                </DialogActions>
            </Dialog>

            {/* Confirmation Dialog */}
            <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
                <DialogTitle>Confirm Update</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to update this product?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
                    <Button onClick={confirmSubmit} variant="contained" color="primary">
                        Update
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
                <Button
                    variant="outlined"
                    onClick={() => navigate(-1)}
                    sx={{ mr: 2 }}
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!title || !productDestination || (!image && showImageUpload)}
                >
                    Update Product
                </Button>
            </Box>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbarSeverity}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default EditProduct;
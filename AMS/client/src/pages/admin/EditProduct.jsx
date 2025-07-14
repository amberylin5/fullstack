import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, CircularProgress, TextField,
    InputAdornment, IconButton, MenuItem, Select, FormControl, InputLabel
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

// Drag and drop area component with preview
function DragAndDropArea({ onFileDrop, imagePreview, onCancel }) {
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = React.useRef();

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileDrop(e.dataTransfer.files[0]);
            // Reset file input so same file can be selected again
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            onFileDrop(e.target.files[0]);
            // Reset file input so same file can be selected again
            e.target.value = '';
        }
    };

    return (
        <Box
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            sx={{
                border: '2px dashed #aaa',
                borderRadius: 2,
                p: 3,
                mb: 3,
                textAlign: 'center',
                backgroundColor: dragActive ? '#f0f4ff' : '#fafbfc',
                color: '#888',
                cursor: 'pointer',
                transition: 'background 0.2s',
            }}
        >
            <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                id="editproduct-drag-upload"
                onChange={handleFileChange}
                ref={fileInputRef}
            />
            <label htmlFor="editproduct-drag-upload" style={{ cursor: 'pointer' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 1 }}>
                    <CloudUploadIcon sx={{ fontSize: 48, color: '#225095', mb: 1 }} />
                    <Box sx={{ fontWeight: 500 }}>
                        Upload Image
                    </Box>
                    <Box sx={{ fontWeight: 500 }}>
                        Drag &amp; drop an image here, or <span style={{ color: '#225095', textDecoration: 'underline' }}>browse</span>
                    </Box>
                </Box>
                <Box sx={{ fontSize: 13, color: '#aaa', mb: 2 }}>
                    (Upload an image to help find the product if you forgot the name)
                </Box>
                {imagePreview && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 2 }}>
                        <img
                            src={imagePreview}
                            alt="Preview"
                            style={{
                                maxWidth: 400,
                                maxHeight: 300,
                                objectFit: 'contain',
                                borderRadius: 6,
                                border: '1px solid #ddd'
                            }}
                        />
                        <Typography variant="caption" sx={{ mt: 1, color: '#888' }}>
                            Preview
                        </Typography>
                        {/* Cancel button to revert image */}
                        <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            sx={{ mt: 1 }}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (typeof window !== "undefined" && imagePreview && imagePreview.startsWith("blob:")) {
                                    URL.revokeObjectURL(imagePreview);
                                }
                                if (typeof onCancel === "function") onCancel();
                            }}
                        >
                            Cancel Upload
                        </Button>
                    </Box>
                )}
            </label>
        </Box>
    );
}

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

const EditProduct = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [searchTerm, setSearchTerm] = useState('');
    const [productsMenuOpen, setProductsMenuOpen] = useState(null);

    // Editable fields
    const [title, setTitle] = useState('');
    const [productDestination, setProductDestination] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [additionalFields, setAdditionalFields] = useState({
        displacement: '',
        year: '',
        modelCode: '',
        colorCode: '',
    });

    // Image state for edit dialog
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [editLoading, setEditLoading] = useState(false); // Add loading state for save
    const [uploadedImageUrl, setUploadedImageUrl] = useState(null); // Track uploaded image URL for preview
    const imagePreviewUrlRef = React.useRef(null); // For revoking object URLs

    // Search image states
    const [searchImageFile, setSearchImageFile] = useState(null);
    const [searchImagePreview, setSearchImagePreview] = useState(null);
    const searchImagePreviewUrlRef = React.useRef(null);

    // Handle file drop for edit dialog (shows preview)
    const handleEditImageDrop = async (file) => {
        setImageFile(file);
        // Revoke previous object URL if any
        if (imagePreviewUrlRef.current) {
            URL.revokeObjectURL(imagePreviewUrlRef.current);
        }
        // Show local preview immediately
        const localUrl = URL.createObjectURL(file);
        setImagePreview(localUrl);
        imagePreviewUrlRef.current = localUrl;
        setUploadedImageUrl(null); // Reset uploaded image url
        console.log('Set local preview:', localUrl); // Debugging
        // Upload image for server preview
        try {
            const formData = new FormData();
            formData.append('image', file);
            const uploadRes = await fetch('http://localhost:3001/api/products/upload', {
                method: 'POST',
                body: formData,
            });
            if (!uploadRes.ok) throw new Error('Image upload failed');
            const uploadData = await uploadRes.json();
            console.log('Image upload response:', uploadData); // Debugging
            if (uploadData.imageUrl) {
                setUploadedImageUrl(uploadData.imageUrl);
                setImagePreview(uploadData.imageUrl); // Show server image as preview
                console.log('Set server preview:', uploadData.imageUrl); // Debugging
            } else {
                setSnackbarMessage('Image upload did not return a valid URL.');
                setSnackbarSeverity('error');
                setSnackbarOpen(true);
            }
        } catch (err) {
            console.error('Image upload error:', err); // Debugging
            setSnackbarMessage('Image upload failed: ' + err.message);
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
        }
    };

    // Handler for drag/drop area under search bar
    const handleSearchImageDrop = (file) => {
        setSearchImageFile(file);
        // Revoke previous object URL if any
        if (searchImagePreviewUrlRef.current) {
            URL.revokeObjectURL(searchImagePreviewUrlRef.current);
        }
        const localUrl = URL.createObjectURL(file);
        setSearchImagePreview(localUrl);
        searchImagePreviewUrlRef.current = localUrl;
        setSnackbarMessage(`Image "${file.name}" uploaded (demo only)`);
        setSnackbarSeverity('info');
        setSnackbarOpen(true);
        // You can implement actual image search/upload logic here
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Reset image preview when opening dialog for a new product
    useEffect(() => {
        if (editDialogOpen && selectedProduct) {
            setImageFile(null);
            setUploadedImageUrl(null);
            setImagePreview(selectedProduct.imageUrl || null);
        }
        // Clean up object URL on dialog close
        return () => {
            if (imagePreviewUrlRef.current) {
                URL.revokeObjectURL(imagePreviewUrlRef.current);
                imagePreviewUrlRef.current = null;
            }
        };
    }, [editDialogOpen, selectedProduct]);

    // Clean up object URL when component unmounts
    useEffect(() => {
        return () => {
            if (searchImagePreviewUrlRef.current) {
                URL.revokeObjectURL(searchImagePreviewUrlRef.current);
                searchImagePreviewUrlRef.current = null;
            }
        };
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:3001/api/products');
            if (!response.ok) throw new Error('Failed to fetch products');
            const data = await response.json();
            setProducts(data);
            setLoading(false);
        } catch (error) {
            setSnackbarMessage('Failed to load products');
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
            setLoading(false);
        }
    };

    const handleEditClick = (product) => {
        setSelectedProduct(product);
        setTitle(product.title || '');
        setProductDestination(product.destination || '');
        setPrice(product.price || '');
        setDescription(product.description || '');
        setAdditionalFields({
            displacement: product.displacement || '',
            year: product.year || '',
            modelCode: product.modelCode || '',
            colorCode: product.colorCode || '',
        });
        setEditDialogOpen(true);
    };

    const handleEditSave = async () => {
        if (!title.trim()) {
            setSnackbarMessage('Title is required');
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
            return;
        }
        if (!productDestination) {
            setSnackbarMessage('Destination is required');
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
            return;
        }
        if (!selectedProduct || !(selectedProduct._id || selectedProduct.id)) {
            setSnackbarMessage('No product selected for editing.');
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
            return;
        }
        setEditLoading(true);
        try {
            let imageUrl = selectedProduct.imageUrl;
            // Use uploaded image URL if available
            if (uploadedImageUrl) {
                imageUrl = uploadedImageUrl;
            }
            const body = {
                title,
                destination: productDestination,
                price,
                description,
                ...additionalFields,
                imageUrl,
            };
            // Use _id for MongoDB, id for SQL, fallback to either
            const productId = selectedProduct._id || selectedProduct.id;
            const response = await fetch(`http://localhost:3001/api/products/${productId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            if (!response.ok) throw new Error('Failed to update product');
            setSnackbarMessage('Product updated successfully');
            setSnackbarSeverity('success');
            setSnackbarOpen(true);
            setEditDialogOpen(false);
            fetchProducts();
        } catch (error) {
            setSnackbarMessage(error.message || 'Failed to update product');
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
        } finally {
            setEditLoading(false);
        }
    };

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') return;
        setSnackbarOpen(false);
    };

    const filteredProducts = products
        .filter(product => product.destination)
        .filter(product =>
            product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.destination.toLowerCase().includes(searchTerm.toLowerCase())
        );

    return (
        <Box sx={{ maxWidth: 1200, margin: 'auto', padding: 4 }}>
            <Typography variant="h3" component="h1" gutterBottom sx={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.8rem', mb: 3 }}>
                Edit Product
            </Typography>

            {/* Search Bar */}
            <TextField
                fullWidth
                variant="outlined"
                placeholder="Search product name, description, or destination..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ mb: 3 }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                    endAdornment: searchTerm && (
                        <IconButton onClick={() => setSearchTerm('')}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    )
                }}
            />

            {/* Drag and Drop Area below search bar */}
            <DragAndDropArea
                onFileDrop={handleSearchImageDrop}
                imagePreview={searchImagePreview}
                onCancel={() => {
                    setSearchImageFile(null);
                    setSearchImagePreview(null);
                }}
            />

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <CircularProgress />
                </Box>
            ) : filteredProducts.length === 0 ? (
                <Paper sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="h6">
                        {searchTerm ? 'No products match your search' : 'No products available'}
                    </Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableCell sx={{ fontWeight: 'bold' }}>Image</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Title</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Destination</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        {/* TableBody with unique key for TableRow */}
                        <TableBody>
                            {filteredProducts.map((product) => (
                                <TableRow key={product._id || product.id}>
                                    <TableCell>
                                        {product.imageUrl && (
                                            <img
                                                src={product.imageUrl}
                                                alt={product.title}
                                                style={{ width: 80, height: 60, objectFit: 'contain' }}
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>{product.title}</TableCell>
                                    <TableCell>
                                        {product.description.length > 50
                                            ? `${product.description.substring(0, 50)}...`
                                            : product.description}
                                    </TableCell>
                                    <TableCell>{product.destination}</TableCell>
                                    <TableCell>
                                        <Button
                                            variant="outlined"
                                            color="primary"
                                            startIcon={<EditIcon />}
                                            onClick={() => handleEditClick(product)}
                                        >
                                            Edit
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Edit Dialog */}
            <Dialog
                open={editDialogOpen}
                onClose={() => setEditDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Edit Product</DialogTitle>
                <DialogContent>
                    {/* Drag and Drop Area inside dialog with preview (always shows preview) */}
                    <DragAndDropArea
                        onFileDrop={handleEditImageDrop}
                        imagePreview={imagePreview}
                        onCancel={() => {
                            setImageFile(null);
                            setUploadedImageUrl(null);
                            setImagePreview(selectedProduct?.imageUrl || null);
                        }}
                    />
                    <TextField
                        fullWidth
                        label="Title"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        sx={{ mb: 2 }}
                    />


                    <FormControl fullWidth sx={{ mb: 2, position: 'relative' }}>
                        <InputLabel id="product-destination-label">Destination</InputLabel>
                        <Select
                            labelId="product-destination-label"
                            id="product-destination"
                            value={productDestination}
                            label="Destination"
                            onChange={(e) => setProductDestination(e.target.value)}
                            renderValue={(selected) => {
                                if (
                                    selected.startsWith('Displacement') ||
                                    selected.startsWith('Parts Category')
                                ) {
                                    return selected;
                                }
                                return selected;
                            }}
                            required
                            sx={{
                                backgroundColor: '#fff',
                                borderRadius: '3px',
                                '& .MuiOutlinedInput-notchedOutline': { borderColor: '#ccc' },
                                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#225095' },
                            }}
                            MenuProps={{ PaperProps: { style: { zIndex: 1302 } } }}
                            onClose={() => setProductsMenuOpen(null)}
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
                            <MenuItem value="Brands We Carry">Brands We Carry</MenuItem>
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        label="Description"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        sx={{ mb: 2 }}
                        multiline
                        maxRows={3}
                    />
                    {/* Removed duplicate Drag and Drop Area here */}
                    {/* Price Field */}
                    {(productDestination === 'Year' ||
                        productDestination === 'Model' ||
                        productDestination === 'Country' ||
                        productDestination === 'Brands We Carry'
                    ) ? null : (
                        !(
                            productDestination === "" ||
                            productDestination.startsWith('Displacement') ||
                            productDestination.startsWith('Parts Category')
                        ) && (
                            <TextField
                                fullWidth
                                label="Price"
                                value={price}
                                onChange={e => setPrice(e.target.value)}
                                type="number"
                                sx={{ mb: 2 }}
                            />
                        )
                    )}
                    {/* Country-specific fields */}
                    {productDestination === 'Country' && (
                        <>
                            <TextField
                                fullWidth label="Displacement"
                                value={additionalFields.displacement}
                                onChange={e => setAdditionalFields({ ...additionalFields, displacement: e.target.value })}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                fullWidth label="Year"
                                value={additionalFields.year}
                                onChange={e => setAdditionalFields({ ...additionalFields, year: e.target.value })}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                fullWidth label="Model Code"
                                value={additionalFields.modelCode}
                                onChange={e => setAdditionalFields({ ...additionalFields, modelCode: e.target.value })}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                fullWidth label="Colour Code"
                                value={additionalFields.colorCode}
                                onChange={e => setAdditionalFields({ ...additionalFields, colorCode: e.target.value })}
                                sx={{ mb: 2 }}
                            />
                        </>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditDialogOpen(false)} disabled={editLoading}>Cancel</Button>
                    <Button onClick={handleEditSave} variant="contained" color="primary" disabled={editLoading}>
                        {editLoading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Save'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbarSeverity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default EditProduct;
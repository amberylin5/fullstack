import React, { useState } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    Paper,
    IconButton,
    Snackbar,
    Alert
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

const Add_Product = () => {
    const [image, setImage] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setImage(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setImage(URL.createObjectURL(e.dataTransfer.files[0]));
        }
    };

    const handleSubmit = async () => {
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);

            // Get the actual file from the input
            const fileInput = document.getElementById('image-upload');
            if (fileInput.files[0]) {
                formData.append('image', fileInput.files[0]);
            }

            const response = await fetch('http://localhost:5000/api/products', {
                method: 'POST',
                body: formData,
                // Don't set Content-Type header - the browser will set it automatically with the correct boundary
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            console.log('Success:', data);

            // Show success message
            setSnackbarMessage('Product added successfully!');
            setSnackbarSeverity('success');
            setSnackbarOpen(true);

            // Reset form
            setImage(null);
            setTitle('');
            setDescription('');
        } catch (error) {
            console.error('Error:', error);
            setSnackbarMessage('Error adding product');
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
        }
    };

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbarOpen(false);
    };

    return (
        <Box sx={{ maxWidth: 600, margin: 'auto', padding: 3 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Add Product
            </Typography>

            <Typography variant="h6" component="h2" gutterBottom>
                Select Product Destination
            </Typography>

            <Paper
                variant="outlined"
                sx={{
                    p: 3,
                    mb: 3,
                    border: '2px dashed #ccc',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: image ? 'transparent' : '#fafafa',
                    '&:hover': {
                        backgroundColor: '#f5f5f5',
                    },
                }}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => document.getElementById('image-upload').click()}
            >
                {image ? (
                    <img
                        src={image}
                        alt="Preview"
                        style={{ maxWidth: '100%', maxHeight: 200 }}
                    />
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

            <TextField
                label="Title"
                variant="outlined"
                fullWidth
                margin="normal"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
            />

            <TextField
                label="Description"
                variant="outlined"
                fullWidth
                margin="normal"
                multiline
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                    variant="outlined"
                    sx={{ mr: 2 }}
                    onClick={() => {
                        setImage(null);
                        setTitle('');
                        setDescription('');
                    }}
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!title || !description || !image}
                >
                    Confirm
                </Button>
            </Box>

            <Snackbar
                open={snackbarOpen}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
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

export default Add_Product;
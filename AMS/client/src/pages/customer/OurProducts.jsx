import React from 'react';
import { Box, Typography, Container } from '@mui/material';
import { styled } from '@mui/material/styles';

const BrandCircle = styled(Box)(({ theme }) => ({
    width: 150,
    height: 150,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    margin: theme.spacing(2),
    overflow: 'hidden',
    '& img': {
        width: '80%',
        height: '80%',
        objectFit: 'contain',
    },
}));

const BrandsContainer = styled(Box)(({ theme }) => ({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: theme.spacing(4),
    marginBottom: theme.spacing(4),
}));

const OurProducts = () => {
    // Updated logo file names with capitalized first letters
    const brands = [
        { name: 'Yamaha', logo: '/Yamaha_Logo.png' },
        { name: 'Bosch', logo: '/Bosch_Logo.png' },
        { name: 'Honda', logo: '/Honda_Logo.png' },
    ];

    return (
        <Container maxWidth="lg">
            <Typography variant="h5" component="h1" sx={{ mt: 4, mb: 2 }}>
                Home &gt; Our Products
            </Typography>

            <Typography variant="h4" component="h2" sx={{ mt: 4, mb: 2 }}>
                Brands We Carry
            </Typography>

            <BrandsContainer>
                {brands.map((brand) => (
                    <BrandCircle key={brand.name}>
                        <img
                            src={brand.logo}
                            alt={brand.name}
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = '/placeholder-logo.png';
                            }}
                        />
                    </BrandCircle>
                ))}
            </BrandsContainer>

            <Typography variant="h6" component="p" sx={{ mt: 4, mb: 6, fontStyle: 'italic' }}>
                Invented for life
            </Typography>
        </Container>
    );
};

export default OurProducts;
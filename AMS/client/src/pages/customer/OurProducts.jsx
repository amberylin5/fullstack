import React from 'react';
import { Box, Typography, Container, Link } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import '../../styles/PageLayout.css';

const BrandCircle = styled(Box)(({ theme }) => ({
    width: 220,
    height: 220,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    boxShadow: '0 6px 12px rgba(0, 0, 0, 0.2)',
    margin: theme.spacing(8),
    overflow: 'hidden',
    border: '0.5px solid #959595',
    cursor: 'pointer',
    '&:hover': {
        transform: 'scale(1.05)',
        transition: 'transform 0.3s ease',
    },
    '& img': {
        objectFit: 'contain',
    },
}));

const BrandsContainer = styled(Box)(({ theme }) => ({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: theme.spacing(7),
    marginBottom: theme.spacing(6),
}));

const UnderlinedText = styled('span')({
    position: 'relative',
    fontWeight: 'bold',
    '&:after': {
        content: '""',
        position: 'absolute',
        left: '50%',
        bottom: -5,
        transform: 'translateX(-50%)',
        width: '60%',
        height: 2,
        backgroundColor: 'currentColor',
    },
});

const OurProducts = () => {
    const navigate = useNavigate();

    const brands = [
        { name: 'Honda', logo: '/Honda_Logo.png', size: '65%' , path: '/HondaProducts' },
        { name: 'Yamaha', logo: '/Yamaha_Logo.png', size: '85%', path: '/YamahaProducts' },
        { name: 'Bosch', logo: '/Bosch_Logo.png', size: '100%' , path: '/BoschProducts' },
    ];

    const handleBrandClick = (path) => {
        if (path) {
            navigate(path);
        }
    };

    return (
        <Container maxWidth="lg">
            <Typography variant="subtitle1" component="h1" sx={{
                mt: 5,
                mb: 3,
                fontSize: '1.1rem',
                marginLeft: '-17.5px' // Added this line to move it slightly left
            }}>
                <Link href="/" color="#959595" sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                    Home
                </Link>
                &nbsp;&gt;&nbsp;
                <span style={{ color: 'black', fontWeight: 'bold' }}>Our Products</span>
            </Typography>

            <Typography
                variant="h4"
                component="h2"
                sx={{
                    mt: 5,
                    mb: 3,
                    textAlign: 'center',
                    fontSize: '1.7rem',
                    fontWeight: 'bold',
                }}
            >
                <UnderlinedText>Brands We Carry</UnderlinedText>
            </Typography>

            <BrandsContainer>
                {brands.map((brand) => (
                    <BrandCircle
                        key={brand.name}
                        onClick={() => handleBrandClick(brand.path)}
                    >
                        <img
                            src={brand.logo}
                            alt={brand.name}
                            style={{ width: brand.size, height: brand.size }}
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = '/placeholder-logo.png';
                            }}
                        />
                    </BrandCircle>
                ))}
            </BrandsContainer>
        </Container>
    );
};

export default OurProducts;
import React, { useState } from 'react';
import { styled } from '@mui/material/styles';
import {
  Search as SearchIcon,
  ShoppingCartOutlined as ShoppingCartIcon,
  PersonOutline as PersonIcon
} from '@mui/icons-material';
import {
  AppBar,
  Toolbar,
  InputBase,
  IconButton,
  Box,
  Button
} from '@mui/material';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    console.log('Searching for:', searchQuery);
  };

  const SearchContainer = styled('div')({
    position: 'relative',
    width: '100%',
    maxWidth: '600px',
    margin: '0 auto',
  });

  const SearchInput = styled(InputBase)(({ theme }) => ({
    backgroundColor: '#ebebeb',
    borderRadius: '20px',
    width: '100%',
    padding: '10px 50px 10px 15px',
    fontSize: '1rem',
    border: '1.5px solid #bdbdbd',
    '& .MuiInputBase-input': {
      padding: 0,
    },
    '&:hover': {
      backgroundColor: '#e0e0e0',
    },
    '&:focus-within': {
      borderColor: '#e0e0e0', // Changed to red when focused
      boxShadow: '0 0 0 1px #bdbdbd',
    },
  }));

  const SearchButton = styled(IconButton)(({ theme }) => ({
    position: 'absolute',
    right: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#666',
    padding: '5px',
    '&:hover': {
      color: '#e21e27', // Red on hover
      backgroundColor: 'transparent',
    },
  }));

  const navItems = [
    'Home',
    'About Us',
    'Our Products',
    'Our Partners',
    'Contact Us',
    'Reviews'
  ];

  return (
    <>
      <AppBar
        position="static"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: '1px solid #e0e0e0',
          height: '80px',
          display: 'flex',
          justifyContent: 'center'
        }}
      >
        <Toolbar sx={{
          padding: '0 24px',
          position: 'relative'
        }}>
          <Box
            component="img"
            src="./AMS_Logo.jpeg"
            alt="Logo"
            sx={{
              height: 60,
              width: 'auto',
              position: 'absolute',
              left: '24px'
            }}
          />

          <Box sx={{
            width: '100%',
            maxWidth: '600px',
            margin: '0 auto',
            padding: '0 120px'
          }}>
            <SearchContainer>
              <SearchInput
                placeholder="Search by part number, model"
                inputProps={{ 'aria-label': 'search' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
              />
              <SearchButton
                onClick={handleSearch}
                aria-label="search"
              >
                <SearchIcon />
              </SearchButton>
            </SearchContainer>
          </Box>

          <Box sx={{
            display: 'flex',
            position: 'absolute',
            right: '24px',
            gap: '8px'
          }}>
            <IconButton
              color="inherit"
              sx={{
                p: '18px',
                '&:hover': {
                  backgroundColor: 'transparent',
                  '& .MuiSvgIcon-root': {
                    color: '#e21e27', // Red on hover
                    stroke: '#e21e27',
                  }
                }
              }}
            >
              <ShoppingCartIcon sx={{
                fontSize: 30,
                color: 'rgba(0, 0, 0, 0.54)',
                stroke: 'currentColor',
                strokeWidth: 0.1,
                transition: 'color 0.3s, stroke 0.3s'
              }} />
            </IconButton>
            <IconButton
              color="inherit"
              sx={{
                p: '18px',
                '&:hover': {
                  backgroundColor: 'transparent',
                  '& .MuiSvgIcon-root': {
                    color: '#e21e27', // Red on hover
                    stroke: '#e21e27',
                  }
                }
              }}
            >
              <PersonIcon sx={{
                fontSize: 30,
                color: 'rgba(0, 0, 0, 0.54)',
                stroke: 'currentColor',
                strokeWidth: 0.1,
                transition: 'color 0.3s, stroke 0.3s'
              }} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <AppBar
        position="static"
        sx={{
          backgroundColor: '#225095',
          height: '60px',
          display: 'flex',
          justifyContent: 'center'
        }}
        elevation={0}
      >
        <Toolbar sx={{
          justifyContent: 'center',
          padding: 0,
          minHeight: '60px !important'
        }}>
          {navItems.map((item) => (
            <Button
              key={item}
              color="inherit"
              sx={{
                px: 8,
                py: 2,
                height: '100%',
                fontSize: '1.2rem',
                fontWeight: 'medium',
                textTransform: 'none',
                borderRadius: 0,
                '&:hover': {
                  backgroundColor: '#e21e27', // Red on hover
                }
              }}
            >
              {item}
            </Button>
          ))}
        </Toolbar>
      </AppBar>
    </>
  );
};

export default Navbar;
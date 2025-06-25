import React, { useState } from 'react';
import { styled } from '@mui/material/styles';
import {
  Search as SearchIcon, 
  ShoppingCartOutlined as ShoppingCartIcon, 
  PersonOutline as PersonIcon,
  Menu as MenuIcon,
  Home as HomeIcon,
  People as UsersIcon,
  RateReview as ReviewsIcon,
  ViewList as ViewOrdersIcon,
  FileUpload as PdfUploadIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import {
  AppBar, 
  Toolbar, 
  InputBase, 
  IconButton, 
  Box, 
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Collapse
} from '@mui/material';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const open = Boolean(anchorEl);

  const handleSearch = (e) => {
    e.preventDefault();
    console.log('Searching for:', searchQuery);
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleProductsMenuOpen = () => {
    setProductsMenuOpen(true);
  };

  const handleProductsMenuClose = () => {
    setProductsMenuOpen(false);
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
      borderColor: '#e0e0e0',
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
      color: '#e21e27',
      backgroundColor: 'transparent',
    },
  }));

  const StyledMenu = styled(Menu)(({ theme }) => ({
    '& .MuiPaper-root': {
      backgroundColor: '#225095',
      color: 'white',
      minWidth: '200px',
      marginTop: '8px',
      '& .MuiMenuItem-root': {
        padding: '12px 16px',
        fontSize: '1.1rem',
        '&:hover': {
          backgroundColor: '#1a4080',
        },
        '& .MuiListItemIcon-root': {
          color: 'white',
          minWidth: '40px',
        },
      },
    },
  }));

  const navItems = [
    { name: 'Home', path: '/admin/home' },
    { name: 'About Us', path: '/admin/about' },
    { name: 'Our Products', path: '/admin/ourproducts' },
    { name: 'Our Partners', path: '/admin/ourpartners' },
    { name: 'Contact Us', path: '/admin/contact' },
    { name: 'Reviews', path: '/admin/reviews' }
  ];

  const adminMenuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <HomeIcon /> },
    { name: 'Users', path: '/admin/users', icon: <UsersIcon /> },
    { name: 'Reviews', path: '/admin/reviews-manage', icon: <ReviewsIcon /> },
    { name: 'View Orders', path: '/admin/orders', icon: <ViewOrdersIcon /> },
    { name: 'PDF Upload', path: '/admin/pdf-upload', icon: <PdfUploadIcon /> },
  ];

  const productMenuItems = [
    { name: 'Add Products', path: '/admin/products/add', icon: <AddIcon /> },
    { name: 'Edit Products', path: '/admin/products/edit', icon: <EditIcon /> },
    { name: 'Delete Products', path: '/admin/products/delete', icon: <DeleteIcon /> },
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
            component={Link}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              position: 'absolute',
              left: '24px',
              textDecoration: 'none'
            }}
          >
            <Box
              component="img"
              src="Logo.png"
              alt="Logo"
              sx={{
                height: 70,
                width: 'auto',
              }}
            />
          </Box>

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
              component={Link}
              to="/cart"
              color="inherit"
              sx={{
                p: '18px',
                '&:hover': {
                  backgroundColor: 'transparent',
                  '& .MuiSvgIcon-root': {
                    color: '#e21e27',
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
              component={Link}
              to="/profile"
              color="inherit"
              sx={{
                p: '18px',
                '&:hover': {
                  backgroundColor: 'transparent',
                  '& .MuiSvgIcon-root': {
                    color: '#e21e27',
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
          minHeight: '60px !important',
          position: 'relative'
        }}>
          {/* Hamburger Menu Button */}
          <IconButton
            onClick={handleMenuClick}
            sx={{
              position: 'absolute',
              left: '16px',
              color: 'white',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              }
            }}
          >
            <MenuIcon sx={{ fontSize: 28 }} />
          </IconButton>

          {/* Dropdown Menu */}
          <StyledMenu
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'left',
            }}
          >
            {adminMenuItems.map((item) => (
              <MenuItem
                key={item.name}
                component={Link}
                to={item.path}
                onClick={handleMenuClose}
                sx={{
                  textDecoration: 'none',
                  color: 'inherit'
                }}
              >
                <ListItemIcon>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.name} />
              </MenuItem>
            ))}
            
            {/* Products Menu Item with Dropdown */}
            <MenuItem 
              onMouseEnter={handleProductsMenuOpen}
              onMouseLeave={handleProductsMenuClose}
              sx={{
                textDecoration: 'none',
                color: 'inherit'
              }}
            >
              <ListItemIcon>
                <ViewOrdersIcon />
              </ListItemIcon>
              <ListItemText primary="Products" />
              {productsMenuOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </MenuItem>
            
            <Collapse 
              in={productsMenuOpen} 
              timeout="auto" 
              unmountOnExit
              onMouseEnter={handleProductsMenuOpen}
              onMouseLeave={handleProductsMenuClose}
            >
              {productMenuItems.map((item) => (
                <MenuItem
                  key={item.name}
                  component={Link}
                  to={item.path}
                  onClick={handleMenuClose}
                  sx={{
                    pl: 6,
                    textDecoration: 'none',
                    color: 'inherit',
                    backgroundColor: '#1a4080',
                    '&:hover': {
                      backgroundColor: '#153570',
                    }
                  }}
                >
                  <ListItemIcon>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.name} />
                </MenuItem>
              ))}
            </Collapse>
          </StyledMenu>

          {/* Navigation Items */}
          {navItems.map((item) => (
            <Button
              key={item.name}
              component={Link}
              to={item.path}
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
                  backgroundColor: '#e21e27',
                }
              }}
            >
              {item.name}
            </Button>
          ))}
        </Toolbar>
      </AppBar>
    </>
  );
};

export default Navbar;
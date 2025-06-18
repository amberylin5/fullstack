import { Box, Typography, Button } from '@mui/material';
import '../../styles/PageLayout.css';

const Home = () => {
  return (
    <>
      <Box sx={{ position: 'relative', height: '80vh', overflow: 'hidden' }}>
        {/* Video Background */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: -1
          }}
        >
          <source src="/video.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Overlay content */}
        <Box sx={{ 
          position: 'relative', 
          zIndex: 1, 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          alignItems: 'center', 
          color: 'white',
          textAlign: 'center',
          px: 2
        }}>
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 2 }}>
            Where Quality Parts Meet Outstanding Service.
          </Typography>
          <Button variant="contained" sx={{ backgroundColor: 'red', color: 'white', fontWeight: 'bold' }}>
            SHOP NOW
          </Button>
        </Box>
      </Box>

      <Box sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
          Welcome to AMS
        </Typography>
        <Typography variant="body1" className="body">
          Your trusted partner for quality automotive parts and accessories.
        </Typography>
      </Box>
    </>
  );
};

export default Home;

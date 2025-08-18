import React from 'react';
import { Box, Typography, Divider, Button } from '@mui/material';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { QRCode } from 'react-qr-code';
import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const QrCode = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Use orderGroupId from URL or location.state
  const orderGroupId = orderId || location.state?.orderGroupId;
  const qrValue = `${window.location.origin}/admin/orders/${orderGroupId}`;
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
        Order QR Code
      </Typography>

      {/* Progress Steps */}
      <Box sx={{ backgroundColor: '#f0f0f0', borderRadius: 2, p: 2, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {['Cart', 'Customer Info', 'QR Code'].map((step, index) => (
            <React.Fragment key={step}>
              <Box sx={{ textAlign: 'center', mx: 2 }}>
                <Box sx={{
                  width: 30, height: 30, borderRadius: '50%',
                  backgroundColor: index < 2 ? '#ccc' : 'red',
                  color: 'white',
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  mb: 1
                }}>
                  {index + 1}
                </Box>
                <Typography variant="body2">{step}</Typography>
              </Box>
              {index < 2 && (
                <Divider sx={{ flexGrow: 1, borderBottomWidth: 2, borderColor: '#ccc' }} />
              )}
            </React.Fragment>
          ))}
        </Box>
      </Box>

      {/* QR Code Section */}
      <Box sx={{ 
        textAlign: 'center', 
        p: 4,
        border: '1px dashed #ddd',
        borderRadius: 2,
        backgroundColor: '#fafafa',
        maxWidth: 600,
        mx: 'auto'
      }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
          Order Confirmation
        </Typography>
        
        <Box sx={{ 
          p: 3, 
          display: 'inline-block',
          backgroundColor: 'white',
          borderRadius: 2,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          mb: 3
        }}>
          <QRCode value={qrValue} size={256} level="H" includeMargin={true} />
        </Box>
        
        <Typography variant="body1" sx={{ color: '#666', mb: 2 }}>
          Order ID: {orderGroupId}
        </Typography>
        
        <Typography variant="body2" sx={{ color: '#999', mb: 3 }}>
          This QR code links directly to your order details page.
          <br />
          Make sure to save or screenshot it for future reference.
          <br />
          Any items marked as “Request for Quotation (RFQ)” will be processed separately.
          <br />
          Our team will contact you with pricing and confirmation within 1–3 business days.
        </Typography>
        
        <Button 
          variant="outlined"
          onClick={() => navigate('/')}
          sx={{ mt: 2 }}
        >
          Back to Home
        </Button>
      </Box>
    </Box>
  );
};

export default QrCode;
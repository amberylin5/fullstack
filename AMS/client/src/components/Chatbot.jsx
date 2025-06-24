import React, { useState } from 'react';
import { Fab, Box, TextField, IconButton, Paper, Typography } from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import SendIcon from '@mui/icons-material/Send';

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ sender: 'bot', text: 'Hi! How can I help you today?' }]);
  const [userInput, setUserInput] = useState('');

  const handleSend = () => {
    if (userInput.trim() === '') return;

    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: userInput }]);

    // Dummy bot response (you can improve this later)
    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'bot', text: "I'm still learning! Please contact our support." }]);
    }, 1000);

    setUserInput('');
  };

  return (
    <>
      <Fab
        color="primary"
        onClick={() => setOpen(!open)}
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 9999
        }}
      >
        <ChatIcon />
      </Fab>

      {open && (
        <Paper
          elevation={5}
          sx={{
            position: 'fixed',
            bottom: 90,
            right: 16,
            width: 300,
            height: 400,
            display: 'flex',
            flexDirection: 'column',
            zIndex: 9999
          }}
        >
          <Box sx={{ flex: 1, overflowY: 'auto', p: 1 }}>
            {messages.map((msg, idx) => (
              <Box
                key={idx}
                sx={{
                  textAlign: msg.sender === 'user' ? 'right' : 'left',
                  mb: 1
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    display: 'inline-block',
                    backgroundColor: msg.sender === 'user' ? '#1976d2' : '#e0e0e0',
                    color: msg.sender === 'user' ? 'white' : 'black',
                    borderRadius: 2,
                    px: 1.5,
                    py: 1,
                    maxWidth: '80%'
                  }}
                >
                  {msg.text}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box sx={{ p: 1, borderTop: '1px solid #ccc', display: 'flex' }}>
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Type your message..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <IconButton color="primary" onClick={handleSend}>
              <SendIcon />
            </IconButton>
          </Box>
        </Paper>
      )}
    </>
  );
};

export default Chatbot;

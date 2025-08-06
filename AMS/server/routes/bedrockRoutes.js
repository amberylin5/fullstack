const express = require('express');
const router = express.Router();
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

const REQUIRED_ENV_VARS = [
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'AWS_REGION'
];

// Configure AWS Bedrock client
const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Test endpoint to check configuration
router.get('/test', (req, res) => {
  const missingVars = REQUIRED_ENV_VARS.filter(v => !process.env[v]);
  const configStatus = missingVars.length === 0 ? '✅ Complete' : '❌ Incomplete';
  
  console.log('🔍 Testing Bedrock Configuration...');
  console.log('Region:', process.env.AWS_REGION || 'us-east-1');
  console.log('Access Key configured:', hasAccessKey);
  console.log('Secret Key configured:', hasSecretKey);
  
  res.json({
    status: configStatus,
    missingVariables: missingVars,
    region: process.env.AWS_REGION,
    bedrockConfigured: missingVars.length === 0,
    timestamp: new Date().toISOString()
  });
});

router.post('/chat', async (req, res) => {
  try {
    const { prompt } = req.body;

    // Validate that we have the required credentials
    if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
      console.error('❌ AWS credentials missing');
      return res.status(500).json({
        success: false,
        error: 'AWS credentials not configured. Please check your .env file.',
        hint: 'Make sure AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are set'
      });
    }

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Prompt must be a non-empty string',
        received: typeof prompt
      });
    }

    console.log('🤖 Sending request to Claude via Bedrock...');
    console.log('Model: anthropic.claude-3-sonnet-20240229-v1:0');
    console.log('Region:', process.env.AWS_REGION || 'us-east-1');

    // Prepare the request body
    const requestBody = {
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      top_p: 0.9
    };

    // Create the command
    const command = new InvokeModelCommand({
      modelId: 'anthropic.claude-3-sonnet-20240229-v1:0',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(requestBody)
    });

    // Send the request
    const response = await client.send(command);
    
    // Parse the response
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    console.log('✅ Successfully received response from Claude');
    console.log('Response length:', responseBody.content[0].text.length, 'characters');
    
    res.json({ 
      success: true,
      response: responseBody.content[0].text,
      model: 'Claude 3 Sonnet',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Bedrock Error Details:');
    console.error('Message:', error.message);
    console.error('Name:', error.name);
    console.error('HTTP Status:', error.$metadata?.httpStatusCode);
    
    // Log more details for debugging
    if (error.$fault) {
      console.error('Fault:', error.$fault);
    }
    if (error.$service) {
      console.error('Service:', error.$service);
    }

    // Handle specific error types
    let errorMessage = 'Failed to generate response';
    let statusCode = 500;

    if (error.name === 'UnauthorizedOperation' || error.$metadata?.httpStatusCode === 403) {
      errorMessage = 'AWS authentication failed. Please check your credentials and ensure they have Bedrock permissions.';
      statusCode = 403;
    } else if (error.name === 'AccessDeniedException') {
      errorMessage = 'Access denied. Your API key may not have Bedrock permissions or Claude model access.';
      statusCode = 403;
    } else if (error.name === 'ValidationException') {
      errorMessage = 'Invalid request format sent to Claude.';
      statusCode = 400;
    } else if (error.name === 'ThrottlingException') {
      errorMessage = 'Rate limit exceeded. Please try again in a moment.';
      statusCode = 429;
    } else if (error.name === 'CredentialsProviderError') {
      errorMessage = 'AWS credentials not found. Please check your .env file.';
      statusCode = 401;
    } else if (error.name === 'ResourceNotFoundException') {
      errorMessage = 'Claude model not found. The model may not be available in your region.';
      statusCode = 404;
    } else if (error.message && error.message.includes('Could not load credentials')) {
      errorMessage = 'AWS credentials not found. Please check your .env file.';
      statusCode = 401;
    } else if (error.message && error.message.includes('Region')) {
      errorMessage = 'Invalid region or Claude model not available in this region. Try us-east-1.';
      statusCode = 400;
    }

    res.status(statusCode).json({ 
      success: false,
      error: errorMessage,
      errorName: error.name || 'UNKNOWN_ERROR',
      timestamp: new Date().toISOString(),
      // Include debug info in development
      ...(process.env.NODE_ENV === 'development' && {
        debug: {
          region: process.env.AWS_REGION || 'us-east-1',
          httpStatus: error.$metadata?.httpStatusCode
        }
      })
    });
  }
});

module.exports = router;
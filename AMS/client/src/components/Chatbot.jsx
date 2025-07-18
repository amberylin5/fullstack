import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, X, Wrench, Phone, Mail, MapPin } from 'lucide-react';

// TEMPORARY VERIFICATION (Add this)
console.log(
  'ENV TEST - Gemini Key:', 
  process.env.REACT_APP_GEMINI_API_KEY 
    ? '✅ Loaded successfully' 
    : '❌ Not found - check .env location'
);

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! Welcome to Auto Machinery Singapore (AMS)! 🏍️\n\nI can help you with:\n• Motorbike parts and products\n• Parts availability and pricing\n• Technical specifications\n• Store locations and contact info\n• Service and installation\n\nWhat can I help you find today?' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Mock database data
  const products = [
    {
      id: 1,
      title: 'Yamaha R1 Complete Engine Assembly',
      description: 'Complete engine assembly for Yamaha R1 2015-2020 models',
      price: 8500.00,
      parts: [
        { id: 1, partName: 'Engine Block', partNumber: 'YAM-R1-ENG-001', price: 3500.00, quantity: 2 },
        { id: 2, partName: 'Cylinder Head', partNumber: 'YAM-R1-CYL-001', price: 1200.00, quantity: 1 },
        { id: 3, partName: 'Crankshaft', partNumber: 'YAM-R1-CRK-001', price: 800.00, quantity: 1 }
      ]
    },
    {
      id: 2,
      title: 'Honda CBR1000RR Brake System',
      description: 'Complete brake system for Honda CBR1000RR',
      price: 1200.00,
      parts: [
        { id: 4, partName: 'Brake Disc Front', partNumber: 'HON-CBR-BRK-001', price: 180.00, quantity: 5 },
        { id: 5, partName: 'Brake Pads', partNumber: 'HON-CBR-PAD-001', price: 85.00, quantity: 10 },
        { id: 6, partName: 'Brake Caliper', partNumber: 'HON-CBR-CAL-001', price: 320.00, quantity: 3 }
      ]
    },
    {
      id: 3,
      title: 'Kawasaki Ninja Exhaust System',
      description: 'Performance exhaust system for Kawasaki Ninja series',
      price: 650.00,
      parts: [
        { id: 7, partName: 'Exhaust Pipe', partNumber: 'KAW-NIN-EXH-001', price: 280.00, quantity: 4 },
        { id: 8, partName: 'Silencer', partNumber: 'KAW-NIN-SIL-001', price: 180.00, quantity: 6 },
        { id: 9, partName: 'Exhaust Gasket', partNumber: 'KAW-NIN-GAS-001', price: 15.00, quantity: 20 }
      ]
    }
  ];

  // AMS Company Information
  const amsInfo = {
    company: 'Auto Machinery Singapore (AMS)',
    address: '123 Motorcycle Street, Industrial Area, Singapore 629829',
    phone: '+65 6234 5678',
    email: 'info@ams.com.sg',
    whatsapp: '+65 9876 5432',
    hours: 'Monday-Friday: 9:00 AM - 6:00 PM\nSaturday: 9:00 AM - 4:00 PM\nSunday: Closed',
    specialties: ['Motorbike Parts', 'Engine Rebuilds', 'Performance Upgrades', 'Maintenance Services'],
    brands: ['Yamaha', 'Honda', 'Kawasaki', 'Suzuki', 'Ducati', 'BMW', 'Harley-Davidson'],
    services: ['Parts Installation', 'Engine Diagnostics', 'Performance Tuning', 'Maintenance', 'Repairs']
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Gemini API Integration
  const generateGeminiResponse = async (userMessage) => {
    try {
          // Debugging - verify key is being read
    console.log('Using API key:', process.env.REACT_APP_GEMINI_API_KEY?.substring(0, 10) + '...'); 

      const apiUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=${process.env.REACT_APP_GEMINI_API_KEY}`;
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an AI assistant for Auto Machinery Singapore (AMS), a motorbike parts specialist. Always respond in a helpful, professional manner with accurate information.

Company Info:
- Name: ${amsInfo.company}
- Address: ${amsInfo.address}
- Phone: ${amsInfo.phone}
- Email: ${amsInfo.email}
- WhatsApp: ${amsInfo.whatsapp}
- Hours: ${amsInfo.hours}
- Specialties: ${amsInfo.specialties.join(', ')}
- Brands: ${amsInfo.brands.join(', ')}
- Services: ${amsInfo.services.join(', ')}

Available Products: ${JSON.stringify(products, null, 2)}

Customer Question: ${userMessage}

Guidelines:
- Be helpful and professional
- Focus on motorbike parts and services
- Provide specific part numbers and prices when available
- Include contact information when relevant
- Use emojis appropriately (🏍️, 🔧, 📞, etc.)
- Keep responses informative but concise
- If you can't find specific information, direct them to contact AMS directly`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 400,
            topP: 0.8,
            topK: 40
          }
        })
      });

      if (!response.ok) {
       const errorDetails = await response.text(); // Get full error response
       console.error('API Error Details:', errorDetails);
       throw new Error(`API Error ${response.status}: ${errorDetails}`);
      }

      const data = await response.json();
      return data.candidates[0]?.content?.parts[0]?.text || "I couldn't generate a response. Please try again or contact AMS directly.";
    } catch (error) {
     console.error('Full Gemini Error:', error);
     return `🚨 Technical Issue: ${error.message}. Please call ${amsInfo.phone} for help.`;
    }
  };

  // Smart pattern matching response system
  const generateSmartResponse = (userMessage) => {
    const lowercaseMessage = userMessage.toLowerCase();
    
    // Greeting responses
    if (lowercaseMessage.includes('hello') || lowercaseMessage.includes('hi') || lowercaseMessage.includes('hey')) {
      return `Hello! Welcome to Auto Machinery Singapore! 🏍️\n\nWe're your trusted partner for motorbike parts and services. Whether you need parts for ${amsInfo.brands.slice(0, 3).join(', ')} or any other brand, we've got you covered!\n\nHow can I assist you today?`;
    }

    // Company information
    if (lowercaseMessage.includes('about') || lowercaseMessage.includes('company') || lowercaseMessage.includes('ams')) {
      return `Auto Machinery Singapore (AMS) is Singapore's premier motorbike parts specialist! 🏍️\n\n📍 Location: ${amsInfo.address}\n📞 Phone: ${amsInfo.phone}\n📧 Email: ${amsInfo.email}\n💬 WhatsApp: ${amsInfo.whatsapp}\n\n🔧 We specialize in:\n${amsInfo.specialties.map(s => `• ${s}`).join('\n')}\n\n🏍️ Brands we support:\n${amsInfo.brands.map(b => `• ${b}`).join('\n')}\n\nVisit us for all your motorbike needs!`;
    }

    // Contact information
    if (lowercaseMessage.includes('contact') || lowercaseMessage.includes('phone') || lowercaseMessage.includes('email') || lowercaseMessage.includes('address') || lowercaseMessage.includes('location') || lowercaseMessage.includes('directions')) {
      return `📞 Contact Auto Machinery Singapore:\n\n📍 Address: ${amsInfo.address}\n📞 Phone: ${amsInfo.phone}\n📧 Email: ${amsInfo.email}\n💬 WhatsApp: ${amsInfo.whatsapp}\n\n🕒 Opening Hours:\n${amsInfo.hours}\n\nFeel free to reach out anytime! We're here to help with all your motorbike parts needs.`;
    }

    // Hours/timing
    if (lowercaseMessage.includes('hours') || lowercaseMessage.includes('open') || lowercaseMessage.includes('time') || lowercaseMessage.includes('when')) {
      return `🕒 Auto Machinery Singapore Opening Hours:\n\n${amsInfo.hours}\n\nWe're always ready to help during business hours! For urgent inquiries, you can also WhatsApp us at ${amsInfo.whatsapp}.`;
    }

    // Product search functions
    const searchProducts = (query) => {
      return products.filter(product => 
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.parts.some(part => part.partName.toLowerCase().includes(query))
      );
    };

    const searchParts = (query) => {
      const allParts = products.flatMap(product => 
        product.parts.map(part => ({ ...part, productTitle: product.title }))
      );
      return allParts.filter(part => 
        part.partName.toLowerCase().includes(query) ||
        part.partNumber.toLowerCase().includes(query)
      );
    };

    // Brand-specific queries
    for (const brand of amsInfo.brands) {
      if (lowercaseMessage.includes(brand.toLowerCase())) {
        const brandProducts = searchProducts(brand.toLowerCase());
        if (brandProducts.length > 0) {
          return `🏍️ ${brand} Parts Available at AMS:\n\n${brandProducts.map(p => `• ${p.title} - $${p.price}\n  ${p.description}`).join('\n\n')}\n\nWould you like more details about any specific part? I can also check our parts inventory!`;
        } else {
          return `We carry ${brand} parts! While I don't have specific ${brand} items in my current display, we regularly stock parts for ${brand} motorcycles. Please call us at ${amsInfo.phone} or visit our store for the most up-to-date inventory.\n\nOur team can help you find exactly what you need for your ${brand}!`;
        }
      }
    }

    // Specific part searches
    const partKeywords = ['engine', 'brake', 'exhaust', 'cylinder', 'piston', 'clutch', 'chain', 'sprocket', 'filter', 'oil'];
    const foundKeyword = partKeywords.find(keyword => lowercaseMessage.includes(keyword));
    
    if (foundKeyword) {
      const relevantParts = searchParts(foundKeyword);
      const relevantProducts = searchProducts(foundKeyword);
      
      if (relevantParts.length > 0 || relevantProducts.length > 0) {
        let response = `🔧 ${foundKeyword.charAt(0).toUpperCase() + foundKeyword.slice(1)} Parts at AMS:\n\n`;
        
        if (relevantProducts.length > 0) {
          response += `Complete Systems:\n${relevantProducts.map(p => `• ${p.title} - $${p.price}`).join('\n')}\n\n`;
        }
        
        if (relevantParts.length > 0) {
          response += `Individual Parts:\n${relevantParts.map(p => `• ${p.partName} (${p.partNumber}) - $${p.price}\n  Stock: ${p.quantity} units`).join('\n')}\n\n`;
        }
        
        response += `Need installation? Our skilled technicians can help! Contact us at ${amsInfo.phone}`;
        return response;
      }
    }

    // Price inquiries
    if (lowercaseMessage.includes('price') || lowercaseMessage.includes('cost') || lowercaseMessage.includes('how much')) {
      return `💰 AMS Pricing Information:\n\nOur prices are competitive and we offer:\n• Quality OEM and aftermarket parts\n• Bulk purchase discounts\n• Installation services\n• Warranty on parts\n\nFor specific pricing, please:\n📞 Call: ${amsInfo.phone}\n💬 WhatsApp: ${amsInfo.whatsapp}\n🏪 Visit our store\n\nWhat specific part are you looking for? I can help you find it!`;
    }

    // Services
    if (lowercaseMessage.includes('service') || lowercaseMessage.includes('repair') || lowercaseMessage.includes('install')) {
      return `🔧 AMS Services:\n\n${amsInfo.services.map(s => `• ${s}`).join('\n')}\n\nOur certified technicians have years of experience with all major motorcycle brands. We use genuine parts and provide warranty on our work.\n\n📞 Book a service: ${amsInfo.phone}\n📍 Visit us: ${amsInfo.address}\n\nWhat type of service do you need help with?`;
    }

    // Return null if no pattern matches (will trigger AI response)
    return null;
  };

  // Determine if query needs AI response
  const needsAIResponse = (userMessage) => {
    const lowercaseMessage = userMessage.toLowerCase();
    
    // Complex queries that benefit from AI
    const strongAIKeywords = [
      'compare', 'difference', 'better', 'recommend', 'suggest', 'best',
      'compatibility', 'fit', 'work with', 'install', 'how to',
      'problem', 'issue', 'trouble', 'help me', 'advice'
    ];
    
    // Technical queries
    const technicalIndicators = [
      'specification', 'torque', 'horsepower', 'performance', 'upgrade',
      'modify', 'tune', 'rebuild', 'overhaul', 'maintenance'
    ];
    
    // Check if message contains complex or technical indicators
    return strongAIKeywords.some(indicator => lowercaseMessage.includes(indicator)) ||
           technicalIndicators.some(indicator => lowercaseMessage.includes(indicator)) ||
           userMessage.length > 50; // Longer messages likely need AI
  };

  // Master response handler with debugging
  const generateResponse = async (userMessage) => {
    console.log('[DEBUG] Generating response for:', userMessage);

    // FIRST - Check if this should use AI
    if (needsAIResponse(userMessage)) {
      console.log('[DEBUG] Force routing to Gemini AI');
      try {
        const aiResponse = await generateGeminiResponse(userMessage);
        if (aiResponse?.length > 10) { // Lowered minimum length
          return aiResponse;
        }
      } catch (error) {
        console.error('[DEBUG] AI failed:', error);
        // Continue to pattern matching if AI fails
      }
    }

    // SECOND - Try pattern matching
    const patternResponse = generateSmartResponse(userMessage);
    if (patternResponse) {
      console.log('[DEBUG] Using pattern-matched response');
      return patternResponse;
    }

    // FINAL - Fallback
    console.log('[DEBUG] Using fallback response');
    return `I understand you're asking about "${userMessage}". 🤔\n\nAs an AMS specialist, I can help with:\n🏍️ Parts for ${amsInfo.brands.slice(0, 4).join(', ')}\n🔧 Technical questions\n📦 Pricing and availability\n\nFor immediate help, call ${amsInfo.phone}.`;
  };

  const handleSend = async () => {
    if (userInput.trim() === '') return;

    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: userInput }]);
    setIsTyping(true);

    // Generate response
    try {
      const response = await generateResponse(userInput);
      
      // Add realistic delay
      setTimeout(() => {
        setMessages(prev => [...prev, { sender: 'bot', text: response }]);
        setIsTyping(false);
      }, 1000);
      
    } catch (error) {
      console.error('Response generation error:', error);
      setMessages(prev => [...prev, { 
        sender: 'bot', 
        text: 'I apologize, but I\'m having trouble processing your request right now. Please try again or contact us directly at ' + amsInfo.phone 
      }]);
      setIsTyping(false);
    }

    setUserInput('');
  };

  const handleQuickAction = (action) => {
    let message = '';
    switch (action) {
      case 'call':
        message = 'contact information';
        break;
      case 'email':
        message = 'email address';
        break;
      case 'location':
        message = 'location and directions';
        break;
      default:
        return;
    }
    setUserInput(message);
  };

  return (
    <div style={{ position: 'fixed', bottom: '16px', right: '16px', zIndex: 9999 }}>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          backgroundColor: '#dc2626',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '56px',
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          transition: 'background-color 0.2s',
          position: 'relative'
        }}
        onMouseEnter={(e) => e.target.style.backgroundColor = '#b91c1c'}
        onMouseLeave={(e) => e.target.style.backgroundColor = '#dc2626'}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
        {!open && (
          <div style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            width: '12px',
            height: '12px',
            backgroundColor: '#4ade80',
            borderRadius: '50%',
            animation: 'pulse 2s infinite'
          }}></div>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div style={{
          position: 'absolute',
          bottom: '70px',
          right: '0',
          width: '384px',
          height: '500px',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          border: '1px solid #e5e7eb',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(to right, #dc2626, #b91c1c)',
            color: 'white',
            padding: '16px',
            borderTopLeftRadius: '8px',
            borderTopRightRadius: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wrench size={20} />
                <div>
                  <h3 style={{ margin: 0, fontWeight: 'bold', fontSize: '18px' }}>AMS Assistant</h3>
                  <p style={{ margin: 0, fontSize: '14px', color: '#fecaca' }}>Auto Machinery Singapore</p>
                </div>
              </div>
              <div style={{
                width: '8px',
                height: '8px',
                backgroundColor: '#4ade80',
                borderRadius: '50%',
                animation: 'pulse 2s infinite'
              }}></div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{
            backgroundColor: '#f9fafb',
            padding: '8px',
            borderBottom: '1px solid #e5e7eb'
          }}>
            <div style={{ display: 'flex', gap: '4px', fontSize: '12px' }}>
              <button 
                onClick={() => handleQuickAction('call')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  backgroundColor: 'white',
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                <Phone size={12} />
                <span>Call</span>
              </button>
              <button 
                onClick={() => handleQuickAction('email')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  backgroundColor: 'white',
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                <Mail size={12} />
                <span>Email</span>
              </button>
              <button 
                onClick={() => handleQuickAction('location')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  backgroundColor: 'white',
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                <MapPin size={12} />
                <span>Location</span>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div
                  style={{
                    maxWidth: '75%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    whiteSpace: 'pre-line',
                    fontSize: '14px',
                    backgroundColor: msg.sender === 'user' ? '#dc2626' : '#f3f4f6',
                    color: msg.sender === 'user' ? 'white' : '#374151'
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  padding: '8px 12px',
                  borderRadius: '8px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#9ca3af',
                        borderRadius: '50%',
                        animation: 'bounce 1s infinite'
                      }}></div>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#9ca3af',
                        borderRadius: '50%',
                        animation: 'bounce 1s infinite 0.1s'
                      }}></div>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#9ca3af',
                        borderRadius: '50%',
                        animation: 'bounce 1s infinite 0.2s'
                      }}></div>
                    </div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>AMS is typing...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{
            borderTop: '1px solid #e5e7eb',
            padding: '12px'
          }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about motorbike parts..."
                style={{
                  flex: 1,
                  border: '1px solid #d1d5db',
                  borderRadius: '20px',
                  padding: '8px 16px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
              <button
                onClick={handleSend}
                disabled={userInput.trim() === ''}
                style={{
                  backgroundColor: userInput.trim() === '' ? '#9ca3af' : '#dc2626',
                  color: 'white',
                  border: 'none',
                  padding: '8px',
                  borderRadius: '50%',
                  cursor: userInput.trim() === '' ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.2s'
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
};

export default Chatbot;
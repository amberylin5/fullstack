import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, X, Wrench, Phone, Mail, MapPin } from 'lucide-react';
import axios from 'axios';
import { generateClaudeResponse } from '../utils/bedrockService';

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! Welcome to Auto Machinery Singapore (AMS)! 🏍️\n\nI can help you with:\n• Motorbike parts and products\n• Parts availability and pricing\n• Technical specifications\n• Store locations and contact info\n• Service and installation\n\nWhat can I help you find today?' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Fetch database data
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/products');
        setProducts(response.data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setProducts([]);
      } finally {
        setIsLoadingProducts(false);
      }
    };

    fetchProducts();
  }, []);

  // AMS Company Information
  const amsInfo = {
    company: 'Auto Machinery Singapore (AMS)',
    address: '\n41 Rowell Road, Singapore 207992\n50 Ubi Ave 3, Singapore 408866',
    phone: '\n+65 6292 9452\n+65 6749 8051',
    email: 'info@ams.com.sg',
    hours: 'Monday-Friday: 9:00 AM - 6:00 PM\nSaturday: 9:00 AM - 5:00 PM\nSunday & Public Holidays: Closed',
    specialties: ['Motorbike Parts', 'Engine Rebuilds', 'Performance Upgrades', 'Maintenance Services'],
    brands: ['Yamaha', 'Honda', 'Bosch'],
    services: ['Parts Installation', 'Engine Diagnostics', 'Performance Tuning', 'Maintenance', 'Repairs']
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Enhanced database search function from first code
  const searchDatabase = async (query) => {
    try {
      console.log('[DEBUG] Searching database for:', query);
      
      // First try exact match on part numbers
      if (/[A-Za-z]{2,}\d{3,}/i.test(query)) { // Pattern like "AB1234"
        const partNumResponse = await axios.get(
          `http://localhost:3001/api/products/search/parts?q=${encodeURIComponent(query)}`
        );
        if (partNumResponse.data.results?.length > 0) {
          console.log('[DEBUG] Found by part number:', partNumResponse.data.results.length);
          return formatPartResults(partNumResponse.data.results);
        }
      }

      // Try exact match first
      const exactResponse = await axios.get(
        `http://localhost:3001/api/products/search/exact?q=${encodeURIComponent(query)}`
      );
      
      if (exactResponse.data.results?.length > 0) {
        console.log('[DEBUG] Exact matches:', exactResponse.data.results.length);
        return formatPartResults(exactResponse.data.results);
      }

      // Try partial match if no exact matches
      const partialResponse = await axios.get(
        `http://localhost:3001/api/products/search/partial?q=${encodeURIComponent(query)}`
      );
      
      if (partialResponse.data.results?.length > 0) {
        console.log('[DEBUG] Partial matches:', partialResponse.data.results.length);
        return formatPartResults(partialResponse.data.results);
      }

      // Fallback to keyword-based search
      const keywords = extractKeywords(query);
      if (keywords.length > 0) {
        const keywordResponse = await axios.get(
          `http://localhost:3001/api/products/search/keywords?keywords=${keywords.join(',')}`
        );
        
        if (keywordResponse.data.results?.length > 0) {
          console.log('[DEBUG] Keyword matches:', keywordResponse.data.results.length);
          return formatPartResults(keywordResponse.data.results);
        }
      }

      // Final fallback to local search
      console.log('[DEBUG] Using local search fallback');
      return formatPartResults(searchProductsLocally(query));
      
    } catch (error) {
      console.error("Search API failed:", error.response?.data || error.message);
      return formatPartResults(searchProductsLocally(query));
    }
  };

  const extractKeywords = (query) => {
    const commonWords = new Set(['for', 'and', 'the', 'my', 'need', 'looking', 'want']);
    const bikeBrands = ['honda', 'yamaha', 'suzuki', 'kawasaki', 'bmw', 'ducati'];
    
    return query
      .toLowerCase()
      .split(/\s+/)
      .filter(term => 
        term.length > 2 && 
        !commonWords.has(term) &&
        !/^[0-9]+$/.test(term)
      )
      .concat(bikeBrands.filter(brand => query.toLowerCase().includes(brand)))
      .slice(0, 5); // Limit to 5 keywords max
  };

  const formatPartResults = (results) => {
    if (!results || !Array.isArray(results)) {
      return [];
    }
    
    return results.map(item => {
      // Handle both product and part objects
      const formatted = {
        id: item.id,
        title: item.title || item.partName || 'Unknown Item',
        description: item.description || '',
        partNumber: item.partNumber || '',
        price: item.price ? `$${parseFloat(item.price).toFixed(2)}` : 'Price on request',
        compatibleModels: item.compatibleModels || [],
        inStock: item.inStock !== undefined ? item.inStock : true,
        parts: item.parts || [], // Include associated parts
        type: item.partName ? 'part' : 'product' // Identify if it's a standalone part or product
      };

      // If this is a product with parts, include part details
      if (item.parts && item.parts.length > 0) {
        formatted.partsList = item.parts.map(part => ({
          id: part.id,
          partName: part.partName,
          partNumber: part.partNumber,
          price: part.price ? `$${parseFloat(part.price).toFixed(2)}` : 'Call for price',
          quantity: part.quantity || 0
        }));
      }

      return formatted;
    });
  };


  // Local search fallback
  const searchProductsLocally = (query) => {
    const lowercaseQuery = query.toLowerCase();
    const keywords = extractKeywords(query);
    
    // Score products based on match relevance
    const scoredProducts = products.map(product => {
      let score = 0;
      const matchDetails = [];
      
      // Check title
      if (product.title?.toLowerCase().includes(lowercaseQuery)) {
        score += 20;
        matchDetails.push('exact title match');
      } else if (keywords.some(kw => product.title?.toLowerCase().includes(kw))) {
        score += 10 * keywords.filter(kw => 
          product.title?.toLowerCase().includes(kw)
        ).length;
        matchDetails.push('keyword title match');
      }
      
      // Check description
      if (product.description?.toLowerCase().includes(lowercaseQuery)) {
        score += 10;
        matchDetails.push('exact description match');
      } else if (keywords.some(kw => product.description?.toLowerCase().includes(kw))) {
        score += 5 * keywords.filter(kw => 
          product.description?.toLowerCase().includes(kw)
        ).length;
        matchDetails.push('keyword description match');
      }
      
      // Check parts
      if (product.parts?.length > 0) {
        product.parts.forEach(part => {
          // Exact part number match
          if (part.partNumber?.toLowerCase() === lowercaseQuery) {
            score += 30;
            matchDetails.push(`exact part number: ${part.partNumber}`);
          } 
          // Partial part number match
          else if (part.partNumber?.toLowerCase().includes(lowercaseQuery)) {
            score += 15;
            matchDetails.push(`partial part number: ${part.partNumber}`);
          }
          // Exact part name match
          else if (part.partName?.toLowerCase() === lowercaseQuery) {
            score += 25;
            matchDetails.push(`exact part name: ${part.partName}`);
          }
          // Partial part name match
          else if (part.partName?.toLowerCase().includes(lowercaseQuery)) {
            score += 12;
            matchDetails.push(`partial part name: ${part.partName}`);
          }
          // Keyword matches in part name
          else if (keywords.some(kw => part.partName?.toLowerCase().includes(kw))) {
            score += 8 * keywords.filter(kw => 
              part.partName?.toLowerCase().includes(kw)
            ).length;
            matchDetails.push(`keyword part name: ${part.partName}`);
          }
        });
      }
      
      return { ...product, score, matchDetails };
    });
    
    // Filter and sort results
    return scoredProducts
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Return top 10 matches
  };

  // Get product categories from database
  const getProductCategories = () => {
    if (products.length === 0) return [];
    
    const categories = new Set();
    products.forEach(product => {
      // Extract categories from product titles or descriptions
      const title = product.title ? product.title.toLowerCase() : '';
      const description = product.description ? product.description.toLowerCase() : '';
      
      // Add common motorbike part categories
      if (title.includes('brake') || description.includes('brake')) categories.add('Brake Parts');
      if (title.includes('engine') || description.includes('engine')) categories.add('Engine Parts');
      if (title.includes('filter') || description.includes('filter')) categories.add('Filters');
      if (title.includes('oil') || description.includes('oil')) categories.add('Oils & Lubricants');
      if (title.includes('chain') || description.includes('chain')) categories.add('Chain & Sprockets');
      if (title.includes('light') || description.includes('light')) categories.add('Lighting');
      if (title.includes('electrical') || description.includes('electrical')) categories.add('Electrical');
      if (title.includes('suspension') || description.includes('suspension')) categories.add('Suspension');
      if (title.includes('exhaust') || description.includes('exhaust')) categories.add('Exhaust');
      if (title.includes('tire') || title.includes('tyre') || description.includes('tire')) categories.add('Tires');
      
      // Also check parts for categories
      if (product.parts && product.parts.length > 0) {
        product.parts.forEach(part => {
          const partName = part.partName ? part.partName.toLowerCase() : '';
          if (partName.includes('brake')) categories.add('Brake Parts');
          if (partName.includes('filter')) categories.add('Filters');
          if (partName.includes('chain')) categories.add('Chain & Sprockets');
          if (partName.includes('light')) categories.add('Lighting');
        });
      }
    });
    
    return Array.from(categories);
  };

  // Enhanced AI response generation from first code
  const generateClaudeResponseFromBackend = async (userMessage) => {
    try {
      const dbResults = await searchDatabase(userMessage);
      
      const prompt = `Human: You're an AI assistant for Auto Machinery Singapore (AMS), a motorbike parts specialist.

Here's relevant data from our database for "${userMessage}":
${dbResults.length > 0 ? 
  `Products found:\n${dbResults.map(p => 
    `- ${p.title}: ${p.description}${p.parts ? 
      `\n  Parts: ${p.parts.map(part => `${part.partName} (${part.partNumber}) - $${part.price}`).join(', ')}` 
      : ''}`
  ).join('\n')}` 
  : 'No exact matches found in current inventory'
}

Company Info:
- Name: ${amsInfo.company}
- Address: ${amsInfo.address}
- Phone: ${amsInfo.phone}
- Email: ${amsInfo.email}
- Hours: ${amsInfo.hours}
- Specialties: ${amsInfo.specialties.join(', ')}
- Brands: ${amsInfo.brands.join(', ')}
- Services: ${amsInfo.services.join(', ')}

Customer Question: ${userMessage}

Guidelines:
- Be helpful and professional
- Reference specific parts/numbers when available from database
- If no exact match found, suggest alternatives or direct to contact AMS
- Include contact info when appropriate
- Use emojis appropriately (🏍️, 🔧, 📞, etc.)
- Keep responses informative but concise
- Focus on motorbike parts and services
- If they ask for similar products when none found, suggest common alternatives for their bike type

Assistant:`;

      return await generateClaudeResponse(prompt);
    } catch (error) {
      console.error('Full Claude Error:', error);
      return `🚨 Technical Issue: ${error.message}. Please call ${amsInfo.phone} for help.`;
    }
  };

  const generateEnhancedNoResultsResponse = (query) => {
    const normalizedQuery = query.toLowerCase();
    const suggestedCategories = [];
    
    // Suggest categories based on query
    if (normalizedQuery.includes('brake')) {
      suggestedCategories.push('Brake Parts', 'Brake Pads', 'Brake Pipes', 'Brake Discs');
    }
    if (normalizedQuery.includes('engine')) {
      suggestedCategories.push('Engine Parts', 'Engine Oil', 'Engine Covers');
    }
    if (normalizedQuery.includes('filter')) {
      suggestedCategories.push('Air Filters', 'Oil Filters', 'Fuel Filters');
    }
    if (normalizedQuery.includes('light')) {
      suggestedCategories.push('Headlights', 'Tail Lights', 'Indicators');
    }
    if (normalizedQuery.includes('chain')) {
      suggestedCategories.push('Chain & Sprockets', 'Chain Lubricants');
    }
    if (normalizedQuery.includes('cover') || normalizedQuery.includes('housing')) {
      suggestedCategories.push('Engine Covers', 'Electrical Covers', 'Housing Parts');
    }
    if (normalizedQuery.includes('generator') || normalizedQuery.includes('alternator')) {
      suggestedCategories.push('Electrical Parts', 'Charging System', 'Generator Parts');
    }

    let response = `🔍 I couldn't find "${query}" in our current inventory.\n\n`;
    
    if (suggestedCategories.length > 0) {
      response += `You might be looking for:\n`;
      suggestedCategories.slice(0, 4).forEach(cat => {
        response += `• ${cat}\n`;
      });
      response += `\n`;
    }
    
    response += `To help you better, please provide:\n`;
    response += `🏍️ Your bike make/model/year (e.g., "Honda CBR150R 2020")\n`;
    response += `🔧 Part location (engine, brake, electrical, etc.)\n`;
    response += `📋 Any part numbers you have\n\n`;
    
    response += `📞 Call us: ${amsInfo.phone.split('\n')[1]}\n`;
    response += `📧 Email: ${amsInfo.email}\n`;
    response += `📍 Visit: ${amsInfo.address.split('\n')[1]}\n\n`;
    response += `Our experts can help find the exact part you need! 🔧`;
    
    return response;
  };

  const generatePartResponse = (results, query) => {
    if (!results || results.length === 0) {
      return generateEnhancedNoResultsResponse(query);
    }

    let response = `🔍 Found ${results.length} matching item${results.length > 1 ? 's' : ''} for "${query}":\n\n`;
    
    // Group results by product
    const productsMap = new Map();
    
    results.forEach(item => {
      if (item.type === 'part') {
        // For parts, group by their parent product
        if (!productsMap.has(item.productId)) {
          const parentProduct = products.find(p => p.id === item.productId) || {
            title: 'Standalone Part',
            description: 'This part is not associated with a specific product'
          };
          productsMap.set(item.productId, {
            product: parentProduct,
            parts: []
          });
        }
        productsMap.get(item.productId).parts.push(item);
      } else {
        // For products, include all their parts
        productsMap.set(item.id, {
          product: item,
          parts: item.parts || []
        });
      }
    });

    // Generate response for each product group
    Array.from(productsMap.values()).slice(0, 5).forEach((group, index) => {
      const { product, parts } = group;
      
      response += `${index + 1}. 🏷️ ${product.title}\n`;
      
      if (product.description) {
        response += `   📝 ${product.description.substring(0, 80)}${product.description.length > 80 ? '...' : ''}\n`;
      }
      
      // Show parts if available
      if (parts.length > 0) {
        response += `   🔧 Included parts:\n`;
        parts.slice(0, 3).forEach(part => {
          response += `     • ${part.partName || 'Part'}`;
          if (part.partNumber) response += ` (${part.partNumber})`;
          if (part.price) response += ` - ${typeof part.price === 'number' ? `$${part.price.toFixed(2)}` : part.price}`;
          if (part.inStock !== undefined) {
            response += ` [${part.inStock ? '✅ In Stock' : '❌ Out of Stock'}]`;
          }
          response += `\n`;
        });
        
        if (parts.length > 3) {
          response += `     • ... plus ${parts.length - 3} more parts\n`;
        }
      } else if (product.price) {
        response += `   💰 Price: ${typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : product.price}\n`;
      }
      
      response += `\n`;
    });

    if (results.length > 5) {
      response += `🔎 ${results.length - 5} more results available. You can ask for more details.\n\n`;
    }

    response += `💡 Tip: For better results, include:\n`;
    response += `- Your bike make/model/year (e.g., "Honda CBR600RR 2015")\n`;
    response += `- Specific part numbers if known\n\n`;
    response += `📞 Call: ${amsInfo.phone} | 📧 ${amsInfo.email}`;

    return response;
  };

  // Response handler with prioritization
  const generateResponse = async (userMessage) => {
    console.log('[DEBUG] Generating response for:', userMessage);
    
    const cleanedQuery = userMessage.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
    const lowercaseMessage = cleanedQuery.toLowerCase();

    // 1. Handle part/product searches
    if (lowercaseMessage.includes('part') || 
        lowercaseMessage.includes('product') ||
        /(do you have|do u have|looking for|need)/.test(lowercaseMessage) ||
        amsInfo.brands.some(brand => lowercaseMessage.includes(brand.toLowerCase()))) {
      
      const results = await searchDatabase(cleanedQuery);
      return generatePartResponse(results, cleanedQuery);
    }

    // 2️⃣ SECOND: General product category listing
    if ([
      'what products', 'show me products', 'show me all', 'what do you have', 
      'list products', 'list of all products', 'list all products', 'available products'
    ].some(phrase => lowercaseMessage.includes(phrase))) {
      const categories = getProductCategories();
      return categories.length > 0
        ? `🏍️ AMS Product Categories Available:\n\n${categories.map(cat => `• ${cat}`).join('\n')}\n\n🔍 To see specific products, try asking:\n• "Show me brake parts"\n• "Do you have Yamaha filters?"\n• "What engine parts are available?"\n\n📞 Call ${amsInfo.phone} for the full catalog.`
        : `🏍️ We stock a wide range of motorbike parts:\n• Brake Parts\n• Engine Components\n• Chain & Sprockets\n• Lighting\n• Suspension\n• Exhaust\n• Tires\n\n📞 ${amsInfo.phone} for the complete catalog.`;
    }

    // 3️⃣ THIRD: Common pattern matching
    // Greeting responses
    if (lowercaseMessage.includes('hello') || lowercaseMessage.includes('hi') || lowercaseMessage.includes('hey')) {
      return `Hello! Welcome to Auto Machinery Singapore! 🏍️\n\nWe're your trusted partner for motorbike parts and services. Whether you need parts for ${amsInfo.brands.slice(0, 3).join(', ')} or any other brand, we've got you covered!\n\nHow can I assist you today?`;
    }

    // Company information
    if (/\babout\s+(us|ams|the company)\b/.test(lowercaseMessage) ||
    lowercaseMessage.includes('company info') ||
    lowercaseMessage.includes('company information')) {
      return `Auto Machinery Singapore (AMS) is Singapore's premier motorbike parts specialist! 🏍️\n\n📍 Location: ${amsInfo.address}\n📞 Phone: ${amsInfo.phone}\n📧 Email: ${amsInfo.email}\n\n🔧 We specialize in:\n${amsInfo.specialties.map(s => `• ${s}`).join('\n')}\n\n🏍️ Brands we support:\n${amsInfo.brands.map(b => `• ${b}`).join('\n')}\n\nVisit us for all your motorbike needs!`;
    }

    // Contact information
    if (lowercaseMessage.includes('contact') || lowercaseMessage.includes('phone') || lowercaseMessage.includes('email') || lowercaseMessage.includes('address') || lowercaseMessage.includes('location') || lowercaseMessage.includes('directions')) {
      return `📞 Contact Auto Machinery Singapore:\n\n📍 Address: ${amsInfo.address}\n📞 Phone: ${amsInfo.phone}\n📧 Email: ${amsInfo.email}\n\n🕒 Opening Hours:\n${amsInfo.hours}\n\nFeel free to reach out anytime! We're here to help with all your motorbike parts needs.`;
    }

    // Hours/timing
    if (lowercaseMessage.includes('hours') || lowercaseMessage.includes('open') || lowercaseMessage.includes('time') || lowercaseMessage.includes('when')) {
      return `🕒 Auto Machinery Singapore Opening Hours:\n\n${amsInfo.hours}\n\nWe're always ready to help during business hours! For urgent inquiries, you can also contact us directly.`;
    }

    // Price inquiries (general pricing questions)
    if ((lowercaseMessage.includes('price') || lowercaseMessage.includes('cost') || lowercaseMessage.includes('how much')) &&
        !lowercaseMessage.includes('part') && !lowercaseMessage.includes('product') && 
        !amsInfo.brands.some(brand => lowercaseMessage.includes(brand.toLowerCase()))) {
      return `💰 AMS Pricing Information:\n\nOur prices are competitive and we offer:\n• Quality OEM and aftermarket parts\n• Bulk purchase discounts\n• Installation services\n• Warranty on parts\n\nFor specific pricing, please:\n📞 Call: ${amsInfo.phone}\n🏪 Visit our store\n\nWhat specific part are you looking for? I can help you find it!`;
    }

    // Services
    if (lowercaseMessage.includes('service') || lowercaseMessage.includes('repair') || lowercaseMessage.includes('install')) {
      return `🔧 AMS Services:\n\n${amsInfo.services.map(s => `• ${s}`).join('\n')}\n\nOur certified technicians have years of experience with all major motorcycle brands. We use genuine parts and provide warranty on our work.\n\n📞 Book a service: ${amsInfo.phone}\n📍 Visit us: ${amsInfo.address}\n\nWhat type of service do you need help with?`;
    }

    // 4️⃣ FOURTH: Use AI for complex queries with database context
    console.log('[DEBUG] Using Claude AI response');
    try {
      const aiResponse = await generateClaudeResponseFromBackend(userMessage);
      if (aiResponse && !aiResponse.includes('Technical Issue')) {
        return aiResponse;
      }
    } catch (error) {
      console.error('[DEBUG] AI failed:', error);
    }

    // 5️⃣ FINAL: Fallback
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

  // UI remains exactly the same as in the second code version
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
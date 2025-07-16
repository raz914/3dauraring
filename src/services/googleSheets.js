// Google Sheets API service for fetching pricing data
const GOOGLE_SHEETS_API_KEY = import.meta.env.VITE_GOOGLE_SHEETS_API_KEY;
const GOOGLE_SHEETS_ID = import.meta.env.VITE_GOOGLE_SHEETS_ID;
const SHEET_RANGE = 'Sheet1!A:O'; // Extended range to include engagement and memoir columns

// Cache for storing fetched data
let cachedPricingData = null;
let lastFetchTime = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

/**
 * Fetch pricing data from Google Sheets
 * @returns {Promise<Object>} Pricing configuration object
 */
export const fetchPricingFromGoogleSheets = async () => {
  // Check if we have cached data that's still valid
  if (cachedPricingData && lastFetchTime && (Date.now() - lastFetchTime) < CACHE_DURATION) {
    return cachedPricingData;
  }

  try {
    if (!GOOGLE_SHEETS_API_KEY || !GOOGLE_SHEETS_ID) {
      console.error('Google Sheets API key or Sheet ID is missing');
      return getFallbackPricingConfig();
    }

    const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEETS_ID}/values/${SHEET_RANGE}?key=${GOOGLE_SHEETS_API_KEY}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.values || data.values.length === 0) {
      throw new Error('No data found in the spreadsheet');
    }
    
    // Parse the data into pricing configuration
    const pricingConfig = parsePricingData(data.values);
    
    // Cache the data
    cachedPricingData = pricingConfig;
    lastFetchTime = Date.now();
    
    // Store in localStorage for offline use
    localStorage.setItem('cachedPricingData', JSON.stringify({
      data: pricingConfig,
      timestamp: lastFetchTime
    }));
    
    return pricingConfig;
    
  } catch (error) {
    console.error('Error fetching pricing data from Google Sheets:', error);
    
    // Try to use localStorage cache if available
    const cachedData = localStorage.getItem('cachedPricingData');
    if (cachedData) {
      try {
        const parsed = JSON.parse(cachedData);
        console.log('Using cached pricing data from localStorage');
        return parsed.data;
      } catch (parseError) {
        console.error('Error parsing cached data:', parseError);
      }
    }
    
    // Fallback to hardcoded configuration
    return getFallbackPricingConfig();
  }
};

/**
 * Parse Google Sheets data into pricing configuration
 * Expected format: [Profile, Ring1_Price, Ring2_Price, Eng, Eng_Price, Memoir, Mem_Price]
 * @param {Array} values - Raw data from Google Sheets
 * @returns {Object} Parsed pricing configuration
 */
const parsePricingData = (values) => {
  const pricingConfig = {
    wedding: {},
    engagement: {},
    memoir: {}
  };
  
  if (!values || values.length === 0) {
    console.warn('No data found in Google Sheets');
    return pricingConfig;
  }
  
  // Get header row to understand column structure
  const headers = values[0]?.map(header => header?.toString().trim().toLowerCase()) || [];
  const dataRows = values.slice(1);
  
  // Find column indices for different ring types
  const columnIndices = {
    // Wedding ring columns
    weddingProfile: headers.indexOf('profile'),
    weddingRing1: headers.indexOf('ring1_price'),
    weddingRing2: headers.indexOf('ring2_price'),
    
    // Engagement ring columns
    engagementProfile: headers.indexOf('eng'),
    engagementPrice: headers.indexOf('eng_price'),
    
    // Memoir ring columns
    memoirProfile: headers.indexOf('memoir'),
    memoirPrice: headers.indexOf('mem_price')
  };
  
  // If we can't find proper column structure, try to parse based on position
  if (columnIndices.weddingProfile === -1) {
    // Fallback to positional parsing based on the updated column structure
    // Columns: Profile, Ring1_Price, Ring2_Price, Eng, Eng_Price, Memoir, Mem_Price
    dataRows.forEach(row => {
      if (row.length >= 3) {
        // Wedding rings (columns 0, 1, 2)
        const weddingProfile = row[0]?.toString().trim();
        const weddingRing1Price = parseFloat(row[1]) || 0;
        const weddingRing2Price = parseFloat(row[2]) || 0;
        
        if (weddingProfile) {
          pricingConfig.wedding[weddingProfile] = {
            ring1: weddingRing1Price,
            ring2: weddingRing2Price
          };
        }
        
        // Engagement rings (columns 3, 4)
        if (row.length >= 5) {
          const engagementProfile = row[3]?.toString().trim();
          const engagementPrice = parseFloat(row[4]) || 0;
          
          if (engagementProfile && engagementProfile !== '') {
            pricingConfig.engagement[engagementProfile] = {
              price: engagementPrice
            };
          }
        }
        
        // Memoir rings (columns 5, 6)
        if (row.length >= 7) {
          const memoirProfile = row[5]?.toString().trim();
          const memoirPrice = parseFloat(row[6]) || 0;
          
          if (memoirProfile && memoirProfile !== '') {
            pricingConfig.memoir[memoirProfile] = {
              price: memoirPrice
            };
          }
        }
      }
    });
  } else {
    // Use column indices if found
    dataRows.forEach(row => {
      // Wedding rings
      if (columnIndices.weddingProfile >= 0 && row[columnIndices.weddingProfile]) {
        const profile = row[columnIndices.weddingProfile]?.toString().trim();
        const ring1Price = parseFloat(row[columnIndices.weddingRing1]) || 0;
        const ring2Price = parseFloat(row[columnIndices.weddingRing2]) || 0;
        
        if (profile) {
          pricingConfig.wedding[profile] = {
            ring1: ring1Price,
            ring2: ring2Price
          };
        }
      }
      
      // Engagement rings
      if (columnIndices.engagementProfile >= 0 && row[columnIndices.engagementProfile]) {
        const profile = row[columnIndices.engagementProfile]?.toString().trim();
        const price = parseFloat(row[columnIndices.engagementPrice]) || 0;
        
        if (profile && profile !== '') {
          pricingConfig.engagement[profile] = {
            price: price
          };
        }
      }
      
      // Memoir rings
      if (columnIndices.memoirProfile >= 0 && row[columnIndices.memoirProfile]) {
        const profile = row[columnIndices.memoirProfile]?.toString().trim();
        const price = parseFloat(row[columnIndices.memoirPrice]) || 0;
        
        if (profile && profile !== '') {
          pricingConfig.memoir[profile] = {
            price: price
          };
        }
      }
    });
  }
  
  console.log('Parsed pricing config:', pricingConfig);
  return pricingConfig;
};

/**
 * Get fallback pricing configuration (hardcoded values)
 * @returns {Object} Fallback pricing configuration
 */
const getFallbackPricingConfig = () => {
  return {
    wedding: {
      P1: { ring1: 459, ring2: 362 },
      P2: { ring1: 415, ring2: 332 },
      P3: { ring1: 438, ring2: 347 },
      P4: { ring1: 461, ring2: 362 },
      P5: { ring1: 409, ring2: 328 },
      P6: { ring1: 460, ring2: 358 },
      P7: { ring1: 460, ring2: 358 },
      P8: { ring1: 452, ring2: 366 },
      P9: { ring1: 529, ring2: 418 },
      P10: { ring1: 409, ring2: 327 },
      P11: { ring1: 491, ring2: 380 },
      P12: { ring1: 444, ring2: 353 },
      P13: { ring1: 460, ring2: 367 },
      P14: { ring1: 488, ring2: 387 },
      P15: { ring1: 452, ring2: 350 }
    },
    engagement: {
      E1: { price: 842 },
      E2: { price: 1197 },
      E3: { price: 1380 },
      E4: { price: 1264 },
      E5: { price: 843 },
      E6: { price: 1022 },
      E7: { price: 1170 },
      E8: { price: 1304 },
      E9: { price: 939 },
      E10: { price: 1455 },
      E11: { price: 1081 },
      E12: { price: 1234 },
      E13: { price: 1004 },
      E14: { price: 856 },
      E15: { price: 1409 },
      E16: { price: 1515 },
      E17: { price: 903 },
      E18: { price: 1119 },
      E19: { price: 1213 },
      E20: { price: 959 },
      E21: { price: 1175 },
      E22: { price: 1480 },
      E23: { price: 812 },
      E24: { price: 1027 },
      E25: { price: 1320 },
      E26: { price: 976 },
      E27: { price: 1193 },
      E28: { price: 1507 },
      E29: { price: 929 },
      E30: { price: 1033 },
      E31: { price: 1437 },
      E32: { price: 893 }
    },
    memoir: {
      M1: { price: 912 },
      M2: { price: 841 },
      M3: { price: 1354 },
      M4: { price: 1248 },
      M5: { price: 1002 },
      M6: { price: 1098 },
      M7: { price: 1553 },
      M8: { price: 1160 },
      M9: { price: 899 },
      M10: { price: 1292 },
      M11: { price: 1398 },
      M12: { price: 1447 },
      M13: { price: 1579 },
      M14: { price: 1044 },
      M15: { price: 988 },
      M16: { price: 811 },
      M17: { price: 843 },
      M18: { price: 1495 },
      M19: { price: 1347 },
      M20: { price: 1107 },
      M21: { price: 991 },
      M22: { price: 1584 },
      M23: { price: 1013 },
      M24: { price: 856 },
      M25: { price: 943 },
      M26: { price: 1208 },
      M27: { price: 1300 },
      M28: { price: 961 },
      M29: { price: 1526 },
      M30: { price: 1272 },
      M31: { price: 953 },
      M32: { price: 1133 }
    }
  };
};

/**
 * Clear cached pricing data (useful for testing or forcing refresh)
 */
export const clearPricingCache = () => {
  cachedPricingData = null;
  lastFetchTime = null;
  localStorage.removeItem('cachedPricingData');
};

/**
 * Get cached pricing data timestamp
 * @returns {number|null} Timestamp when data was last fetched
 */
export const getCacheTimestamp = () => {
  return lastFetchTime;
}; 
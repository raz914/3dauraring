import { useLocalization } from "../../context/LocalizationContext";
import { useState, useEffect } from "react";
import { 
  getEnhancedCombinedPricing, 
  getAllSizePricing, 
  formatPrice,
  getAllRingsFromStorage,
  getCurrentRingTypes
} from "../../utils/pricing";

export default function RingDetails() {
  const { t } = useLocalization();
  const [currentPricing, setCurrentPricing] = useState({ 
    ring1: 0, ring2: 0, ring3: 0, ring4: 0,
    engagementRings: [],
    memoirRings: [],
    totalEngagement: 0,
    totalMemoir: 0
  });
  const [currentProfile, setCurrentProfile] = useState('P1');
  const [configuredRings, setConfiguredRings] = useState({
    wedding: [],
    engagement: [],
    memoir: []
  });
  
  // Function to get the current profile from localStorage
  const getCurrentProfile = () => {
    // Check for any profile keys in localStorage
    const keys = Object.keys(localStorage);
    const profileKey = keys.find(key => key.startsWith('activeProfile_'));
    
    if (profileKey) {
      const profile = localStorage.getItem(profileKey);
      return profile;
    }
    
    // Default to P1 if no profile is found
    return 'P1';
  };

  // Update pricing when component mounts and when localStorage changes
  useEffect(() => {
    const updatePricing = async () => {
      const profile = getCurrentProfile();
      const enhancedPricing = await getEnhancedCombinedPricing();
      const allRings = getAllRingsFromStorage();
      
      setCurrentPricing(enhancedPricing);
      setCurrentProfile(profile);
      setConfiguredRings(allRings);
    };

    // Initial load
    updatePricing();

    // Listen for storage changes
    const handleStorageChange = () => {
      updatePricing();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events when profile changes within the same window
    const handleProfileChange = () => {
      updatePricing();
    };

    window.addEventListener('profileChanged', handleProfileChange);
    
    // Listen for size pricing changes
    const handleSizePricingChange = () => {
      updatePricing();
    };

    window.addEventListener('sizePricingChanged', handleSizePricingChange);
    
    // Listen for engraving pricing changes
    const handleEngravingPricingChange = () => {
      updatePricing();
    };

    window.addEventListener('engravingPricingChanged', handleEngravingPricingChange);
    
    // Listen for precious metal pricing changes
    const handlePreciousMetalPricingChange = () => {
      updatePricing();
    };

    window.addEventListener('preciousMetalPricingChanged', handlePreciousMetalPricingChange);
    
    // Listen for groove and step pricing changes
    const handleGrooveStepPricingChange = () => {
      updatePricing();
    };

    window.addEventListener('grooveStepPricingChanged', handleGrooveStepPricingChange);
    
    // Listen for stone pricing changes
    const handleStonePricingChange = () => {
      updatePricing();
    };

    window.addEventListener('stonePricingChanged', handleStonePricingChange);
    
    // Listen for pricing data loaded from Google Sheets
    const handlePricingDataLoaded = () => {
      updatePricing();
    };

    window.addEventListener('pricingDataLoaded', handlePricingDataLoaded);

    // Listen for ring type changes
    const handleRingTypeChange = () => {
      updatePricing();
    };

    window.addEventListener('ringTypeChanged', handleRingTypeChange);
    
    // Listen for ring removal
    const handleRingRemoved = () => {
      updatePricing();
    };

    window.addEventListener('ringRemoved', handleRingRemoved);

    // Cleanup
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profileChanged', handleProfileChange);
      window.removeEventListener('sizePricingChanged', handleSizePricingChange);
      window.removeEventListener('engravingPricingChanged', handleEngravingPricingChange);
      window.removeEventListener('preciousMetalPricingChanged', handlePreciousMetalPricingChange);
      window.removeEventListener('grooveStepPricingChanged', handleGrooveStepPricingChange);
      window.removeEventListener('stonePricingChanged', handleStonePricingChange);
      window.removeEventListener('pricingDataLoaded', handlePricingDataLoaded);
      window.removeEventListener('ringTypeChanged', handleRingTypeChange);
      window.removeEventListener('ringRemoved', handleRingRemoved);
    };
  }, []);

  // Function to render ring rows dynamically based on configured rings
  const renderRingRows = () => {
    const rows = [];
    
    // Add wedding rings
    if (currentPricing.ring1 > 0 || currentPricing.ring2 > 0) {
      rows.push(
        <tr key="wedding-header">
          <td></td>
          <td className="py-1 font-semibold uppercase">{t('configurator.ringTypes.wedding')} {t('configurator.ringTypes.ringName').toLowerCase()}</td>
          <td className="py-1 font-semibold uppercase">{t('configurator.ringTypes.wedding')} {t('configurator.ringTypes.ringName').toLowerCase()}</td>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-section-header">
          <td className="py-1 border-b-2 border-black font-semibold">{t('configurator.details.profileAndSize')}</td>
          <td className="py-1 border-b-2 border-black">{t('configurator.ringTypes.ringName')} 1</td>
          <td className="py-1 border-b-2 border-black">{t('configurator.ringTypes.ringName')} 2</td>
        </tr>
      );

      // Wedding ring details
      rows.push(
        <tr key="wedding-profile">
          <td className="py-1 border-b">{t('configurator.details.profile')}</td>
          <td className="py-1 border-b">{currentProfile}</td>
          <td className="py-1 border-b">{currentProfile}</td>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-width">
          <td className="py-1 border-b">{t('configurator.details.ringWidth')}</td>
          <td className="py-1 border-b">2.00 mm</td>
          <td className="py-1 border-b">5.00 mm</td>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-thickness">
          <td className="py-1 border-b">{t('configurator.details.ringThickness')}</td>
          <td className="py-1 border-b">1.80 mm</td>
          <td className="py-1 border-b">1.80 mm</td>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-size">
          <td className="py-1 border-b">{t('configurator.details.ringSize')}</td>
          <td className="py-1 border-b">64 (Ø 20.4 mm)</td>
          <td className="py-1 border-b">56 (Ø 17.8 mm)</td>
        </tr>
      );

      // Precious Metal section
      rows.push(
        <tr key="wedding-metal-header">
          <th className="py-1 border-b-2 border-black font-semibold text-start">{t('configurator.details.preciousMetal')}</th>
          <th className="py-1 border-b-2 border-black"></th>
          <th className="py-1 border-b-2 border-black"></th>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-model">
          <td className="py-1 border-b">{t('configurator.details.ringModel')}</td>
          <td className="py-1 border-b">{t('configurator.details.singleColor')}</td>
          <td className="py-1 border-b">{t('configurator.details.singleColor')}</td>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-distribution">
          <td className="py-1 border-b">{t('configurator.details.distribution')}</td>
          <td className="py-1 border-b">{t('configurator.details.without')}</td>
          <td className="py-1 border-b">{t('configurator.details.without')}</td>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-color">
          <td className="py-1 border-b">{t('configurator.details.cleanlinessColor')}</td>
          <td className="py-1 border-b">14 kt white gold</td>
          <td className="py-1 border-b">14 kt white gold</td>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-surface">
          <td className="py-1 border-b">{t('configurator.details.surface')}</td>
          <td className="py-1 border-b">Polished</td>
          <td className="py-1 border-b">Polished</td>
        </tr>
      );

      // Grooves section
      rows.push(
        <tr key="wedding-grooves-header">
          <th className="py-1 border-b-2 border-black font-semibold text-start">{t('configurator.details.freeGrooves')}</th>
          <th className="py-1 border-b-2 border-black"></th>
          <th className="py-1 border-b-2 border-black"></th>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-groove-choice">
          <td className="py-1 border-b">{t('configurator.details.choiceOfGroove')}</td>
          <td className="py-1 border-b">{t('configurator.details.without')} / Polished</td>
          <td className="py-1 border-b">{t('configurator.details.without')} / Polished</td>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-width-depth">
          <td className="py-1 border-b">{t('configurator.details.widthDepth')}</td>
          <td className="py-1 border-b">- / -</td>
          <td className="py-1 border-b">- / -</td>
        </tr>
      );

      // Stone setting section
      rows.push(
        <tr key="wedding-stone-header">
          <th className="py-1 border-b-2 border-black font-semibold text-start">{t('configurator.details.stoneSetting')}</th>
          <th className="py-1 border-b-2 border-black"></th>
          <th className="py-1 border-b-2 border-black"></th>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-stone-details">
          <td className="py-1 border-b">{t('configurator.details.stoneSetting')}</td>
          <td className="py-1 border-b">1 x 0.015 ct. G / SI Brilliant</td>
          <td className="py-1 border-b">1 x 0.015 ct. G / SI Brilliant</td>
        </tr>
      );

      // Engraving section
      rows.push(
        <tr key="wedding-engraving-header">
          <th className="py-1 border-b-2 border-black font-semibold text-start">{t('tabs.engraving')}</th>
          <th className="py-1 border-b-2 border-black"></th>
          <th className="py-1 border-b-2 border-black"></th>
        </tr>
      );
      
      rows.push(
        <tr key="wedding-engraving-details">
          <td className="py-1 border-b">{t('configurator.details.specialEngravings')}</td>
          <td className="py-1 border-b">-</td>
          <td className="py-1 border-b">-</td>
        </tr>
      );

      // Wedding ring pricing
      rows.push(
        <tr key="wedding-pricing">
          <td className="py-1 border-b-2 border-black font-semibold">{t('configurator.details.price')}</td>
          <td className="py-1 border-b-2 border-black font-semibold">{formatPrice(currentPricing.ring1)}</td>
          <td className="py-1 border-b-2 border-black font-semibold">{formatPrice(currentPricing.ring2)}</td>
        </tr>
      );
    }

    // Add engagement rings
    if (currentPricing.engagementRings && currentPricing.engagementRings.length > 0) {
      rows.push(
        <tr key="engagement-header">
          <td></td>
          <td className="py-1 font-semibold uppercase" colSpan={2}>{t('configurator.ringTypes.engagement')} {t('configurator.ringTypes.ringName').toLowerCase()}</td>
        </tr>
      );

      currentPricing.engagementRings.forEach((ring, index) => {
        rows.push(
          <tr key={`engagement-${ring.id}`}>
            <td className="py-1 border-b">{t('configurator.ringTypes.engagement')} {ring.id}</td>
            <td className="py-1 border-b">E{ring.id} Profile</td>
            <td className="py-1 border-b font-semibold">{formatPrice(ring.price)}</td>
          </tr>
        );
      });
    }

    // Add memoir rings
    if (currentPricing.memoirRings && currentPricing.memoirRings.length > 0) {
      rows.push(
        <tr key="memoir-header">
          <td></td>
          <td className="py-1 font-semibold uppercase" colSpan={2}>{t('configurator.ringTypes.memoir')} {t('configurator.ringTypes.ringName').toLowerCase()}</td>
        </tr>
      );

      currentPricing.memoirRings.forEach((ring, index) => {
        rows.push(
          <tr key={`memoir-${ring.id}`}>
            <td className="py-1 border-b">{t('configurator.ringTypes.memoir')} {ring.id}</td>
            <td className="py-1 border-b">M{ring.id} Profile</td>
            <td className="py-1 border-b font-semibold">{formatPrice(ring.price)}</td>
          </tr>
        );
      });
    }

    return rows;
  };
  
  return (
    <div className="overflow-x-auto h-full">
      <table className="min-w-full bg-white ring-detail-table">
        <tbody>
          {renderRingRows()}
        </tbody>
      </table>
    </div>
  );
}

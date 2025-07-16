import { RefreshSvg, ReviewSvg } from "../../static/SvgImages";
import Modal from "../shared/Modal";
import useModal from "../../hooks/useModal";
import RingDetails from "./RingDetails";
import { useLocalization } from "../../context/LocalizationContext";
import { useState, useEffect } from "react";
import { 
  getCombinedPricing, 
  getAllSizePricing, 
  formatPrice, 
  getEnhancedCombinedPricing,
  getCurrentRingTypes,
  detectRingType,
  getAllRingsFromStorage
} from "../../utils/pricing";

const ConfiguratorFooter = () => {
  const { isOpen, openModal, closeModal } = useModal();
  const { t } = useLocalization();
  const [currentPricing, setCurrentPricing] = useState({ 
    ring1: 0, 
    ring2: 0, 
    ring3: 0, 
    ring4: 0, 
    engagement: 0, 
    memoir: 0,
    engagementRings: [],
    memoirRings: [],
    totalEngagement: 0,
    totalMemoir: 0
  });
  const [ringTypes, setRingTypes] = useState(['wedding', 'wedding']);

  const handleResetConfiguration = () => {
    console.log('Reset configuration')
  };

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
      try {
        // Get current ring types
        const types = getCurrentRingTypes();
        setRingTypes(types);
        
        // Get enhanced pricing that includes all ring types
        const enhancedPricing = await getEnhancedCombinedPricing();
        
        // Also get traditional wedding ring pricing for backward compatibility
        const currentProfile = getCurrentProfile();
        const sizeValues = getAllSizePricing();
        const traditionalPricing = await getCombinedPricing(currentProfile, sizeValues);
        
        // Combine both pricing approaches
        const finalPricing = {
          ...enhancedPricing,
          ring1: enhancedPricing.ring1 || traditionalPricing.ring1,
          ring2: enhancedPricing.ring2 || traditionalPricing.ring2,
          // Ensure we have the arrays even if they're empty
          engagementRings: enhancedPricing.engagementRings || [],
          memoirRings: enhancedPricing.memoirRings || [],
          totalEngagement: enhancedPricing.totalEngagement || enhancedPricing.engagement || 0,
          totalMemoir: enhancedPricing.totalMemoir || enhancedPricing.memoir || 0
        };
        
        console.log('Final pricing:', finalPricing); // Debug log
        setCurrentPricing(finalPricing);
      } catch (error) {
        console.error('Error updating pricing:', error);
        // Fallback to traditional pricing
        const currentProfile = getCurrentProfile();
        const sizeValues = getAllSizePricing();
        const pricing = await getCombinedPricing(currentProfile, sizeValues);
        
        // Add default structure for fallback
        const fallbackPricing = {
          ...pricing,
          engagementRings: [],
          memoirRings: [],
          totalEngagement: 0,
          totalMemoir: 0,
          ring3: 0,
          ring4: 0,
          engagement: 0,
          memoir: 0
        };
        
        setCurrentPricing(fallbackPricing);
      }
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

    const handleRingRemoved = () => {
      updatePricing();
    };

    window.addEventListener('ringTypeChanged', handleRingTypeChange);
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

  // Calculate total price
  const calculateTotalPrice = () => {
    let total = 0;
    
    // Add wedding ring prices
    total += currentPricing.ring1 || 0;
    total += currentPricing.ring2 || 0;
    total += currentPricing.ring3 || 0;
    total += currentPricing.ring4 || 0;
    
    // Add engagement ring prices (individual rings or total)
    if (currentPricing.engagementRings && currentPricing.engagementRings.length > 0) {
      currentPricing.engagementRings.forEach(ring => {
        total += ring.price || 0;
      });
    } else {
      total += currentPricing.engagement || 0;
    }
    
    // Add memoir ring prices (individual rings or total)
    if (currentPricing.memoirRings && currentPricing.memoirRings.length > 0) {
      currentPricing.memoirRings.forEach(ring => {
        total += ring.price || 0;
      });
    } else {
      total += currentPricing.memoir || 0;
    }
    
    return total;
  };

  const totalPrice = calculateTotalPrice();

  // Function to render ring pricing based on current ring configuration
  const renderRingPricing = () => {
    const items = [];
    
    // Check for wedding rings
    if (currentPricing.ring1 > 0) {
      items.push(
        <div key="ring1" className="flex items-center justify-between">
          <div className="text-sm">{t('configurator.ringTypes.wedding')} {t('configurator.ringTypes.ringName')} 1</div>
          <div className="text-sm">{formatPrice(currentPricing.ring1)}</div>
        </div>
      );
    }
    
    if (currentPricing.ring2 > 0) {
      items.push(
        <div key="ring2" className="flex items-center justify-between">
          <div className="text-sm">{t('configurator.ringTypes.wedding')} {t('configurator.ringTypes.ringName')} 2</div>
          <div className="text-sm">{formatPrice(currentPricing.ring2)}</div>
        </div>
      );
    }
    
    if (currentPricing.ring3 > 0) {
      items.push(
        <div key="ring3" className="flex items-center justify-between">
          <div className="text-sm">{t('configurator.ringTypes.wedding')} {t('configurator.ringTypes.ringName')} 3</div>
          <div className="text-sm">{formatPrice(currentPricing.ring3)}</div>
        </div>
      );
    }
    
    if (currentPricing.ring4 > 0) {
      items.push(
        <div key="ring4" className="flex items-center justify-between">
          <div className="text-sm">{t('configurator.ringTypes.wedding')} {t('configurator.ringTypes.ringName')} 4</div>
          <div className="text-sm">{formatPrice(currentPricing.ring4)}</div>
        </div>
      );
    }
    
    // Check for individual engagement rings
    if (currentPricing.engagementRings && currentPricing.engagementRings.length > 0) {
      currentPricing.engagementRings.forEach((ring, index) => {
        items.push(
          <div key={`engagement-${ring.id}`} className="flex items-center justify-between">
            <div className="text-sm">{t('configurator.ringTypes.engagement')} {ring.id}</div>
            <div className="text-sm">{formatPrice(ring.price)}</div>
          </div>
        );
      });
    } else if (currentPricing.engagement > 0) {
      // Fallback for legacy single engagement ring display
      items.push(
        <div key="engagement" className="flex items-center justify-between">
          <div className="text-sm">{t('configurator.ringTypes.engagement')} {t('configurator.ringTypes.ringName')}</div>
          <div className="text-sm">{formatPrice(currentPricing.engagement)}</div>
        </div>
      );
    }
    
    // Check for individual memoir rings
    if (currentPricing.memoirRings && currentPricing.memoirRings.length > 0) {
      currentPricing.memoirRings.forEach((ring, index) => {
        items.push(
          <div key={`memoir-${ring.id}`} className="flex items-center justify-between">
            <div className="text-sm">{t('configurator.ringTypes.memoir')} {ring.id}</div>
            <div className="text-sm">{formatPrice(ring.price)}</div>
          </div>
        );
      });
    } else if (currentPricing.memoir > 0) {
      // Fallback for legacy single memoir ring display
      items.push(
        <div key="memoir" className="flex items-center justify-between">
          <div className="text-sm">{t('configurator.ringTypes.memoir')} {t('configurator.ringTypes.ringName')}</div>
          <div className="text-sm">{formatPrice(currentPricing.memoir)}</div>
        </div>
      );
    }
    
    // Fallback to basic wedding ring display if no specific pricing found
    if (items.length === 0) {
      items.push(
        <div key="ring1-fallback" className="flex items-center justify-between">
          <div className="text-sm">{t('configurator.ringTypes.ringName')} 1</div>
          <div className="text-sm">{formatPrice(currentPricing.ring1)}</div>
        </div>
      );
      items.push(
        <div key="ring2-fallback" className="flex items-center justify-between">
          <div className="text-sm">{t('configurator.ringTypes.ringName')} 2</div>
          <div className="text-sm">{formatPrice(currentPricing.ring2)}</div>
        </div>
      );
    }
    
    return items;
  };

  return (
    <div className="flex flex-col-reverse lg:flex-row p-4 w-full bg-[#f1f1f3]">
      <div className="lg:w-[60%] px-5 lg:border-r-2 border-white pt-3 lg:pt-0">
        <div className="flex flex-col items-center max-w-[300px]">
          <div className="flex flex-col w-full">
            {renderRingPricing()}
          </div>
          <div className="flex justify-between mt-2 w-full">
            <div className="text-sm font-semibold">{t('configurator.pricing.totalPrice')}</div>
            <div className="text-sm font-semibold">{formatPrice(totalPrice)}</div>
          </div>
        </div>
      </div>
      <div className="flex justify-between lg:flex-col px-7 border-b-2 lg:border-b-0 border-white pb-3 lg:pb-0">
        <button className="btn-inline flex items-center gap-1.5 lg:mb-2.5" onClick={handleResetConfiguration}>
          <i className="text-primary svg-icon svg-icon-refresh">
            <RefreshSvg />
          </i>
          <span className="text-sm">{t('buttons.resetConfiguration')}</span>
        </button>
        <button
          className="flex items-center rounded-full bg-white border px-5 py-2 gap-1.5"
          onClick={openModal}
        >
          <i className="svg-icon svg-icon-review">
            <ReviewSvg />
          </i>
          <span className="text-sm font-semibold">{t('configurator.yourRings')}</span>
        </button>
      </div>
      <Modal
        isOpen={isOpen}
        closeModal={closeModal}
        title={t('configurator.yourRings')}
        bodyContent={<RingDetails />}
        primaryAction={{ label: t('buttons.close'), onClick: closeModal }}
      />
    </div>
  );
};

export default ConfiguratorFooter;

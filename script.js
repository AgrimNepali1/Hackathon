// Rural Health Symptom Checker - JavaScript
// No external APIs - All logic runs locally

// Current language state
let currentLang = 'en';

// Symptom keyword definitions for classification
const SYMPTOM_KEYWORDS = {
    // RED (Emergency) symptoms - immediate hospital needed
    RED: [
        'chest pain', 'heart pain', 'heart attack',
        'breathing', 'difficulty breathing', 'trouble breathing', 'shortness of breath', 'cant breathe', "can't breathe",
        'unconscious', 'unconsciousness', 'fainted', 'fainting', 'passed out', 'blackout',
        'seizure', 'seizures', 'convulsion', 'convulsions', 'fits',
        'bleeding', 'heavy bleeding', 'blood', 'bleed', 'hemorrhage',
        'stiff neck', 'neck stiffness', 'meningitis',
        'severe injury', 'bad injury', 'serious injury', 'accident', 'fracture', 'broken bone',
        'poison', 'poisoning', 'toxic',
        'allergic reaction', 'anaphylaxis', 'swelling throat', 'throat swelling',
        'stroke', 'paralysis', 'paralyzed', 'numbness one side',
        'suicide', 'suicidal', 'self harm'
    ],
    
    // YELLOW (Visit health post) symptoms - moderate concern
    YELLOW: [
        'fever', 'high fever', 'temperature',
        'vomiting', 'throwing up', 'nausea',
        'diarrhea', 'loose motion', 'loose stools', 'dysentery',
        'headache', 'migraine', 'severe headache', 'bad headache',
        'stomach pain', 'abdominal pain', 'belly pain', 'stomachache', 'gastric',
        'weakness', 'tired', 'fatigue', 'very weak', 'no energy',
        'dizziness', 'dizzy', 'lightheaded', 'vertigo',
        'rash', 'skin rash', 'allergy', 'itching', 'hives',
        'sore throat', 'throat pain', 'painful throat',
        'ear pain', 'earache', 'ear infection',
        'eye pain', 'red eye', 'eye infection', 'blurry vision',
        'back pain', 'body pain', 'muscle pain', 'joint pain', 'arthritis',
        'cough', 'persistent cough', 'bad cough', 'whooping cough',
        'wound', 'cut', 'infection', 'pus', 'swelling', 'swollen',
        'burn', 'burns', 'scald',
        'toothache', 'tooth pain', 'dental pain',
        'urine problem', 'burning urine', 'blood in urine', 'frequent urination',
        'pregnant', 'pregnancy', 'labor', 'delivery'
    ],
    
    // GREEN (Home care) symptoms - mild, can rest at home
    GREEN: [
        'cold', 'common cold', 'runny nose', 'stuffy nose', 'nasal congestion', 'sneezing',
        'mild fever', 'low fever', 'slight fever',
        'mild headache', 'slight headache',
        'mild stomach upset', 'indigestion', 'gas', 'bloating',
        'mild cough', 'dry cough', 'tickle in throat',
        'mild sore throat', 'scratchy throat',
        'minor cut', 'small wound', 'minor bruise',
        'constipation', 'hard stools',
        'insomnia', 'cant sleep', "can't sleep", 'trouble sleeping',
        'stress', 'anxiety', 'worried', 'tension',
        'mild rash', 'dry skin',
        'chapped lips', 'mouth ulcer', 'canker sore'
    ]
};

// Language toggle function
function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'ne' : 'en';
    
    // Update all elements with data-en and data-ne attributes
    document.querySelectorAll('[data-en][data-ne]').forEach(el => {
        el.textContent = el.getAttribute(`data-${currentLang}`);
    });
    
    // Update placeholder
    const textarea = document.getElementById('symptoms');
    textarea.placeholder = textarea.getAttribute(`data-placeholder-${currentLang}`);
    
    // Update language button text
    document.getElementById('lang-text').textContent = currentLang === 'en' ? 'नेपाली' : 'English';
    
    // Re-render result if visible
    const resultSection = document.getElementById('result-section');
    if (!resultSection.classList.contains('hidden')) {
        checkHealth();
    }
}

// Add symptom from tag click
function addSymptom(symptom) {
    const textarea = document.getElementById('symptoms');
    const currentValue = textarea.value.trim();
    
    if (currentValue) {
        textarea.value = currentValue + ', ' + symptom;
    } else {
        textarea.value = symptom;
    }
    
    textarea.focus();
}

// Normalize input text for matching
function normalizeText(text) {
    return text.toLowerCase()
        .replace(/[^a-z0-9\s,]/g, '') // Remove special characters
        .replace(/\s+/g, ' ')         // Normalize whitespace
        .trim();
}

// Check if input contains any keywords from a list
function containsKeywords(input, keywords) {
    const normalizedInput = normalizeText(input);
    return keywords.some(keyword => normalizedInput.includes(keyword));
}

// Main health check function
function checkHealth() {
    const symptoms = document.getElementById('symptoms').value;
    const severity = document.getElementById('severity').value;
    const duration = document.getElementById('duration').value;
    
    // Validate input
    if (!symptoms.trim()) {
        alert(currentLang === 'en' ? 
            'Please enter your symptoms first.' : 
            'कृपया पहिले आफ्ना लक्षणहरू प्रविष्ट गर्नुहोस्।');
        return;
    }
    
    // Determine care level
    const careLevel = determineCareLevel(symptoms, severity, duration);
    
    // Display result
    displayResult(careLevel);
}

// Determine care level based on symptoms, severity, and duration
function determineCareLevel(symptoms, severity, duration) {
    const normalizedSymptoms = normalizeText(symptoms);
    
    // Check for RED (Emergency) symptoms first - highest priority
    if (containsKeywords(symptoms, SYMPTOM_KEYWORDS.RED)) {
        // Special case: "mild chest pain" or "slight breathing" might not be emergency
        const hasMildModifier = normalizedSymptoms.includes('mild') || 
                                normalizedSymptoms.includes('slight') ||
                                normalizedSymptoms.includes('little');
        
        // These are always emergencies regardless of modifier
        const alwaysEmergency = ['unconscious', 'seizure', 'heavy bleeding', 'stroke', 
                                  'paralysis', 'paralyzed', 'suicide', 'poison', 'allergic reaction',
                                  'anaphylaxis'];
        
        const hasAlwaysEmergency = alwaysEmergency.some(word => normalizedSymptoms.includes(word));
        
        if (!hasMildModifier || hasAlwaysEmergency) {
            return 'RED';
        }
    }
    
    // Check for YELLOW (Health post needed) symptoms
    const hasYellowSymptoms = containsKeywords(symptoms, SYMPTOM_KEYWORDS.YELLOW);
    
    // Severity-based escalation
    if (severity === 'severe') {
        // Severe symptoms with any concerning keyword = RED
        if (hasYellowSymptoms) {
            return 'RED';
        }
    }
    
    // Duration-based escalation for fever
    if (normalizedSymptoms.includes('fever')) {
        if (duration === 'more') {
            return 'YELLOW'; // Fever more than 3 days
        }
        if (severity === 'severe') {
            return 'RED'; // Severe fever
        }
    }
    
    // Vomiting with severe or prolonged = YELLOW
    if (normalizedSymptoms.includes('vomit') || normalizedSymptoms.includes('throwing up')) {
        if (severity === 'severe' || duration === 'more' || duration === '2-3') {
            return 'YELLOW';
        }
    }
    
    // Diarrhea with severe or prolonged = YELLOW
    if (normalizedSymptoms.includes('diarrhea') || normalizedSymptoms.includes('loose motion')) {
        if (severity === 'severe' || duration === 'more') {
            return 'YELLOW';
        }
    }
    
    // Moderate symptoms with moderate/severe = YELLOW
    if (hasYellowSymptoms && (severity === 'moderate' || severity === 'severe')) {
        return 'YELLOW';
    }
    
    // Moderate symptoms lasting more than 3 days = YELLOW
    if (hasYellowSymptoms && duration === 'more') {
        return 'YELLOW';
    }
    
    // Check for GREEN (Home care) symptoms
    const hasGreenSymptoms = containsKeywords(symptoms, SYMPTOM_KEYWORDS.GREEN);
    
    // If only mild symptoms and short duration = GREEN
    if (hasGreenSymptoms && severity === 'mild' && duration === '1') {
        return 'GREEN';
    }
    
    // If symptoms are only green keywords and no yellow/red = GREEN
    const hasOnlyGreen = hasGreenSymptoms && !hasYellowSymptoms;
    if (hasOnlyGreen && severity !== 'severe') {
        return 'GREEN';
    }
    
    // Default case - when uncertain, recommend health post
    return 'YELLOW';
}

// Display result based on care level
function displayResult(careLevel) {
    const resultSection = document.getElementById('result-section');
    const resultCard = document.getElementById('result-card');
    const resultIcon = document.getElementById('result-icon');
    const resultTitle = document.getElementById('result-title');
    const resultMessage = document.getElementById('result-message');
    const resultActions = document.getElementById('result-actions');
    
    // Remove previous color classes
    resultCard.className = 'result-card';
    
    // Set content based on care level and language
    if (careLevel === 'GREEN') {
        resultCard.classList.add('green');
        resultIcon.textContent = '🟢';
        resultTitle.textContent = currentLang === 'en' ? 
            'Home Care is OK' : 
            'घरमा हेरविचार ठीक छ';
        resultMessage.textContent = currentLang === 'en' ? 
            'Your symptoms appear mild. You may rest at home, drink clean fluids, and monitor your condition. If symptoms worsen or new symptoms appear, please seek medical help.' : 
            'तपाईंका लक्षणहरू हल्का देखिन्छन्। तपाईं घरमा आराम गर्न सक्नुहुन्छ, सफा तरल पदार्थ पिउनुहोस्, र आफ्नो अवस्था निगरानी गर्नुहोस्। यदि लक्षणहरू बिग्रिन्छ वा नयाँ लक्षणहरू देखा पर्छ भने, कृपया चिकित्सा सहायता खोज्नुहोस्।';
        resultActions.innerHTML = `
            <a href="tel:1115" class="action-btn">
                <span>📞</span>
                <span>${currentLang === 'en' ? 'Call Health Info' : 'स्वास्थ्य जानकारीमा कल गर्नुहोस्'}</span>
            </a>
        `;
        
    } else if (careLevel === 'YELLOW') {
        resultCard.classList.add('yellow');
        resultIcon.textContent = '🟡';
        resultTitle.textContent = currentLang === 'en' ? 
            'Visit Health Post Soon' : 
            'चाँडै स्वास्थ्य चौकी जानुहोस्';
        resultMessage.textContent = currentLang === 'en' ? 
            'You should visit the nearest health post or clinic when possible. Your symptoms need medical attention. Do not wait too long if symptoms continue or worsen.' : 
            'जब सम्भव हुन्छ नजिकको स्वास्थ्य चौकी वा क्लिनिकमा जानुहोस्। तपाईंका लक्षणहरूलाई चिकित्सा ध्यान आवश्यक छ। यदि लक्षणहरू जारी रहन्छ वा बिग्रिन्छ भने धेरै पर्खनुहोस्।';
        resultActions.innerHTML = `
            <a href="tel:102" class="action-btn">
                <span>🚑</span>
                <span>${currentLang === 'en' ? 'Call Ambulance' : 'एम्बुलेन्स बोलाउनुहोस्'}</span>
            </a>
            <a href="tel:1115" class="action-btn">
                <span>📞</span>
                <span>${currentLang === 'en' ? 'Health Info' : 'स्वास्थ्य जानकारी'}</span>
            </a>
        `;
        
    } else { // RED
        resultCard.classList.add('red');
        resultIcon.textContent = '🔴';
        resultTitle.textContent = currentLang === 'en' ? 
            'EMERGENCY: Seek Help Immediately!' : 
            'आपतकालीन: तुरुन्त सहायता खोज्नुहोस्!';
        resultMessage.textContent = currentLang === 'en' ? 
            '⚠️ EMERGENCY: These symptoms may be serious. Go to a hospital or seek urgent medical help immediately. Do not wait. Call an ambulance if needed.' : 
            '⚠️ आपतकालीन: यी लक्षणहरू गम्भीर हुन सक्छन्। अस्पताल जानुहोस् वा तुरुन्त आपतकालीन चिकित्सा सहायता खोज्नुहोस्। पर्खनुहोस्। आवश्यक परेमा एम्बुलेन्स बोलाउनुहोस्।';
        resultActions.innerHTML = `
            <a href="tel:102" class="action-btn">
                <span>🚑</span>
                <span>${currentLang === 'en' ? 'CALL AMBULANCE NOW' : 'अहिले एम्बुलेन्स बोलाउनुहोस्'}</span>
            </a>
            <a href="tel:100" class="action-btn">
                <span>🆘</span>
                <span>${currentLang === 'en' ? 'Call Police' : 'प्रहरीलाई कल गर्नुहोस्'}</span>
            </a>
        `;
    }
    
    // Show result section
    resultSection.classList.remove('hidden');
    
    // Scroll to result
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Add enter key support for textarea
    const textarea = document.getElementById('symptoms');
    textarea.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            checkHealth();
        }
    });
    
    // Register service worker for offline support
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('data:text/javascript,' + encodeURIComponent(`
            self.addEventListener('install', e => self.skipWaiting());
            self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
            self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
        `)).catch(() => {
            // Silent fail - offline support is optional
        });
    }
});

// Expose functions to global scope for HTML onclick handlers
window.toggleLanguage = toggleLanguage;
window.addSymptom = addSymptom;
window.checkHealth = checkHealth;

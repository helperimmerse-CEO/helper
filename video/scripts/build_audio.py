import asyncio
import json
import os
import shutil
import subprocess
import wave
import numpy as np
import truststore

truststore.inject_into_ssl()
import edge_tts
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = r"c:\Users\Abhishek\Desktop\HelperImmerse\video"
AUDIO_DIR = os.path.join(BASE_DIR, "tmp", "audio")
if os.path.exists(AUDIO_DIR):
    shutil.rmtree(AUDIO_DIR, ignore_errors=True)
os.makedirs(AUDIO_DIR, exist_ok=True)

SWARA = "hi-IN-SwaraNeural"
MADHUR = "hi-IN-MadhurNeural"
VOICE_RATE = "+10%"

# 20 Crisp Dual-Story Beats engineered for ~300s (5:00) commercial runtime
# STRICT GUARDRAIL: ZERO price numbers, currency symbols, or rupee amounts anywhere.
BEATS = [
    # ACT 1: COLD OPEN — START TOGETHER (0:00 – ~0:55)
    {
        "id": "b01",
        "act": "ACT 01 • START TOGETHER",
        "voice": MADHUR,
        "bg": "01_dual_open.jpg",
        "pan": "zoom_in_center",
        "badge": "COLD OPEN",
        "accent": "blue",
        "headline_hi": "रात के ग्यारह बजे... दो अलग कमरे, लेकिन सवाल बिल्कुल एक",
        "sub_en": "One ambitious learner. One growth-focused business owner.",
        "highlights": ["Aarav: Searching for Real Tech Mastery", "Vikram: Searching for Trusted Software Delivery", "One Shared Need: Honest Execution"],
        "tts": "रात के ग्यारह बजे... दो अलग कमरे, दो अलग चुनौतियाँ, लेकिन सवाल बिल्कुल एक। एक तरफ़ करियर बनाने की दौड़, और दूसरी तरफ़ अपने बिज़नेस के लिए सही टेक्नोलॉजी खड़ा करने की ज़िम्मेदारी।",
        "pause_after": 0.55,
    },
    {
        "id": "b02",
        "act": "ACT 01 • AARAV'S CHALLENGE",
        "voice": SWARA,
        "bg": "01_dual_open.jpg",
        "pan": "pan_left",
        "badge": "STUDENT STORY • AARAV",
        "accent": "cyan",
        "headline_hi": "आरव की उलझन: रिकॉर्डेड वीडियोज़ की भीड़, पर लाइव मदद ज़ीरो",
        "sub_en": "Recorded playlists don't answer doubts or respect your daily routine.",
        "highlights": ["No Live Mentor Interaction", "Rigid Unfriendly Timings", "Complex Concepts Without Clarity"],
        "tts": "आरव एक मेहनती स्टूडेंट हैं, जो पुराने रिकॉर्डेड वीडियोज़ देखकर थक चुके हैं। जहाँ डाउट पूछने के लिए कोई लाइव मेंटर नहीं, कॉलेज के साथ टाइम मैच नहीं होता, और भाषा की उलझन सीखने की रफ़्तार रोक देती है।",
        "pause_after": 0.5,
    },
    {
        "id": "b03",
        "act": "ACT 01 • VIKRAM'S CHALLENGE",
        "voice": MADHUR,
        "bg": "01_dual_open.jpg",
        "pan": "pan_right",
        "badge": "CLIENT STORY • VIKRAM",
        "accent": "violet",
        "headline_hi": "विक्रम की चुनौती: रिजिड टेक पैकेज और डिलीवरी का डर",
        "sub_en": "Custom business software shouldn't start with opaque fixed templates.",
        "highlights": ["Vendors Ignore Exact Scope", "Heavy Upfront Uncertainty", "No Real Milestone Visibility"],
        "tts": "तो दूसरी तरफ़ विक्रम हैं — एक बिज़नेस लीडर, जिन्हें अपनी कंपनी के लिए कस्टम सॉफ्टवेयर और सर्विसनाउ सिस्टम बनवाना है। लेकिन हर जगह सिर्फ़ बना-बनाया पैकेज मिलता है — बिना असल रिक्वायरमेंट समझे और बिना काम की स्टेज दिखाए।",
        "pause_after": 0.55,
    },
    {
        "id": "b04",
        "act": "ACT 01 • INTRODUCING HELPERIMMERSE",
        "voice": SWARA,
        "bg": "05_milestone_pipeline.jpg",
        "pan": "zoom_in_center",
        "badge": "HELPERIMMERSE.IN",
        "accent": "blue",
        "headline_hi": "दोनों कहानियों का एक भरोसेमंद मोड़ — HelperImmerse",
        "sub_en": "Handled by Laxmi Sharma • Education & Enterprise Software Unified.",
        "highlights": ["Career-Focused Tech Learning", "Custom Client Engineering", "Transparent Architecture at helperimmerse.in"],
        "tts": "चाहे आप एक स्टूडेंट हों या एक बिज़नेस क्लाइंट — यहीं से शुरू होती है आपकी असली स्पष्टता। लक्ष्मी शर्मा द्वारा संचालित हेल्परइमर्स जोड़ता है प्रैक्टिकल टेक एजुकेशन और एंटरप्राइज़ सॉफ्टवेयर डिलीवरी को एक ही भरोसेमंद मंच पर।",
        "pause_after": 0.7,
    },

    # ACT 2: TRANSPARENCY & ZERO-TRAP PHILOSOPHY (~0:55 – 1:15)
    {
        "id": "b05",
        "act": "ACT 02 • TRANSPARENCY FIRST",
        "voice": MADHUR,
        "bg": "04_client_boardroom.jpg",
        "pan": "slow_left",
        "badge": "NO BLIND COMMITMENTS",
        "accent": "cyan",
        "headline_hi": "न कोई छुपी शर्त, न किसी पर थोपा गया पैकेज — देखें helperimmerse.in",
        "sub_en": "For complete course details, pricing & custom proposals — visit helperimmerse.in.",
        "highlights": ["Students: Try Free Before Choosing", "Clients: Custom Proposal After Listening", "Full Details at helperimmerse.in"],
        "tts": "यहाँ न तो स्टूडेंट्स को बिना क्वालिटी देखे कमिट करने को कहा जाता है, और न ही क्लाइंट्स पर कोई रिजिड रेट कार्ड थोपा जाता है। हर कोर्स की डिटेल, प्राइसिंग और प्रोजेक्ट प्रपोज़ल स्ट्रक्चर आपको पारदर्शी रूप से मिलता है सिर्फ़ helperimmerse.in पर।",
        "pause_after": 0.65,
    },

    # ACT 3: AARAV'S TRANSFORMATION — STUDENT LEARNING (~1:15 – 2:35)
    {
        "id": "b06",
        "act": "ACT 03 • FREE STUDENT ENTRY",
        "voice": SWARA,
        "bg": "02_student_hero.jpg",
        "pan": "zoom_in_left",
        "badge": "STUDENT JOURNEY • TRY FREE",
        "accent": "emerald",
        "headline_hi": "स्टूडेंट्स के लिए फ्री शुरुआत — प्रॉब्लम डिस्कशन, मॉक टेस्ट और डेमो क्लास",
        "sub_en": "Personal Problem Discussion • Mock Test • Demo Classes — Zero Risk.",
        "highlights": ["Free Personal Problem Discussion", "Free Readiness Mock Test", "Free Live Demo Classroom Experience"],
        "tts": "सबसे पहले बात आरव की स्टूडेंट जर्नी की। हेल्परइमर्स पर हर स्टूडेंट की शुरुआत ज़ीरो झिझक से होती है — आपको मिलती है फ्री पर्सनल प्रॉब्लम डिस्कशन, फ्री मॉक टेस्ट और फ्री डेमो क्लास, ताकि आप खुद टीचिंग क्वालिटी परख सकें।",
        "pause_after": 0.5,
    },
    {
        "id": "b07",
        "act": "ACT 03 • DAILY 1-HOUR LIVE FORMAT",
        "voice": SWARA,
        "bg": "02_student_hero.jpg",
        "pan": "pan_right",
        "badge": "LIVE • BILINGUAL • FLEXIBLE",
        "accent": "blue",
        "headline_hi": "रोज़ 1 घंटे की लाइव क्लास — हिन्दी या इंग्लिश, और आपका पसंदीदा स्लॉट",
        "sub_en": "1-Hour Daily Live Sessions • Choice of Hindi or English • Notes Provided.",
        "highlights": ["Live 1-Hour Daily Interactive Teaching", "Choose Hindi or English Language", "Comfort Slot Selection + Study Notes"],
        "tts": "यहाँ हर रोज़ होती है एक घंटे की फोकस्ड लाइव क्लास — रफ़्तार नहीं, गहराई के साथ। आप चुन सकते हैं हिन्दी या इंग्लिश में से अपनी भाषा, अपने रूटीन के अनुसार कम्फर्टेबल टाइम स्लॉट, और रिवीज़न के लिए स्ट्रक्चर्ड स्टडी नोट्स।",
        "pause_after": 0.5,
    },
    {
        "id": "b08",
        "act": "ACT 03 • SERVICENOW MODULES",
        "voice": MADHUR,
        "bg": "03_multi_lab.jpg",
        "pan": "zoom_in_center",
        "badge": "ENTERPRISE SERVICENOW TRACKS",
        "accent": "violet",
        "headline_hi": "ServiceNow के प्रमुख मॉड्यूल्स — ITSM, ITOM, CMDB, SPM और अधिक",
        "sub_en": "Start with one module or build a complete multi-module ServiceNow path.",
        "highlights": ["ITSM & Automated Service Workflows", "ITOM Discovery & MID Servers", "CMDB Reconciliation & SPM"],
        "tts": "अगर आप एंटरप्राइज़ आईटी करियर बनाना चाहते हैं, तो सर्विसनाउ में आईटीएसएम, आईटीओएम, सीएमडीबी, एसपीएम और कई एडवांस मॉड्यूल्स उपलब्ध हैं। आप एक मॉड्यूल से शुरुआत करें या मल्टी-मॉड्यूल रोडमैप चुनें — पूरी फ्लेक्सिबिलिटी मिलती है।",
        "pause_after": 0.5,
    },
    {
        "id": "b09",
        "act": "ACT 03 • MULTI-DOMAIN TECH TRACKS",
        "voice": SWARA,
        "bg": "03_multi_lab.jpg",
        "pan": "pan_left",
        "badge": "8 CAREER PROGRAMS",
        "accent": "cyan",
        "headline_hi": "MERN Full-Stack, App Dev, Python, AI, Data Analyst, Marketing & Design",
        "sub_en": "Structured hands-on learning paths — view details on helperimmerse.in.",
        "highlights": ["MERN • Mobile App Dev • Python", "Applied AI • Data Analytics", "Digital Marketing • Graphic Design"],
        "tts": "सर्विसनाउ के साथ-साथ मर्न फुल-स्टैक डेवलपमेंट, ऐप डेवलपमेंट, पायथन, एआई, डेटा एनालिस्ट, डिजिटल मार्केटिंग और ग्राफ़िक डिज़ाइन जैसे करियर-रेडी कोर्सेस भी शामिल हैं।",
        "pause_after": 0.5,
    },
    {
        "id": "b10",
        "act": "ACT 03 • CAREER & RESUME SUPPORT",
        "voice": SWARA,
        "bg": "02_student_hero.jpg",
        "pan": "slow_left",
        "badge": "DEDICATED CAREER READINESS",
        "accent": "emerald",
        "headline_hi": "जॉब प्रिपरेशन, रिज़्यूमे बिल्डिंग और करियर सपोर्ट का अलग विकल्प",
        "sub_en": "Honest interview mentoring without fake guarantees — check helperimmerse.in.",
        "highlights": ["Dedicated Job Preparation Coaching", "Professional Resume Building & Checks", "Complete Info on helperimmerse.in"],
        "tts": "और जो लर्नर्स इंटरव्यू और करियर लॉन्च के लिए अतिरिक्त मदद चाहते हैं, उनके लिए डेडिकेटेड जॉब प्रिपरेशन, रिज़्यूमे बिल्डिंग और जॉब सपोर्ट का अलग विकल्प भी उपलब्ध है। सभी कोर्स डिटेल्स के लिए अभी देखें helperimmerse.in।",
        "pause_after": 0.7,
    },

    # ACT 4: VIKRAM'S TRANSFORMATION — CLIENT SOLUTIONS (~2:35 – 3:55)
    {
        "id": "b11",
        "act": "ACT 04 • VIKRAM'S BUSINESS TURN",
        "voice": MADHUR,
        "bg": "04_client_boardroom.jpg",
        "pan": "zoom_in_center",
        "badge": "CLIENT SOLUTIONS • VIKRAM",
        "accent": "blue",
        "headline_hi": "अब बात विक्रम की — जहाँ टेक्नोलॉजी आपके बिज़नेस को आगे बढ़ाती है",
        "sub_en": "Six dedicated software & ServiceNow pillars engineered around your goals.",
        "highlights": ["Custom Software & Web Applications", "Hardened REST APIs & Integrations", "ServiceNow • IT Advisory • Tech Support"],
        "tts": "अब लौटते हैं विक्रम की बिज़नेस कहानी पर। हेल्परइमर्स कंपनियों को देता है छह मुख्य इंजीनियरिंग सेवाएँ — कस्टम सॉफ्टवेयर, वेब एप्लीकेशन्स, सिक्योर एपीआई इंटीग्रेशन, सर्विसनाउ डेवलपमेंट, आईटी कंसल्टिंग और लगातार टेक्निकल सपोर्ट।",
        "pause_after": 0.55,
    },
    {
        "id": "b12",
        "act": "ACT 04 • NO FIXED CLIENT RATE CARDS",
        "voice": SWARA,
        "bg": "04_client_boardroom.jpg",
        "pan": "pan_right",
        "badge": "100% REQUIREMENT-DRIVEN",
        "accent": "violet",
        "headline_hi": "हर बिज़नेस की ज़रूरत अलग — इसलिए कोई फिक्स्ड क्लाइंट रेट कार्ड नहीं",
        "sub_en": "Every project is scoped privately to fit your exact technical complexity.",
        "highlights": ["Zero Cookie-Cutter Packages", "Scoped to Exact Architecture Needs", "Clear Pre-Start Mutual Agreement"],
        "tts": "क्लाइंट प्रोजेक्ट्स में हेल्परइमर्स कभी किसी कंपनी पर बना-बनाया फिक्स्ड पैकेज नहीं थोपता। क्योंकि हर बिज़नेस का स्केल, यूज़र फ़्लो और तकनीकी जटिलता बिल्कुल अलग होती है।",
        "pause_after": 0.5,
    },
    {
        "id": "b13",
        "act": "ACT 04 • CUSTOM PROPOSAL PROCESS",
        "voice": MADHUR,
        "bg": "05_milestone_pipeline.jpg",
        "pan": "slow_left",
        "badge": "TRANSPARENT PROPOSAL FLOW",
        "accent": "cyan",
        "headline_hi": "रिक्वायरमेंट से कस्टमाइज़्ड प्रपोज़ल तक — खुला संवाद, कोई जल्दबाज़ी नहीं",
        "sub_en": "Requirement Discussion -> Internal Assessment -> Custom Proposal -> Negotiation.",
        "highlights": ["Deep Requirement Discovery Call", "Internal Scope & Cost Evaluation", "Tailored Proposal Shared for Review"],
        "tts": "प्रक्रिया बेहद सीधी है — पहले आप अपनी रिक्वायरमेंट शेयर करते हैं। हमारी टीम इंटरनली पूरे स्कोप का आकलन करती है, फिर आपके साथ एक कस्टमाइज़्ड प्रपोज़ल शेयर करती है — जिस पर आप पूरी आज़ादी से चर्चा और नेगोशिएशन कर सकते हैं।",
        "pause_after": 0.55,
    },
    {
        "id": "b14",
        "act": "ACT 04 • MILESTONE PAYMENT TRUST",
        "voice": SWARA,
        "bg": "05_milestone_pipeline.jpg",
        "pan": "zoom_in_right",
        "badge": "VERIFIED MILESTONE DELIVERY",
        "accent": "emerald",
        "headline_hi": "पूरी सहमति के बाद शुरुआत — स्टेप-बाय-स्टेप माइलस्टोन प्रोग्रेस के साथ",
        "sub_en": "Advance kickoff followed by staged payments linked strictly to completed work.",
        "highlights": ["Kickoff Only After Mutual Confirmation", "Progress-Verified Milestone Cycles", "Request Custom Proposal at helperimmerse.in"],
        "tts": "स्कोप और शर्तें कन्फर्म होने के बाद ही काम शुरू होता है — एक पारदर्शी स्टेप-बाय-स्टेप माइलस्टोन सिस्टम के साथ। यानी काम की हर स्टेज की वास्तविक प्रगति पर ही अगला चरण आगे बढ़ता है। कस्टम प्रपोज़ल के लिए विज़िट करें helperimmerse.in।",
        "pause_after": 0.65,
    },

    # ACT 5: DIGITAL ARCHITECTURE PROOF (~3:55 – 4:30)
    {
        "id": "b15",
        "act": "ACT 05 • FULL-STACK SECURITY & PORTALS",
        "voice": MADHUR,
        "bg": "03_multi_lab.jpg",
        "pan": "pan_right",
        "badge": "MERN ARCHITECTURE PROOF",
        "accent": "blue",
        "headline_hi": "खुद का प्लेटफॉर्म ही सबूत है — आधुनिक MERN और रोल-बेस्ड सिक्योरिटी",
        "sub_en": "React + Vite • Express REST APIs • MongoDB Atlas • Role-Isolated Dashboards.",
        "highlights": ["Client Portal: Live Progress & Logs", "Student Portal: Verified PDF & Zoom Locks", "JWT Authentication & Encrypted Access"],
        "tts": "किसी टेक पार्टनर की क्षमता उसके खुद के प्लेटफॉर्म से दिखती है। हेल्परइमर्स रिएक्ट, नोड, एक्सप्रेस और मोंगोडीबी एटलस पर बना है — जहाँ क्लाइंट अपने प्रोजेक्ट की स्टेज और सपोर्ट टिकट्स देख सकते हैं, और स्टूडेंट्स अपने सुरक्षित नोट्स व लाइव लिंक्स।",
        "pause_after": 0.5,
    },
    {
        "id": "b16",
        "act": "ACT 05 • ARCHITECTURAL SHOWCASES",
        "voice": SWARA,
        "bg": "05_milestone_pipeline.jpg",
        "pan": "zoom_in_center",
        "badge": "CONCEPT ARCHITECTURE GALLERY",
        "accent": "violet",
        "headline_hi": "CMDB डिस्कवरी से मल्टी-टेनेंट पोर्टल तक — वेबसाइट पर देखें डेमो कॉन्सेप्ट्स",
        "sub_en": "Explore illustrative architecture demos at helperimmerse.in/portfolio.",
        "highlights": ["Enterprise CMDB & Discovery Suite", "Multi-Tenant Operations Portal", "Automated ITSM & Partner API Hub"],
        "tts": "वेबसाइट के पोर्टफोलियो सेक्शन में आप एंटरप्राइज़ सीएमडीबी डिस्कवरी, मल्टी-टेनेंट डिलीवरी पोर्टल, ऑटोमेटेड आईटीएसएम और पार्टनर एपीआई हब जैसे रिप्रेज़ेंटेटिव आर्किटेक्चर कॉन्सेप्ट्स खुद देख सकते हैं।",
        "pause_after": 0.65,
    },

    # ACT 6: CONVERGENCE & CLOSING TOGETHER (~4:30 – 5:00)
    {
        "id": "b17",
        "act": "ACT 06 • CONVERGENCE: AARAV",
        "voice": SWARA,
        "bg": "06_dual_finale.jpg",
        "pan": "pan_left",
        "badge": "AARAV'S TRANSFORMATION",
        "accent": "emerald",
        "headline_hi": "महीनों बाद — आरव अब कन्फ्यूज़ नहीं, रियल-वर्ल्ड इंजीनियरिंग के लिए तैयार हैं",
        "sub_en": "Consistent 1-hour live sessions turned hesitation into technical clarity.",
        "highlights": ["Mastered Live Core & Workflows", "Learned Comfortably in Chosen Language", "Interview & Portfolio Confident"],
        "tts": "कुछ ही महीनों की सही गाइडेंस के बाद... आरव अब अधूरे ट्यूटोरियल्स में नहीं भटकते। डेली लाइव क्लासेस, अपनी भाषा में स्पष्टता और प्रैक्टिकल नोट्स ने उन्हें करियर के लिए पूरी तरह तैयार कर दिया है।",
        "pause_after": 0.45,
    },
    {
        "id": "b18",
        "act": "ACT 06 • CONVERGENCE: VIKRAM",
        "voice": MADHUR,
        "bg": "06_dual_finale.jpg",
        "pan": "pan_right",
        "badge": "VIKRAM'S TRANSFORMATION",
        "accent": "blue",
        "headline_hi": "और विक्रम का बिज़नेस सिस्टम चल रहा है पारदर्शी माइलस्टोन रफ़्तार के साथ",
        "sub_en": "Right technology, transparent stages, and dependable long-term support.",
        "highlights": ["Custom Software Aligned to Goals", "Zero Vendor Chaos or Hidden Risk", "Dedicated Portal Visibility"],
        "tts": "और विक्रम अब टेक्नोलॉजी की चिंताओं से मुक्त होकर अपने बिज़नेस को स्केल कर रहे हैं — क्योंकि कस्टम आर्किटेक्चर और माइलस्टोन पारदर्शिता ने हर प्रोजेक्ट स्टेज को आसान बना दिया।",
        "pause_after": 0.5,
    },
    {
        "id": "b19",
        "act": "ACT 06 • HONEST EXECUTION",
        "voice": SWARA,
        "bg": "04_client_boardroom.jpg",
        "pan": "zoom_in_center",
        "badge": "START WITH TRUST",
        "accent": "cyan",
        "headline_hi": "क्लाइंट प्रोजेक्ट हो या स्टूडेंट करियर — हर कदम पर ज़िम्मेदारी और पारदर्शिता",
        "sub_en": "All pricing, course plans & custom proposals live at helperimmerse.in.",
        "highlights": ["Business Clients: Request Tailored Scoping", "Students: Book Your Free Demo Session", "Visit helperimmerse.in Today"],
        "tts": "चाहे आप अपने बिज़नेस के लिए एक कस्टम सॉफ्टवेयर या सर्विसनाउ पार्टनर ढूँढ रहे हों, या एक स्टूडेंट के रूप में अपनी स्किल्स को निखारना चाहते हों — सही शुरुआत ही सबसे बड़ा फ़र्क़ लाती है।",
        "pause_after": 0.45,
    },
    {
        "id": "b20",
        "act": "ACT 06 • END TOGETHER CTA",
        "voice": MADHUR,
        "bg": "06_dual_finale.jpg",
        "pan": "zoom_out_center",
        "badge": "START TOGETHER • END TOGETHER",
        "accent": "blue",
        "headline_hi": "प्राइसिंग, कोर्स डिटेल्स और कस्टम प्रपोज़ल के लिए विज़िट करें helperimmerse.in",
        "sub_en": "helperimmerse.in  •  laxmi.helperimmerse@gmail.com  •  Handled by Laxmi Sharma",
        "highlights": ["Website: https://helperimmerse.in", "Direct Email: laxmi.helperimmerse@gmail.com", "HelperImmerse — Learn • Build • Scale"],
        "tts": "किसी भी कोर्स की जानकारी, प्राइसिंग डिटेल्स या अपने बिज़नेस प्रोजेक्ट का कस्टम प्रपोज़ल पाने के लिए आज ही विज़िट करें — helperimmerse.in — या संपर्क करें laxmi.helperimmerse@gmail.com पर। हेल्परइमर्स — साथ शुरू करें, साथ सफल हों।",
        "pause_after": 2.0,
    },
]

FORBIDDEN = [
    "₹", "rupee", "rupees", "रुपये", "रुपए", "हज़ार", "15000", "20000",
    "25000", "30000", "18000", "10000", "15,000", "20,000", "25,000",
    "30,000", "18,000", "10,000", "25%",
]
for b in BEATS:
    blob = " ".join([
        b["headline_hi"], b["sub_en"], b["tts"], " ".join(b["highlights"])
    ]).lower()
    for term in FORBIDDEN:
        if term in blob:
            raise ValueError(f"Forbidden price term '{term}' detected in beat {b['id']}")


def mp3_to_pcm_stereo_44k(mp3_path: str) -> np.ndarray:
    cmd = [
        FFMPEG, "-y", "-i", mp3_path,
        "-f", "s16le", "-acodec", "pcm_s16le", "-ar", "44100", "-ac", "2", "-"
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True)
    return np.frombuffer(proc.stdout, dtype=np.int16).reshape(-1, 2)


async def synth_beat_with_retry(beat, out_path):
    for attempt in range(5):
        try:
            await edge_tts.Communicate(beat["tts"], beat["voice"], rate=VOICE_RATE).save(out_path)
            if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
                return
        except Exception as e:
            print(f"Retry {attempt+1} for {beat['id']} after error: {e}")
            await asyncio.sleep(1.2 * (attempt + 1))
    raise RuntimeError(f"Failed to synthesize {beat['id']} after 5 attempts")


async def synth_all():
    SR = 44100
    intro_dur = 2.5
    chunks = [np.zeros((int(intro_dur * SR), 2), dtype=np.float32)]
    timeline = []
    cur_time = intro_dur

    for beat in BEATS:
        mp3_path = os.path.join(AUDIO_DIR, f"{beat['id']}.mp3")
        await synth_beat_with_retry(beat, mp3_path)
        await asyncio.sleep(0.15)  # gentle pacing avoids websocket rate drops
        pcm = mp3_to_pcm_stereo_44k(mp3_path).astype(np.float32) / 32768.0
        speech_dur = len(pcm) / SR
        pause_samples = int(beat["pause_after"] * SR)
        pause_arr = np.zeros((pause_samples, 2), dtype=np.float32)
        total_beat_dur = speech_dur + beat["pause_after"]

        beat_meta = {
            **beat,
            "start": round(cur_time, 3),
            "speech_end": round(cur_time + speech_dur, 3),
            "end": round(cur_time + total_beat_dur, 3),
            "duration": round(total_beat_dur, 3),
        }
        del beat_meta["tts"]
        timeline.append(beat_meta)
        chunks.append(pcm)
        chunks.append(pause_arr)
        cur_time += total_beat_dur
        print(f"Synthesized {beat['id']} ({beat['voice'].split('-')[2]}): {speech_dur:.2f}s (+{beat['pause_after']}s)")

    outro_hold = 3.5
    chunks.append(np.zeros((int(outro_hold * SR), 2), dtype=np.float32))
    cur_time += outro_hold

    voice_full = np.concatenate(chunks, axis=0)
    total_samples = len(voice_full)
    t = np.linspace(0.0, total_samples / SR, total_samples, endpoint=False)

    # Smooth ambient corporate synth bed (Am9 -> Fmaj7 -> Cmaj7 -> G6)
    chord_freqs = [
        (110.00, 164.81, 220.00, 261.63, 329.63),
        (87.31, 130.81, 174.61, 220.00, 329.63),
        (130.81, 196.00, 261.63, 329.63, 392.00),
        (98.00, 146.83, 196.00, 246.94, 293.66),
    ]
    bar_len = 8.0
    pad_mono = np.zeros(total_samples, dtype=np.float32)
    for ci in range(int(np.ceil(cur_time / bar_len))):
        s0 = int(ci * bar_len * SR)
        s1 = min(total_samples, int((ci + 1) * bar_len * SR))
        if s0 >= total_samples:
            break
        lt = np.linspace(0.0, (s1 - s0) / SR, s1 - s0, endpoint=False)
        env = np.sin(np.pi * np.clip(lt / ((s1 - s0) / SR), 0, 1)) ** 0.45
        freqs = chord_freqs[ci % len(chord_freqs)]
        sig = sum((1.0 / (k + 1.2)) * np.sin(2.0 * np.pi * f * lt) for k, f in enumerate(freqs))
        pulse = 0.85 + 0.15 * np.sin(2.0 * np.pi * 0.5 * lt)
        pad_mono[s0:s1] = (sig / 2.2) * env * pulse

    pad_l = pad_mono * (0.95 + 0.05 * np.sin(2.0 * np.pi * 0.13 * t))
    pad_r = pad_mono * (0.95 + 0.05 * np.cos(2.0 * np.pi * 0.13 * t))
    pad_stereo = np.stack([pad_l, pad_r], axis=1)

    speech_abs = np.abs(voice_full).mean(axis=1)
    win = int(0.25 * SR)
    kernel = np.ones(win, dtype=np.float32) / win
    speech_env = np.convolve(speech_abs, kernel, mode="same")
    duck = np.where(speech_env > 0.015, 0.075, 0.175)[:, None]

    fade_in = np.clip(t / 1.5, 0.0, 1.0)[:, None]
    fade_out = np.clip((cur_time - t) / 2.5, 0.0, 1.0)[:, None]

    mix = np.clip(voice_full * 0.92 + pad_stereo * duck * fade_in * fade_out, -0.98, 0.98)
    mix_int16 = (mix * 32767.0).astype(np.int16)

    wav_path = os.path.join(AUDIO_DIR, "master_voice_mix.wav")
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(mix_int16.tobytes())

    meta = {
        "total_duration": round(cur_time, 3),
        "intro_end": intro_dur,
        "beats": timeline,
        "wav_path": wav_path,
    }
    meta_path = os.path.join(BASE_DIR, "tmp", "timeline.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print(f"TOTAL_DURATION_SECONDS={cur_time:.2f} ({cur_time/60:.2f} min)")
    print(f"TIMELINE_JSON={meta_path}")


asyncio.run(synth_all())

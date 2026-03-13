/**
 * RiskSense AI - Main Application Logic
 * Uses vanilla JavaScript with standard Fetch API to interop with Gemini API.
 */

const API_STORAGE_KEY = 'risksense_gemini_api_key';

// Elements
const formSection = document.getElementById('form-section');
const resultSection = document.getElementById('result-section');
const assessmentForm = document.getElementById('assessment-form');
const submitBtn = document.getElementById('submit-btn');
const resetBtn = document.getElementById('reset-btn');
const btnText = submitBtn.querySelector('.btn-text');
const spinner = submitBtn.querySelector('.spinner');
const errorMsg = document.getElementById('error-message');
const fillDemoBtn = document.getElementById('fill-demo-btn');

// API Key Elements
const apiKeyInput = document.getElementById('api-key');
const saveKeyBtn = document.getElementById('save-key-btn');

// Result Elements
const scoreValue = document.getElementById('score-value');
const scorePath = document.getElementById('score-path');
const riskLevelBadge = document.getElementById('risk-level-badge');
const riskSummary = document.getElementById('risk-summary');
const analysisText = document.getElementById('analysis-text');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Load API Key from storage if exists
    const savedKey = localStorage.getItem(API_STORAGE_KEY);
    if (savedKey) {
        apiKeyInput.value = savedKey;
    }

    // Save key listener
    saveKeyBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            localStorage.setItem(API_STORAGE_KEY, key);
            alert('API Key đã được lưu tạm ở trình duyệt (Local Storage).');
        } else {
            localStorage.removeItem(API_STORAGE_KEY);
            alert('API Key đã được xóa.');
        }
    });

    // Demo Data filler
    fillDemoBtn.addEventListener('click', () => {
        document.getElementById('company-name').value = "Công ty CP Tập đoàn BĐS Tương Lai";
        document.getElementById('industry').value = "Bất động sản";
        document.getElementById('revenue').value = "Từ 10 tỷ - 50 tỷ VNĐ";
        document.getElementById('description').value = "Công ty có lịch sử hoạt động 5 năm, chủ yếu xây chung cư phân khúc trung bình. Gần đây thị trường đóng băng nên thanh khoản chậm. Đang có khoản vay 30 tỷ tại ngân hàng X, trễ hạn thanh toán gốc 2 kỳ, nhưng cam kết sẽ trả bằng quỹ căn hộ tồn kho.";
    });

    // Form Submit
    assessmentForm.addEventListener('submit', handleFormSubmit);

    // Reset Form
    resetBtn.addEventListener('click', () => {
        resultSection.classList.add('hidden');
        resultSection.classList.remove('slide-in');
        formSection.classList.remove('hidden');
        formSection.classList.add('slide-in');
        assessmentForm.reset();
        errorMsg.classList.add('hidden');
        resetScoreAnimation();
    });
});

async function handleFormSubmit(e) {
    e.preventDefault();
    errorMsg.classList.add('hidden');
    
    // Get Data
    const apiKey = apiKeyInput.value.trim() || localStorage.getItem(API_STORAGE_KEY);
    if (!apiKey) {
        showError("Vui lòng nhập Google Gemini API Key bên trên.");
        apiKeyInput.focus();
        return;
    }

    const companyName = document.getElementById('company-name').value.trim();
    const industry = document.getElementById('industry').value.trim();
    const revenue = document.getElementById('revenue').value;
    const description = document.getElementById('description').value.trim();

    // Prepare Prompt
    const prompt = `
Bạn là một Chuyên gia Thẩm định Rủi ro Tài chính và Tín dụng cấp cao. Hãy đánh giá rủi ro cho khách hàng doanh nghiệp sau đây:
- Tên công ty: ${companyName}
- Ngành nghề: ${industry}
- Quy mô doanh thu: ${revenue}
- Chi tiết tình hình kinh doanh/tài chính: ${description}

YÊU CẦU ĐẦU RA (Output theo định dạng JSON NGHIÊM NGẶT để hệ thống parse):
{
  "score": [Điểm số rủi ro từ 0-100, 0 là cực kỳ an toàn, 100 là cực kỳ rủi ro],
  "risk_level": ["THẤP" hoặc "TRUNG BÌNH" hoặc "CAO"],
  "summary": ["Tóm tắt ngắn gọn 1-2 câu về lý do chính"],
  "detailed_analysis": ["Phân tích chi tiết hỗ trợ định dạng Markdown, bao gồm các điểm mạnh, điểm yếu, rủi ro cụ thể và khuyến nghị."]
}
Lưu ý: Chỉ trả về đoạn JSON, không bao gồm ký tự markdown \`\`\`json.
`;

    // Set Loading State
    setLoadingState(true);

    try {
        const result = await callGeminiAPI(apiKey, prompt);
        renderResult(result);
        
        // Switch view
        formSection.classList.add('hidden');
        formSection.classList.remove('slide-in');
        resultSection.classList.remove('hidden');
        resultSection.classList.add('slide-in');
    } catch (err) {
        showError(err.message || 'Có lỗi xảy ra khi gọi API. Vui lòng kiểm tra lại API Key hoặc Data.');
    } finally {
        setLoadingState(false);
    }
}

async function callGeminiAPI(apiKey, promptText) {
    const model = 'gemini-1.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const payload = {
        contents: [{
            parts: [{ text: promptText }]
        }],
        generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json" // Force JSON output if possible
        }
    };

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errData = await response.json();
        const msg = errData.error?.message || response.statusText;
        throw new Error(`Gemini API Error: ${msg}`);
    }

    const data = await response.json();
    let textResult = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!textResult) throw new Error("API Limit / No Response Content");

    // Clean markdown code blocks if AI returns it despite instructions
    textResult = textResult.replace(/```json/g, '').replace(/```/g, '').trim();

    return JSON.parse(textResult);
}

function renderResult(data) {
    // Score
    const score = Number(data.score) || 0;
    scoreValue.textContent = score;

    // Animate Circular Chart (max stroke-dasharray is ~308, we use 100 max mapped)
    // Formula: (score / 100) * 100
    // Notice SVG path total length is approx 308 for a radius of 49.15
    // Actually the attribute stroke-dasharray="0, 100" in my css isn't standardized.
    // Let's manually animate it. The actual path length in the SVG: `2 * pi * 49.15` ≈ 308.8
    const pathLength = 308.8; // Approximate calculation
    const percentage = score / 100;
    scorePath.style.strokeDasharray = `${percentage * pathLength}, ${pathLength}`;

    // Risk Level Badge
    const level = (data.risk_level || '').toUpperCase();
    riskLevelBadge.className = 'badge'; // reset
    if (level === 'CAO') {
        riskLevelBadge.classList.add('high');
        scorePath.style.stroke = '#ef4444'; // Red
    } else if (level === 'TRUNG BÌNH') {
        riskLevelBadge.classList.add('medium');
        scorePath.style.stroke = '#f59e0b'; // Yellow
    } else {
        riskLevelBadge.classList.add('low');
        scorePath.style.stroke = '#10b981'; // Green
    }
    riskLevelBadge.textContent = level;

    // Summary & Details
    riskSummary.textContent = data.summary || 'Không có tóm tắt.';
    
    // Parse Markdown for detailed analysis
    if (window.marked && data.detailed_analysis) {
        analysisText.innerHTML = marked.parse(data.detailed_analysis);
    } else {
        analysisText.innerText = data.detailed_analysis || 'Chưa cập nhật...';
    }
}

function setLoadingState(isLoading) {
    if (isLoading) {
        btnText.classList.add('hidden');
        spinner.classList.remove('hidden');
        submitBtn.disabled = true;
    } else {
        btnText.classList.remove('hidden');
        spinner.classList.add('hidden');
        submitBtn.disabled = false;
    }
}

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.remove('hidden');
}

function resetScoreAnimation() {
    scorePath.style.strokeDasharray = `0, 308.8`;
    scorePath.style.stroke = '#4facfe';
}

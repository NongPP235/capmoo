document.addEventListener("DOMContentLoaded", () => {
    // อ้างอิง Elements ต่างๆ บนหน้าเว็บ
    const editor = document.getElementById("editor");
    const wordCountDisplay = document.getElementById("word-count");
    const btnGenerate = document.getElementById("btn-generate");
    const btnAnalyze = document.getElementById("btn-analyze");
    const promptInput = document.getElementById("prompt");
    const typeSelect = document.getElementById("type");
    const toneSelect = document.getElementById("tone");

    // 🔴 ใส่ API KEY ของคุณตรงนี้ (เอาไว้ในเครื่องหมายคำพูด)
    const API_KEY = "AIzaSyABnZK3CPA5pdyadmjOB7UnuSkiuwhVfPE"; 

    // ฟังก์ชันนับคำภาษาไทยเบื้องต้น
    function updateWordCount() {
        const text = editor.value.trim();
        if (text === "") {
            wordCountDisplay.textContent = "จำนวนคำ: 0 คำ";
            return;
        }
        const words = text.split(/\s+/).filter(word => word.length > 0);
        wordCountDisplay.textContent = `จำนวนคำ: ${words.length} คำ`;
    }

    editor.addEventListener("input", updateWordCount);

    // 🚀 1. ฟังก์ชันสร้างเนื้อหา (Text Generation Task)
    btnGenerate.addEventListener("click", async () => {
        const promptText = promptInput.value.trim();
        
        if(promptText === "") {
            alert("กรุณาใส่หัวข้อหรือคำสั่ง (Prompt) ก่อนทำการสร้างเนื้อหาครับ");
            promptInput.focus();
            return;
        }

        if(API_KEY === "ใส่_API_KEY_ของคุณตรงนี้" || API_KEY === "") {
            alert("⚠️ ยังไม่ได้ใส่ API Key! กรุณาเปิดไฟล์ script.js แล้วนำ API Key มาใส่ก่อนครับ");
            return;
        }

        const originalBtnHtml = btnGenerate.innerHTML;
        btnGenerate.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังสร้างเนื้อหา...';
        btnGenerate.disabled = true;
        editor.value = "AI กำลังประมวลผล กรุณารอสักครู่...";

        const docType = typeSelect.options[typeSelect.selectedIndex].text;
        const docTone = toneSelect.options[toneSelect.selectedIndex].text;
        
        const finalPrompt = `คุณคือผู้ช่วยนักเขียนมืออาชีพ จงเขียน${docType} ในหัวข้อ: "${promptText}" โดยให้ออกมาในโทน${docTone} กรุณาใช้ภาษาไทยที่สละสลวย อ่านง่าย และตรงประเด็น ไม่ต้องพิมพ์คำเกริ่นนำ ให้เริ่มเนื้อหาเลย`;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: finalPrompt }] }]
                })
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const data = await response.json();
            
            if (data.candidates && data.candidates.length > 0) {
                editor.value = data.candidates[0].content.parts[0].text;
                updateWordCount();
            } else {
                editor.value = "เกิดข้อผิดพลาด AI ไม่สามารถสร้างเนื้อหาได้";
            }
        } catch (error) {
            console.error("Error details:", error);
            editor.value = "";
            alert("❌ เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI");
        } finally {
            btnGenerate.innerHTML = originalBtnHtml;
            btnGenerate.disabled = false;
        }
    });

    // 🔍 2. ฟังก์ชันวิเคราะห์ข้อความ (Text Analysis พร้อม Highlight และ Scroll)
    btnAnalyze.addEventListener("click", async () => {
        const currentText = editor.value.trim();

        if(currentText === "") {
            alert("กรุณาพิมพ์หรือให้ AI สร้างเนื้อหาในกล่องข้อความก่อนทำการวิเคราะห์ครับ");
            return;
        }

        if(API_KEY === "ใส่_API_KEY_ของคุณตรงนี้" || API_KEY === "") {
            alert("⚠️ ยังไม่ได้ใส่ API Key!");
            return;
        }

        const originalBtnHtml = btnAnalyze.innerHTML;
        btnAnalyze.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังวิเคราะห์...';
        btnAnalyze.disabled = true;

        const analyzePrompt = `คุณคือบรรณาธิการและผู้เชี่ยวชาญด้านภาษาไทย 
หน้าที่ของคุณคือวิเคราะห์ข้อความต่อไปนี้:
1. ให้เขียนข้อความต้นฉบับกลับมาทั้งหมด โดยคำไหนที่สะกดผิดหรือใช้ผิดไวยากรณ์ ให้ครอบคำนั้นด้วยแท็ก <mark style="background:#ffcccc; color:#cc0000; padding:2px 4px; border-radius:4px;">คำผิด</mark>
2. คำไหนที่ใช้คำฟุ่มเฟือยหรือไม่สละสลวย ให้ครอบด้วยแท็ก <mark style="background:#fff3cd; color:#856404; padding:2px 4px; border-radius:4px;">คำไม่สละสลวย</mark>
3. เมื่อพิมพ์ข้อความพร้อมไฮไลท์จบแล้ว ให้ขึ้นบรรทัดใหม่แล้วพิมพ์สัญลักษณ์ --- (ขีดกลาง 3 ตัว)
4. จากนั้นให้เขียนอธิบายว่าจุดที่ไฮไลท์ไว้ควรแก้ไขเป็นอะไร และมีคำแนะนำเพิ่มเติมอะไรบ้าง

ข้อความต้นฉบับ:
"${currentText}"`;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: analyzePrompt }] }]
                })
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const data = await response.json();
            
            if (data.candidates && data.candidates.length > 0) {
                const analysisResult = data.candidates[0].content.parts[0].text;
                
                const parts = analysisResult.split('---');
                const highlightedText = parts[0] ? parts[0].trim() : "ไม่สามารถประมวลผลข้อความได้";
                const feedbackText = parts[1] ? parts[1].trim() : "";

                // ซ่อน textarea ปกติ
                editor.style.display = 'none';

                // 🌟 แก้ไข: เพิ่ม CSS ให้ reviewBox สามารถ Scroll ลงได้เหมือน Textarea
                let reviewBox = document.getElementById("review-box");
                if (!reviewBox) {
                    reviewBox = document.createElement("div");
                    reviewBox.id = "review-box";
                    
                    // บังคับให้ขนาดพอดีกับกล่องแม่และมี Scrollbar
                    reviewBox.style.flex = "1";
                    reviewBox.style.width = "100%";
                    reviewBox.style.overflowY = "auto";
                    reviewBox.style.padding = "25px";
                    reviewBox.style.backgroundColor = "white";
                    reviewBox.style.borderRadius = "0 0 8px 8px";
                    
                    editor.parentNode.insertBefore(reviewBox, editor.nextSibling);
                }

                reviewBox.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #eee; padding-bottom: 15px; margin-bottom: 20px;">
                        <h3 style="color: #2ecc71; margin: 0;"><i class="fa-solid fa-magnifying-glass"></i> ผลการตรวจสอบจาก AI</h3>
                        <button id="btn-back-edit" style="background: #333; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
                            <i class="fa-solid fa-pen"></i> กลับไปแก้ไข
                        </button>
                    </div>
                    
                    <h4 style="color: #555; margin-bottom: 10px;">เนื้อหาของคุณ (พบจุดที่ควรแก้ไข):</h4>
                    <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; font-size: 16px; line-height: 1.8; border: 1px solid #eee;">
                        ${highlightedText}
                    </div>

                    <h4 style="color: #555; margin-top: 25px; margin-bottom: 10px;">ข้อเสนอแนะ:</h4>
                    <div style="font-size: 15px; line-height: 1.6; color: #444; white-space: pre-wrap; padding-bottom: 20px;">
                        ${feedbackText}
                    </div>
                `;
                reviewBox.style.display = 'block';

                // ผูกปุ่มเพื่อกดกลับมาหน้าแก้ไข
                document.getElementById("btn-back-edit").addEventListener("click", () => {
                    reviewBox.style.display = 'none';
                    editor.style.display = 'block';
                });

            } else {
                alert("เกิดข้อผิดพลาด AI ไม่สามารถวิเคราะห์เนื้อหาได้");
            }
        } catch (error) {
            console.error("Analysis Error:", error);
            alert("❌ เกิดข้อผิดพลาดในการเชื่อมต่อกับ API สำหรับการวิเคราะห์");
        } finally {
            btnAnalyze.innerHTML = originalBtnHtml;
            btnAnalyze.disabled = false;
        }
    });
});
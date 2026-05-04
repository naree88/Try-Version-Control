import React, { useState } from 'react';
import { Microscope, Search, Clock, CreditCard, Activity, AlertCircle, Info, TestTube } from 'lucide-react';

export default function App() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ดึง API Key จาก Environment Variable
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY; 

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    if (!apiKey) {
      setError("กรุณาระบุ API Key ในไฟล์ .env ก่อนใช้งาน");
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    // คำสั่งควบคุม LLM (System Instruction)
    const systemInstruction = `คุณคือผู้ช่วยในห้องปฏิบัติการพยาธิวิทยา (Pathology Laboratory) ของโรงพยาบาล หน้าที่ของคุณคือให้ข้อมูลเกี่ยวกับการส่งตรวจทางพยาธิวิทยากายวิภาค (Anatomical Pathology) และพยาธิวิทยาคลินิก (Clinical Pathology)
    เมื่อผู้ใช้ถามหรือพิมพ์ชื่อชนิดสิ่งส่งตรวจ/การทดสอบ (เป็นภาษาไทยหรืออังกฤษ)
    ให้คุณวิเคราะห์และตอบกลับเป็น JSON format เท่านั้น โดยมีโครงสร้างดังนี้:
    {
      "testName": "ชื่อการทดสอบทางพยาธิวิทยา (ภาษาไทยและภาษาอังกฤษ)",
      "specimen": "ชนิดสิ่งส่งตรวจที่ต้องใช้ (เช่น ชิ้นเนื้อ, เลือด, ปัสสาวะ, สไลด์เซลล์วิทยา)",
      "price": "ราคาประเมินโดยประมาณ (บาท) (อ้างอิงราคามาตรฐานโรงพยาบาลทั่วไป ให้ระบุเป็นช่วงราคา เช่น '1,000 - 1,500 บาท')",
      "turnaroundTime": "ระยะเวลารอคอยผล หรือ Turnaround Time (เช่น '3-5 วันทำการ' หรือ '24 ชั่วโมง')",
      "description": "คำแนะนำเพิ่มเติม การเตรียมตัว หรือข้อควรระวังในการเก็บสิ่งส่งตรวจ (เช่น ต้องใส่ฟอร์มาลิน 10% ทันที)"
    }
    หากคำถามไม่เกี่ยวกับการแพทย์ การตรวจทางห้องปฏิบัติการ หรือพยาธิวิทยา ให้ตอบโครงสร้างนี้:
    { "error": "ขออภัย ระบบรองรับเฉพาะการสอบถามข้อมูลการส่งตรวจทางพยาธิวิทยาและห้องปฏิบัติการเท่านั้น" }`;

    try {
      // ✅ แก้ไขชื่อรุ่น (Model Name) ให้ถูกต้องเป็น 'gemini-1.5-flash' หรือ 'gemini-2.0-flash'
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: query }] }],
            systemInstruction: { parts: [{ text: systemInstruction }] },
            generationConfig: {
              responseMimeType: "application/json" // บังคับให้ LLM ตอบเป็น JSON
            }
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์ AI');
      }

      const data = await response.json();
      const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (textResponse) {
        const parsedResult = JSON.parse(textResponse);
        if (parsedResult.error) {
          setError(parsedResult.error);
        } else {
          setResult(parsedResult);
        }
      } else {
        throw new Error('ไม่ได้รับข้อมูลตอบกลับที่ถูกต้อง');
      }
    } catch (err) {
      console.error(err);
      setError('เกิดข้อผิดพลาด: ' + err.message + ' กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-100 flex items-center space-x-4">
          <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
            <Microscope size={32} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">ระบบสอบถามข้อมูลงานพยาธิวิทยา</h1>
            <p className="text-slate-500 text-sm mt-1">
              Pathology Specimen & Test Inquiry System (AI-Assisted)
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-100 flex flex-col h-full">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <Search className="w-5 h-5 mr-2 text-blue-500" />
              ระบุคำถามหรือชนิดสิ่งส่งตรวจ
            </h2>
            <form onSubmit={handleSearch} className="flex flex-col flex-grow">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="เช่น 'ตัดชิ้นเนื้อกระเพาะอาหาร (Gastric biopsy)' หรือ 'ส่งตรวจ Pap smear ราคาเท่าไหร่ รอผลกี่วัน'"
                className="w-full flex-grow min-h-[150px] p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none transition-all"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className={`mt-4 w-full py-3 px-4 rounded-xl font-medium text-white transition-all flex justify-center items-center ${
                  loading || !query.trim() 
                    ? 'bg-blue-300 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'
                }`}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    กำลังค้นหาข้อมูล...
                  </>
                ) : (
                  'ค้นหาข้อมูล'
                )}
              </button>
            </form>
          </div>

          {/* Output Section */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-100 flex flex-col h-full min-h-[300px]">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-emerald-500" />
              ผลลัพธ์การค้นหา
            </h2>
            
            <div className="flex-grow flex flex-col">
              {!result && !error && !loading && (
                <div className="flex-grow flex flex-col items-center justify-center text-slate-400 p-8 text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50">
                  <TestTube className="w-12 h-12 mb-3 text-slate-300" />
                  <p>ผลการค้นหาจะแสดงที่นี่<br/><span className="text-sm">กรุณาพิมพ์คำถามในกล่องข้อความด้านซ้าย</span></p>
                </div>
              )}

              {loading && (
                <div className="flex-grow flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
                    <p className="text-slate-500 text-sm animate-pulse">ระบบ AI กำลังประมวลผลข้อมูล...</p>
                  </div>
                </div>
              )}

              {error && !loading && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-start space-x-3 border border-red-100">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {result && !loading && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {/* Test Name */}
                  <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                    <h3 className="text-sm font-medium text-blue-800 mb-1">ชื่อการทดสอบ (Test Name)</h3>
                    <p className="text-slate-800 font-semibold">{result.testName}</p>
                  </div>

                  {/* Specimen */}
                  <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100 flex items-start space-x-3">
                    <TestTube className="w-5 h-5 text-purple-500 mt-0.5" />
                    <div>
                      <h3 className="text-xs font-medium text-purple-800 mb-1">ชนิดสิ่งส่งตรวจ (Specimen)</h3>
                      <p className="text-slate-700 text-sm">{result.specimen}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Price */}
                    <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100 flex items-start space-x-3">
                      <CreditCard className="w-5 h-5 text-orange-500 mt-0.5" />
                      <div>
                        <h3 className="text-xs font-medium text-orange-800 mb-1">ราคาประเมิน (Price)</h3>
                        <p className="text-slate-700 text-sm font-medium">{result.price}</p>
                      </div>
                    </div>

                    {/* Turnaround Time */}
                    <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 flex items-start space-x-3">
                      <Clock className="w-5 h-5 text-emerald-500 mt-0.5" />
                      <div>
                        <h3 className="text-xs font-medium text-emerald-800 mb-1">ระยะเวลารอคอย (TAT)</h3>
                        <p className="text-slate-700 text-sm font-medium">{result.turnaroundTime}</p>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start space-x-3">
                    <Info className="w-5 h-5 text-slate-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-xs font-medium text-slate-700 mb-1">คำแนะนำเพิ่มเติม (Instructions)</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">{result.description}</p>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 text-right mt-2">
                    * ข้อมูลสร้างโดย AI ใช้สำหรับอ้างอิงเบื้องต้นเท่านั้น อาจแตกต่างกันไปในแต่ละโรงพยาบาล
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
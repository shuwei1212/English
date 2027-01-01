// 聽力內容：句子與對話（單字聽力直接使用 vocabulary 資料）
// 句子分兩批：本站原創（ORIGINAL_SENTENCES）與 Tatoeba CC BY 2.0 FR 公開資料（tatoebaSentences.js，逐句保留作者署名）
import { TATOEBA_SENTENCES } from './tatoebaSentences.js';

const ORIGINAL_SENTENCES = [
  { id: 's1', level: 'Beginner', en: 'I get up at six every morning.', zh: '我每天早上六點起床。' },
  { id: 's2', level: 'Beginner', en: 'The weather is sunny today.', zh: '今天天氣晴朗。' },
  { id: 's3', level: 'Beginner', en: 'She likes apples and bananas.', zh: '她喜歡蘋果和香蕉。' },
  { id: 's4', level: 'Beginner', en: 'Where is the train station?', zh: '火車站在哪裡？' },
  { id: 's5', level: 'Elementary', en: 'We are going to visit the library after school.', zh: '我們放學後要去圖書館。' },
  { id: 's6', level: 'Elementary', en: 'My brother plays football with his friends every weekend.', zh: '我哥哥每個週末和朋友踢足球。' },
  { id: 's7', level: 'Elementary', en: 'Please look up the new word in your dictionary.', zh: '請在字典裡查這個新單字。' },
  { id: 's8', level: 'Elementary', en: 'The mountain is covered with snow in winter.', zh: '冬天山上覆蓋著雪。' },
  { id: 's9', level: 'Intermediate', en: 'Learning a new language requires practice every day.', zh: '學習新語言需要每天練習。' },
  { id: 's10', level: 'Intermediate', en: 'The hotel offers comfortable accommodation near the airport.', zh: '這間飯店在機場附近提供舒適的住宿。' },
  { id: 's11', level: 'Intermediate', en: 'Regular exercise helps reduce stress and keeps you healthy.', zh: '規律運動有助於減壓並保持健康。' },
  { id: 's12', level: 'Intermediate', en: 'She decided to download the data before the meeting.', zh: '她決定在會議前下載資料。' },
  { id: 's13', level: 'Upper-Intermediate', en: 'The company plans to expand its business overseas next year.', zh: '公司計畫明年把業務擴展到海外。' },
  { id: 's14', level: 'Upper-Intermediate', en: 'Vaccines can prevent many serious diseases effectively.', zh: '疫苗能有效預防許多嚴重疾病。' },
  { id: 's15', level: 'Upper-Intermediate', en: 'Our itinerary includes three cities and two islands.', zh: '我們的行程包含三個城市和兩座島嶼。' },
  { id: 's16', level: 'Advanced', en: 'Continuous investment in research drives technological innovation.', zh: '持續投資研究能推動科技創新。' },
  { id: 's17', level: 'Advanced', en: 'Biodiversity is essential for a resilient ecosystem.', zh: '生物多樣性對有韌性的生態系至關重要。' },
  { id: 's18', level: 'Advanced', en: 'A comprehensive diagnosis helps doctors choose proper therapy.', zh: '全面性的診斷能幫助醫生選擇合適的療法。' },
  { id: 's19', level: 'Beginner', en: 'Please open the window in the kitchen.', zh: '請打開廚房的窗戶。' },
  { id: 's20', level: 'Beginner', en: 'We played on the beach all afternoon.', zh: '我們整個下午都在海灘玩。' },
  { id: 's21', level: 'Elementary', en: 'Take an umbrella with you; it may rain.', zh: '帶把傘吧，可能會下雨。' },
  { id: 's22', level: 'Elementary', en: 'My grandmother lives in a small village.', zh: '我奶奶住在一個小村莊。' },
  { id: 's23', level: 'Intermediate', en: 'Please allow me to explain the schedule.', zh: '請允許我說明這份時間表。' },
  { id: 's24', level: 'Intermediate', en: 'Avoid eating too much sugar before bed.', zh: '睡前避免吃太多糖。' },
  { id: 's25', level: 'Upper-Intermediate', en: 'Teachers encourage students to ask questions in class.', zh: '老師鼓勵學生在課堂上提問。' },
  { id: 's26', level: 'Advanced', en: 'Do not hesitate to acknowledge your mistake.', zh: '不要猶豫，承認你的錯誤。' },
];

export const SENTENCES = [
  ...ORIGINAL_SENTENCES,
  ...TATOEBA_SENTENCES.map((s) => ({
    id: s.id,
    level: s.level,
    en: s.en,
    zh: s.zh,
    attribution: `Tatoeba #${s.tatoebaId}（英文作者 @${s.enAuthor}）／中文 #${s.transId}（作者 @${s.cmnAuthor}），CC BY 2.0 FR`,
  })),
];

export const CONVERSATIONS = [
  {
    id: 'c1', level: 'Beginner', title: 'At the Café（咖啡廳）',
    lines: [
      { speaker: 'Waiter', en: 'Good morning! What would you like?', zh: '早安！您想要什麼？' },
      { speaker: 'Anna', en: 'I would like a coffee and a sandwich, please.', zh: '我想要一杯咖啡和一份三明治。' },
      { speaker: 'Waiter', en: 'Of course. Anything else?', zh: '當然。還需要其他嗎？' },
      { speaker: 'Anna', en: 'No, thank you. How much is it?', zh: '不用了，謝謝。多少錢？' },
    ],
  },
  {
    id: 'c2', level: 'Beginner', title: 'Asking the Way（問路）',
    lines: [
      { speaker: 'Tom', en: 'Excuse me, where is the station?', zh: '不好意思，車站在哪裡？' },
      { speaker: 'Local', en: 'Go straight, then turn left at the bank.', zh: '一直走，在銀行那裡左轉。' },
      { speaker: 'Tom', en: 'Thank you very much.', zh: '非常感謝。' },
    ],
  },
  {
    id: 'c3', level: 'Elementary', title: 'Planning a Weekend Trip（週末旅行計畫）',
    lines: [
      { speaker: 'Mia', en: 'Shall we visit the mountain this weekend?', zh: '我們這個週末去爬山好嗎？' },
      { speaker: 'Leo', en: 'Great idea! Let me check the weather first.', zh: '好主意！我先查一下天氣。' },
      { speaker: 'Mia', en: 'I will prepare sandwiches and water.', zh: '我會準備三明治和水。' },
      { speaker: 'Leo', en: 'Perfect. We can leave at seven.', zh: '太好了，我們七點出發。' },
    ],
  },
  {
    id: 'c4', level: 'Intermediate', title: 'A Job Interview（求職面試）',
    lines: [
      { speaker: 'Interviewer', en: 'Could you describe your experience?', zh: '你能描述一下你的經驗嗎？' },
      { speaker: 'Candidate', en: 'I have five years of experience in data analysis.', zh: '我有五年的資料分析經驗。' },
      { speaker: 'Interviewer', en: 'What is your greatest achievement?', zh: '你最大的成就是什麼？' },
      { speaker: 'Candidate', en: 'I reduced costs by twenty percent last year.', zh: '我去年降低了百分之二十的成本。' },
    ],
  },
  {
    id: 'c5', level: 'Intermediate', title: 'At the Doctor（看醫生）',
    lines: [
      { speaker: 'Doctor', en: 'You have a fever. It may be the flu.', zh: '你發燒了，可能是流感。' },
      { speaker: 'Patient', en: 'Should I stay home and rest?', zh: '我該請假在家休息嗎？' },
      { speaker: 'Doctor', en: 'Yes. Drink plenty of water and take this medicine.', zh: '是的。多喝水，按時吃藥。' },
    ],
  },
  {
    id: 'c6', level: 'Advanced', title: 'Discussing Climate Policy（討論氣候政策）',
    lines: [
      { speaker: 'Professor', en: 'Sustainable development requires cooperation across borders.', zh: '可持續發展需要跨國合作。' },
      { speaker: 'Student', en: 'Consequently, governments must invest in renewable energy.', zh: '因此，政府必須投資再生能源。' },
      { speaker: 'Professor', en: 'Exactly. Biodiversity and the economy depend on it.', zh: '沒錯。生物多樣性和經濟都依賴這一點。' },
    ],
  },
  {
    id: 'c7', level: 'Elementary', title: 'At the Bookstore（書店）',
    lines: [
      { speaker: 'Clerk', en: 'Good afternoon! Can I help you?', zh: '午安！需要什麼幫忙嗎？' },
      { speaker: 'Ben', en: 'Yes, I am looking for a dictionary.', zh: '有的，我在找一本字典。' },
      { speaker: 'Clerk', en: 'The dictionaries are on the second shelf.', zh: '字典在第二層書架上。' },
      { speaker: 'Ben', en: 'Thank you very much.', zh: '非常謝謝。' },
    ],
  },
  {
    id: 'c8', level: 'Upper-Intermediate', title: 'Planning a Study Trip（規劃留學之旅）',
    lines: [
      { speaker: 'Ms. Lee', en: 'You should attend the language school to improve your English.', zh: '你應該去語言學校進修來提升英文。' },
      { speaker: 'Paul', en: 'That sounds perfect. I promise to study hard every day.', zh: '聽起來很棒，我保證每天認真讀書。' },
      { speaker: 'Ms. Lee', en: 'Do not hesitate to ask your teachers for help.', zh: '有問題不要猶豫，直接問老師。' },
      { speaker: 'Paul', en: 'I will. Thank you for encouraging me.', zh: '我會的，謝謝你的鼓勵。' },
    ],
  },
];

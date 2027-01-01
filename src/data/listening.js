// 聽力內容：句子與對話（單字聽力直接使用 vocabulary 資料）
export const SENTENCES = [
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
];

/* Radd — public demo data.
   Every name, number and message below is invented for the public preview.
   No pharmacy data, no customer data and no credentials live in this file. */
(function () {
  const now = new Date();
  const at = (daysAgo, h, m) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(h, m || 0, 0, 0);
    return d.toISOString();
  };

  const client = {
    id: 'demo',
    name: 'صيدلية العيّنة (تجريبي)',
    bot_enabled: true,
    fallback_reply: 'معلش مش متأكد إني فهمت قصدك. حوّلت رسالتك للصيدلي وهيرد عليك في أقرب وقت.'
  };

  const rules = [
    { id: 'd1', keywords: ['أوجمنتين', 'أوجمنتين ١ جم'], reply: 'أوجمنتين ١ جم متوفر، العلبة ١٠ أكياس بـ ٩٥ جنيه. تحب أحجزها باسمك؟', channel: 'all', updated_at: at(3, 11, 20) },
    { id: 'd2', keywords: ['بكام', 'السعر', 'سعر'], reply: 'قولي اسم الدواء وأنا أقولك سعره الحالي عندنا.', channel: 'all', updated_at: at(5, 9, 40) },
    { id: 'd3', keywords: ['بديل', 'فيه بديل', 'بدائل'], reply: 'عندنا بدائل كتير. ابعت اسم الدواء اللي بتدور عليه وأنا أقولك المتوفر والفرق في السعر.', channel: 'all', updated_at: at(6, 18, 5) },
    { id: 'd4', keywords: ['ميعاد', 'بتفتحوا امتى', 'مواعيد'], reply: 'إحنا فاتحين كل يوم من ٩ الصبح لـ ١٢ بالليل، والجمعة من ٢ العصر.', channel: 'all', updated_at: at(9, 20, 12) },
    { id: 'd5', keywords: ['توصيل', 'دليفري'], reply: 'بنوصّل داخل المنطقة بـ ١٠ جنيه، والتوصيل مجاني للطلب فوق ٢٠٠ جنيه.', channel: 'whatsapp', updated_at: at(11, 13, 30) },
    { id: 'd6', keywords: ['حساسية'], reply: 'لو عندك حساسية من دواء معين قولي عليها الأول، وهستشير الصيدلي قبل ما أأكد أي حاجة.', channel: 'all', updated_at: at(14, 10, 0) }
  ];

  const unanswered = [
    {
      id: 'u1', question: 'ينفع أاخد الكونجستال مع دواء الضغط؟', channel: 'whatsapp', status: 'new', created_at: at(0, 11, 42),
      answers: { 'أدوية تانية': 'الكونكور ٥ مجم', 'حساسية': 'لا' }
    },
    {
      id: 'u2', question: 'ابني عنده ٣ سنين وكحته ناشفة، أعطيه إيه؟', channel: 'telegram', status: 'new', created_at: at(1, 19, 8),
      answers: { 'السن': '٣ سنين', 'من كام يوم': '٤ أيام', 'سخونية': 'لا', 'أدوية تانية': 'شراب فيتامين' }
    },
    {
      id: 'u3', question: 'الحقوني، ابني سخونته ٤٠ من امبارح', channel: 'whatsapp', status: 'new', created_at: at(2, 22, 15),
      answers: { 'السن': '٥ سنين', 'من كام يوم': 'يوم', 'سخونية': '٤٠', 'الحالة': 'حالة طارئة' }
    },
    {
      id: 'u4', question: 'عندكم لبن ابتاميل ٢؟', channel: 'messenger', status: 'new', created_at: at(3, 16, 2),
      answers: {}
    }
  ];

  const raw = [
    ['عندكم أوجمنتين ١ جم؟', 'REPLIED', 'whatsapp', 0, 10, 12, 1],
    ['بكام الكونجستال؟', 'REPLIED', 'whatsapp', 0, 10, 40, 1],
    ['فيه بديل للفولتارين جيل؟', 'REPLIED', 'telegram', 0, 12, 5, 2],
    ['ينفع أاخد الكونجستال مع دواء الضغط؟', 'HANDOFF', 'whatsapp', 0, 11, 42, 2],
    ['عايزة حاجة للكحة للطفل ٣ سنين', 'NO_MATCH', 'telegram', 1, 19, 8, 2],
    ['ميعاد الفتح بكرة؟', 'REPLIED', 'whatsapp', 1, 21, 30, 1],
    ['عندكم لبن ابتاميل ٢؟', 'NO_MATCH', 'messenger', 1, 16, 2, 2],
    ['الحقوني، ابني سخونته ٤٠ من امبارح', 'HANDOFF', 'whatsapp', 2, 22, 15, 1],
    ['التوصيل بياخد قد إيه للمنطقة؟', 'REPLIED', 'whatsapp', 2, 18, 44, 1],
    ['عندكم فيتامين سي ١٠٠٠؟', 'REPLIED', 'comments', 2, 13, 12, 1],
    ['البديل الأرخص للكونكور؟', 'HANDOFF', 'whatsapp', 3, 9, 25, 2],
    ['بتفتحوا الجمعة؟', 'REPLIED', 'messenger', 3, 15, 50, 1],
    ['عندكم كمامات؟', 'REPLIED', 'telegram', 3, 20, 3, 1],
    ['عايزة حاجة للحساسية من التراب', 'REPLIED', 'whatsapp', 4, 8, 55, 2],
    ['الحقوني، عنده حساسية من البنسلين', 'HANDOFF', 'whatsapp', 4, 11, 10, 1],
    ['سعر الأنسولين كام؟', 'REPLIED', 'whatsapp', 4, 17, 26, 1],
    ['فيه تحاميل للطفل ٦ شهور؟', 'NO_MATCH', 'telegram', 5, 10, 4, 2],
    ['عندكم جهاز قياس الضغط؟', 'REPLIED', 'messenger', 5, 14, 31, 1],
    ['بتقبلوا فيزا؟', 'REPLIED', 'whatsapp', 5, 19, 47, 1],
    ['عايز ألغي الحجز', 'HANDOFF', 'whatsapp', 5, 20, 12, 1],
    ['عندكم فيتامين د ٥٠٠٠؟', 'REPLIED', 'whatsapp', 6, 9, 8, 1],
    ['الشراب ده للكبار ولا للأطفال؟', 'REPLIED', 'telegram', 6, 12, 39, 1],
    ['فيه حاجة للدوخة؟', 'NO_MATCH', 'whatsapp', 6, 15, 21, 2],
    ['عندكم لاصق جروح؟', 'REPLIED', 'comments', 6, 18, 2, 1],
    ['بكام علبة الأوجمنتين للأطفال؟', 'REPLIED', 'whatsapp', 6, 21, 15, 1]
  ];
  const msgs = raw.map((r, i) => ({
    id: 'm' + i, text: r[0], status: r[1], channel: r[2],
    created_at: at(r[3], r[4], r[5]), model_calls: r[6]
  }));

  const logs = [];
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  for (let back = 0; back < 40; back++) {
    const d = new Date(now); d.setDate(d.getDate() - back); d.setHours(0, 0, 0, 0);
    if (d < monthStart) break;
    const count = 6 + ((back * 7) % 11);
    for (let i = 0; i < count; i++) {
      const hour = 9 + ((i * 3 + back) % 13);
      logs.push({
        status: i % 6 === 0 ? 'NO_MATCH' : (i % 5 === 0 ? 'HANDOFF' : 'REPLIED'),
        created_at: at(back, hour, (i * 7 + back) % 60)
      });
    }
  }

  const monthName = (offset) => {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    return d.toISOString();
  };

  const reports = [
    { month: monthName(1), stats: { total: 412, replied: 351, unanswered: 61 } },
    { month: monthName(2), stats: { total: 388, replied: 322, unanswered: 66 } },
    { month: monthName(3), stats: { total: 341, replied: 279, unanswered: 62 } }
  ];

  const shop_monthly = [
    { month: monthName(0), messages: logs.length, model_messages: Math.round(logs.length * 0.8), model_calls: Math.round(logs.length * 1.1) },
    { month: monthName(1), messages: 412, model_messages: 336, model_calls: 451 },
    { month: monthName(2), messages: 388, model_messages: 310, model_calls: 402 },
    { month: monthName(3), messages: 341, model_messages: 268, model_calls: 355 }
  ];

  window.RADD_DEMO = { client: client, rules: rules, un: unanswered, msgs: msgs, logs: logs, reports: reports, monthly: shop_monthly };

  window.RADD_DEMO_CHAT = [
    { from: 'user', text: 'عندكم أوجمنتين ١ جم؟', time: '١٠:١٢' },
    { from: 'bot', text: 'أيوه متوفر، العلبة ١٠ أكياس بـ ٩٥ جنيه. تحب أحجزها باسمك؟', time: '١٠:١٢' },
    { from: 'user', text: 'ينفع معاه حاجة للكحة؟', time: '١٠:١٤' },
    { from: 'bot', text: 'الأفضل الصيدلي هو اللي يحدد حاجة الكحة مع المضاد الحيوي. حوّلت سؤالك له وهيرد عليك.', time: '١٠:١٤' },
    { from: 'user', text: 'تمام، شكراً', time: '١٠:١٥' }
  ];
})();

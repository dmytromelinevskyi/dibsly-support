/**
 * dibslyapp.com's Premium page (1.1.6, owner, 2026-12-12: «отдельной страницей»): every Premium feature, the family
 * plan, the free week and the free plan beside it. Dibsly speaks here himself («я»), as on the app's Premium screen.
 * The limits are the app's own (PremiumComparison.swift, docs/behavior/premium.md); prices are App Store Connect's.
 */
export default {
  uk: {
    head: {
      title: 'Dibsly Premium: що входить і скільки коштує',
      description:
        'Покупки зі сповіщень банку, чат, що знає твої гроші, пошук підписок, Mac, портал, ChatGPT і Claude. $2.99 на місяць, сімейний до 5 людей. Перші 7 днів безкоштовні.',
    },
    kicker: 'Dibsly Premium',
    title: ['Я записую.', 'Ти питаєш.'],
    lead: 'З Premium я сам записую покупки зі сповіщень банку, знаходжу твої підписки й відповідаю на питання про гроші. Перші 7 днів безкоштовні.',
    offer: {
      label: 'Для кого Premium',
      me: 'Для мене',
      family: 'Для сім’ї',
      people: 'до 5 людей',
      plans: {
        me: [
          { name: 'Рік', price: '$29.99', note: '$2.50 на місяць' },
          { name: 'Місяць', price: '$2.99', note: 'щомісяця' },
        ],
        family: [
          { name: 'Рік', price: '$59.99', note: '$1 на людину в місяць' },
          { name: 'Місяць', price: '$5.99', note: '$1.20 на людину' },
        ],
      },
      button: 'Спробувати 7 днів безкоштовно',
      how: 'Завантаж Dibsly і відкрий Налаштування → Dibsly Premium.',
      country: 'Ціни для України. App Store покаже ціну у твоїй країні.',
    },
    notifications: [
      {
        title: 'Записав ✅',
        line: 'Uklon 🚕 · 186,00 ₴ · Таксі',
        source: '🏦 Сповіщення банку',
        when: 'зараз',
      },
      {
        title: 'Записав ✅',
        line: 'Нова пошта 📦 · 95,00 ₴ · Доставка',
        source: '🏦 Сповіщення банку',
        when: '2 год тому',
      },
      {
        title: 'Записав ✅',
        line: 'Сільпо 🛒 · 842,50 ₴ · Продукти',
        source: '🏦 Сповіщення банку',
        when: 'вчора',
      },
    ],
    phoneAlt: 'Чат з Dibsly: таксі записано, і видно, скільки пішло на підписки',
    features: [
      {
        id: 'notifications',
        visual: 'notifications',
        title: 'Покупки записуються самі',
        text: 'Банк надсилає сповіщення, а я читаю з нього суму, магазин і рахунок. Знайому покупку записую одразу, нову показую тобі на один тап. Працює з будь-яким банком, на iOS 27 або новішій.',
      },
      {
        id: 'chat',
        visual: 'chat',
        alt: 'Чат показує, куди пішли гроші за місяць і що вийшло понад план',
        title: 'Чат, що знає твої гроші',
        text: 'Напиши «таксі 230», і я підготую запис. Запитай, де ти перевитрачаєш, і я порахую за твоїми операціями. Можу змінити план, ціль, борг чи блоки на Головній. Спершу показую, що зміниться, а записую після «Зберегти».',
        fact: ['40', 'питань про гроші на день'],
      },
      {
        id: 'subscriptions',
        visual: 'calendar',
        alt: 'Календар платежів: підписки, кредити й скільки регулярні платежі коштують на місяць',
        title: 'Підписки знаходжу сам',
        text: 'Бачу у твоїх операціях підписки, зв’язок, інтернет чи оренду, додаю їх у Календар і нагадую за день до списання. Там видно, скільки вони коштують на місяць і на рік.',
      },
      {
        id: 'devices',
        visual: 'mac',
        alt: 'Dibsly на Mac: Головна з бічною панеллю',
        title: 'iPhone, iPad, Mac і браузер',
        text: 'Записав на одному, бачиш на всіх. Dibsly на Mac і портал my.dibslyapp.com відкриваються з тими самими рахунками, планом і цілями.',
      },
      {
        id: 'assistants',
        visual: 'talk',
        title: 'ChatGPT і Claude',
        text: 'Підключи Dibsly, і твій асистент бачитиме ті самі гроші: розбере місяць, імпортує виписку, поставить ціль чи розділить витрату.',
        talk: [
          ['me', 'Скільки я можу відкласти цього місяця, щоб не вилізти за план?'],
          [
            'ai',
            'До зарплати ще 6 днів, а за планом вільно 34 600 ₴. Можна відкласти 20 000 ₴ на «Подушку». Записати?',
          ],
          ['me', 'Так'],
        ],
      },
    ],
    more: {
      title: 'Більше щомісяця',
      items: [
        [
          '300',
          'чеків на місяць',
          'Сфотографуй чек, і я розкладу його на позиції. Без Premium 10.',
        ],
        ['25', 'виписок на місяць', 'Прочитаю виписку будь-якого банку. Без Premium 3 загалом.'],
        [
          '300',
          'реквізитів на місяць',
          'Знайду IBAN, суму й призначення в будь-якому тексті чи на фото. Без Premium 10.',
        ],
      ],
      rest: [
        ['Категорії в один тап', 'Розкладу покупки в магазинах, яких ще не знаю.'],
        [
          'Переїзд з будь-якого застосунку',
          'Перенесу історію з CSV чи Excel, навіть якщо бачу такий файл уперше.',
        ],
        [
          'Посилання, щоб заплатили тобі',
          'Твої реквізити за короткою адресою my.dibslyapp.com/pay/…',
        ],
      ],
    },
    family: {
      kicker: 'Сімейний Premium',
      title: 'Один Premium. П’ятеро людей.',
      text: 'Ти платиш, а ще четверо користуються всім, що є в Premium. У кожного свій Dibsly, свій вхід і свої записи.',
      seats: ['Ти', 'Настя', 'Тато', 'Мама', 'Брат'],
      points: [
        [
          'Запрошення посиланням',
          'Надсилаєш у будь-який месенджер, людина відкриває його й приймає.',
        ],
        ['Чужих покупок не видно', 'Кожен бачить лише свої записи й те, чим з ним поділились.'],
        [
          'Спільні рахунки й цілі',
          'Хочете вести щось разом, поділіться рахунком: буде видно частку кожного.',
        ],
      ],
      price: '$59.99 на рік або $5.99 на місяць за всіх',
    },
    trial: {
      title: 'Як минає безкоштовний тиждень',
      days: [
        ['Сьогодні', 'Усе з Premium відкрито. Гроші не списуються.'],
        ['День 5', 'Нагадаю, що тиждень закінчується.'],
        ['День 7', 'Перше списання. Скасувати можна будь-коли до нього, у налаштуваннях Apple.'],
      ],
      note: 'Тиждень є для всіх, у кого Premium ще не було.',
    },
    table: {
      title: 'Що безкоштовно, а що з Premium',
      free: 'Free',
      premium: 'Premium',
      yes: 'є',
      no: 'немає',
      groups: [
        [
          'Банки й виписки',
          [
            ['Виписки monobank, PrivatBank, UKRSIBBANK і KredoBank', true, true],
            ['monobank напряму', true, true],
            ['Виписка будь-якого іншого банку', '3 загалом', '25 на місяць'],
            ['Імпорт з іншого застосунку: Monefy', true, true],
            ['Імпорт з будь-якого застосунку через ШІ', false, true],
          ],
        ],
        [
          'Запис покупок',
          [
            ['Apple Pay і голос', true, true],
            ['Сповіщення будь-якого банку', false, true],
            ['Чеки й поділ чека', '10 на місяць', '300 на місяць'],
            ['Категорії з ШІ в один тап', false, true],
          ],
        ],
        [
          'Плани й чат',
          [
            ['План, цілі, Календар, борги, кредити', true, true],
            ['Головна на твій смак: блоки й теми', true, true],
            ['ФОП та інвестиції з податками', true, true],
            ['Пошук підписок і регулярних платежів', false, true],
            ['Чат: допомога із застосунком', true, true],
            ['Чат: питання про гроші', '20 на місяць', '40 на день'],
            ['Чат: записує й змінює замість тебе', '3 рази', true],
          ],
        ],
        [
          'Оплата за IBAN',
          [
            ['Оплатити й отримати за IBAN, QR', true, true],
            ['Реквізити з будь-якого тексту чи фото з ШІ', '10 на місяць', '300 на місяць'],
            ['Коротке посилання на оплату', false, true],
          ],
        ],
        [
          'Акаунт, портал і асистенти',
          [
            ['Копії в iCloud Drive чи Google Drive', true, true],
            ['Синхронізація, Mac і портал my.dibslyapp.com', false, true],
            ['Спільні рахунки', false, 'досить в одного'],
            ['ChatGPT і Claude', false, true],
          ],
        ],
      ],
    },
    faq: {
      title: 'Питання про Premium',
      items: [
        [
          'Що буде, коли Premium закінчиться?',
          'Твої дані лишаться на місці. Я перестану читати сповіщення банків і розкладати покупки з ШІ, а синхронізація, портал і асистенти вимкнуться, доки не продовжиш Premium.',
        ],
        [
          'Як скасувати?',
          'Налаштування iPhone → твоє ім’я → Підписки → Dibsly. Premium працюватиме до кінця оплаченого періоду.',
        ],
        [
          'Чи бачить той, хто платить за сім’ю, мої витрати?',
          'Ні. Видно лише рахунки, якими ти сам поділишся.',
        ],
        [
          'Купив на iPhone. Чи платити ще раз за Mac?',
          'Ні. Premium прив’язаний до твого акаунта Dibsly: увійди на Mac, iPad чи порталі, і він уже там.',
        ],
        [
          'У мене вже є Premium, хочу сімейний',
          'Відкрий Налаштування → Dibsly Premium → «Для сім’ї». App Store перерахує те, що вже сплачено.',
        ],
      ],
    },
    end: {
      title: 'Спробуй тиждень. Гроші порахую я.',
      more: 'Усі можливості Dibsly',
      moreLink: 'features-uk.html',
    },
  },
  en: {
    head: {
      title: 'Dibsly Premium: what’s in it and what it costs',
      description:
        'Purchases from bank notifications, a chat that knows your money, subscriptions found for you, Mac, the portal, ChatGPT and Claude. $2.99 a month, family for up to 5. The first 7 days are free.',
    },
    kicker: 'Dibsly Premium',
    title: ['I write it down.', 'You just ask.'],
    lead: 'With Premium I record purchases from your bank’s notifications, find your subscriptions and answer questions about your money. The first 7 days are free.',
    offer: {
      label: 'Who Premium is for',
      me: 'For me',
      family: 'For family',
      people: 'up to 5 people',
      plans: {
        me: [
          { name: 'Year', price: '$29.99', note: '$2.50 a month' },
          { name: 'Month', price: '$2.99', note: 'every month' },
        ],
        family: [
          { name: 'Year', price: '$59.99', note: '$1 per person a month' },
          { name: 'Month', price: '$5.99', note: '$1.20 per person' },
        ],
      },
      button: 'Try 7 days free',
      how: 'Download Dibsly and open Settings → Dibsly Premium.',
      country: 'US prices. The App Store shows the price in your country.',
    },
    notifications: [
      {
        title: 'Saved ✅',
        line: 'Lyft 🚕 · $9.30 · Taxi',
        source: '🏦 Bank notification',
        when: 'now',
      },
      {
        title: 'Saved ✅',
        line: 'FedEx 📦 · $4.75 · Delivery',
        source: '🏦 Bank notification',
        when: '2h ago',
      },
      {
        title: 'Saved ✅',
        line: 'Lidl 🛒 · $42.13 · Groceries',
        source: '🏦 Bank notification',
        when: 'yesterday',
      },
    ],
    phoneAlt: 'A chat with Dibsly: the taxi is saved, and the subscriptions are added up',
    features: [
      {
        id: 'notifications',
        visual: 'notifications',
        title: 'Purchases record themselves',
        text: 'Your bank sends a notification, and I read the amount, the shop and the account from it. A purchase I know is saved at once, a new one waits for a single tap. Works with any bank, on iOS 27 or later.',
      },
      {
        id: 'chat',
        visual: 'chat',
        alt: 'The chat shows where the month’s money went and what is over the plan',
        title: 'A chat that knows your money',
        text: 'Type “taxi 12” and I’ll prepare the record. Ask where you overspend and I’ll work it out from your operations. I can change your plan, a goal, a debt or the blocks on Main. I show what will change first, and save it after you tap Save.',
        fact: ['40', 'money questions a day'],
      },
      {
        id: 'subscriptions',
        visual: 'calendar',
        alt: 'The payment calendar: subscriptions, loans and what regular payments cost a month',
        title: 'I find your subscriptions',
        text: 'I spot subscriptions, phone, internet or rent in your operations, add them to the Calendar and remind you a day before. You see what they cost a month and a year.',
      },
      {
        id: 'devices',
        visual: 'mac',
        alt: 'Dibsly on a Mac: Main with its sidebar',
        title: 'iPhone, iPad, Mac and browser',
        text: 'Record on one, see it on all. Dibsly for Mac and the portal my.dibslyapp.com open with the same accounts, plan and goals.',
      },
      {
        id: 'assistants',
        visual: 'talk',
        title: 'ChatGPT and Claude',
        text: 'Connect Dibsly, and your assistant sees the same money: it goes through your month, imports a statement, sets a goal or splits an expense.',
        talk: [
          ['me', 'How much can I put aside this month and stay within the plan?'],
          [
            'ai',
            'Payday is in 6 days, and $1,779 of the plan is free. You can put $900 into “Safety cushion”. Shall I record it?',
          ],
          ['me', 'Yes'],
        ],
      },
    ],
    more: {
      title: 'More every month',
      items: [
        ['300', 'receipts a month', 'Snap a receipt and I’ll sort its items. 10 without Premium.'],
        ['25', 'statements a month', 'I read a statement from any bank. 3 in all without Premium.'],
        [
          '300',
          'payment details a month',
          'I find the IBAN, the sum and the purpose in any text or photo. 10 without Premium.',
        ],
      ],
      rest: [
        ['Categories in one tap', 'I sort purchases from shops I don’t know yet.'],
        [
          'Moving from any app',
          'I bring your history from a CSV or Excel file, even one I’ve never seen.',
        ],
        ['A link for getting paid', 'Your details at a short address, my.dibslyapp.com/pay/…'],
      ],
    },
    family: {
      kicker: 'Family Premium',
      title: 'One Premium. Five people.',
      text: 'You pay, and four more people use everything in Premium. Everyone has their own Dibsly, sign-in and records.',
      seats: ['You', 'Emma', 'Dad', 'Mum', 'Tom'],
      points: [
        ['Invite by a link', 'Send it in any messenger; the person opens it and accepts.'],
        [
          'Nobody sees others’ purchases',
          'Everyone sees only their own records and what was shared with them.',
        ],
        [
          'Shared accounts and goals',
          'To keep something together, share an account: you’ll see everyone’s part.',
        ],
      ],
      price: '$59.99 a year or $5.99 a month for everyone',
    },
    trial: {
      title: 'How the free week goes',
      days: [
        ['Today', 'Everything in Premium is open. Nothing is charged.'],
        ['Day 5', 'I remind you that the week is ending.'],
        ['Day 7', 'The first charge. Cancel any time before it, in Apple’s settings.'],
      ],
      note: 'The week is for everyone who hasn’t had Premium yet.',
    },
    table: {
      title: 'What’s free and what’s Premium',
      free: 'Free',
      premium: 'Premium',
      yes: 'included',
      no: 'not included',
      groups: [
        [
          'Banks and statements',
          [
            ['monobank, PrivatBank, UKRSIBBANK and KredoBank statements', true, true],
            ['monobank directly', true, true],
            ['A statement from any other bank', '3 in all', '25 a month'],
            ['Import from another app: Monefy', true, true],
            ['Import from any app with AI', false, true],
          ],
        ],
        [
          'Recording purchases',
          [
            ['Apple Pay and voice', true, true],
            ['Notifications from any bank', false, true],
            ['Receipts and splitting them', '10 a month', '300 a month'],
            ['Categories in one tap with AI', false, true],
          ],
        ],
        [
          'Plans and chat',
          [
            ['Plan, goals, Calendar, debts, loans', true, true],
            ['Main, your way: blocks and themes', true, true],
            ['FOP and investments with taxes', true, true],
            ['Finding subscriptions and regular payments', false, true],
            ['Chat: help with the app', true, true],
            ['Chat: questions about money', '20 a month', '40 a day'],
            ['Chat: records and changes for you', '3 times', true],
          ],
        ],
        [
          'Payments by IBAN',
          [
            ['Pay and get paid by IBAN, QR', true, true],
            ['Details from any text or photo with AI', '10 a month', '300 a month'],
            ['A short payment link', false, true],
          ],
        ],
        [
          'Account, portal and assistants',
          [
            ['Backups in iCloud Drive or Google Drive', true, true],
            ['Sync, Mac and the portal my.dibslyapp.com', false, true],
            ['Shared accounts', false, 'one person is enough'],
            ['ChatGPT and Claude', false, true],
          ],
        ],
      ],
    },
    faq: {
      title: 'Questions about Premium',
      items: [
        [
          'What happens when Premium ends?',
          'Your data stays where it is. I stop reading bank notifications and sorting purchases with AI, and sync, the portal and the assistants are off until you renew.',
        ],
        [
          'How do I cancel?',
          'iPhone Settings → your name → Subscriptions → Dibsly. Premium works until the end of the period you paid for.',
        ],
        [
          'Does the one who pays for the family see my spending?',
          'No. They see only the accounts you share yourself.',
        ],
        [
          'I bought it on iPhone. Do I pay again for the Mac?',
          'No. Premium belongs to your Dibsly account: sign in on the Mac, the iPad or the portal, and it’s there.',
        ],
        [
          'I have Premium and want the family plan',
          'Open Settings → Dibsly Premium → “For family”. The App Store takes what you’ve already paid into account.',
        ],
      ],
    },
    end: {
      title: 'Try it for a week. I’ll do the counting.',
      more: 'Everything Dibsly can do',
      moreLink: 'features.html',
    },
  },
};

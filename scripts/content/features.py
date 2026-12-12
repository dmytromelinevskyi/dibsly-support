"""Builds dibslyapp.com's «What Dibsly can do» pages (features-uk.html, features.html) from one list."""
import html, json, re, sys
from document import write_document

ROOT = sys.argv[1]
L = {
    "uk": dict(page="features-uk.html", other="features.html", other_lang="en", other_label="EN", home="./",
               title="Що вміє Dibsly", h1="Усе, що вміє Dibsly",
               lead="Ідеї, на яких стоїть Dibsly, і кожна можливість коротко: з прикладом і з тим, де її знайти в застосунку.",
               free="Безкоштовно", pro="Premium", where="Де", guide="Інструкція", toc="Розділи", more_link="Докладніше", signin="Увійти",
               nav=[("features-uk.html", "Можливості"), ("help-uk.html", "Інструкції"), ("support-uk.html", "Підтримка"), ("./#price", "Ціна")],
               main="Головне меню", get="Завантажити", other_name="English",
               want="Хочу це", next="Що далі",
               next_intro="Що буде далі й про що ми думаємо. Дат не обіцяємо: робимо, поки не стане добре. Натисни «Хочу це» на тому, що тобі потрібно найбільше, і ми знатимемо, з чого почати.",
               form=dict(title="Чого тобі не вистачає?", lead="Розкажи, а ми подумаємо, як зробити це круто.",
                         placeholder="Наприклад: хочу бачити, скільки за рік пішло на дітей", email="Пошта, якщо хочеш відповідь",
                         send="Надіслати", thanks="Дякую! Записали, команда подумає.",
                         failed="Не вийшло надіслати. Спробуй ще раз або напиши на dibslysupport@gmail.com.",
                         later="Забагато повідомлень за годину. Спробуй трохи пізніше.",
                         email_bad="Схоже, в пошті помилка. Перевір її або залиш поле порожнім.",
                         note="Текст і пошту бачить лише команда Dibsly.", privacy="Конфіденційність"),
               kicker="Можливості",
               store="Завантажити в App Store", more="Є питання? Напиши: ",
               foot=[("features-uk.html", "Можливості"), ("help-uk.html", "Інструкції"), ("support-uk.html", "Підтримка"),
                     ("privacy-uk.html", "Конфіденційність"), ("terms-uk.html", "Умови")], help="help-uk.html", privacy="privacy-uk.html",
               desc="Що вміє Dibsly і навіщо: Головна на твій смак, кармани, що таке дохід і витрата, рахунки, імпорт банків і Apple Pay, оплата й отримання за IBAN, чат з Dibsly, аналітика, план, цілі, борги, кредити, ФОП, інвестиції й податки з них, сайт і ChatGPT чи Claude."),
    "en": dict(page="features.html", other="features-uk.html", other_lang="uk", other_label="UK", home="en.html",
               title="What Dibsly can do", h1="Everything Dibsly can do",
               lead="The ideas Dibsly stands on, and every feature in short: with an example and where to find it in the app.",
               free="Free", pro="Premium", where="Where", guide="Guide", toc="Sections", more_link="More", signin="Sign in",
               nav=[("features.html", "Features"), ("help.html", "Guides"), ("support.html", "Support"), ("en.html#price", "Price")],
               main="Main menu", get="Download", other_name="Українська",
               want="I want this", next="What's next",
               next_intro="What comes next and what we're thinking about. No dates promised: we build until it's good. Tap “I want this” on what you need most, and we'll know where to start.",
               form=dict(title="What are you missing?", lead="Tell us, and we'll think about how to make it great.",
                         placeholder="For example: I want to see how much went on the kids this year", email="Your e-mail, if you'd like a reply",
                         send="Send", thanks="Thank you! It's written down, and the team will think it over.",
                         failed="Couldn't send it. Try again or write to dibslysupport@gmail.com.",
                         later="Too many messages this hour. Try again a bit later.",
                         email_bad="The e-mail looks wrong. Check it or leave the field empty.",
                         note="Only the Dibsly team sees the text and the e-mail.", privacy="Privacy"),
               kicker="Features",
               store="Download on the App Store", more="Questions? Write to ",
               foot=[("features.html", "Features"), ("help.html", "Guides"), ("support.html", "Support"), ("privacy.html", "Privacy"), ("terms.html", "Terms")],
               help="help.html", privacy="privacy.html",
               desc="What Dibsly can do and why: Main your way, pockets, what counts as income and spending, accounts, bank imports and Apple Pay, paying and getting paid by IBAN, the chat with Dibsly, analytics, plan, goals, debts, credits, FOP, investments and their taxes, the website and ChatGPT or Claude."),
}

# (section id, uk title, en title, [features])
# feature: id, kind (free/pro), uk (h3, text, where), en (h3, text, where), visual, guide anchor
S = [
 ('main-page', 'Головна', 'Main', [
  ('main-your-way', 'free',
   ('Головна на твій смак', 'Прибирай, додавай і пересувай блоки, міняй їм розмір і вибирай свій колір. Або постав готову: «Картки» покажуть рахунки стосом банківських карток, «Плитки» категорії, на які йде найчастіше, «Темп» скільки ще можна витратити, а «Капітал» усе, що ти маєш. Спершу побачиш її зі своїми даними, а потім вирішиш, чи ставити.', 'утримуй будь-який блок на Головній або Налаштування → Параметри → «Налаштувати Головну»'),
   ('Main, your way', 'Remove, add and move blocks, resize them and pick your colour. Or use a ready one: Cards stacks your accounts as bank cards, Tiles shows the categories you spend on most, Pace how much you can still spend, and Capital everything you have. You see it with your own data first and then decide.', 'hold any block on Main, or Settings → Preferences → Customize Main'),
   ('slides', [('look-standard', None), ('look-cards', None), ('look-tiles', None), ('look-pace', None), ('look-capital', None)]), 'main-page'),
 ]),
 ('accounts', 'Рахунки', 'Accounts', [
  ('all-accounts', 'free',
   ('Усі рахунки разом', "Картки різних банків, готівка, накопичення, брокерські рахунки й рахунок ФОП у будь-яких валютах. Зверху «Під рукою»: скільки ти справді можеш витратити зараз, без накопичень та інвестицій. Рахунки можна об'єднати чи заархівувати — історія лишиться.", 'Головна'),
   ('All your accounts together', 'Cards from different banks, cash, savings, brokerage and FOP accounts in any currency. On top, “On hand”: what you can really spend now, without savings and investments. Accounts can be merged or archived, and their history stays.', 'Main'),
   ('phone', 'main-a'), None),
  ('shared', 'pro',
   ('Спільні рахунки', "Рахунок для пари чи сім'ї: видно внески кожного, приходить сповіщення, коли інший щось додає, є спільні цілі. Ділитися можна з кількома людьми окремо: кожна бачить лише ті рахунки, які ти зробиш спільними саме з нею. Спільну витрату ділиш повзунком «Розподіл», а на вкладці кожного видно його частину. Вистачить Premium в одного з вас. А свій рахунок чи інвестиції можна й просто показати, лише суму чи з операціями, і вони лишаються твоїми.", None),
   ('Shared accounts', 'An account for a couple or a family: who put in what, a notification when the other adds something, shared goals. You can share with several people apart: each sees only the accounts you make shared with them. A shared expense is split with the Split slider, and each person\'s tab shows their part. One member\'s Premium is enough. Or just show one of your accounts or your investments, the total only or with operations, and they stay yours.', None),
   ('half', None), 'shared'),
  ('rates', 'free',
   ('Курси валют і курси банків', 'Курс НБУ поруч із «Під рукою» і курси карток понад 15 банків: купівля й продаж для кожної твоєї валюти. Конвертер рахує за курсом банку, який вибереш. А оплату в доларах чи євро з гривневої картки Dibsly запропонує за курсом твого банку на момент покупки.', 'Головна → курс праворуч від «Під рукою»'),
   ('Exchange rates and banks\' rates', "The NBU rate next to “On hand” and the card rates of more than 15 banks: buying and selling for each of your currencies. The converter counts at the bank you choose. And a payment in dollars or euros from a hryvnia card is proposed at your bank's card rate of the moment you paid.", 'Main → the rate to the right of On hand'),
   None, None),
  ('reconcile', 'free',
   ('Звірити залишок', 'Банк показує трохи інше число, ніж Dibsly? Впиши, скільки там зараз, і Dibsly запише різницю окремим рядком «Різниця з банком». Баланс збіжеться, а у витрати й аналітику різниця не піде. Так буває з доларовою карткою, коли списання остаточно проходить через день.', 'сторінка рахунку → «Звірити залишок», і на сайті теж'),
   ('Match the bank', "Your bank shows a slightly different number than Dibsly? Type what it shows now, and Dibsly records the difference as its own line, “Difference with the bank”. The balance matches, and the difference stays out of spending and Analytics. It happens with a dollar card when a charge settles a day later.", "an account's page → Match the bank, on the website too"),
   None, None),
  ('undo', 'free',
   ('Скасування після видалення', 'Видалив випадково? «Скасувати» в повідомленні поверне операції, перекази, цілі, платежі, борги й кредити.', None),
   ('Undo after deleting', 'Deleted something by mistake? “Undo” in the message brings back operations, transfers, goals, payments, debts and credits.', None),
   None, None),
 ]),
 ('in', 'Як гроші потрапляють у Dibsly', 'How money gets into Dibsly', [
  ('banks', 'free',
   ('monobank і виписки банків', 'monobank одним натисканням: тиснеш «Підключити monobank», підтверджуєш у застосунку mono, і операції приходять самі за хвилину. Без токена й паролів, лише читання. Виписки monobank у PDF, Excel чи CSV, PrivatBank, UKRSIBBANK і KredoBank у PDF, а ще виписки ФОП з PrivatBank і UKRSIBBANK у PDF чи Excel. Dibsly читає файл на пристрої, сам називає рахунки, розкладає операції по категоріях і впізнає перекази між твоїми рахунками. Випискою можна поділитися просто з застосунку банку. '
    'Якщо файл може піти на кілька твоїх рахунків, Dibsly спитає «Куди записати?», а друга картка того самого банку стане окремим рахунком.', 'Налаштування → Автоматизація → monobank, а виписки: «+» → «Імпорт операцій»'),
   ('monobank and bank statements', "monobank in one tap: tap “Connect monobank”, confirm in the mono app, and transactions arrive on their own within a minute. No token, no passwords, read only. Statements from monobank as PDF, Excel or CSV, from PrivatBank, UKRSIBBANK and KredoBank as PDF, and FOP statements from PrivatBank and UKRSIBBANK as PDF or Excel. Dibsly reads the file on your device, names the accounts, sorts operations into categories and spots transfers between your own accounts. You can share a statement straight from your bank's app. When a file could go to several of your accounts, Dibsly asks “Where should it go?”, and a second card of the same bank becomes an account of its own.", 'Main → “+” → “Import operations” or “Connect monobank”'),
   ('phone', 'banks'), 'statements'),
  ('apple-pay', 'free',
   ('Apple Pay записується сам', 'На iOS 27 автоматизація в «Командах» передає кожну покупку Apple Pay у Dibsly. Якщо рахунок і категорія вже відомі, з «Записувати одразу» вона записується сама, і Dibsly скаже «Записав ✅». Інакше чекає чернеткою з сумою, магазином і категорією: глянь і запиши одним натисканням.', 'Налаштування → Автоматизація → Apple Pay'),
   ('Apple Pay records itself', 'On iOS 27 a Shortcuts automation hands every Apple Pay purchase to Dibsly. When the account and the category are already known, with “Record at once” it records itself and Dibsly says “Saved ✅”. Otherwise it waits as a draft with the amount, the shop and the category: look and record it with one tap.', 'Settings → Automation → Apple Pay'),
   ('slides', [('main-a', None), ('main-b', '89.3,{dy}')]), 'apple-pay'),
  ('notifications', 'pro',
   ('Сповіщення будь-якого банку', 'На iOS 27 сповіщення банківського застосунку стають чернетками: ШІ читає з них суму, магазин і рахунок. Повні, як і Apple Pay, можуть записуватися самі.', None),
   ('Notifications from any bank', "On iOS 27 your banking app's notifications become drafts: the AI reads the amount, the shop and the account from them. Complete ones can record themselves, as with Apple Pay.", None),
   ('phone', 'drafts'), 'bank-notifications'),
  ('voice', 'free',
   ('Скажи голосом', '«Продукти 640», «таксі 180 моно», «зарплата 40 000»: Dibsly сам розбере суму, категорію й рахунок. Складні фрази з Premium розбирає ШІ. А Siri чи кнопка дії з командою «Записати в Dibsly» запише, не відкриваючи застосунок.', '«+» → Сказати'),
   ('Say it', '“Groceries 640”, “taxi 180 mono”, “salary 40,000”: Dibsly works out the amount, the category and the account. With Premium the AI handles the tricky phrases. And Siri or the Action button with “Record in Dibsly” records without opening the app.', '“+” → Say it'),
   ('phone', 'voice'), None),
  ('receipt', 'free',
   ('Чек і поділ чека', 'Сфотографуй чек, вибери скриншот замовлення чи поділися ним з будь-якого застосунку: Dibsly прочитає позиції й розкладе їх по категоріях. Або поділи чек: відміть своє, а друзям надішли посилання, щоб кожен вибрав свої позиції. 10 чеків на місяць безкоштовно, до 300 з Premium.', '«+» → Чек'),
   ('Receipts and splitting them', 'Snap a receipt, pick a screenshot of an order or share one from any app, and Dibsly reads the items and sorts them into categories. Or split the receipt: tick your part and send friends a link so each picks theirs. 10 receipts a month free, up to 300 with Premium.', '“+” → Receipt'),
   ('phone', 'receipt'), None),
  ('split-categories', 'free',
   ('Розділити рахунок', 'Заплатив 1 000 ₴ у кафе: 600 на їжу, 250 на напої, а 150 віддасть друг. У картці витрати «Додаткові дії» → «Розділити на категорії» чи «Розділити з людиною», і під сумою видно твою частину, категорії окремо й хто скільки тобі винен. В Історії кожна частина стоїть окремим рядком із ÷, а виписка банку все одно впізнає весь платіж. Можна й до збереження, з чернетки Apple Pay чи сповіщення банку.', 'картка витрати → «Додаткові дії» → «Розділити на категорії»'),
   ('Split a bill', "You paid ₴1,000 at a café: 600 for food, 250 for drinks, and a friend pays back 150. In the expense's card, “More actions” → “Split by category” or “Split with a person”, and under the sum you see your part, the categories apart and who owes you what. History shows each part as its own row with ÷, while the bank's statement still recognises the whole payment. Works before saving too, from an Apple Pay or bank notification draft.", "an expense's card → “More actions” → “Split by category”"),
   None, 'entry'),
  ('join-expense', 'free',
   ('Додати до витрати', 'Заплатив за вечерю однією карткою, а чайові іншою: «Додати до витрати» в картці чайових робить їх частиною вечері. В Історії один рядок на всю суму з «· 2 платежі», а в картці витрати під сумою «Оплачено двома платежами» показує, що з якого рахунку.', 'картка операції → «Додаткові дії» → «Додати до витрати»'),
   ("Add to expense", "Paid for dinner with one card and the tip with another: “Add to expense” in the tip's card makes it part of the dinner. History shows one row for the whole sum with “· 2 payments”, and under the sum the expense's card shows “Paid in two payments” with which account paid what.", "an operation's card → “More actions” → “Add to expense”"),
   None, 'entry'),
  ('any-bank', 'free',
   ('Виписка будь-якого банку', 'Виписку Revolut, Wise чи будь-якого іншого банку прочитає ШІ в Dibsly: ти побачиш операції й перекази між своїми рахунками й збережеш після перевірки. 3 виписки всього безкоштовно, до 25 на місяць з Premium.', 'Головна → «+» → «Імпорт операцій»'),
   ('A statement from any bank', 'A statement from Revolut, Wise or any other bank is read by the AI in Dibsly: you see the operations and the transfers between your accounts and save them once checked. 3 statements in all for free, up to 25 a month with Premium.', 'Main → “+” → “Import operations”'),
   ('convo', [('me', 'Виписка Revolut.pdf', 'Revolut statement.pdf'), ('ai', '48 операцій, з них 3 перекази між твоїми рахунками. Додати?', '48 operations, 3 of them transfers between your accounts. Add them?')]), 'statements'),
  ('moving', 'free',
   ('Переїзд з Monefy', 'Експорт Monefy в CSV переноситься з категоріями й рахунками. Перед збереженням Dibsly покаже, що саме додасть.', 'Налаштування → Імпорт та експорт'),
   ('Moving from Monefy', 'A Monefy CSV export comes over with its categories and accounts. Before saving, Dibsly shows exactly what it will add.', 'Settings → Import & export'),
   None, 'moving'),
  ('any-app', 'pro',
   ('Імпорт з будь-якого застосунку', 'CSV чи Excel будь-якого застосунку для грошей: ШІ в Dibsly за зразком рядків розбере, де дата, сума, категорія й рахунок, а кожен рядок Dibsly прочитає на пристрої. Операції лише додаються, нічого не замінюється, і перед збереженням видно, що саме додасться.', 'Налаштування → Імпорт та експорт → «Імпорт операцій»'),
   ('Import from any app', "A CSV or Excel export of any money app: Dibsly's AI works out from a sample of rows where the date, amount, category and account are, and Dibsly reads every row on your device. Operations are only added, nothing is replaced, and before saving you see exactly what comes in.", 'Settings → Import & export → “Import operations”'),
   None, 'moving'),
 ]),
 ('iban', 'Оплата й отримання за IBAN', 'Paying and getting paid by IBAN', [
  ('pay-iban', 'free',
   ('Оплатити за IBAN', 'Встав реквізити, як їх надіслали, вибери скриншот чи наведи камеру. Dibsly знайде IBAN, суму й призначення, перевірить контрольні цифри й скаже, чий це рахунок: ФОП, компанія чи картка людини. Потім відкриє твій банк із заповненим платежем. Кого вже оплачував, лежить у «Збережених оплатах», а змінений рахунок Dibsly помітить до оплати. Реквізити, яких телефон не прочитав сам, читає ШІ: 10 разів на місяць безкоштовно, 300 з Premium.', '«+» → «IBAN» → «Оплатити за IBAN», або «Поділитися» → Dibsly з будь-якого застосунку'),
   ('Pay by IBAN', "Paste the payment details as they came, pick a screenshot or point the camera. Dibsly finds the IBAN, the sum and the purpose, checks the digits and tells you whose account it is: a sole trader, a company or a person's card. Then it opens your bank with the payment filled in. Those you have paid are in Saved payments, and a changed account is flagged before you pay. Details the phone can't read itself go to the AI: 10 times a month free, 300 with Premium.", '“+” → IBAN → Pay by IBAN, or Share → Dibsly from any app'),
   None, None),
  ('receive-iban', 'free',
   ('Отримати оплату', 'Твій IBAN з monobank одним натисканням або вставлений один раз. Dibsly покаже QR-код НБУ: клієнт наводить камеру, і його банк відкривається з твоїми реквізитами. Суму й призначення можна вказати, посилання чи реквізити надіслати повідомленням, а для каси надрукувати картку з QR. Реквізити лежать на сторінці рахунку, для доларів і євро теж.', '«+» → «IBAN» → «Отримати оплату»'),
   ('Get paid', "Your IBAN from monobank in one tap, or pasted once. Dibsly shows the NBU's QR code: your client points the camera, and their bank opens with your details filled in. Add a sum and a purpose if you like, send a link or the details as a message, or print a card with the QR for the counter. Your details live on the account's page, for dollars and euros too.", '“+” → IBAN → Get paid'),
   None, None),
  ('my-qr', 'free',
   ('Мій QR', 'Віджет «Мій QR» тримає твій QR для оплати на екрані «Додому» чи в StandBy: клієнт наводить камеру просто на телефон. А кнопка «Мій QR» у Пункті керування, на екрані блокування чи на кнопці дії відкриває його одним натисканням.', 'Утримуй палець на екрані «Додому» → «Редагувати» → «Додати віджет» → Dibsly'),
   ('My QR', "The My QR widget keeps your payment QR on the Home Screen or in StandBy: your client just points the camera at your phone. And the My QR control in Control Center, on the Lock Screen or on the Action button opens it in one press.", 'Touch and hold the Home Screen → Edit → Add Widget → Dibsly'),
   None, None),
  ('pay-link', 'pro',
   ('Коротке посилання на оплату', 'Увімкни «Зберігати в акаунті», і Dibsly надсилатиме my.dibslyapp.com/pay/… замість довгого посилання банку. У кого є Dibsly, той отримає заповнений платіж у застосунку. У кого немає, побачить сторінку з кнопкою свого банку, QR-кодом і «Скопіювати».', 'Налаштування → Функції → «Оплати за IBAN»'),
   ('A short payment link', "Turn on Keep in my account, and Dibsly sends my.dibslyapp.com/pay/… instead of the bank's long link. Whoever has Dibsly gets the payment filled in the app. Whoever doesn't sees a page with their bank's button, the QR code and Copy.", 'Settings → Features → IBAN payments'),
   None, None),
 ]),
 ('chat', 'Чат з Dibsly', 'Chat with Dibsly', [
  ('ask', 'free',
   ('Питай про свої гроші', '«На що пішло найбільше?», «Скільки я витратив на таксі цього року?», «Як там мої цілі?»: Dibsly рахує на пристрої з твоїх даних і відповідає твоїми цифрами, з картками. Чат відкривається з будь-якої сторінки й знає, звідки ти питаєш. Питай і про сам застосунок: як працюють тренди чи податки з інвестицій, Dibsly пояснить з власного посібника. 20 питань на місяць безкоштовно (про налаштування — без ліміту), 40 на день з Premium.', 'кнопка Dibsly над «+» на Головній, помаранчевий язичок праворуч на інших сторінках'),
   ('Ask about your money', '“What did most of it go on?”, “How much did I spend on taxis this year?”, “How are my goals?”: Dibsly works it out on your device from your data and answers in your own figures, with cards. The chat opens from any page and knows where you ask from. Ask about the app itself too: how trends or investment taxes work, and Dibsly explains from its own guide. 20 questions a month free (about settings: no limit), 40 a day with Premium.', 'the Dibsly button above “+” on Main, the orange tab on the right on other pages'),
   ('phone', 'chat'), 'chat'),
  ('changes', 'free',
   ('Змінює тільки після «Зберегти»', '«Запиши продукти 640», «перенеси поїздки Uber у Таксі», «перейменуй рахунок»: Dibsly покаже картку зі змінами, а запише лише після твого «Зберегти». План, цілі, борги й блоки на Головній він теж міняє. Кожну зміну можна скасувати. Перші 3 зміни безкоштовні, далі з Premium.', None),
   ('Changes only after Save', '“Add a taxi, 180”, “move my Uber rides to Taxi”, “rename the account”: Dibsly shows a card with the change and writes it only after you tap Save. It changes the plan, goals, debts and the blocks on Main too. Every change can be undone. The first 3 changes are free, then with Premium.', None),
   ('convo', [('me', 'Запиши таксі 180', 'Add a taxi, 180'), ('ai', 'Таксі, 180 ₴, Таксі. Зберегти?', 'Taxi, ₴180, Taxi. Save it?')]), None),
  ('chat-import', 'free',
   ('Виписка просто в чат', 'Натисни скріпку й вибери виписку monobank, PrivatBank, UKRSIBBANK чи KredoBank або звіт Interactive Brokers чи Freedom Finance: Dibsly прочитає файл на пристрої, без ШІ, і запропонує імпорт у потрібний рахунок. Виписку іншого банку читає ШІ в Налаштуваннях → Імпорт та експорт.', 'чат → скріпка'),
   ('A statement right in the chat', "Tap the paperclip and pick a monobank, PrivatBank, UKRSIBBANK or KredoBank statement or an Interactive Brokers or Freedom Finance report: Dibsly reads the file on your device, without the AI, and offers to import it into the right account. Another bank's statement is read by the AI in Settings → Import & export.", 'chat → paperclip'),
   None, None),
 ]),
 ('analytics', 'Аналітика', 'Analytics', [
  ('where', 'free',
   ('Куди йдуть гроші', 'Категорії: де найбільше, що вже понад план, а на сторінці категорії минулий період і її останні операції. Потік: витрати по днях і скільки з доходу пішло. Тренди: місяці поруч, суму місяця видно по натисканню. Капітал: накопичення, інвестиції й те, що тобі винні. Дохід і витрати рахуються з усіх рахунків, а перекази між своїми не рахуються.', 'вкладка Аналітика'),
   ('Where the money goes', "Categories: where most of it goes, what is over plan, and on a category's page the period before and its latest operations. Cash flow: spending day by day and how much of the income went. Trends: the months side by side, a month's sum on a tap. Capital: savings, investments and what you are owed. Income and spending count every account, and moves between your own accounts don't count.", 'the Analytics tab'),
   ('slides', [('an-1', '16.2,22.4'), ('an-2', '38.6,22.4'), ('an-3', '61.2,22.4'), ('an-4', '83.6,22.4')]), None),
  ('filters', 'free',
   ('Нові фільтри', 'Період вибираєш зі списку, де видно, скільки витрачено за кожен місяць, тиждень чи день, а старші роки гортаєш перемикачем. Рахунки й категорії можна відмітити кілька одразу. Фільтри однакові в Історії, Аналітиці й на сторінці рахунку: спершу період, далі решта.', 'Історія чи Аналітика → період угорі'),
   ('New filters', 'You pick the period from a list that shows what was spent in each month, week or day, and switch to older years at the top. Tick several accounts and categories at once. The filters are the same in History, Analytics and on an account\'s page: the period first, then the rest.', 'History or Analytics → the period at the top'),
   None, None),
  ('brands', 'free',
   ('Бренди', 'Понад 400 брендів з логотипами: Сільпо, ОККО, Uklon чи Ryanair Dibsly впізнає сам. Вибери категорію для бренду, і всі його покупки підуть туди.', None),
   ('Brands', 'Over 400 brands with their logos: Dibsly recognises Silpo, OKKO, Uklon or Ryanair by itself. Pick a category for a brand and all its purchases go there.', None),
   ('phone', 'brands'), 'brands'),
  ('ai-categories', 'pro',
   ('Категорії одним натисканням із ШІ', 'Операції, яких Dibsly не впізнав сам, як-от «BEERLANDER» чи «magazin 1124», розкладає ШІ: натисни «Розібрати», і те, у чому він упевнений, одразу ляже в категорію, а решту він запропонує тобі. Імена людей і перекази до ШІ не йдуть.', 'Головна → Активність → «Перевірити»'),
   ('Categories in one tap with AI', "Operations Dibsly couldn't place itself, like “BEERLANDER” or “magazin 1124”, are sorted by the AI: tap Sort merchants, and what it is sure about goes straight into a category, while the rest it suggests to you. People's names and transfers never go to the AI.", 'Main → Activity → To review'),
   None, None),
 ]),
 ('plan', 'План, календар і цілі', 'Plan, calendar and goals', [
  ('monthly-plan', 'free',
   ('План місяця', 'Ліміти на категорії й скільки ще можна витратити до кінця місяця. Dibsly підсвітить категорії понад план і ті, що в зоні ризику, а платежі з календаря підкажуть ліміт: «За календарем …» під категорією.', 'Налаштування → Функції → План, потім Головна → План'),
   ('Monthly plan', "Limits per category and how much is left to spend this month. Dibsly highlights the categories over plan and those at risk, and the calendar's payments suggest a limit: “By the calendar …” under a category.", 'Settings → Features → Plan, then Main → Plan'),
   ('crop', 'plan'), None),
  ('calendar', 'free',
   ('Календар платежів', 'Оренда, підписки, кредити й зарплата в календарі: на кожному дні логотипи того, що треба сплатити, а місяць показує, скільки піде й прийде. Dibsly скаже, скільки має бути на кожному рахунку до дня списання. Списання з monobank чи виписки саме закриває свій платіж; якщо це не те — «Скасувати».', 'Головна → Календар'),
   ('Payment calendar', 'Rent, subscriptions, loans and salary on a calendar: each day shows the logos of what is due, and the month says what goes out and what comes in. Dibsly tells you how much each account needs before the day it is charged. A charge from monobank or a statement marks its payment paid by itself; not that one? Undo.', 'Main → Calendar'),
   ('crop', 'calendar'), None),
  ('regular-payments', 'pro',
   ('Підписки знаходжу сам', 'Підписки, зв’язок, інтернет чи оренду Dibsly бачить у твоїх операціях, сам додає в Календар і нагадує за день. Не те? «Прибрати» в повідомленні, і цей платіж він більше не додасть. А картка «Регулярні платежі на місяць» показує, скільки вони коштують разом за місяць і за рік.', 'Головна → Календар'),
   ('I find your subscriptions', 'Dibsly spots subscriptions, phone, internet or rent in your operations, adds them to the Calendar and reminds you a day before. Not a regular one? Remove it right in the message, and Dibsly won’t add it again. The “Regular payments a month” card shows what they cost together, a month and a year.', 'Main → Calendar'),
   None, 'calendar'),
  ('goals', 'free',
   ('Цілі', 'Авто, квартира чи подушка. На ціль можна відкласти частину будь-якого рахунку, навіть основної картки, і гроші нікуди не переказуються: «Відкласти» й «Забрати». «Під рукою» скаже, скільки з нього на цілі, а Dibsly покаже, в якому місяці ти дійдеш до цілі в такому темпі. Розмір подушки він підкаже з твоїх витрат: на 1, 3 чи 6 місяців.', 'Головна → Цілі'),
   ('Goals', 'A car, a flat or a safety cushion. Set aside part of any account for a goal, your main card too, and no money moves: Set aside and Take back. On hand tells you how much of it is for goals, and Dibsly shows the month you reach the goal at your pace. It suggests a cushion from your spending: 1, 3 or 6 months.', 'Main → Goals'),
   ('crop', 'goals'), None),
 ]),
 ('money', 'Борги, кредити й ФОП', 'Debts, credits and FOP', [
  ('debts', 'free',
   ('Борги', 'Хто винен тобі і кому ти: позики, поділ витрати й чека, повернення покупки, термін у календарі. «Повернули» відкривається з усім боргом, а за частину впиши менше. Не повернуть? «Гроші не прийшли — пробачити борг» там же. «Повідомити про борг» надсилає посилання: друг приймає борг у своєму Dibsly, а «Нагадати» шле йому сповіщення. Позика й повернення не витрата й не дохід, а переказ між тобою й людиною, тож місяць лишається чесним.', 'Налаштування → Функції → «Борги», потім Головна → «Борги»'),
   ('Debts', 'Who owes you and whom you owe: loans, split expenses and receipts, returned purchases, a due date in the calendar. Paid back opens with the whole debt typed in; type less for a part. Not coming back? “Money didn\'t come: let the debt go” is right there. Share the debt sends a link: your friend accepts it in their Dibsly, and Remind sends them a notification. A loan or a payback is neither spending nor income but a transfer between you and the person, so your month stays honest.', 'Settings → Features → Debts, then Main → Debts'),
   ('frame', 'f-debt'), 'debts'),
  ('credits', 'free',
   ('Кредити', 'Кредит, іпотека, покупка частинами й мікрозайм: скільки лишилося, наступний платіж у календарі з нагадуванням, переплата і скільки заощадить дострокове погашення: «Сплатити платіж» і «Сплатити достроково» на сторінці кредиту. Ліміт кредитки окремо від своїх грошей: «Під рукою» показує лише твої. А кредитка показує, до якого числа погасити без відсотків, обов\'язковий платіж і відсотки за тарифом твого банку: у календарі, на Головній і у віджеті.', 'Налаштування → Функції → «Кредити», потім Головна → «Кредити»'),
   ('Credits', "Loans, a mortgage, purchases in instalments and microloans: what is left, the next payment in the calendar with a reminder, the overpayment and what an early repayment saves: Make the payment and Pay early on the credit's page. A credit card's limit stays apart from your own money: “On hand” shows only yours. And a credit card shows the day to pay it back without interest, the minimum payment and the interest by your bank's tariff: in the calendar, on Main and in the widget.", 'Settings → Features → Credits, then Main → Credits'),
   ('frame', 'f-credits'), 'credits'),
  ('fop', 'free',
   ('ФОП', 'Усі групи: 1 і 2 з податком щомісяця, 3 на 5 % чи на 3 % з ПДВ. Кожен дохід за курсом НБУ на день зарахування, єдиний податок, військовий збір і ЄСВ, скільки до сплати й до коли, місяці без податку й 15 % з перевищення ліміту, строки в календарі з нагадуваннями й реквізити податкової, щоб скопіювати одним натисканням. І виплата від замовника: години, ставка й свої умови. Виписки ФОП з PrivatBank і UKRSIBBANK Dibsly читає сам, а рахунок ФОП у monobank підтягує разом із картками.', 'Налаштування → Функції → ФОП'),
   ('FOP', "Every group: the 1st and 2nd with a monthly tax, the 3rd at 5% or at 3% with VAT. Every income at the NBU rate of the day it arrived, the single tax, the military levy and ESV, what is due and by when, months without the tax and 15% on the excess over the limit, the deadlines in the calendar with reminders and the tax service's payment details to copy in one tap. And your client's payout: hours, rate and your own conditions. Dibsly reads PrivatBank and UKRSIBBANK FOP statements itself and brings your monobank FOP account in with your cards.", 'Settings → Features → FOP'),
   ('frame', 'c-fop'), 'fop'),
 ]),
 ('investments', 'Інвестиції', 'Investments', [
  ('portfolio', 'free',
   ('Портфель і дивіденди', 'Interactive Brokers і Freedom Finance підключаються раз, і угоди приходять самі, а можна й звітом брокера. Відсоток прибутку рахується від грошей, які ти вклав, тож поповнення не виглядає прибутком: натисни на нього, і побачиш, з чого він. Кожен актив показує, скільки його в тебе і ціну зараз, плитка «Рахунки» — кеш і папери кожного брокера, а дивіденди йдуть разом з утриманим податком.', 'Налаштування → Функції → Інвестиції, потім Головна → «Інвестиції»'),
   ('Portfolio and dividends', "Connect Interactive Brokers or Freedom Finance once and trades come by themselves, or add a broker's report. The profit's % counts from the money you put in, so a deposit never looks like profit: tap it to see what it is made of. Each asset shows how many you hold and its price now, the Accounts tile shows each broker's cash and securities, and dividends come with the tax withheld.", 'Settings → Features → Investments, then Main → Investments'),
   ('slides', [('inv-1', '16.6,44.5'), ('inv-2', '33.1,44.5'), ('inv-3', '66.2,44.5'), ('inv-4', '82.8,44.5')]), 'investments'),
  ('brokers-auto', 'free',
   ('Брокери автоматично', 'Interactive Brokers за токеном Flex чи Freedom24 за публічним ключем API, який лише відкриває звіт і не може торгувати. Підключи раз, і угоди, дивіденди з утриманим податком, комісії, поповнення й обміни валют підтягуються самі щодня, коли відкриваєш Інвестиції, кожна валюта на свій рахунок. Interactive Brokers під час підключення завантажить і всю історію. Ключ лишається в Keychain твого пристрою.', 'Налаштування → Автоматизація → Брокери'),
   ('Brokers, automatically', "Interactive Brokers with its Flex token, or Freedom24 with its public API key, which only opens the report and cannot trade. Connect once, and trades, dividends with the tax withheld, commissions, deposits and currency exchanges come in by themselves every day when you open Investments, each currency into its own account. Interactive Brokers loads the whole history while connecting. The key stays in your device's Keychain.", 'Settings → Automation → Brokers'),
   None, 'ibkr-auto'),
  ('investment-taxes', 'free',
   ('Податки з інвестицій', 'Дивіденди й продажі в іноземних брокерів у гривнях за курсом НБУ кожного дня: скільки ПДФО й військового збору сплатити, які рядки писати в декларацію, і нагадування до 1 травня й 1 серпня. В Інвестиціях — «Після податків, якщо продати сьогодні», а податки, утримані брокером, зібрані в категорії «Податки з інвестицій».', 'Інвестиції → плитка податків за рік'),
   ('Investment taxes', 'Dividends and sales at foreign brokers in hryvnias at the NBU rate of each day: how much Ukrainian PIT and military levy to pay, which declaration lines they go to, and reminders before 1 May and 1 August. On Investments, “After taxes, if sold today”, and the taxes a broker withheld are gathered in the “Investment taxes” category.', "Investments → the year's taxes tile"),
   None, 'investment-taxes'),
 ]),
 ('everywhere', 'Скрізь', 'Everywhere', [
  ('ipad', 'free',
   ('iPad', 'Той самий Dibsly на великому екрані: розділи Головної в бічній панелі, Головна у дві колонки, а внизу рядок для «таксі 180» чи питання до Dibsly. З клавіатурою: ⌘N для витрати, ⇧⌘N для доходу, ⌘F для пошуку, ⌘1–3 для розділів. Застосунок один: Premium з iPhone працює й на iPad, а із синхронізацією й дані ті самі. Запис з Apple Pay і сповіщень банків лишається на iPhone.', None),
   ('iPad', "The same Dibsly on a big screen: Main's pages in a sidebar, Main in two columns, and a bar at the bottom for «taxi 180» or a question to Dibsly. With a keyboard: ⌘N an expense, ⇧⌘N an income, ⌘F search, ⌘1–3 the pages. It's one app: Premium from the iPhone works on the iPad too, and with sync the data is the same. Recording from Apple Pay and bank notifications stays on the iPhone.", None),
   ('tablet', 'ipad-main'), None),
  ('mac', 'pro',
   ('Mac', 'Твої гроші на великому екрані: бічна панель, як на сайті, Головна, Історія з пошуком, Аналітика з Потоком, Трендами й Капіталом, план, календар, цілі, інвестиції, борги, кредити й ФОП, а форми відкриваються панеллю праворуч. Перетягни PDF, Excel чи CSV банку на вікно, і Dibsly його прочитає. Входиш акаунтом Dibsly: дані ті самі, що на iPhone, і зміни одразу там. Mac — з Premium.', None),
   ('Mac', "Your money on a big screen: a sidebar as on the website, Main, History with search, Analytics with Flow, Trends and Capital, the plan, the calendar, goals, investments, debts, credits and FOP, with forms opening as a panel on the right. Drop a bank's PDF, Excel or CSV onto the window and Dibsly reads it. Sign in with your Dibsly account: the data is the iPhone's, and changes reach it at once. The Mac comes with Premium.", None),
   ('macwin', 'mac-main'), None),
  ('widgets', 'free',
   ('Віджети', '«Під рукою» — сума, курси, доступний кредит, рахунки й плитки, як на Головній. «Наступний платіж» — найближче з календаря. «Запиши» — витрата, голос чи чек одним натисканням, а «+» є навіть на екрані блокування. «Мій QR» — твій QR для оплати. «Сховати суми» ховає суми й у віджетах, а дані віджетів лишаються на пристрої.', 'Утримуй палець на екрані «Додому» → «Редагувати» → «Додати віджет» → Dibsly'),
   ('Widgets', "On hand — the total, the rates, the credit available, your accounts and the tiles, as on Main. Next payment — the nearest from the calendar. Quick entry — an expense, voice or a receipt in one tap, and a “+” even on the Lock Screen. My QR — your QR for getting paid. Hide amounts hides them in the widgets too, and the widgets' data stays on your device.", 'Touch and hold the Home Screen → Edit → Add Widget → Dibsly'),
   None, 'widgets'),
  ('website', 'pro',
   ('Сайт my.dibslyapp.com', "Ті самі дані на великому екрані: Головна, історія з пошуком, чернетками й розділенням на категорії, аналітика, план, календар, цілі, портфель і податки з інвестицій, борги, кредити й ФОП, курси банків, «Розподіл» спільних витрат, «Звірити залишок», усі бренди з логотипами і чат з Dibsly. Зміни одразу з'являються в застосунку.", None),
   ('my.dibslyapp.com', 'The same data on a big screen: Main, history with search, drafts and splitting by category, analytics, the plan, the calendar, goals, the portfolio and investment taxes, debts, credits and FOP, the banks\' rates, splitting shared expenses, Match the bank, every brand with its logo and the chat with Dibsly. Changes show up in the app at once.', None),
   ('browser', None), 'website'),
  ('assistants', 'pro',
   ('Dibsly у твоєму ChatGPT чи Claude', 'Підключи Dibsly як конектор: питай про гроші, свій місяць і податки з інвестицій, імпортуй виписки, став цілі й відкладай на них, діли витрати, записуй борги й бери посилання на оплату просто у своєму асистенті. Записує тільки після твого «так», а кожну зміну видно в журналі, звідки її можна скасувати.', None),
   ('Dibsly in your ChatGPT or Claude', 'Connect Dibsly as a connector: ask about your money, your month and investment taxes, import statements, set goals and put money aside for them, split expenses, record debts and get payment links right in your assistant. Nothing is written until you say yes, and every change is in a journal where it can be undone.', None),
   ('convo', [('me', 'Постав ціль: відпустка, 2 000 $ до липня.', 'Set a goal: a holiday, $2,000 by July.'), ('ai', 'Готово, ціль «Відпустка». Відкладай 250 $ на місяць, і встигнеш.', 'Done, the goal “Holiday”. Put aside $250 a month and you will make it.')]), 'assistants'),
  ('sync', 'pro',
   ('Синхронізація', "Акаунт безкоштовний і не обов'язковий: увійди через Apple, Google чи пошту, а та сама адреса веде в той самий акаунт. З Premium дані однакові на всіх твоїх iPhone, iPad, Mac і на сайті.", 'аватарка на Головній'),
   ('Sync', 'An account is free and optional: sign in with Apple, Google or e-mail, and the same address leads to the same account. With Premium your data is the same on all your iPhones, iPads, your Mac and on the website.', 'the avatar on Main'),
   None, 'account'),
  ('family', 'pro',
   ('Premium для сім’ї', 'Ти платиш, а ще четверо людей користуються всім, що є в Premium. Запрошення надсилаєш посиланням. У кожного свій Dibsly і свій акаунт: чужих покупок ніхто не бачить, а спільним стає лише той рахунок, яким хтось поділиться. $59.99 на рік або $5.99 на місяць за всіх.', 'Налаштування → Dibsly Premium → «Для сім’ї»'),
   ('Premium for the family', 'You pay, and four more people use everything in Premium. You send the invitation as a link. Everyone has their own Dibsly and account: nobody sees anyone else’s purchases, and only an account someone shares becomes shared. $59.99 a year or $5.99 a month for everyone.', 'Settings → Dibsly Premium → For family'),
   None, 'premium'),
  ('backups', 'free',
   ('Резервні копії', 'Зашифровані копії в твоєму iCloud Drive чи Google Drive. Новий iPhone, iPad чи перевстановлення: відновиш усе з копії.', 'Налаштування → Резервні копії та відновлення'),
   ('Backups', 'Encrypted backups in your iCloud Drive or Google Drive. A new iPhone or iPad, or a reinstall: restore everything from a backup.', 'Settings → Backup & recovery'),
   None, 'backup'),
  ('app-icon', 'free',
   ('Іконка на вибір', 'Темна, світла або як у системі: світла на світлому екрані «Додому», темна — на темному.', 'Налаштування → Параметри → «Іконка застосунку»'),
   ('Pick your icon', 'Dark, light or matching the system: light on a light Home Screen, dark on a dark one.', 'Settings → Preferences → App icon'),
   None, 'app-icon'),
  ('report', 'free',
   ('Повідомити про проблему', 'Щось не працює чи чогось бракує? Напиши просто в застосунку, додай до 5 скриншотів, і відповідь прийде на пошту. Перед надсиланням видно, які технічні дані підуть разом із листом: сум, назв і банків серед них немає.', 'Налаштування → «Повідомити про проблему»'),
   ('Report a problem', 'Something doesn’t work or is missing? Write right in the app, add up to 5 screenshots, and the answer comes by e-mail. Before sending you see which technical details go along: no sums, names or banks among them.', 'Settings → Report a problem'),
   None, 'report'),
 ]),
 ('personas', 'Мої Дібслі', 'My Dibsly', [
  ('my-dibsly', 'free',
   ('67 Дібслі, яких треба відкрити', 'Анімовані Дібслі відкриваються за налаштування й добрі звички, а ще є меми, секрети й свята. Будь-який стає твоїм аватаром, новий прилітає з конфеті, а картинкою можна поділитися в Stories.', 'аватарка на Головній → «Мої Дібслі»'),
   ('67 Dibsly to open', 'Animated Dibsly open as you set things up and keep good habits, and there are memes, secrets and holidays too. Any one becomes your avatar, a new one arrives with confetti, and its picture can be shared to Stories.', 'the avatar on Main → “My Dibsly”'),
   None, 'personas'),
 ]),
]
# The ideas behind the features (owner, 2026-10-21: «не только що вміє, а еще и функционал, типо зачем нам нужны
# карманы»), checked against the app's code: section id, titles, intros, then
# idea: id, uk (h3, text, where), en (h3, text, where), example (static or live, ideas.js), visual, the feature it links to
IDEAS = ("ideas", "Як Dibsly думає про гроші", "How Dibsly thinks about money",
 "Головне правило Dibsly: не змішувати гроші, якими ти живеш щодня, з тим, що відкладаєш чи інвестуєш. На повсякденному "
 "балансі видно, як рухаються твої гроші, а заощадження й інвестиції лежать окремо: це не ті гроші, які треба щодня "
 "смикати. З цього правила виростає решта.",
 "Dibsly's main rule: don't mix the money you live on every day with what you put aside or invest. The everyday "
 "balance shows how your money moves, while savings and investments sit apart: that's not money you need to keep "
 "poking at. Everything else grows from this rule.", [
  ("idea-pockets",
   ("Навіщо чотири кармани", "Кожен рахунок лежить в одному кармані. «Під рукою»: картки й готівка на щодень. «Заощадження»: те, що відкладаєш. «Інвестиції»: брокерські рахунки. «ФОП»: рахунок, куди платять клієнти, — з'являється, коли ввімкнеш ФОП. Велика цифра на Головній — це тільки «Під рукою», а доходи й витрати місяця рахуються з «Під рукою» і «ФОП»: оплата від клієнта теж твій дохід. Тож відкладені 50 000 ₴ не підморгують тобі в п'ятницю ввечері, а місяць показує, як ти справді живеш.", "Налаштування → Рахунки → рахунок"),
   ("Why four pockets", "Every account sits in one pocket. On hand: cards and cash for every day. Savings: what you put aside. Investments: broker accounts. FOP: the account clients pay into, there once you turn FOP on. The big number on Main is On hand only, while the month's income and spending come from On hand and FOP: a client's payment is your income too. So the ₴50,000 you put aside doesn't wink at you on a Friday night, and the month shows how you really live.", "Settings → Accounts → an account"),
   ("pockets", [("Під рукою", "On hand", "18 400 ₴", "₴18,400", "на Головній", "on Main", True),
                ("Заощадження", "Savings", "50 000 ₴", "₴50,000", "окремо", "apart", False),
                ("Інвестиції", "Investments", "3 200 $", "$3,200", "окремо", "apart", False),
                ("ФОП", "FOP", "25 000 ₴", "₴25,000", "окремо", "apart", False)]), ("phone", "accounts"), "all-accounts"),
  ("idea-income",
   ("Що таке дохід і витрата", "Дохід і витрата: гроші, що прийшли ззовні чи пішли назовні. Зарплата, оплата клієнта на рахунок ФОП, подарунок, таксі, оренда. Переказ між своїми рахунками й обмін валют нічого не змінюють: гроші переклалися з кишені в кишеню, і Dibsly сам впізнає такі перекази у виписках. Тому переказ з рахунку ФОП на свою картку доходом удруге не стане: дохід записався, коли заплатив клієнт. Переказ у «Заощадження» теж не витрата: ти ці гроші не витратив, а відклав. Купівля й продаж акцій живуть в Інвестиціях, а дивіденди там рахуються доходом, податок і комісія брокера витратою.", None),
   ("What counts as income and spending", "Income and spending are money that came in from outside or went out. Salary, a client's payment to your FOP account, a gift, a taxi, rent. A transfer between your own accounts or a currency exchange changes nothing: the money moved from one pocket to another, and Dibsly spots such transfers in statements by itself. So moving money from the FOP account to your card isn't income a second time: it became income when the client paid. A transfer to Savings isn't spending either: you didn't spend that money, you put it aside. Buying and selling shares live in Investments, where dividends count as income and the tax and the broker's fee as spending.", None),
   ("live-ledger", ({"hand": 18400, "income": 0, "spending": 0, "savings": 50000}, [
               ("Зарплата", "Salary", "+40 000 ₴", "+₴40,000", "дохід", "income", "in", {"hand": 40000, "income": 40000}),
               ("Клієнт → рахунок ФОП", "Client → FOP account", "+30 000 ₴", "+₴30,000", "дохід", "income", "in", {"income": 30000}),
               ("ФОП → monobank", "FOP → monobank", "20 000 ₴", "₴20,000", "не дохід", "not income", "same", {"hand": 20000}),
               ("Таксі", "Taxi", "−180 ₴", "−₴180", "витрата", "spending", "out", {"hand": -180, "spending": 180}),
               ("monobank → PrivatBank", "monobank → PrivatBank", "5 000 ₴", "₴5,000", "не рахується", "not counted", "same", {}),
               ("У «Заощадження»", "To Savings", "10 000 ₴", "₴10,000", "не витрата", "not spending", "same", {"hand": -10000, "savings": 10000}),
               ("Купівля акцій", "Buying shares", "500 $", "$500", "в Інвестиціях", "in Investments", "same", {})])), None, None),
  ("idea-balance",
   ("Рахунок на щодень, але не в загальній цифрі", "Буває рахунок, яким ти користуєшся, але не хочеш бачити в загальній цифрі: рахунок ФОП, куди платять клієнти, якщо ФОП у Dibsly не вмикаєш, чи доларовий рахунок. Залиш його в «Під рукою» й вимкни «Враховувати в балансі». Його баланс зникне з великої цифри, а гроші, що приходять на нього, все одно будуть доходом місяця. Переказ з нього на твою картку чи продаж валюти доходом вдруге не стануть: це ті самі гроші.", "Налаштування → Рахунки → рахунок → «Враховувати в балансі»"),
   ("An everyday account outside the big number", "Some accounts you use but don't want in the total: a sole-trader account clients pay into, if you don't turn on FOP in Dibsly, or a dollar account. Keep it in On hand and switch off “Count in balance”. Its balance leaves the big number, while money arriving on it is still the month's income. Moving it to your card or selling the currency won't count as income a second time: it's the same money.", "Settings → Accounts → an account → “Count in balance”"),
   ("live-switch", ({"hand": 18400, "income": 65000}, 25000, "Рахунок ФОП", "Sole-trader account")), ("phone", "accountEditor"), None),
  ("idea-salary-month",
   ("Місяць від зарплати до зарплати", "Якщо зарплата щоразу приходить в інший день, місяць з 1-го числа плутає: частина витрат до зарплати потрапляє не туди. Вибери «Із зарплати», і місяць триватиме від однієї зарплати до наступної. Затрималася зарплата: місяць просто йде далі, поки вона не прийде. Головна, Історія, Аналітика й план рахують однаково.", "Налаштування → Параметри → «Початок місяця»"),
   ("A month from payday to payday", "If your salary comes on a different day each time, a month from the 1st gets it wrong: part of the spending before payday lands in the wrong month. Choose “With the salary” and a month runs from one salary to the next. Salary late? The month just goes on until it comes. Main, History, Analytics and the plan all count the same way.", "Settings → Preferences → “Month starts on”"),
   None, ("phone", "salary"), None),
  ("idea-plan",
   ("План з того, що прийшло", "План починається з «Коштів на місяць»: скільки грошей у тебе на цей місяць, те, що під рукою, і зарплата, що прийшла (разом із виплатою ФОП собі на картку). З них ти відкладаєш план заощаджень та інвестицій, а решту розкладаєш лімітами по категоріях. Так видно, скільки ще можна витратити до кінця місяця, а не тільки скільки вже пішло. План вмикається тут: Налаштування → Функції.", "Головна → План"),
   ("A plan from what came in", "A plan starts with “Monthly funds”: the money you have for this month, what's on hand and the salary that came (with the FOP pay you moved to your card). From it you set aside the savings and investment plan and spread the rest as limits across categories. So you see how much you can still spend this month, not only how much has gone. The plan is switched on here: Settings → Features.", "Main → Plan"),
   ("rows", [("Гроші на місяць", "Money for the month", "52 000 ₴", "₴52,000", ""),
             ("На витрати (ліміти)", "For spending (limits)", "−30 000 ₴", "−₴30,000", ""),
             ("Заощадження", "Savings", "−10 000 ₴", "−₴10,000", ""),
             ("Інвестиції", "Investments", "−5 000 ₴", "−₴5,000", ""),
             ("Ще вільно", "Still free", "7 000 ₴", "₴7,000", "total")]), None, "monthly-plan"),
  ("idea-drafts",
   ("Чому чернетки, а не все само", "Покупки з Apple Pay, сповіщення банків і чеки Dibsly ловить сам, але те, що потребує твого погляду, не записує одразу: воно чекає в «Активності», і баланс зміниться тільки після твого «Записати». Так нічого не потрапляє в облік за твоєю спиною, а дивну суму чи не ту категорію видно до того, як вони зіпсують місяць. А покупку, де рахунок і категорія вже відомі, Dibsly може записати й сам: з «Записувати одразу» (у нових користувачів воно вже ввімкнене) він скаже «Записав ✅».", "Головна → Активність"),
   ("Why drafts and not all by itself", "Dibsly catches Apple Pay purchases, bank notifications and receipts by itself, but what needs your look isn't recorded at once: it waits in Activity, and the balance changes only after you tap Record. So nothing gets into your books behind your back, and an odd amount or the wrong category shows before it spoils the month. And a purchase whose account and category are already known Dibsly can record by itself: with “Record at once” (already on for new users) it says “Saved ✅”.", "Main → Activity"),
   ("steps", [("Apple Pay · Сільпо · 412 ₴", "Apple Pay · Silpo · ₴412"),
              ("Чернетка в «Активності»: Продукти?", "A draft in Activity: Groceries?"),
              ("«Записати»: баланс −412 ₴", "Record: balance −₴412")]), None, "apple-pay"),
  ("idea-brands",
   ("Бренд один раз, категорія назавжди", "Dibsly знає понад 400 брендів з логотипами. Вибери категорію для бренду один раз, і всі його покупки підуть туди. Купуєш у бренду різне, як-от в Епіцентрі то для дому, то подарунки? Просто зміни категорію в операції: Dibsly це запам'ятає й наступного разу запропонує обидві. А категорію, яку не хочеш бачити в аналітиці, можна приховати: вона зникне з підсумків Аналітики й Головної, а в Історії та плані лишиться.", "Налаштування → Бренди"),
   ("A brand once, its category for good", "Dibsly knows over 400 brands with their logos. Pick a category for a brand once and all its purchases go there. Buy different things from one brand, like Epicentr for the home one day and a gift the next? Just change the category on the operation: Dibsly remembers and next time offers both. And a category you don't want in your analytics can be hidden: it leaves the totals on Analytics and Main, and stays in History and the plan.", "Settings → Brands"),
   ("rows", [("Сільпо → Продукти", "Silpo → Groceries", "23 покупки", "23 purchases", ""),
             ("Uklon → Таксі", "Uklon → Taxi", "14 поїздок", "14 rides", ""),
             ("ОККО → Авто", "OKKO → Car", "6 заправок", "6 fill-ups", ""),
             ("Епіцентр → Дім або Подарунки", "Epicentr → Home or Gifts", "обидві", "both", "")]), None, "brands"),
  ("idea-goals",
   ("Ціль не забирає гроші з рахунку", "Ціль нічого не переказує: ти відкладаєш на неї частину будь-якого рахунку, заощаджень, інвестицій чи навіть основної картки. Гроші лежать де лежали, а «Під рукою» каже, скільки з них уже на цілі. Відклав забагато? «Забрати» поверне їх. Кілька цілей наповнюються по черзі: спершу «Запас», як-от подушка, далі в твоєму порядку. А Dibsly каже, в якому місяці дійдеш до кожної в такому темпі.", "Головна → Цілі"),
   ("A goal doesn't take money off your account", "A goal moves nothing: you set aside part of any account for it, savings, investments or even your main card. The money stays where it is, and On hand tells you how much of it is already for goals. Set aside too much? Take back returns it. Several goals fill in turn: a Reserve such as a cushion first, then in your order. And Dibsly tells you the month you reach each one at your pace.", "Main → Goals"),
   None, ("phone", "goals-full"), "goals"),
  ("idea-growth",
   ("Поповнення не прибуток", "Закинув 1 000 $ на брокерський рахунок, і портфель виріс на 1 000 $, але ти не заробив ані цента. Тому Dibsly рахує прибуток від грошей, які ти вклав: відсоток показує, скільки заробили самі гроші, а натиснувши на нього, побачиш, з чого він складається: ціна, дивіденди з утриманим податком і комісії.", "Головна → «Інвестиції»"),
   ("A deposit isn't profit", "You put $1,000 into your broker account and the portfolio grew by $1,000, but you didn't earn a cent. So Dibsly counts profit from the money you put in: the % shows what the money earned by itself, and a tap on it shows what that is made of: the price, dividends with the tax withheld, and fees.", "Main → Investments"),
   ("live-growth", {"deposits": 10000, "value": 11200}), None, "portfolio"),
  ("idea-shared",
   ("Спільний рахунок на двох", "Спільним стає окремий рахунок, а не весь Dibsly: його бачите обоє, видно, хто скільки вніс і хто що витратив, а коли інший щось додає, приходить сповіщення. Твої особисті рахунки лишаються тільки твоїми. Вистачить Premium в одного з вас.", "аватарка на Головній → Спільний доступ"),
   ("A shared account for two", "You share one account, not your whole Dibsly: you both see it, who put in what and who spent what, and a notification comes when the other adds something. Your personal accounts stay yours alone. One Premium is enough for both of you.", "the avatar on Main → Sharing"),
   None, ("phone", "shared"), "shared"),
  ("idea-save",
   ("Нічого без твого «так»", "Чат з Dibsly, твій Claude чи ChatGPT спершу показують, що саме зміниться, і записують тільки після «Зберегти» чи твого «так». У чаті Dibsly зміну скасовує кнопка під карткою. Операції, виписки, угоди, категорії, рахунки, бренди, план місяця, платежі календаря, цілі, борги, кредити й ФОП, змінені через Claude, ChatGPT чи чат на сайті, лежать на сайті в «Історія → Журнал ШІ», звідки їх можна скасувати.", None),
   ("Nothing without your yes", "The chat with Dibsly, your Claude or ChatGPT first show exactly what will change and write it only after Save or your yes. In the Dibsly chat a button under the card undoes the change. Operations, statements, trades, categories, accounts, brands, the month's plan, calendar payments, goals, debts, credits and FOP changed through Claude, ChatGPT or the website's chat are kept on the website in History → AI journal, where they can be undone.", None),
   None, ("convo", [("me", "Перенеси поїздки Uber у Таксі", "Move my Uber rides to Taxi"),
                    ("ai", "12 операцій з «Транспорт» у «Таксі». Зберегти?", "12 operations from Transport to Taxi. Save?"),
                    ("me", "Зберегти", "Save"),
                    ("ai", "Готово. Передумаєш: «Відмінити» під карткою.", "Done. Changed your mind? Undo is under the card.")]), "changes"),
])

# «Що далі» (owner, 2026-10-21): the public roadmap without dates; ids are the server's ROADMAP_ITEMS
# (`Server/sync/src/siteFeedback.ts` in dibsly-ios). Column (uk, en), then items: id, uk title, en title, uk text, en text.
ROADMAP = [
 (('Потім', 'Later'), [
  ('shared-plans', 'Спільні плани на двох', 'Shared plans for two', '', ''),
  ('ovdp', 'ОВДП в Інвестиціях', 'Ukrainian government bonds (OVDP) in Investments', '', ''),
  ('android', 'Android', 'Android', '', ''),
 ]),
 (('Думаємо', 'Thinking about'), [
  ('more-banks', 'Більше банків напряму', 'More banks connected directly', '', ''),
 ]),
]

PRIVACY = ('privacy', 'Приватність', 'Privacy', [
  (('Без паролів від банку', 'Dibsly не просить пароль і не може переказати гроші. monobank дає Dibsly лише читати операції, і це ти підтверджуєш у застосунку mono. Брокерам Dibsly дає лише ключ для звітів: торгувати чи виводити гроші ним не можна.'),
   ('No bank passwords', "Dibsly never asks for a password and cannot move money. monobank lets Dibsly only read your transactions, and you confirm that in the mono app. Brokers get only a key for reports: it can't trade or withdraw money.")),
  (('ШІ тільки з дозволом', 'Перед першим використанням Dibsly покаже, що саме надсилає ШІ й кому. Без дозволу все інше працює, а змінити рішення можна в Налаштуваннях.'),
   ('AI only with your permission', 'Before first use Dibsly shows what it sends to the AI and to whom. Without permission everything else works, and you can change your mind in Settings.')),
  (('Без реклами', 'Без реклами й рекламних трекерів. Без акаунта всі дані лежать лише на твоєму пристрої і в твоїх копіях.'),
   ('No ads', 'No ads and no ad trackers. Without an account all your data stays on your device and in your own backups.')),
  (('Face ID на вході', 'Увімкни «Блокування застосунку», і Dibsly відкриватиметься лише після Face ID, Touch ID чи коду пристрою. А «Приховувати суми» сховає цифри, коли хтось поруч дивиться в екран. Де: Налаштування → Параметри.'),
   ('Face ID to open', 'Turn on App Lock and Dibsly opens only after Face ID, Touch ID or your device passcode. And Hide amounts hides the figures when someone next to you looks at the screen. Where: Settings → Preferences.')),
])

e = html.escape


def visual(v, lang, alt):
    if not v:
        return ""
    kind, data = v
    if kind == "phone":
        return (f'<div class="fvisual"><div class="phone"><div class="slides"><img class="on" src="assets/screenshots/app/{lang}-{data}.jpg" alt="{e(alt)}" '
                f'width="750" height="1631" loading="lazy"></div></div></div>')
    if kind == "frame":
        # The native capture of debts, credits or FOP (capture-path.js maps it to the cinema's screens).
        return (f'<div class="fvisual"><div class="phone"><div class="slides"><img class="on" src="assets/screenshots/app/{lang}-{ {"f-debt": "debts", "f-credits": "credits", "c-fop": "fop"}[data]}.jpg" alt="{e(alt)}" '
                f'width="750" height="1631" loading="lazy"></div></div></div>')
    if kind == "slides":
        # The first draft's ✓ on main-a (the landing's former a-main: 359, 568 points; English 583, its «Activity» on two lines).
        dy = "65.0" if lang == "uk" else "66.7"
        imgs = []
        for k, (name, tap) in enumerate(data):
            cls = ' class="on"' if k == 0 else ""
            t = f' data-tap="{tap.format(dy=dy)}"' if tap else ""
            imgs.append(f'<img{cls}{t} src="assets/screenshots/app/{lang}-{name}.jpg" alt="{e(alt) if k == 0 else ""}" width="750" height="1631" loading="lazy">')
        return ('<div class="fvisual"><div class="phone"><div class="slides" data-hold="1700">' + "".join(imgs) +
                '<span class="tap" aria-hidden="true"></span></div></div></div>')
    if kind == "crop":
        h = {"plan": 780, "calendar": 1365, "goals": 1725}[data]
        return f'<div class="fvisual wide"><div class="fcrop"><img src="assets/screenshots/app/{lang}-{data}.jpg" alt="{e(alt)}" width="1206" height="{h}" loading="lazy"></div></div>'
    if kind == "browser":
        return (f'<div class="fvisual wide"><figure class="browser"><div class="browser-bar" aria-hidden="true"><span></span><span></span><span></span>'
                f'<p>my.dibslyapp.com</p></div><img src="assets/screenshots/web/{lang}-web.jpg" alt="{e(alt)}" width="1440" height="900" loading="lazy"></figure></div>')
    if kind in ("tablet", "macwin"):
        # The iPad and the Mac (1.1, 1.1.1): their own captures under assets/screenshots/ipad and /mac.
        folder, h, name = ("ipad", 1080, "iPad") if kind == "tablet" else ("mac", 900, "Mac")
        alt = f"Dibsly на {name}" if lang == "uk" else f"Dibsly on {name}"
        return (f'<div class="fvisual wide"><figure class="{kind}"><img src="assets/screenshots/{folder}/{lang}-{data}.jpg" alt="{e(alt)}" '
                f'width="1440" height="{h}" loading="lazy"></figure></div>')
    if kind == "convo":
        lines = "".join(f'<p class="{who}">{e(uk if lang == "uk" else en)}</p>' for who, uk, en in data)
        return f'<div class="fvisual"><div class="convo" aria-hidden="true">{lines}</div></div>'
    if kind == "half":
        a, b = ("О", "Д") if lang == "uk" else ("O", "D")
        s = "10 700 ₴" if lang == "uk" else "₴10,700"
        return (f'<div class="fvisual"><div class="halfcard" aria-hidden="true"><p class="big">50 / 50</p><div class="half">'
                f'<div><span class="who">{a}</span><i></i>{s}</div><div><span class="who">{b}</span><i></i>{s}</div></div></div></div>')
    raise ValueError(kind)


LIVE = {
    "uk": dict(hand="Під рукою", income="Дохід місяця", spending="Витрати місяця", savings="Заощадження",
               tap="Натисни на операції й дивись на цифри", count="Враховувати в балансі",
               deposits="Вклав", value="Портфель", growth="Заробили",
               deposit="Поповнити на 1 000 $", market="Ринок +5%", reset="Спочатку"),
    "en": dict(hand="On hand", income="Month's income", spending="Month's spending", savings="Savings",
               tap="Tap the operations and watch the numbers", count="Count in balance",
               deposits="Put in", value="Portfolio", growth="Earned",
               deposit="Top up $1,000", market="Market +5%", reset="Start over"),
}


def total(key, label, currency="₴"):
    return f'<div class="tot"><span>{e(label)}</span><b data-total="{key}" data-currency="{currency}"></b></div>'


def example(x, lang):
    if not x:
        return ""
    kind, rows = x
    uk = lang == "uk"
    w = LIVE[lang]
    if kind == "pockets":
        cells = "".join(f'<div class="pocket{" main" if main else ""}"><span>{e(a if uk else b)}</span><b>{e(c if uk else d)}</b>'
                        f'<i>{e(f if uk else g)}</i></div>' for a, b, c, d, f, g, main in rows)
        return f'<div class="iex pockets" aria-hidden="true">{cells}</div>'
    if kind == "live-ledger":
        start, items = rows
        cells = "".join(f'<button type="button" class="row {k}" aria-pressed="false" data-effect=\'{json.dumps(fx)}\'>'
                        f'<span>{e(a if uk else b)}</span><b>{e(c if uk else d)}</b><i>{e(f if uk else g)}</i></button>'
                        for a, b, c, d, f, g, k, fx in items)
        tots = "".join(total(key, w[key]) for key in ("hand", "income", "spending", "savings"))
        return (f'<div class="iex live live-ledger" data-start=\'{json.dumps(start)}\'><div class="tots">{tots}</div>'
                f'<p class="hint">{e(w["tap"])}</p><div class="ledger">{cells}</div></div>')
    if kind == "live-switch":
        start, amount, uk_name, en_name = rows
        money = f"{amount:,}".replace(",", "\u00a0") + "\u00a0₴" if uk else f"₴{amount:,}"
        return (f'<div class="iex live live-switch" data-start=\'{json.dumps(start)}\' data-account="{amount}">'
                f'<label class="switch-row"><span><b>{e(uk_name if uk else en_name)}</b><i>{e(money)}</i></span>'
                f'<span class="toggle"><input type="checkbox" checked><span aria-hidden="true"></span></span>'
                f'<em>{e(w["count"])}</em></label>'
                f'<div class="tots two">{total("hand", w["hand"])}{total("income", w["income"])}</div></div>')
    if kind == "live-growth":
        tots = "".join(total(key, w[key], "$") for key in ("deposits", "value", "growth"))
        buttons = "".join(f'<button type="button" class="chip" data-act="{act}">{e(w[act])}</button>' for act in ("deposit", "market", "reset"))
        return (f'<div class="iex live live-growth" data-start=\'{json.dumps(rows)}\'><div class="tots three">{tots}</div>'
                f'<div class="chips">{buttons}</div></div>')
    if kind == "rows":
        cells = "".join(f'<div class="row{" total" if flag else ""}"><span>{e(a if uk else b)}</span><b>{e(c if uk else d)}</b></div>'
                        for a, b, c, d, flag in rows)
        return f'<div class="iex sums" aria-hidden="true">{cells}</div>'
    if kind == "steps":
        cells = "".join(f'<li>{e(a if uk else b)}</li>' for a, b in rows)
        return f'<ol class="iex steps" aria-hidden="true">{cells}</ol>'
    raise ValueError(kind)


def ideas(lang):
    t = L[lang]
    sid, uk, en, intro_uk, intro_en, items = IDEAS
    cards = []
    for iid, ukf, enf, x, vis, link in items:
        h3, text, where = ukf if lang == "uk" else enf
        w = f'<p class="try"><b>{t["where"]}:</b> {e(where)}</p>' if where else ""
        a = f'<p class="fguide"><a href="#{link}">{t["more_link"]}</a></p>' if link else ""
        ex = example(x, lang)
        v = visual(vis, lang, h3) if vis else ""
        if v:
            body = f'<div class="ftext"><h3>{e(h3)}</h3><p class="desc">{e(text)}</p>{w}{a}{ex}</div>{v}'
        else:
            body = f'<div class="ftext"><h3>{e(h3)}</h3><p class="desc">{e(text)}</p>{w}{a}</div><div class="fvisual">{ex}</div>'
        cards.append(f'<article class="feature idea{"" if v else " exvis"} reveal" id="{iid}">{body}</article>')
    return (f'<section class="fsection" id="{sid}"><h2>{e(uk if lang == "uk" else en)}</h2>'
            f'<p class="intro">{e(intro_uk if lang == "uk" else intro_en)}</p>{"".join(cards)}</section>')


def roadmap(lang):
    uk = lang == "uk"
    t = L[lang]
    cols = []
    for (cuk, cen), items in ROADMAP:
        rows = "".join(f'<li><div><h4>{e(a if uk else b)}</h4>{f"<p>{e(c if uk else d)}</p>" if (c if uk else d) else ""}</div>'
                       f'<button type="button" class="want" data-item="{iid}" aria-pressed="false">'
                       f'{e(t["want"])} <b></b></button></li>' for iid, a, b, c, d in items)
        cols.append(f'<div class="rcol"><h3>{e(cuk if uk else cen)}</h3><ul>{rows}</ul></div>')
    f = t["form"]
    form = (f'<form class="missing-form" data-thanks="{e(f["thanks"])}" data-failed="{e(f["failed"])}" data-later="{e(f["later"])}" '
            f'data-email="{e(f["email_bad"])}" novalidate>'
            f'<h3>{e(f["title"])}</h3><p>{e(f["lead"])}</p>'
            f'<label class="sr" for="missing-text">{e(f["title"])}</label>'
            f'<textarea id="missing-text" name="text" rows="4" maxlength="2000" required placeholder="{e(f["placeholder"])}"></textarea>'
            f'<div class="form-row"><label class="sr" for="missing-email">{e(f["email"])}</label>'
            f'<input id="missing-email" name="email" type="email" autocomplete="email" placeholder="{e(f["email"])}">'
            f'<button class="button hot" type="submit">{e(f["send"])}</button></div>'
            f'<input class="trap" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">'
            f'<p class="form-status" role="status"></p>'
            f'<p class="form-note">{e(f["note"])} <a href="{t["privacy"]}">{e(f["privacy"])}</a></p></form>')
    return (f'<section class="fsection" id="next"><h2>{e(t["next"])}</h2><p class="intro">{e(t["next_intro"])}</p>'
            f'<div class="rgrid">{"".join(cols)}</div>{form}</section>')


def build(lang):
    t = L[lang]
    toc, body = [f'<a href="#{IDEAS[0]}">{e(IDEAS[1] if lang == "uk" else IDEAS[2])}</a>'], [ideas(lang)]
    for sid, uk, en, features in S + [PRIVACY]:
        title = uk if lang == "uk" else en
        toc.append(f'<a href="#{sid}">{e(title)}</a>')
        if sid == "privacy":
            cards = "".join(f'<article class="pcard reveal"><h3>{e(x[0])}</h3><p>{e(x[1])}</p></article>'
                            for x in ((u if lang == "uk" else n) for u, n in features))
            body.append(f'<section class="fsection" id="{sid}"><h2>{e(title)}</h2><div class="pgrid">{cards}</div>'
                        f'<p class="pmore"><a href="{t["privacy"]}">{"Політика конфіденційності" if lang == "uk" else "Privacy policy"}</a></p></section>')
            continue
        items = []
        for fid, kind, ukf, enf, vis, guide in features:
            h3, text, where = ukf if lang == "uk" else enf
            v = visual(vis, lang, h3)
            cls = "feature reveal" + (" textonly" if not v else "") + (" widevis" if v and 'class="fvisual wide"' in v else "")
            tag = f'<p class="kind{" pro" if kind == "pro" else ""}">{t["pro"] if kind == "pro" else t["free"]}</p>'
            w = f'<p class="try"><b>{t["where"]}:</b> {e(where)}</p>' if where else ""
            g = f'<p class="fguide"><a href="{t["help"]}#{guide}">{t["guide"]}</a></p>' if guide else ""
            items.append(f'<article class="{cls}" id="{fid}"><div class="ftext">{tag}<h3>{e(h3)}</h3><p class="desc">{e(text)}</p>{w}{g}</div>{v}</article>')
        body.append(f'<section class="fsection" id="{sid}"><h2>{e(title)}</h2>' + "".join(items) + "</section>")
    toc.append(f'<a href="#next">{e(t["next"])}</a>')
    body.append(roadmap(lang))
    nav = "\n".join(f'                <a href="{h}"{" aria-current=" + chr(34) + "page" + chr(34) if h == t["page"] else ""}>{e(x)}</a>' for h, x in t["nav"])
    foot = "\n".join(f'            <a href="{h}">{e(x)}</a>' for h, x in t["foot"])
    remember = f"try {{ localStorage.setItem('dibsly.site.lang', '{t['other_lang']}'); }} catch (error) {{}}"
    links = "\n".join(f"                {x}" for x in toc)
    page = f'''<!doctype html>
<html lang="{lang}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>{e(t["title"])} · Dibsly</title>
    <meta name="description" content="{e(t["desc"])}">
    <meta name="theme-color" content="#0E0C0B">
    <link rel="canonical" href="https://dibslyapp.com/{t["page"]}">
    <link rel="alternate" hreflang="uk" href="https://dibslyapp.com/features-uk.html">
    <link rel="alternate" hreflang="en" href="https://dibslyapp.com/features.html">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Dibsly">
    <meta property="og:title" content="{e(t["title"])}">
    <meta property="og:description" content="{e(t["desc"])}">
    <meta property="og:url" content="https://dibslyapp.com/{t["page"]}">
    <meta property="og:image" content="https://dibslyapp.com/assets/brand/og-{lang}.jpg">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" type="image/png" href="assets/brand/favicon.png">
    <link rel="apple-touch-icon" href="assets/brand/apple-touch-icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Geologica:wght@500;600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="assets/pages.css">
    <link rel="stylesheet" href="assets/features.css">
</head>
<body>
    <header class="nav">
        <nav class="nav-inner" aria-label="{t["main"]}">
            <a class="brand" href="{t["home"]}"><img src="assets/brand/apple-touch-icon.png" alt="" width="28" height="28">Dibsly</a>
            <div class="nav-links">
{nav}
            </div>
            <div class="nav-actions">
                <a class="lang" href="{t["other"]}" hreflang="{t["other_lang"]}" lang="{t["other_lang"]}" aria-label="{t["other_name"]}" onclick="{remember}">{t["other_label"]}</a>
                <a class="pill ghost" href="https://my.dibslyapp.com">{t["signin"]}</a>
                <a class="pill hot" href="https://apps.apple.com/app/id6765870838">{t["get"]}</a>
            </div>
        </nav>
    </header>

    <main>
        <section class="page-hero fhero">
            <div class="wrap">
                <div>
                    <p class="kicker"><span class="dot"></span>{e(t["kicker"])}</p>
                    <h1>{e(t["h1"])}</h1>
                    <p class="lead">{e(t["lead"])}</p>
                </div>
                <div class="mascot" aria-hidden="true"><img src="assets/brand/dibsly-dark.png" alt="" width="404" height="386"></div>
            </div>
        </section>
        <div class="wrap with-toc">
            <nav class="toc" aria-label="{t["toc"]}">
{links}
            </nav>
            <div class="flist">
{chr(10).join(body)}
                <div class="fend">
                    <a class="button hot" href="https://apps.apple.com/app/id6765870838">{e(t["store"])}</a>
                    <p>{e(t["more"])}<a href="mailto:dibslysupport@gmail.com">dibslysupport@gmail.com</a></p>
                </div>
            </div>
        </div>
    </main>

    <footer>
        <div class="wrap foot-row">
            <b>Dibsly</b>
{foot}
            <a href="https://my.dibslyapp.com">my.dibslyapp.com</a>
            <a href="{t["other"]}" hreflang="{t["other_lang"]}" lang="{t["other_lang"]}" onclick="{remember}">{t["other_name"]}</a>
            <span class="copy-r">© 2026 Dibsly</span>
        </div>
    </footer>
    <script type="module" src="assets/content.js"></script></script>
    <script type="module" src="assets/features.js"></script></script>
    <script type="module" src="assets/ideas.js"></script></script>
</body>
</html>
'''
    # docs/text-rules.md in dibsly-ios (1.1.2): at most one « — » in a sentence.
    for text in re.findall(r">([^<>]+)<", page):
        for sentence in re.split(r"(?<=[.!?])\s+", text):
            assert sentence.count(" — ") <= 1, f"two dashes in a sentence: {sentence}"
    write_document(ROOT,t['page'],page)
    print(t["page"], len(page))


for lang in ("uk", "en"):
    build(lang)

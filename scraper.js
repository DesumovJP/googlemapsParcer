/**
 * Google Maps Scraper Module v2.2
 * З повним логуванням
 */

import puppeteer from 'puppeteer';

// Райони Києва
export const KYIV_DISTRICTS = [
  'Оболонь',
  'Подол',
  'Позняки',
  'Троєщина',
  'Дарниця',
  'Лівобережна',
  'Осокорки',
  'Теремки',
  'Голосіїв',
  'Виноградар',
  'Святошин',
  'Нивки',
  'Шулявка',
  'Лук\'янівка',
  'Печерськ',
  'Центр',
  'Борщагівка',
  'Академмістечко',
  'Харківський'
];

// Категорії з українськими назвами та англійськими термінами для міжнародного пошуку
export const CATEGORIES = {
  'restaurant': { label: 'ресторани', searchTerm: 'restaurants' },
  'cafe': { label: 'кафе', searchTerm: 'cafe' },
  'bar': { label: 'бари', searchTerm: 'bars' },
  'beauty_salon': { label: 'салони краси', searchTerm: 'beauty salon' },
  'hair_salon': { label: 'перукарні', searchTerm: 'hair salon' },
  'barbershop': { label: 'барбершопи', searchTerm: 'barbershop' },
  'spa': { label: 'спа салони', searchTerm: 'spa' },
  'gym': { label: 'спортзали', searchTerm: 'gym' },
  'fitness': { label: 'фітнес клуби', searchTerm: 'fitness club' },
  'dentist': { label: 'стоматології', searchTerm: 'dentist' },
  'veterinary': { label: 'ветеринарні клініки', searchTerm: 'veterinary clinic' },
  'car_repair': { label: 'автосервіси', searchTerm: 'car repair' },
  'car_wash': { label: 'автомийки', searchTerm: 'car wash' },
  'pharmacy': { label: 'аптеки', searchTerm: 'pharmacy' },
  'flower_shop': { label: 'квіткові магазини', searchTerm: 'flower shop' },
  'pet_shop': { label: 'зоомагазини', searchTerm: 'pet shop' },
  'clothing': { label: 'магазини одягу', searchTerm: 'clothing store' },
  'lawyer': { label: 'юристи', searchTerm: 'lawyer' },
  'accounting': { label: 'бухгалтерські послуги', searchTerm: 'accounting services' },
  'cleaning': { label: 'клінінгові послуги', searchTerm: 'cleaning services' },
  'repair': { label: 'ремонт техніки', searchTerm: 'electronics repair' },
  'pizza': { label: 'піцерії', searchTerm: 'pizza' },
  'sushi': { label: 'суші бари', searchTerm: 'sushi' },
  'bakery': { label: 'пекарні', searchTerm: 'bakery' },
  'coffee': { label: 'кав\'ярні', searchTerm: 'coffee shop' }
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const randomDelay = (min = 1000, max = 3000) => delay(Math.floor(Math.random() * (max - min) + min));

export class GoogleMapsScraper {
  constructor() {
    this.browser = null;
    this.page = null;
    this.isRunning = false;
    this.shouldStop = false;
  }

  async init(onLog) {
    onLog?.('🚀 Запуск браузера Chromium...');

    this.browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920,1080',
        '--lang=uk-UA'
      ]
    });

    this.page = await this.browser.newPage();
    await this.page.setExtraHTTPHeaders({ 'Accept-Language': 'uk-UA,uk;q=0.9' });
    await this.page.setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );
    await this.page.setViewport({ width: 1920, height: 1080 });

    onLog?.('✅ Браузер готовий');
  }

  async close(onLog) {
    if (this.browser) {
      onLog?.('🔄 Закриття браузера...');
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }
  }

  stop() {
    this.shouldStop = true;
  }

  /**
   * Парсинг результатів - БЕЗ ФІЛЬТРАЦІЇ (всі бізнеси)
   */
  async parseSearchResults(onResult, onLog) {
    const results = [];

    onLog?.('📜 Прокрутка списку для завантаження всіх результатів...');
    await this.scrollResultsList(onLog);

    // Отримуємо картки
    const items = await this.page.$$('div[role="feed"] > div > div[jsaction]');
    onLog?.(`📋 Знайдено карток у списку: ${items.length}`);

    if (items.length === 0) {
      onLog?.('⚠️ Картки не знайдено. Можливо Google змінив структуру або немає результатів.');

      // Спробуємо альтернативний селектор
      const altItems = await this.page.$$('div[role="article"], a[href*="/maps/place/"]');
      onLog?.(`🔍 Альтернативний пошук: ${altItems.length} елементів`);
    }

    for (let i = 0; i < items.length; i++) {
      if (this.shouldStop) {
        onLog?.('⏹️ Зупинка за запитом користувача');
        break;
      }

      onLog?.(`\n🔍 [${i + 1}/${items.length}] Клік на картку...`);

      try {
        await items[i].click();
        await delay(2000);

        // Витягуємо дані
        const data = await this.page.evaluate(() => {
          const result = {
            name: '',
            rating: 0,
            reviews: 0,
            category: '',
            address: '',
            phone: '',
            website: '',
            mapsUrl: window.location.href
          };

          // Функція для очистки тексту від спецсимволів Google Maps
          const cleanText = (text) => {
            if (!text) return '';
            return text
              .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, ' ') // Zero-width та non-breaking spaces
              .replace(/[\u2000-\u206F]/g, ' ') // General punctuation spaces
              .replace(/[\uE000-\uF8FF]/g, '') // Private use area (Google icons)
              .replace(/\s+/g, ' ') // Multiple spaces to one
              .trim();
          };

          // Назва
          const nameEl = document.querySelector('h1.DUwDvf') ||
                         document.querySelector('h1.fontHeadlineLarge') ||
                         document.querySelector('h1');
          result.name = cleanText(nameEl?.textContent) || '';

          // Рейтинг і відгуки
          // Спосіб 1: контейнер F7nice
          const ratingContainer = document.querySelector('div.F7nice');
          if (ratingContainer) {
            const ratingSpan = ratingContainer.querySelector('span[aria-hidden="true"]');
            if (ratingSpan) {
              result.rating = parseFloat(ratingSpan.textContent.replace(',', '.')) || 0;
            }

            const containerText = ratingContainer.textContent || '';
            const reviewMatch = containerText.match(/\((\d[\d\s\u00A0,\.]*)\)/);
            if (reviewMatch) {
              result.reviews = parseInt(reviewMatch[1].replace(/[\s\u00A0,\.]/g, '')) || 0;
            }
          }

          // Спосіб 2: шукаємо в aria-label зірок
          if (result.reviews === 0 || result.rating === 0) {
            const starsEl = document.querySelector('span[role="img"][aria-label]');
            if (starsEl) {
              const label = starsEl.getAttribute('aria-label') || '';
              // "4,5 зірки 1 234 відгуки" або "4.5 stars 1,234 reviews"
              const ratingMatch = label.match(/([\d,\.]+)\s*(зір|star)/i);
              if (ratingMatch && result.rating === 0) {
                result.rating = parseFloat(ratingMatch[1].replace(',', '.')) || 0;
              }
              const reviewMatch = label.match(/([\d\s\u00A0,\.]+)\s*(відгук|review)/i);
              if (reviewMatch && result.reviews === 0) {
                result.reviews = parseInt(reviewMatch[1].replace(/[\s\u00A0,\.]/g, '')) || 0;
              }
            }
          }

          // Спосіб 3: кнопка відгуків
          if (result.reviews === 0) {
            const reviewBtns = document.querySelectorAll('button[aria-label*="відгук"], button[aria-label*="review"]');
            reviewBtns.forEach(btn => {
              const label = btn.getAttribute('aria-label') || '';
              const match = label.match(/([\d\s\u00A0,\.]+)/);
              if (match && result.reviews === 0) {
                result.reviews = parseInt(match[1].replace(/[\s\u00A0,\.]/g, '')) || 0;
              }
            });
          }

          // Спосіб 4: текст з числом біля зірок
          if (result.reviews === 0) {
            const allSpans = document.querySelectorAll('span');
            allSpans.forEach(span => {
              const text = span.textContent || '';
              // Шукаємо патерн "(123)" або "123 відгуків"
              if (text.match(/^\(\d[\d\s,\.]*\)$/) && result.reviews === 0) {
                result.reviews = parseInt(text.replace(/[\(\)\s,\.]/g, '')) || 0;
              }
            });
          }

          // Категорія
          const categoryEl = document.querySelector('button[jsaction*="category"]');
          result.category = cleanText(categoryEl?.textContent) || '';

          // Адреса
          const addressBtn = document.querySelector('button[data-item-id="address"]') ||
                             document.querySelector('button[aria-label*="Адреса"]');
          result.address = cleanText(addressBtn?.textContent) || '';

          if (!result.address) {
            // Look for address in various containers - international support
            document.querySelectorAll('div.Io6YTe, div.rogA2c').forEach(div => {
              const text = cleanText(div.textContent);
              // Check for common address patterns (numbers, commas, street indicators)
              const looksLikeAddress = /\d/.test(text) &&
                (text.includes(',') || text.includes('str') || text.includes('St') ||
                 text.includes('Ave') || text.includes('Rd') || text.includes('вул') ||
                 text.includes('просп') || text.length > 15);
              if (looksLikeAddress && !result.address) {
                result.address = text;
              }
            });
          }

          // Телефон
          const phoneBtn = document.querySelector('button[data-item-id*="phone"]') ||
                           document.querySelector('button[aria-label*="Телефон"]');
          result.phone = cleanText(phoneBtn?.textContent) || '';

          if (!result.phone) {
            const phoneLink = document.querySelector('a[href^="tel:"]');
            if (phoneLink) {
              result.phone = cleanText(phoneLink.getAttribute('href').replace('tel:', ''));
            }
          }

          // Збираємо ВСІ зовнішні посилання (сайт, Instagram, Facebook, тощо)
          result.website = '';
          result.websites = [];
          const foundUrls = new Set();

          // Допоміжна функція для перевірки і додавання URL
          const addUrl = (href) => {
            if (!href) return;
            // Фільтруємо google, gstatic та інші службові URL
            if (href.includes('google.com') ||
                href.includes('gstatic.com') ||
                href.includes('googleusercontent.com') ||
                href.startsWith('tel:') ||
                href.startsWith('mailto:')) {
              return;
            }
            // Видаляємо трекінгові параметри для унікальності
            const cleanUrl = href.split('?')[0];
            if (!foundUrls.has(cleanUrl)) {
              foundUrls.add(cleanUrl);
              result.websites.push(href);
              // Перший знайдений URL стає основним website
              if (!result.website) {
                result.website = href;
              }
            }
          };

          // Спосіб 1: data-item-id="authority" - офіційний селектор для сайту
          const websiteByAuthority = document.querySelector('a[data-item-id="authority"]');
          if (websiteByAuthority) {
            addUrl(websiteByAuthority.getAttribute('href'));
          }

          // Спосіб 2: кнопки з aria-label для сайту/соцмереж
          document.querySelectorAll('a[aria-label]').forEach(link => {
            const label = (link.getAttribute('aria-label') || '').toLowerCase();
            const href = link.getAttribute('href');
            // Шукаємо сайт, Instagram, Facebook, тощо
            if (label.includes('сайт') || label.includes('website') ||
                label.includes('instagram') || label.includes('facebook') ||
                label.includes('twitter') || label.includes('linkedin') ||
                label.includes('youtube') || label.includes('tiktok')) {
              addUrl(href);
            }
          });

          // Спосіб 3: всі зовнішні посилання в панелі деталей
          document.querySelectorAll('a[href^="http"]').forEach(link => {
            const href = link.getAttribute('href') || '';
            // Додаткова перевірка - посилання в панелі деталей або схоже на соцмережу
            if (link.closest('[data-item-id]') ||
                href.includes('instagram.com') ||
                href.includes('facebook.com') ||
                href.includes('twitter.com') ||
                href.includes('linkedin.com') ||
                href.includes('youtube.com') ||
                href.includes('tiktok.com')) {
              addUrl(href);
            }
          });

          return result;
        });

        // Логуємо знайдені дані (тільки якщо є назва)
        if (data.name) {
          onLog?.(`   📍 Назва: ${data.name}`);
          onLog?.(`   ⭐ Рейтинг: ${data.rating} | Відгуків: ${data.reviews}`);
          onLog?.(`   📞 Телефон: ${data.phone || 'немає'}`);
          onLog?.(`   🌐 Посилань: ${data.websites?.length || 0} (${data.website || 'немає'})`);
          onLog?.(`   ✅ ДОДАНО до результатів`);

          results.push(data);
          onResult?.(data, results.length);
        } else {
          onLog?.(`   ⚠️ Пропущено: не вдалося отримати назву`);
        }

      } catch (err) {
        onLog?.(`   ⚠️ Помилка: ${err.message}`);
      }

      await delay(500);
    }

    return results;
  }

  /**
   * Прокрутка списку
   */
  async scrollResultsList(onLog) {
    let previousHeight = 0;
    let scrollAttempts = 0;
    const maxScrollAttempts = 15; // Збільшено для більшої кількості результатів

    while (scrollAttempts < maxScrollAttempts) {
      const currentHeight = await this.page.evaluate(() => {
        const feed = document.querySelector('div[role="feed"]');
        if (feed) {
          feed.scrollTo(0, feed.scrollHeight);
          return feed.scrollHeight;
        }
        return 0;
      });

      if (currentHeight === previousHeight) {
        scrollAttempts++;
      } else {
        scrollAttempts = 0;
        previousHeight = currentHeight;
        onLog?.(`   Прокрутка... (висота: ${currentHeight})`);
      }

      await delay(800);
    }

    onLog?.('✅ Прокрутка завершена');
  }

  /**
   * Пошук у районі (або по локації/координатах якщо район пустий)
   */
  async searchDistrict(category, district, city, onResult, onLog, coordinates = null) {
    let url;
    let searchQuery;

    if (coordinates) {
      // Search by coordinates - use @lat,lng,zoom format
      searchQuery = category;
      // Zoom level ~15 is roughly 2-3km area
      url = `https://www.google.com/maps/search/${encodeURIComponent(category)}/@${coordinates.lat},${coordinates.lng},15z`;
    } else {
      // Search by text location
      searchQuery = district
        ? `${category} ${district} ${city}`
        : `${category} ${city}`;
      url = `https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}`;
    }

    onLog?.(`\n${'='.repeat(50)}`);
    onLog?.(`🔎 ПОШУК: "${searchQuery}"`);
    onLog?.(`🔗 URL: ${url}`);
    onLog?.(`${'='.repeat(50)}`);

    try {
      onLog?.('📡 Завантаження сторінки...');
      await this.page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      onLog?.('⏳ Очікування завантаження...');
      await randomDelay(3000, 4000);

      // Cookies
      try {
        const acceptBtn = await this.page.$('button[aria-label*="Прийняти"], button[aria-label*="Accept"], form[action*="consent"] button');
        if (acceptBtn) {
          onLog?.('🍪 Приймаю cookies...');
          await acceptBtn.click();
          await delay(1500);
        }
      } catch (e) {}

      // Чекаємо feed
      onLog?.('🔍 Шукаю список результатів...');
      const feedFound = await this.page.waitForSelector('div[role="feed"]', { timeout: 10000 })
        .then(() => true)
        .catch(() => false);

      if (feedFound) {
        onLog?.('✅ Список результатів знайдено');
      } else {
        onLog?.('⚠️ Список не знайдено, спробую продовжити...');

        const pageContent = await this.page.evaluate(() => {
          return {
            title: document.title,
            bodyLength: document.body.innerHTML.length,
            hasResults: document.body.innerHTML.includes('result') || document.body.innerHTML.includes('місц')
          };
        });
        onLog?.(`📄 Сторінка: ${JSON.stringify(pageContent)}`);
      }

      await delay(2000);

      const results = await this.parseSearchResults(onResult, onLog);

      const locationLabel = district || city;
      onLog?.(`\n📊 Результат по ${locationLabel}: ${results.length} бізнесів знайдено`);

      return results.length;

    } catch (error) {
      onLog?.(`❌ ПОМИЛКА: ${error.message}`);
      return 0;
    }
  }

  /**
   * Головний метод - збирає ВСІ бізнеси без фільтрації
   * Підтримує пошук по будь-якій локації у світі або по координатах
   */
  async search(options, onResult, onProgress, onComplete, onLog) {
    const {
      category,
      categoryName,  // Search term (English for international, Ukrainian for UA)
      categoryLabel, // Display label (always Ukrainian for UI)
      city,
      districts = [''],  // Empty string means search just by city/location
      coordinates = null, // { lat, lng } for map-based search
      radius = 2 // km
    } = options;

    this.isRunning = true;
    this.shouldStop = false;

    const allLeads = [];
    const seenNames = new Set();

    // Check if we have actual areas to search or just the location
    const hasAreas = districts.length > 0 && districts.some(d => d.trim() !== '');
    const searchAreas = hasAreas ? districts.filter(d => d.trim() !== '') : [''];

    onLog?.('🎬 СТАРТ ПАРСЕРА');
    onLog?.(`📋 Категорія: ${categoryLabel || categoryName || category}`);
    onLog?.(`🔎 Пошуковий запит: "${categoryName || category}"`);

    // If searching by coordinates, use coordinate-based search
    if (coordinates) {
      onLog?.(`📍 Координати: ${coordinates.lat.toFixed(5)}, ${coordinates.lng.toFixed(5)}`);
      onLog?.(`📏 Радіус: ${radius} км`);
    }
    onLog?.(`📍 Локація: ${city}`);
    if (hasAreas) {
      onLog?.(`🗺️ Райони/області: ${searchAreas.join(', ')}`);
      onLog?.(`📊 Кількість пошуків: ${searchAreas.length}`);
    } else {
      onLog?.(`🔍 Пошук по всій локації (без поділу на райони)`);
    }
    onLog?.(`ℹ️ Збираємо ВСІ бізнеси - фільтруйте в таблиці результатів`);

    try {
      await this.init(onLog);
      onProgress?.({ type: 'start', message: 'Парсер запущено' });

      for (let i = 0; i < searchAreas.length; i++) {
        if (this.shouldStop) {
          onLog?.('⏹️ Пошук зупинено користувачем');
          onProgress?.({ type: 'stopped', message: 'Зупинено' });
          break;
        }

        const area = searchAreas[i];
        const areaLabel = area || city;

        onProgress?.({
          type: 'district',
          message: hasAreas
            ? `Область ${i + 1}/${searchAreas.length}: ${area}`
            : `Пошук: ${city}`,
          districtIndex: i,
          totalDistricts: searchAreas.length,
          district: areaLabel
        });

        await this.searchDistrict(
          categoryName || category,
          area,
          city,
          (business) => {
            const key = business.name.toLowerCase();
            if (seenNames.has(key)) {
              onLog?.(`   ⏭️ Дублікат: ${business.name}`);
              return;
            }
            seenNames.add(key);

            business.district = area || '';
            allLeads.push(business);
            onResult?.(business, allLeads.length);
          },
          onLog,
          coordinates
        );

        if (i < searchAreas.length - 1 && !this.shouldStop) {
          onLog?.('\n⏸️ Пауза між пошуками...');
          await randomDelay(2000, 3000);
        }
      }

      onLog?.(`\n${'='.repeat(50)}`);
      onLog?.(`🏁 ЗАВЕРШЕНО! Всього бізнесів: ${allLeads.length}`);
      onLog?.(`${'='.repeat(50)}`);

      onProgress?.({ type: 'complete', message: `Завершено! ${allLeads.length} бізнесів` });
      onComplete?.(allLeads);

    } catch (error) {
      onLog?.(`❌ КРИТИЧНА ПОМИЛКА: ${error.message}`);
      onProgress?.({ type: 'error', message: error.message });
    } finally {
      await this.close(onLog);
      this.isRunning = false;
    }

    return allLeads;
  }
}

export default GoogleMapsScraper;

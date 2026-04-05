let allSchools = [];
let currentLang = 'en'; // 'en' or 'zh'
let mapInstance = null;

const langTexts = {
    en: {
        headerTitle: 'School World 香港學校大全',
        headerSubtitle: 'One-stop platform for college admissions and school information',
        searchPlaceholder: 'Search school name (English / 中文)...',
        labelDistrict: 'DISTRICT',
        labelLevel: 'SCHOOL LEVEL',
        labelCategory: 'CATEGORY',
        allDistricts: 'All Districts',
        allLevels: 'All Levels',
        allCategories: 'All Categories'
    },
    zh: {
        headerTitle: 'School World 香港學校大全',
        headerSubtitle: '一站式升學及學校資訊平台',
        searchPlaceholder: '搜尋學校名稱 (English / 中文)...',
        labelDistrict: '分區',
        labelLevel: '學校類型',
        labelCategory: '類別',
        allDistricts: '全部地區',
        allLevels: '全部類型',
        allCategories: '全部類別'
    }
};

async function loadData() {
    try {
        const res = await fetch('https://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.json');
        allSchools = await res.json();
        populateFilters();
        renderSchools(allSchools);
    } catch (err) {
        document.getElementById('schoolList').innerHTML = `<p class="text-red-500 text-center py-8">⚠️ Unable to load data. Please check your connection.</p>`;
    }
}

function setLanguage(lang) {
    currentLang = lang;
    document.getElementById('btnEn').classList.toggle('bg-white', lang === 'en');
    document.getElementById('btnEn').classList.toggle('text-blue-700', lang === 'en');
    document.getElementById('btnZh').classList.toggle('bg-white', lang === 'zh');
    document.getElementById('btnZh').classList.toggle('text-blue-700', lang === 'zh');

    document.getElementById('headerTitle').classList.toggle('hidden', lang === 'zh');
    document.getElementById('headerTitleZh').classList.toggle('hidden', lang === 'en');
    document.getElementById('headerSubtitle').classList.toggle('hidden', lang === 'zh');
    document.getElementById('headerSubtitleZh').classList.toggle('hidden', lang === 'en');

    document.getElementById('searchInput').placeholder = langTexts[lang].searchPlaceholder;
    document.getElementById('labelDistrict').textContent = langTexts[lang].labelDistrict;
    document.getElementById('labelLevel').textContent = langTexts[lang].labelLevel;
    document.getElementById('labelCategory').textContent = langTexts[lang].labelCategory;

    populateFilters();
    filterSchools();
}

function populateFilters() {
    const t = langTexts[currentLang];

    const districts = [...new Set(allSchools.map(s => s.DISTRICT))].filter(Boolean).sort();
    const districtSelect = document.getElementById('districtFilter');
    districtSelect.innerHTML = `<option value="">${t.allDistricts}</option>`;
    districts.forEach(d => {
        const zh = allSchools.find(s => s.DISTRICT === d)?.['分區'] || d;
        const opt = document.createElement('option');
        opt.value = d;
        opt.textContent = currentLang === 'en' ? d : zh;
        districtSelect.appendChild(opt);
    });

    const levels = [...new Set(allSchools.map(s => s['SCHOOL LEVEL']))].filter(Boolean).sort();
    const levelSelect = document.getElementById('levelFilter');
    levelSelect.innerHTML = `<option value="">${t.allLevels}</option>`;
    levels.forEach(l => {
        const zh = allSchools.find(s => s['SCHOOL LEVEL'] === l)?.['學校類型'] || l;
        const opt = document.createElement('option');
        opt.value = l;
        opt.textContent = currentLang === 'en' ? l : zh;
        levelSelect.appendChild(opt);
    });

    const categories = [...new Set(allSchools.map(s => s['ENGLISH CATEGORY'] || s['中文類別']))].filter(Boolean).sort();
    const catSelect = document.getElementById('categoryFilter');
    catSelect.innerHTML = `<option value="">${t.allCategories}</option>`;
    categories.forEach(c => {
        const en = allSchools.find(s => s['ENGLISH CATEGORY'] === c || s['中文類別'] === c)?.['ENGLISH CATEGORY'] || c;
        const zh = allSchools.find(s => s['ENGLISH CATEGORY'] === c || s['中文類別'] === c)?.['中文類別'] || c;
        const opt = document.createElement('option');
        opt.value = en;
        opt.textContent = currentLang === 'en' ? en : zh;
        catSelect.appendChild(opt);
    });
}

function renderSchools(schools) {
    const container = document.getElementById('schoolList');
    container.innerHTML = '';

    if (schools.length === 0) {
        container.innerHTML = `<p class="col-span-full text-center py-12 text-slate-400">No schools found / 沒有找到學校</p>`;
        return;
    }

    schools.forEach(school => {
        const card = document.createElement('div');
        card.className = `school-card bg-white dark:bg-slate-800 rounded-3xl p-6 cursor-pointer border border-transparent hover:border-blue-200`;
        card.innerHTML = `
            <div class="flex justify-between items-start mb-3">
                <div>
                    <h3 class="font-semibold text-lg">${currentLang === 'en' ? school['ENGLISH NAME'] : (school['中文名稱'] || school['ENGLISH NAME'])}</h3>
                    <p class="text-slate-500 text-sm">${currentLang === 'en' ? school['ENGLISH CATEGORY'] : (school['中文類別'] || school['ENGLISH CATEGORY'])}</p>
                </div>
                <span class="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-2xl">${currentLang === 'en' ? school['SCHOOL LEVEL'] : (school['學校類型'] || school['SCHOOL LEVEL'])}</span>
            </div>
            <p class="text-xs text-slate-400">${currentLang === 'en' ? school.DISTRICT : (school['分區'] || school.DISTRICT)}</p>
        `;
        card.onclick = () => showDetail(school);
        container.appendChild(card);
    });
}

function filterSchools() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    const districtVal = document.getElementById('districtFilter').value;
    const levelVal = document.getElementById('levelFilter').value;
    const categoryVal = document.getElementById('categoryFilter').value;

    let filtered = allSchools;

    if (searchTerm) {
        filtered = filtered.filter(s => 
            (s['ENGLISH NAME'] && s['ENGLISH NAME'].toLowerCase().includes(searchTerm)) ||
            (s['中文名稱'] && s['中文名稱'].toLowerCase().includes(searchTerm))
        );
    }
    if (districtVal) filtered = filtered.filter(s => s.DISTRICT === districtVal);
    if (levelVal) filtered = filtered.filter(s => s['SCHOOL LEVEL'] === levelVal);
    if (categoryVal) filtered = filtered.filter(s => s['ENGLISH CATEGORY'] === categoryVal);

    renderSchools(filtered);
}

function showDetail(school) {
    const modal = document.getElementById('modal');
    const body = document.getElementById('modalBody');
    const t = langTexts[currentLang];

    const name = currentLang === 'en' ? school['ENGLISH NAME'] : (school['中文名稱'] || school['ENGLISH NAME']);
    const category = currentLang === 'en' ? school['ENGLISH CATEGORY'] : (school['中文類別'] || school['ENGLISH CATEGORY']);
    const level = currentLang === 'en' ? school['SCHOOL LEVEL'] : (school['學校類型'] || school['SCHOOL LEVEL']);

    body.innerHTML = `
        <div class="space-y-7">
            <div>
                <p class="text-3xl font-bold leading-tight text-slate-900 dark:text-white">${name}</p>
                <p class="mt-2 text-lg text-blue-600 dark:text-blue-400">${category} • ${level}</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
                <div>
                    <span class="block text-xs uppercase tracking-widest text-slate-400 mb-1">${currentLang === 'en' ? 'DISTRICT' : '分區'}</span>
                    <p class="font-medium">${currentLang === 'en' ? school.DISTRICT : (school['分區'] || school.DISTRICT)}</p>
                </div>
                <div>
                    <span class="block text-xs uppercase tracking-widest text-slate-400 mb-1">${currentLang === 'en' ? 'GENDER' : '學生性別'}</span>
                    <p class="font-medium">${currentLang === 'en' ? school['STUDENTS GENDER'] : school['就讀學生性別'] || 'N/A'}</p>
                </div>
                <div>
                    <span class="block text-xs uppercase tracking-widest text-slate-400 mb-1">${currentLang === 'en' ? 'SESSION' : '授課時間'}</span>
                    <p class="font-medium">${currentLang === 'en' ? school.SESSION : school['學校授課時間'] || 'N/A'}</p>
                </div>
                <div>
                    <span class="block text-xs uppercase tracking-widest text-slate-400 mb-1">${currentLang === 'en' ? 'FINANCE TYPE' : '資助種類'}</span>
                    <p class="font-medium">${currentLang === 'en' ? school['FINANCE TYPE'] : school['資助種類'] || 'N/A'}</p>
                </div>
            </div>

            <div>
                <span class="block text-xs uppercase tracking-widest text-slate-400 mb-2">${currentLang === 'en' ? 'ADDRESS' : '地址'}</span>
                <p class="leading-relaxed">${currentLang === 'en' ? school['ENGLISH ADDRESS'] : (school['中文地址'] || school['ENGLISH ADDRESS'])}</p>
            </div>

            <div class="flex flex-wrap gap-x-10 gap-y-4 text-sm">
                <div>
                    <span class="block text-xs uppercase tracking-widest text-slate-400 mb-1">📞 ${currentLang === 'en' ? 'PHONE' : '電話'}</span>
                    <a href="tel:${school.TELEPHONE}" class="font-medium text-blue-600 hover:underline">${school.TELEPHONE || 'N/A'}</a>
                </div>
                <div>
                    <span class="block text-xs uppercase tracking-widest text-slate-400 mb-1">🌐 ${currentLang === 'en' ? 'WEBSITE' : '網頁'}</span>
                    ${school.WEBSITE ? 
                        `<a href="${school.WEBSITE}" target="_blank" class="font-medium text-blue-600 hover:underline break-all">${school.WEBSITE}</a>` : 
                        '<span class="font-medium text-slate-400">N/A</span>'}
                </div>
            </div>

            ${school.RELIGION ? `
            <div>
                <span class="block text-xs uppercase tracking-widest text-slate-400 mb-1">${currentLang === 'en' ? 'RELIGION' : '宗教'}</span>
                <p class="font-medium">${currentLang === 'en' ? school.RELIGION : (school['宗教'] || school.RELIGION)}</p>
            </div>` : ''}
        </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    setTimeout(() => {
        if (mapInstance) mapInstance.remove();
        mapInstance = L.map('map', { zoomControl: true }).setView([school.LATITUDE, school.LONGITUDE], 16);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(mapInstance);
        
        L.marker([school.LATITUDE, school.LONGITUDE]).addTo(mapInstance)
         .bindPopup(`<b>${name}</b>`).openPopup();
    }, 150);
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
    }
}

document.getElementById('searchInput').addEventListener('input', filterSchools);
document.getElementById('districtFilter').addEventListener('change', filterSchools);
document.getElementById('levelFilter').addEventListener('change', filterSchools);
document.getElementById('categoryFilter').addEventListener('change', filterSchools);

loadData();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}
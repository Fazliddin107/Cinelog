/**
 * CineLog - Premium Movie Platform (Final Master JS)
 * Hech qanday xatosiz va to'liq optimallashtirilgan versiya.
 */

// 1. ASOSIY SOZLAMALAR
const API_KEY = 'b243882a68eb3933c43baa8596a3b49e'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

let currentPage = 1;
let currentQuery = '';

// 2. HTML ELEMENTLARINI USHLAB OLISH (Xavfsiz usul)
const elements = {
    grid: document.getElementById('moviesGrid'),
    searchInput: document.getElementById('searchInput'),
    loader: document.getElementById('loader'),
    sectionTitle: document.getElementById('sectionTitle'),
    loadMoreBtn: document.getElementById('loadMore'),
    themeToggle: document.getElementById('themeToggle'),
    
    // Oynalar (Modals)
    movieModal: document.getElementById('movieModal'),
    modalBody: document.getElementById('modalBody'),
    personModal: document.getElementById('personModal'),
    personModalBody: document.getElementById('personModalBody')
};

// 3. TIZIM (DARK/LIGHT MODE)
function initTheme() {
    if (!elements.themeToggle) return;
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    elements.themeToggle.addEventListener('click', () => {
        const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });
}

// 4. KINOLARNI API'DAN OLISH
async function fetchMovies(url, append = false) {
    if (elements.loader) elements.loader.style.display = 'flex';
    if (elements.loadMoreBtn) elements.loadMoreBtn.style.display = 'none';

    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            renderMovies(data.results, append);
            // Agar sahifalar ko'p bo'lsa, "Show More" tugmasini ko'rsatish
            if (elements.loadMoreBtn && data.total_pages > currentPage) {
                elements.loadMoreBtn.style.display = 'block';
            }
        } else if (!append) {
            elements.grid.innerHTML = '<p style="grid-column: 1/-1; text-align:center;">Hech narsa topilmadi.</p>';
        }
    } catch (error) {
        console.error("API xatoligi:", error);
    } finally {
        if (elements.loader) elements.loader.style.display = 'none';
    }
}

// 5. KINOLARNI EKRANGA CHIZISH
function renderMovies(movies, append = false) {
    if (!elements.grid) return;
    if (!append) elements.grid.innerHTML = '';
    
    movies.forEach(movie => {
        const card = document.createElement('article');
        card.className = 'movie-card';
        
        const poster = movie.poster_path ? `${IMG_URL}${movie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Poster';
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
        const year = movie.release_date ? movie.release_date.split('-')[0] : '';

        card.innerHTML = `
            <img src="${poster}" alt="${movie.title}" class="movie-poster" loading="lazy">
            <div class="movie-overlay">
                <div class="overlay-rating"><i class="fas fa-star"></i> ${rating}</div>
                <h3 class="overlay-title">${movie.title}</h3>
                <div class="overlay-year">${year}</div>
            </div>
        `;
        
        // Kino ustiga bosganda batafsil ma'lumotni ochish
        card.addEventListener('click', () => showMovieDetails(movie.id));
        elements.grid.appendChild(card);
    });
}

// 6. KINO HAQIDA BATAFSIL (MODAL 1)
async function showMovieDetails(movieId) {
    if (!elements.movieModal || !elements.modalBody) return;
    
    elements.movieModal.style.display = "block";
    elements.modalBody.innerHTML = `<div style="text-align:center; padding: 50px;"><div class="spinner"></div></div>`;

    try {
        const res = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&append_to_response=videos,credits`);
        const data = await res.json();

        const poster = data.poster_path ? `${IMG_URL}${data.poster_path}` : 'https://via.placeholder.com/500x750';
        const year = data.release_date ? data.release_date.substring(0,4) : 'N/A';
        const runtime = data.runtime ? `${Math.floor(data.runtime/60)}h ${data.runtime%60}m` : 'N/A';
        const genres = data.genres.map(g => `<span class="genre-badge" style="background: rgba(0,224,84,0.1); color: #00e054; padding: 5px 12px; border-radius: 20px; font-size: 12px; margin-right: 8px; border: 1px solid #00e054;">${g.name}</span>`).join('');
        
        const director = data.credits.crew.find(c => c.job === 'Director');
        const trailer = data.videos.results.find(v => v.type === "Trailer" && v.site === "YouTube");
        
        const castHTML = data.credits.cast.slice(0, 8).map(actor => `
            <div class="crew-card" onclick="showPersonDetails(${actor.id})" style="display:flex; align-items:center; gap:15px; background:rgba(255,255,255,0.05); padding:10px; border-radius:10px; cursor:pointer; border:1px solid #2c3440;">
                <img src="${actor.profile_path ? IMG_URL+actor.profile_path : 'https://via.placeholder.com/100'}" style="width:50px; height:50px; border-radius:50%; object-fit:cover;">
                <div><h4 style="color:#fff; font-size:14px; margin:0;">${actor.name}</h4><p style="color:#9ab; font-size:12px; margin:0;">${actor.character}</p></div>
            </div>`).join('');

        const trailerHTML = trailer ? `<iframe width="100%" height="250" src="https://www.youtube.com/embed/${trailer.key}" frameborder="0" allowfullscreen style="border-radius:10px; margin-top:15px; border: 1px solid #2c3440;"></iframe>` : '<p style="color:#9ab;">No trailer available.</p>';

        elements.modalBody.innerHTML = `
            <div class="modal-left">
                <img src="${poster}" style="width:100%; border-radius:10px; box-shadow:0 10px 30px rgba(0,0,0,0.5);">
                ${director ? `
                <div style="margin-top:20px;">
                    <h3 style="color:#00e054; font-size:14px; text-transform:uppercase; margin-bottom:10px;">Directed By</h3>
                    <div class="crew-card" onclick="showPersonDetails(${director.id})" style="display:flex; align-items:center; gap:15px; background:rgba(255,255,255,0.05); padding:10px; border-radius:10px; cursor:pointer; border: 1px solid #00e054;">
                        <img src="${director.profile_path ? IMG_URL+director.profile_path : 'https://via.placeholder.com/100'}" style="width:60px; height:60px; border-radius:50%; object-fit:cover;">
                        <div>
                            <h4 style="color:#fff; font-size:16px; margin:0;">${director.name}</h4>
                            <p style="color:#00e054; font-size:12px; margin:0; font-weight:bold;">View Career &xrarr;</p>
                        </div>
                    </div>
                </div>` : ''}
            </div>
            
            <div class="modal-info">
                <h1 style="font-size:2.5rem; margin-bottom:5px; color:#fff;">${data.title} <span style="font-weight:300; color:#9ab;">(${year})</span></h1>
                <div style="margin-bottom:15px; display:flex; gap:15px; font-size:1.1rem;">
                    <span style="color:#00e054; font-weight:bold;"><i class="fas fa-star"></i> IMDb: ${data.vote_average.toFixed(1)}</span>
                    <span style="color:#9ab;"><i class="far fa-clock"></i> ${runtime}</span>
                </div>
                <div style="margin-bottom:20px;">${genres}</div>

                <div class="modal-tabs" style="display:flex; gap:20px; border-bottom:2px solid #2c3440; margin-bottom:20px;">
                    <button class="tab-btn active" data-target="tab-overview" style="background:none; border:none; color:#00e054; font-size:1.1rem; font-weight:bold; padding-bottom:10px; cursor:pointer; border-bottom: 2px solid #00e054;">Overview</button>
                    <button class="tab-btn" data-target="tab-cast" style="background:none; border:none; color:#9ab; font-size:1.1rem; font-weight:bold; padding-bottom:10px; cursor:pointer;">Cast & Crew</button>
                    <button class="tab-btn" data-target="tab-awards" style="background:none; border:none; color:#9ab; font-size:1.1rem; font-weight:bold; padding-bottom:10px; cursor:pointer;">Awards</button>
                </div>

                <div id="tab-overview" class="tab-content active" style="display:block;">
                    <p style="color:#9ab; line-height:1.7; font-size:1.05rem;">${data.overview || "Ma'lumot topilmadi."}</p>
                    ${trailerHTML}
                </div>

                <div id="tab-cast" class="tab-content" style="display:none;">
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:15px;">${castHTML}</div>
                </div>

                <div id="tab-awards" class="tab-content" style="display:none;">
                    <div style="background: linear-gradient(145deg, #1b2228, #2c3440); padding: 20px; border-radius: 12px; border-left: 4px solid #f59e0b; margin-bottom: 15px;">
                        <h4 style="color:#fff; margin-bottom:5px;">Academy Awards (Oscars)</h4>
                        <p style="color:#9ab; font-size:0.9rem;">Nominated for Best Visual Effects and Best Sound Design.</p>
                    </div>
                </div>
            </div>
        `;
    } catch (err) {
        elements.modalBody.innerHTML = `<p style="color:red; text-align:center;">Ma'lumot yuklashda xatolik yuz berdi.</p>`;
    }
}

// 7. SHAXS HAQIDA BATAFSIL (MODAL 2)
async function showPersonDetails(personId) {
    if (!elements.personModal || !elements.personModalBody) return;
    
    elements.personModal.style.display = "block";
    elements.personModalBody.innerHTML = `<div style="text-align:center; padding:50px;"><div class="spinner"></div></div>`;

    try {
        const res = await fetch(`${BASE_URL}/person/${personId}?api_key=${API_KEY}&append_to_response=movie_credits`);
        const data = await res.json();

        const knownFor = data.movie_credits.cast.concat(data.movie_credits.crew)
            .sort((a,b) => b.popularity - a.popularity)
            .filter((v,i,a)=>a.findIndex(t=>(t.id === v.id))===i).slice(0, 5)
            .map(m => `
                <div style="min-width: 120px; text-align:center; cursor:pointer;" onclick="showMovieDetails(${m.id}); document.getElementById('personModal').style.display='none'; document.getElementById('personModalBody').innerHTML='';">
                    <img src="${m.poster_path ? IMG_URL+m.poster_path : 'https://via.placeholder.com/120x180'}" style="width:100%; height:180px; object-fit:cover; border-radius:8px; border:1px solid #2c3440;">
                    <p style="color:#fff; font-size:12px; margin-top:8px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">${m.title}</p>
                </div>
            `).join('');

        elements.personModalBody.innerHTML = `
            <div style="display:flex; gap:30px; flex-wrap:wrap;">
                <img src="${data.profile_path ? IMG_URL+data.profile_path : 'https://via.placeholder.com/300'}" style="width:200px; border-radius:15px; box-shadow:0 10px 20px rgba(0,0,0,0.5);">
                <div style="flex:1;">
                    <h1 style="color:#fff; margin-bottom:5px;">${data.name}</h1>
                    <p style="color:#00e054; font-weight:bold; margin-bottom:15px;">${data.known_for_department} | ${data.birthday || 'N/A'}</p>
                    <h3 style="color:#fff; margin-bottom:10px; font-size:16px;">Biography</h3>
                    <div style="max-height: 200px; overflow-y: auto; padding-right: 10px; color: #9ab; line-height: 1.6;">${data.biography || "Ma'lumot yo'q."}</div>
                </div>
            </div>
            <div style="margin-top:30px; border-top:1px solid #2c3440; padding-top:20px;">
                <h3 style="color:#fff; margin-bottom:15px;">Known For</h3>
                <div style="display:flex; gap:15px; overflow-x:auto; padding-bottom:15px;">${knownFor}</div>
            </div>
        `;
    } catch (err) {
        elements.personModalBody.innerHTML = `<p style="color:red; text-align:center;">Ma'lumot yuklashda xato.</p>`;
    }
}

// 8. GLOBAL EVENT DELEGATION (Hamma xatolarni oldini oluvchi usul)
document.addEventListener('click', (e) => {
    // A) Oynalarni yopish (X tugmalari yoki qora fon orqali)
    if (e.target.closest('#closeMovieModal') || e.target === elements.movieModal) {
        if(elements.movieModal) elements.movieModal.style.display = 'none';
        if(elements.modalBody) elements.modalBody.innerHTML = ''; // Videoni o'ldiradi
    }
    
    if (e.target.closest('#closePersonModal') || e.target === elements.personModal) {
        if(elements.personModal) elements.personModal.style.display = 'none';
        if(elements.personModalBody) elements.personModalBody.innerHTML = '';
    }

    // B) Tablarni almashtirish (Overview, Cast, Awards)
    if (e.target.classList.contains('tab-btn')) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.style.color = '#9ab';
            btn.style.borderBottom = 'none';
        });
        e.target.style.color = '#00e054';
        e.target.style.borderBottom = '2px solid #00e054';

        document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');
        document.getElementById(e.target.dataset.target).style.display = 'block';
    }
});

// 9. QIDIRUV VA YUKLASH FUNKSIYALARI
let searchTimeout;
if (elements.searchInput) {
    elements.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentQuery = e.target.value.trim(); 
            currentPage = 1;
            
            if (elements.sectionTitle) {
                elements.sectionTitle.textContent = currentQuery ? `Search Results for "${currentQuery}"` : "Popular Films This Week";
            }
            
            const url = currentQuery ? `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${currentQuery}&page=1` : `${BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&page=1`;
            fetchMovies(url);
        }, 500); // Yozishni to'xtatgandan yarim soniya keyin izlaydi
    });
}

if (elements.loadMoreBtn) {
    elements.loadMoreBtn.addEventListener('click', () => {
        currentPage++;
        const url = currentQuery ? `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${currentQuery}&page=${currentPage}` : `${BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&page=${currentPage}`;
        fetchMovies(url, true);
    });
}

// 10. SAHIFA YUKLANGANDA ISHGA TUSHIRISH
document.addEventListener('DOMContentLoaded', () => {
    initTheme(); 
    fetchMovies(`${BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&page=1`);
});

// Har qanday "X" tugmasi bosilganda oynani yopishga majburlash
document.addEventListener('click', function(e) {
    if (e.target.id === 'closeMovieModal' || e.target.id === 'closePersonModal' || e.target.classList.contains('close-btn')) {
        document.getElementById('movieModal').style.display = 'none';
        document.getElementById('personModal').style.display = 'none';
        document.getElementById('modalBody').innerHTML = ''; // Videoni to'xtatish
    }
});

// --- NAVIGATSIYA VA LAYOUT BOSHQARUVI --- //

// 1. Home, Films va Top Rated tugmalari
document.getElementById('homeLink').onclick = (e) => {
    e.preventDefault();
    currentPage = 1; currentQuery = '';
    elements.sectionTitle.textContent = "Popular Films This Week";
    fetchMovies(`${BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&page=1`);
    updateActiveLink(e.target);
};

document.getElementById('filmsLink').onclick = (e) => {
    e.preventDefault();
    currentPage = 1;
    elements.sectionTitle.textContent = "Now Playing in Cinemas";
    fetchMovies(`${BASE_URL}/movie/now_playing?api_key=${API_KEY}&page=1`);
    updateActiveLink(e.target);
};

document.getElementById('listsLink').onclick = (e) => {
    e.preventDefault();
    currentPage = 1;
    elements.sectionTitle.textContent = "Top Rated Films of All Time";
    fetchMovies(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}&page=1`);
    updateActiveLink(e.target);
};

function updateActiveLink(el) {
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    el.classList.add('active');
}

// 2. Grid va List ko'rinishini almashtirish
document.getElementById('gridView').onclick = function() {
    elements.grid.classList.remove('list-mode');
    this.classList.add('active');
    document.getElementById('listView').classList.remove('active');
};

document.getElementById('listView').onclick = function() {
    elements.grid.classList.add('list-mode');
    this.classList.add('active');
    document.getElementById('gridView').classList.remove('active');
};

// 3. Avatar (Profil) tugmasi bosilganda
document.querySelector('.avatar').onclick = () => {
    alert("Profile settings coming soon! Current User: Fazliddin");
};
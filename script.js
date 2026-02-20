// TMDB API Configuration
const TMDB_API_KEY = '9a18d2cfed641491a805a9e05cf333c4';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_POSTER_URL = 'https://image.tmdb.org/t/p/w500';
const API_TIMEOUT = 8000;

// Fallback movies
const fallbackMovies = [
    { id: 550, title: "Fight Club", release_date: "1999-10-15", poster_path: "/811DjJTon9gD6hZ8nCjSgSOK3xm.jpg", vote_average: 8.8, original_language: "en", overview: "An insomniac office worker and a devil-may-care soapmaker form an underground fight club." },
    { id: 278, title: "The Shawshank Redemption", release_date: "1994-09-23", poster_path: "/q6y0Go1tsGEsmJy0nV6mg4f0V8y.jpg", vote_average: 9.3, original_language: "en", overview: "Two imprisoned men bond over years, finding redemption through acts of decency." },
    { id: 238, title: "The Godfather", release_date: "1972-03-14", poster_path: "/bX2xnJBUiZlet2RwWGOq2ggF8V.jpg", vote_average: 9.2, original_language: "en", overview: "The patriarch transfers control of empire to his youngest son." },
    { id: 155, title: "The Dark Knight", release_date: "2008-07-18", poster_path: "/1hKEziMKEJTkn6kFSdqACv8SpAy.jpg", vote_average: 9.0, original_language: "en", overview: "Batman must face the Joker and accept his greatest test." },
    { id: 680, title: "Pulp Fiction", release_date: "1994-10-14", poster_path: "/dM2w364MScsjFjS91ChwjMyK87.jpg", vote_average: 8.9, original_language: "en", overview: "Four tales of violence and redemption intertwine." },
    { id: 1001, title: "Lagaan", release_date: "2001-06-15", poster_path: "/811DjJTon9gD6hZ8nCjSgSOK3xm.jpg", vote_average: 8.1, original_language: "hi", overview: "In 1890s India, a village accepts the British challenge of cricket." },
    { id: 1002, title: "Dangal", release_date: "2016-12-23", poster_path: "/q6y0Go1tsGEsmJy0nV6mg4f0V8y.jpg", vote_average: 8.5, original_language: "hi", overview: "A former wrestler trains his daughters to become wrestling champions." },
    { id: 1003, title: "3 Idiots", release_date: "2009-12-25", poster_path: "/bX2xnJBUiZlet2RwWGOq2ggF8V.jpg", vote_average: 8.4, original_language: "hi", overview: "The story of friendship and the pursuit of excellence." },
    { id: 2001, title: "Arjun Reddy", release_date: "2017-06-22", poster_path: "/1hKEziMKEJTkn6kFSdqACv8SpAy.jpg", vote_average: 7.8, original_language: "te", overview: "A passionate love story of a medical student." },
    { id: 2002, title: "Ala Vaikunthapurramuloo", release_date: "2020-01-12", poster_path: "/dM2w364MScsjFjS91ChwjMyK87.jpg", vote_average: 7.9, original_language: "te", overview: "A man discovers his true identity and heritage." },
    { id: 2003, title: "Eega", release_date: "2012-07-06", poster_path: "/811DjJTon9gD6hZ8nCjSgSOK3xm.jpg", vote_average: 7.7, original_language: "te", overview: "A man reincarnated as a fly seeks revenge." },
    { id: 3001, title: "Padayottam", release_date: "2018-09-07", poster_path: "/q6y0Go1tsGEsmJy0nV6mg4f0V8y.jpg", vote_average: 7.6, original_language: "ta", overview: "A thrilling action-packed adventure film." },
    { id: 3002, title: "Baahubali", release_date: "2015-07-10", poster_path: "/bX2xnJBUiZlet2RwWGOq2ggF8V.jpg", vote_average: 8.2, original_language: "ta", overview: "An epic tale of warriors and destiny." },
    { id: 3003, title: "Kaavalan", release_date: "2011-10-28", poster_path: "/1hKEziMKEJTkn6kFSdqACv8SpAy.jpg", vote_average: 7.5, original_language: "ta", overview: "A prisoner tries to prove his innocence." }
];

const languages = {'te': 'Telugu', 'ta': 'Tamil', 'hi': 'Hindi', 'en': 'English'};

const searchInput = document.getElementById('search-input');
const languageFilter = document.getElementById('language-filter');
const popularSection = document.getElementById('popular-section');
const resultsSection = document.getElementById('results-section');
const popularGrid = document.getElementById('popular-grid');
const resultsGrid = document.getElementById('results-grid');
const loadingSpinner = document.getElementById('loading');
const errorMessage = document.getElementById('error');
const noResults = document.getElementById('no-results');
const movieModal = document.getElementById('movie-modal');
const modalClose = document.querySelector('.modal-close');

let searchTimeout;

document.addEventListener('DOMContentLoaded', function() {
    loadPopularMovies();
    setupEventListeners();
});

function setupEventListeners() {
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(performSearch, 300);
    });
    
    languageFilter.addEventListener('change', function() {
        if (searchInput.value.trim()) {
            performSearch();
        } else {
            loadPopularMovies();
        }
    });
    
    modalClose.addEventListener('click', closeModal);
    movieModal.addEventListener('click', function(e) {
        if (e.target === movieModal) closeModal();
    });
}

async function performSearch() {
    const query = searchInput.value.trim();
    const language = languageFilter.value;
    
    if (!query) {
        loadPopularMovies();
        return;
    }
    
    showLoading(true);
    
    try {
        const movies = await searchMovies(query, language);
        if (movies && movies.length > 0) {
            displaySearchResults(movies);
        } else {
            showPopularSection(false);
            showResultsSection(false);
            noResults.classList.remove('hidden');
        }
    } catch (error) {
        displaySearchResults(fallbackMovies);
    } finally {
        showLoading(false);
    }
}

async function searchMovies(query, language) {
    const url = TMDB_BASE_URL + '/search/movie?api_key=' + TMDB_API_KEY + '&query=' + encodeURIComponent(query) + '&page=1';
    
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(function() {controller.abort();}, API_TIMEOUT);
        const response = await fetch(url, {signal: controller.signal});
        clearTimeout(timeoutId);
        
        if (!response.ok) throw new Error('API failed');
        const data = await response.json();
        let movies = data.results || [];
        
        if (language) {
            movies = movies.filter(function(m) {return m.original_language === language;});
        }
        
        if (movies.length === 0) {
            movies = fallbackMovies.filter(function(m) {
                return m.title.toLowerCase().includes(query.toLowerCase()) || m.overview.toLowerCase().includes(query.toLowerCase());
            });
            if (language) {
                movies = movies.filter(function(m) {return m.original_language === language;});
            }
        }
        return movies;
    } catch (error) {
        let movies = fallbackMovies.filter(function(m) {
            return m.title.toLowerCase().includes(query.toLowerCase()) || m.overview.toLowerCase().includes(query.toLowerCase());
        });
        if (language) {
            movies = movies.filter(function(m) {return m.original_language === language;});
        }
        return movies;
    }
}

async function loadPopularMovies() {
    showLoading(true);
    errorMessage.classList.add('hidden');
    noResults.classList.add('hidden');
    
    try {
        const url = TMDB_BASE_URL + '/movie/popular?api_key=' + TMDB_API_KEY + '&page=1';
        const controller = new AbortController();
        const timeoutId = setTimeout(function() {controller.abort();}, API_TIMEOUT);
        const response = await fetch(url, {signal: controller.signal});
        clearTimeout(timeoutId);
        
        if (!response.ok) throw new Error('API failed');
        const data = await response.json();
        let movies = data.results || [];
        
        if (movies.length === 0) throw new Error('No movies');
        
        const language = languageFilter.value;
        if (language) {
            const filtered = movies.filter(function(m) {return m.original_language === language;});
            movies = filtered.length > 0 ? filtered : movies;
        }
        displayPopularMovies(movies);
    } catch (error) {
        let movies = fallbackMovies.slice();
        const language = languageFilter.value;
        if (language) {
            const filtered = movies.filter(function(m) {return m.original_language === language;});
            movies = filtered.length > 0 ? filtered : fallbackMovies;
        }
        displayPopularMovies(movies);
    } finally {
        showLoading(false);
        showPopularSection(true);
    }
}

function displayPopularMovies(movies) {
    popularGrid.innerHTML = '';
    if (!movies || movies.length === 0) {
        popularGrid.innerHTML = '<div class="no-results">No movies available</div>';
        return;
    }
    movies.forEach(function(movie) {
        const card = createMovieCard(movie);
        popularGrid.appendChild(card);
    });
}

function displaySearchResults(movies) {
    resultsGrid.innerHTML = '';
    if (!movies || movies.length === 0) {
        showPopularSection(false);
        showResultsSection(false);
        noResults.classList.remove('hidden');
        return;
    }
    noResults.classList.add('hidden');
    showPopularSection(false);
    showResultsSection(true);
    movies.forEach(function(movie) {
        const card = createMovieCard(movie);
        resultsGrid.appendChild(card);
    });
}

function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    let posterUrl = 'https://via.placeholder.com/500x750?text=No+Image';
    if (movie.poster_path) {
        posterUrl = (movie.poster_path.startsWith('http') ? movie.poster_path : TMDB_POSTER_URL + movie.poster_path);
    }
    
    const rating = (movie.vote_average || 0).toFixed(1);
    const language = languages[movie.original_language] || (movie.original_language ? movie.original_language.toUpperCase() : 'N/A');
    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
    
    card.innerHTML = '<img src="' + posterUrl + '" alt="' + movie.title + '" class="movie-poster" onerror="this.src=\'https://via.placeholder.com/500x750?text=No+Image\'">' +
                     '<div class="movie-overlay"><div class="movie-title">' + (movie.title || 'Untitled') + '</div>' +
                     '<div class="movie-meta"><span class="rating">⭐ ' + rating + '</span>' +
                     '<span class="language-badge">' + language + '</span></div></div>' +
                     '<button class="play-button">▶</button>';
    
    card.addEventListener('click', function() {openModal(movie);});
    return card;
}

function openModal(movie) {
    let posterUrl = 'https://via.placeholder.com/500x750?text=No+Image';
    if (movie.poster_path) {
        posterUrl = (movie.poster_path.startsWith('http') ? movie.poster_path : TMDB_POSTER_URL + movie.poster_path);
    }
    
    const rating = (movie.vote_average || 0).toFixed(1);
    const language = languages[movie.original_language] || (movie.original_language ? movie.original_language.toUpperCase() : 'N/A');
    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
    
    document.getElementById('modal-poster').src = posterUrl;
    document.getElementById('modal-poster').onerror = function() {this.src = 'https://via.placeholder.com/500x750?text=No+Image';};
    document.getElementById('modal-title').textContent = movie.title || 'Untitled';
    document.getElementById('modal-year').textContent = year;
    document.getElementById('modal-rating').innerHTML = '⭐ ' + rating + '/10';
    document.getElementById('modal-language').textContent = language;
    document.getElementById('modal-overview').textContent = movie.overview || 'No description available.';
    
    const playBtn = document.querySelector('.btn-play');
    playBtn.onclick = function() { playTrailer(movie.id); };
    
    movieModal.classList.remove('hidden');
}

function closeModal() {
    movieModal.classList.add('hidden');
}

async function playTrailer(movieId) {
    try {
        const url = TMDB_BASE_URL + '/movie/' + movieId + '/videos?api_key=' + TMDB_API_KEY;
        const response = await fetch(url);
        const data = await response.json();
        const videos = data.results || [];
        
        const trailer = videos.find(function(v) {
            return (v.type === 'Trailer' || v.type === 'Teaser') && v.site === 'YouTube';
        });
        
        if (trailer && trailer.key) {
            const trailerUrl = 'https://www.youtube.com/embed/' + trailer.key + '?autoplay=1';
            const modal = document.createElement('div');
            modal.className = 'video-modal';
            modal.innerHTML = '<div class="video-container"> <button class="video-close">&times;</button> <iframe src="' + trailerUrl + '" allowfullscreen></iframe> </div>';
            document.body.appendChild(modal);
            
            const closeBtn = modal.querySelector('.video-close');
            closeBtn.onclick = function() { modal.remove(); };
            modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
        } else {
            alert('Trailer not available for this movie');
        }
    } catch (error) {
        alert('Could not load trailer. Please try again.');
    }
}

function showLoading(show) {
    loadingSpinner.classList.toggle('hidden', !show);
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function showPopularSection(show) {
    popularSection.classList.toggle('hidden', !show);
}

function showResultsSection(show) {
    resultsSection.classList.toggle('hidden', !show);
}

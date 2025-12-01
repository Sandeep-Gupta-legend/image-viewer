// API Configuration
const ACCESS_KEY = '8nFYqSuHNIXeKsxU4L4F4sG8eDVV6ZEnO1y1dw7HTYE';
const API_URL = 'https://api.unsplash.com/search/photos';

// State
let currentPage = 1;
let currentKeyword = '';
let isLoading = false;
let hasMoreResults = true;

// DOM Elements
const searchInput = document.getElementById('keyword');
const searchBtn = document.getElementById('btn');
const loadMoreBtn = document.getElementById('load');
const imagesContainer = document.getElementById('allimg');
const loadingIndicator = document.getElementById('loading');
const errorMessage = document.getElementById('error');
const errorText = document.getElementById('error-text');
const resultsInfo = document.getElementById('results-info');
const resultsTitle = document.getElementById('search-results-title');
const resultsCount = document.getElementById('results-count');
const emptyState = document.getElementById('empty-state');
const hintTags = document.querySelectorAll('.hint-tag');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Focus on search input
    searchInput.focus();
    
    // Add click event to hint tags
    hintTags.forEach(tag => {
        tag.addEventListener('click', () => {
            searchInput.value = tag.textContent;
            performSearch();
        });
    });
});

// Search button click handler
searchBtn.addEventListener('click', performSearch);

// Enter key handler for search input
searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

// Load more button click handler
loadMoreBtn.addEventListener('click', loadMoreImages);

// Perform search function
function performSearch() {
    const keyword = searchInput.value.trim();
    
    if (!keyword) {
        showError('Please enter a search term');
        searchInput.focus();
        return;
    }
    
    // Reset state for new search
    currentPage = 1;
    currentKeyword = keyword;
    imagesContainer.innerHTML = '';
    loadMoreBtn.classList.add('hidden');
    emptyState.classList.add('hidden');
    errorMessage.classList.add('hidden');
    
    // Show loading indicator
    loadingIndicator.classList.remove('hidden');
    
    // Update results info
    updateResultsInfo(keyword);
    
    // Fetch images
    fetchImages(keyword);
}

// Load more images function
function loadMoreImages() {
    if (isLoading || !hasMoreResults) return;
    
    currentPage++;
    loadMoreBtn.classList.add('hidden');
    fetchImages(currentKeyword, true);
}

// Fetch images from Unsplash API
async function fetchImages(keyword, isLoadMore = false) {
    if (isLoading) return;
    
    isLoading = true;
    
    try {
        const response = await fetch(
            `${API_URL}?query=${encodeURIComponent(keyword)}&client_id=${ACCESS_KEY}&page=${currentPage}&per_page=12`
        );
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Hide loading indicator
        loadingIndicator.classList.add('hidden');
        
        if (!isLoadMore) {
            imagesContainer.innerHTML = '';
        }
        
        if (data.results.length === 0) {
            if (currentPage === 1) {
                imagesContainer.innerHTML = `
                    <div class="empty-state" id="empty-state">
                        <i class="fas fa-search"></i>
                        <h2>No images found for "${keyword}"</h2>
                        <p>Try searching for something else</p>
                    </div>`;
                emptyState.classList.remove('hidden');
            } else {
                hasMoreResults = false;
            }
            return;
        }
        
        // Display images
        displayImages(data.results);
        
        // Update results count
        if (currentPage === 1) {
            resultsCount.textContent = `${data.total} images found`;
            resultsInfo.classList.remove('hidden');
        }
        
        // Show load more button if there are more results
        if (data.total > currentPage * 12) {
            loadMoreBtn.classList.remove('hidden');
            hasMoreResults = true;
        } else {
            hasMoreResults = false;
        }
        
    } catch (error) {
        console.error('Error fetching images:', error);
        loadingIndicator.classList.add('hidden');
        showError('Failed to load images. Please check your connection and try again.');
    } finally {
        isLoading = false;
    }
}

// Display images in the grid
function displayImages(images) {
    images.forEach(image => {
        const imageCard = createImageCard(image);
        imagesContainer.appendChild(imageCard);
    });
}

// Create image card HTML
function createImageCard(image) {
    const card = document.createElement('div');
    card.className = 'singleimg';
    
    const userName = image.user.name || 'Unknown';
    const userImage = image.user.profile_image?.medium || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80';
    const imageUrl = image.urls?.regular || image.urls?.small;
    const imageAlt = image.alt_description || 'Unsplash image';
    const description = image.description || image.alt_description || 'No description available';
    
    card.innerHTML = `
        <div class="firstdiv">
            <img src="${userImage}" alt="${userName}'s profile" class="userimg">
            <p class="username">${userName}</p>
        </div>
        <div class="seconddiv">
            <a href="${image.links?.html || '#'}" target="_blank" rel="noopener noreferrer">
                <img src="${imageUrl}" alt="${imageAlt}" class="mainimg" loading="lazy">
            </a>
            <p class="imgdes">${description}</p>
        </div>
    `;
    
    return card;
}

// Update results info
function updateResultsInfo(keyword) {
    resultsTitle.textContent = `Results for "${keyword}"`;
    resultsInfo.classList.remove('hidden');
}

// Show error message
function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
}

// Hide error message
function hideError() {
    errorMessage.classList.add('hidden');
}
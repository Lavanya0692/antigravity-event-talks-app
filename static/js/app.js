document.addEventListener('DOMContentLoaded', () => {
    // State management
    let releaseNotes = [];
    let filteredNotes = [];
    let selectedNoteId = null;
    let activeTypeFilter = 'all';
    let searchQuery = '';

    // DOM Elements
    const refreshBtn = document.getElementById('refresh-btn');
    const refreshIcon = refreshBtn.querySelector('.btn-spinner');
    const searchInput = document.getElementById('search-input');
    const typeChips = document.getElementById('type-filter-chips');
    const notesFeed = document.getElementById('notes-feed');
    const feedStats = document.getElementById('feed-stats');
    const loader = document.getElementById('loader');
    const errorState = document.getElementById('error-state');
    const errorMessage = document.getElementById('error-message');
    const retryBtn = document.getElementById('retry-btn');
    const emptyState = document.getElementById('empty-state');
    const tweetTextarea = document.getElementById('tweet-textarea');
    const charCount = document.getElementById('char-count');
    const tweetBtn = document.getElementById('tweet-btn');

    // Fetch release notes from backend
    async function fetchReleaseNotes() {
        showLoader();
        try {
            const response = await fetch('/api/release-notes');
            const result = await response.json();
            
            if (result.success) {
                releaseNotes = result.data;
                applyFilters();
                hideLoader();
            } else {
                showError(result.error || 'Failed to fetch release notes feed.');
            }
        } catch (error) {
            showError('Network error. Make sure your server is running and try again.');
        }
    }

    // Loader state helpers
    function showLoader() {
        loader.classList.remove('hidden');
        notesFeed.classList.add('hidden');
        errorState.classList.add('hidden');
        emptyState.classList.add('hidden');
        refreshIcon.classList.add('spinning');
        refreshBtn.disabled = true;
    }

    function hideLoader() {
        loader.classList.add('hidden');
        notesFeed.classList.remove('hidden');
        refreshIcon.classList.remove('spinning');
        refreshBtn.disabled = false;
    }

    function showError(msg) {
        hideLoader();
        errorMessage.textContent = msg;
        errorState.classList.remove('hidden');
        notesFeed.classList.add('hidden');
    }

    // Apply Filter & Search logic
    function applyFilters() {
        filteredNotes = releaseNotes.filter(note => {
            // Type Match
            const matchesType = activeTypeFilter === 'all' || 
                note.type.toLowerCase() === activeTypeFilter.toLowerCase();
            
            // Search Query Match
            const cleanQuery = searchQuery.trim().toLowerCase();
            const matchesSearch = !cleanQuery || 
                note.type.toLowerCase().includes(cleanQuery) ||
                note.date.toLowerCase().includes(cleanQuery) ||
                note.text.toLowerCase().includes(cleanQuery);
            
            return matchesType && matchesSearch;
        });

        renderFeed();
    }

    // Render feed
    function renderFeed() {
        notesFeed.innerHTML = '';
        feedStats.textContent = `Showing ${filteredNotes.length} update${filteredNotes.length === 1 ? '' : 's'}`;

        if (filteredNotes.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }
        emptyState.classList.add('hidden');

        filteredNotes.forEach(note => {
            const card = document.createElement('article');
            card.className = `note-card ${selectedNoteId === note.id ? 'selected' : ''}`;
            card.id = `card-${note.id}`;
            card.dataset.id = note.id;

            const badgeClass = `badge-${note.type.toLowerCase()}`;
            const badgeType = note.type || 'General';

            card.innerHTML = `
                <div class="card-header">
                    <div class="card-meta">
                        <span class="badge ${badgeClass}">${badgeType}</span>
                        <span class="card-date">${note.date}</span>
                    </div>
                    ${note.link ? `
                        <a href="${note.link}" target="_blank" rel="noopener noreferrer" class="card-link" title="View Source Release Note" aria-label="View source for update on ${note.date}">
                            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                <polyline points="15 3 21 3 21 9"></polyline>
                                <line x1="10" y1="14" x2="21" y2="3"></line>
                            </svg>
                        </a>
                    ` : ''}
                </div>
                <div class="card-content">
                    ${note.html}
                </div>
            `;

            // Card click behavior to select for Tweet
            card.addEventListener('click', (e) => {
                // If clicked on a source link, don't trigger selection
                if (e.target.closest('.card-link') || e.target.closest('a')) {
                    return;
                }
                selectNote(note);
            });

            notesFeed.appendChild(card);
        });
    }

    // Select release note and prepare Tweet draft
    function selectNote(note) {
        // Deselect previous
        if (selectedNoteId) {
            const prevCard = document.getElementById(`card-${selectedNoteId}`);
            if (prevCard) prevCard.classList.remove('selected');
        }

        selectedNoteId = note.id;
        const newCard = document.getElementById(`card-${selectedNoteId}`);
        if (newCard) newCard.classList.add('selected');

        // Build elegant default Tweet format:
        // 🚀 BigQuery [Type] Update ([Date])
        // [Text snippet truncated to fit with link]
        // Info: [Link]
        const prefix = `🚀 BigQuery ${note.type} (${note.date}):\n`;
        const suffix = `\n\nInfo: ${note.link}`;
        const availableLength = 280 - prefix.length - suffix.length;

        let mainText = note.text;
        if (mainText.length > availableLength) {
            mainText = mainText.substring(0, availableLength - 3) + '...';
        }

        tweetTextarea.value = `${prefix}${mainText}${suffix}`;
        updateCharCount();
    }

    // Update Tweet character counter and enable/disable Tweet button
    function updateCharCount() {
        const text = tweetTextarea.value;
        const len = text.length;
        charCount.textContent = len;

        // Visual alerts for character count
        charCount.parentElement.classList.remove('warning', 'danger');
        if (len > 280) {
            charCount.parentElement.classList.add('danger');
            tweetBtn.disabled = true;
        } else if (len > 250) {
            charCount.parentElement.classList.add('warning');
            tweetBtn.disabled = false;
        } else {
            tweetBtn.disabled = len === 0;
        }
    }

    // Event Listeners
    refreshBtn.addEventListener('click', fetchReleaseNotes);
    retryBtn.addEventListener('click', fetchReleaseNotes);

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        applyFilters();
    });

    typeChips.addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;

        // Update active class
        typeChips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        activeTypeFilter = chip.dataset.type;
        applyFilters();
    });

    tweetTextarea.addEventListener('input', updateCharCount);

    tweetBtn.addEventListener('click', () => {
        const text = tweetTextarea.value;
        if (text && text.length <= 280) {
            const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
            window.open(twitterUrl, '_blank', 'noopener,noreferrer');
        }
    });

    // Initial Fetch
    fetchReleaseNotes();
});

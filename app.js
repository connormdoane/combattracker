let combatants = [];
let currentType = 'player';
let combatStarted = false;
let currentTurnIndex = 0;
let round = 1;
let history = [];
let pendingCombatant = null;

function setType(type) {
    currentType = type;
    document.querySelector('.player-btn').classList.toggle('active', type === 'player');
    document.querySelector('.monster-btn').classList.toggle('active', type === 'monster');
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        addCombatant();
    }
}

function addCombatant() {
    const nameInput = document.getElementById('name-input');
    const initInput = document.getElementById('initiative-input');

    const name = nameInput.value.trim();
    const initiative = parseInt(initInput.value);

    if (!name) {
        nameInput.focus();
        return;
    }

    if (isNaN(initiative)) {
        initInput.focus();
        return;
    }

    const combatant = {
        id: Date.now(),
        name,
        initiative,
        type: currentType,
        tiebreaker: 0
    };

    // Check for initiative ties
    const tiedCombatants = combatants.filter(c => c.initiative === initiative);

    if (tiedCombatants.length > 0) {
        // Store pending combatant and show modal
        pendingCombatant = combatant;
        showTieModal(combatant, tiedCombatants);
    } else {
        finishAddingCombatant(combatant);
    }

    nameInput.value = '';
    initInput.value = '';
    nameInput.focus();
}

function showTieModal(newCombatant, tiedCombatants) {
    const modal = document.getElementById('tie-modal');
    const message = document.getElementById('tie-message');
    const options = document.getElementById('tie-options');

    message.textContent = `Multiple combatants have initiative ${newCombatant.initiative}. Select position for ${newCombatant.name}:`;

    // Create option buttons showing where to insert the new combatant
    let html = '';

    // Option to go first (before all existing tied combatants)
    html += `<button class="btn-tie-option" onclick="resolveTie(0)">
        <span class="option-init">${newCombatant.initiative}</span>
        <span class="option-badge ${newCombatant.type}">${newCombatant.type === 'player' ? 'PC' : 'MON'}</span>
        <span class="option-name">Goes <strong>first</strong> (before ${tiedCombatants[0].name})</span>
    </button>`;

    // Options to go after each existing tied combatant
    tiedCombatants.forEach((c, index) => {
        const isLast = index === tiedCombatants.length - 1;
        const label = isLast ? 'Goes <strong>last</strong>' : `Goes after <strong>${c.name}</strong>`;
        const afterText = isLast ? `(after ${c.name})` : `(before ${tiedCombatants[index + 1].name})`;

        html += `<button class="btn-tie-option" onclick="resolveTie(${index + 1})">
            <span class="option-init">${newCombatant.initiative}</span>
            <span class="option-badge ${newCombatant.type}">${newCombatant.type === 'player' ? 'PC' : 'MON'}</span>
            <span class="option-name">${label} ${afterText}</span>
        </button>`;
    });

    options.innerHTML = html;
    modal.classList.add('active');
}

function resolveTie(position) {
    const modal = document.getElementById('tie-modal');
    modal.classList.remove('active');

    if (!pendingCombatant) return;

    // Get all combatants with the same initiative, sorted by their current tiebreaker
    const tiedCombatants = combatants
        .filter(c => c.initiative === pendingCombatant.initiative)
        .sort((a, b) => a.tiebreaker - b.tiebreaker);

    // Assign tiebreaker value based on position
    // Position 0 = goes first (lowest tiebreaker)
    // Position N = goes after Nth existing combatant
    if (position === 0) {
        // Goes first - give it a tiebreaker lower than all existing
        const minTiebreaker = tiedCombatants.length > 0 ? Math.min(...tiedCombatants.map(c => c.tiebreaker)) : 0;
        pendingCombatant.tiebreaker = minTiebreaker - 1;
    } else {
        // Goes after position-1 combatant
        const afterCombatant = tiedCombatants[position - 1];
        const nextCombatant = tiedCombatants[position];

        if (nextCombatant) {
            // Insert between two combatants
            pendingCombatant.tiebreaker = (afterCombatant.tiebreaker + nextCombatant.tiebreaker) / 2;
        } else {
            // Goes last
            pendingCombatant.tiebreaker = afterCombatant.tiebreaker + 1;
        }
    }

    finishAddingCombatant(pendingCombatant);
    pendingCombatant = null;
}

function finishAddingCombatant(combatant) {
    combatants.push(combatant);
    sortCombatants();

    if (combatStarted) {
        saveState();
        const activeId = combatants[currentTurnIndex]?.id;
        sortCombatants();
        if (activeId) {
            currentTurnIndex = combatants.findIndex(c => c.id === activeId);
            if (currentTurnIndex === -1) currentTurnIndex = 0;
        }
    }

    renderCombatants();
}

function sortCombatants() {
    combatants.sort((a, b) => {
        // First sort by initiative (descending)
        if (b.initiative !== a.initiative) {
            return b.initiative - a.initiative;
        }
        // Then by tiebreaker (ascending - lower goes first)
        return a.tiebreaker - b.tiebreaker;
    });
}

function removeCombatant(id) {
    if (combatStarted) {
        saveState();
        const removedIndex = combatants.findIndex(c => c.id === id);
        combatants = combatants.filter(c => c.id !== id);

        if (combatants.length === 0) {
            endCombat();
            return;
        }

        if (removedIndex < currentTurnIndex) {
            currentTurnIndex--;
        } else if (removedIndex === currentTurnIndex) {
            if (currentTurnIndex >= combatants.length) {
                currentTurnIndex = 0;
                round++;
            }
        }
    } else {
        combatants = combatants.filter(c => c.id !== id);
    }

    renderCombatants();
}

function formatElapsedTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
}

function getElapsedTime() {
    // Each completed round = 6 seconds
    // Current round is in progress, so we count completed rounds
    const completedRounds = round - 1;
    return completedRounds * 6;
}

function renderCombatants() {
    const list = document.getElementById('combatant-list');
    const startBtn = document.getElementById('start-btn');
    const combatControls = document.getElementById('combat-controls');
    const combatInfo = document.getElementById('combat-info');
    const roundDisplay = document.getElementById('round-display');
    const timerDisplay = document.getElementById('timer-display');

    if (combatants.length === 0) {
        list.innerHTML = '<li class="empty-state">No combatants added yet</li>';
        startBtn.style.display = 'none';
        combatControls.style.display = 'none';
        combatInfo.style.display = 'none';
        return;
    }

    list.innerHTML = combatants.map((c, index) => `
        <li class="combatant-item ${c.type}${combatStarted && index === currentTurnIndex ? ' active' : ''}">
            <span class="initiative">${c.initiative}</span>
            <span class="type-badge ${c.type}">${c.type === 'player' ? 'PC' : 'MON'}</span>
            <span class="name">
                ${c.name}
                ${combatStarted && index === currentTurnIndex ? '<span class="turn-indicator">← Current</span>' : ''}
            </span>
            <div class="combatant-actions">
                ${combatStarted && index !== currentTurnIndex ? `<button class="btn-goto" onclick="jumpToTurn(${index})">Go To</button>` : ''}
                <button class="btn-remove" onclick="removeCombatant(${c.id})">Remove</button>
            </div>
        </li>
    `).join('');

    if (combatStarted) {
        startBtn.style.display = 'none';
        combatControls.style.display = 'flex';
        combatInfo.style.display = 'flex';
        roundDisplay.textContent = `Round ${round}`;
        timerDisplay.textContent = `Elapsed: ${formatElapsedTime(getElapsedTime())}`;
    } else {
        startBtn.style.display = 'block';
        combatControls.style.display = 'none';
        combatInfo.style.display = 'none';
    }
}

function saveState() {
    history.push({
        combatants: JSON.parse(JSON.stringify(combatants)),
        currentTurnIndex,
        round
    });
    if (history.length > 100) {
        history.shift();
    }
}

function startCombat() {
    if (combatants.length === 0) return;

    combatStarted = true;
    currentTurnIndex = 0;
    round = 1;
    history = [];
    renderCombatants();
}

function nextTurn() {
    if (!combatStarted || combatants.length === 0) return;

    saveState();
    currentTurnIndex++;

    if (currentTurnIndex >= combatants.length) {
        currentTurnIndex = 0;
        round++;
    }

    renderCombatants();
}

function jumpToTurn(index) {
    if (!combatStarted || index < 0 || index >= combatants.length) return;

    saveState();
    currentTurnIndex = index;
    renderCombatants();
}

function undoTurn() {
    if (history.length === 0) return;

    const prevState = history.pop();
    combatants = prevState.combatants;
    currentTurnIndex = prevState.currentTurnIndex;
    round = prevState.round;

    renderCombatants();
}

function endCombat() {
    combatStarted = false;
    currentTurnIndex = 0;
    round = 1;
    history = [];
    renderCombatants();
}

document.addEventListener('DOMContentLoaded', function() {
    renderCombatants();
});

const state = { bootstrap: null, game: null, activeTab: 'calendar', profileId: null };

async function api(path, options = {}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options });
  return res.json();
}

function byId(id) { return document.getElementById(id); }

async function init() {
  state.bootstrap = await api('/api/bootstrap');
  const profiles = await api('/api/profiles');
  renderProfileSetup(profiles);

  byId('nextDayBtn').onclick = async () => {
    state.game = await api(`/api/next-day/${state.profileId}`, { method: 'POST' });
    renderDashboard();
  };

  document.querySelectorAll('.tabs button').forEach((btn) => {
    btn.onclick = () => {
      state.activeTab = btn.dataset.tab;
      renderTab();
    };
  });
}

function renderProfileSetup(profiles) {
  const section = byId('profileSection');
  const clubOptions = state.bootstrap.clubs.map((c) => `<option value="${c.id}">${c.name} (${c.leagueId})</option>`).join('');
  const profileOptions = profiles.map((p) => `<option value="${p.id}">${p.managerName} - ${clubName(p.clubId)}</option>`).join('');
  section.innerHTML = `
    <h2>Profile Selection</h2>
    <div>
      <select id="existingProfile"><option value="">Load existing profile</option>${profileOptions}</select>
      <button id="loadBtn">Load</button>
    </div>
    <h3>Create New Manager</h3>
    <input id="managerName" placeholder="Manager Name" />
    <select id="clubSelect">${clubOptions}</select>
    <button id="createBtn">Create Career</button>
  `;
  byId('loadBtn').onclick = async () => {
    const id = byId('existingProfile').value;
    if (!id) return;
    state.profileId = id;
    state.game = await api(`/api/state/${id}`);
    onLoaded();
  };
  byId('createBtn').onclick = async () => {
    const managerName = byId('managerName').value || 'Manager';
    const clubId = byId('clubSelect').value;
    const profile = await api('/api/profiles', { method: 'POST', body: JSON.stringify({ managerName, clubId }) });
    state.profileId = profile.id;
    state.game = await api(`/api/state/${profile.id}`);
    onLoaded();
  };
}

function onLoaded() {
  byId('profileSection').classList.add('hidden');
  byId('dashboard').classList.remove('hidden');
  renderDashboard();
}

function renderDashboard() {
  const { profile } = state.game;
  byId('dateLabel').textContent = `Date: ${profile.currentDate}`;
  byId('clubLabel').textContent = `${clubName(profile.clubId)} | Board: ${profile.boardConfidence}`;
  renderTab();
}

function renderTab() {
  const c = byId('tabContent');
  if (!state.game) return;
  const { todayFixtures, nextFixtures, players, tables, leagues, profile, offers, latestResults } = state.game;

  if (state.activeTab === 'calendar') {
    c.innerHTML = `<h3>Today Fixtures</h3><div class="list">${todayFixtures.map(f => `<p>${f.competition}: ${clubName(f.homeClubId)} vs ${clubName(f.awayClubId)}</p>`).join('') || '<p>No matches today.</p>'}
      <h4>Upcoming</h4>${nextFixtures.map(f => `<p>${f.date} - ${f.competition}: ${clubName(f.homeClubId)} vs ${clubName(f.awayClubId)}</p>`).join('')}</div>
      <h4>Latest Results</h4>${latestResults.map(r => `<p>${r.competition}: ${clubName(r.homeClubId)} ${r.homeGoals}-${r.awayGoals} ${clubName(r.awayClubId)} | xG ${r.stats.xgHome}-${r.stats.xgAway}</p>`).join('')}`;
  }

  if (state.activeTab === 'squad') {
    c.innerHTML = `<h3>Squad</h3><table class="table"><tr><th>Name</th><th>Pos</th><th>OVR</th><th>POT</th><th>Age</th><th>Morale</th><th>Value</th></tr>
      ${players.map(p => `<tr><td>${p.name}</td><td>${p.position}</td><td>${p.overall}</td><td>${p.potential}</td><td>${p.age}</td><td>${p.morale}</td><td>€${Number(p.marketValue).toLocaleString()}</td></tr>`).join('')}</table>`;
  }

  if (state.activeTab === 'tactics') {
    c.innerHTML = `<h3>Tactics</h3>
      <label>Style</label><select id="style"><option>balanced</option><option>attacking</option><option>defensive</option></select>
      <label>Pressing</label><input id="pressing" type="range" min="10" max="100" value="${profile.tactics.pressing}" />
      <label>Formation</label><select id="formation"><option>4-3-3</option><option>4-2-3-1</option><option>3-5-2</option><option>4-4-2</option></select>
      <button id="saveTactics">Save</button>`;
    setTimeout(() => {
      byId('style').value = profile.tactics.style;
      byId('formation').value = profile.tactics.formation;
      byId('saveTactics').onclick = async () => {
        await api(`/api/tactics/${state.profileId}`, {
          method: 'POST',
          body: JSON.stringify({ style: byId('style').value, pressing: Number(byId('pressing').value), formation: byId('formation').value })
        });
        state.game = await api(`/api/state/${state.profileId}`);
        renderDashboard();
      };
    }, 0);
  }

  if (state.activeTab === 'transfers') {
    c.innerHTML = `<h3>Transfer Offers</h3>${offers.map(o => `<div class="card"><p>${clubName(o.fromClubId)} offers €${o.offer.toLocaleString()} for ${state.game.players.find(p => p.id === o.playerId)?.name || o.playerId}</p>
      <button onclick="respond('${o.id}','accept')">Accept</button>
      <button onclick="respond('${o.id}','reject')">Reject</button>
      <button onclick="respond('${o.id}','counter')">Counter +10%</button></div>`).join('') || '<p>No active offers.</p>'}
      <p>Budget: €${profile.transferBudget.toLocaleString()} | Wage Budget: €${profile.wageBudget.toLocaleString()}</p>`;
  }

  if (state.activeTab === 'competitions') {
    const leagueRows = (leagueId) => tables[leagueId].sort((a,b) => b.points - a.points || (b.gf - b.ga) - (a.gf - a.ga)).map((r, i) => `<tr><td>${i+1}</td><td>${clubName(r.clubId)}</td><td>${r.played}</td><td>${r.points}</td><td>${r.gf}-${r.ga}</td></tr>`).join('');
    c.innerHTML = `<h3>Leagues & UCL</h3>${leagues.map(l => `<h4>${l.name}</h4><table class="table"><tr><th>#</th><th>Club</th><th>P</th><th>Pts</th><th>GD</th></tr>${leagueRows(l.id)}</table>`).join('')}
      <h4>UCL Groups (fixed draw)</h4>${Object.entries(state.bootstrap.uclGroups).map(([g, teams]) => `<p>Group ${g}: ${teams.join(', ')}</p>`).join('')}`;
  }

  if (state.activeTab === 'manager') {
    c.innerHTML = `<h3>Manager Profile</h3><p>Name: ${profile.managerName}</p><p>Reputation: ${profile.reputation}</p><p>Board Confidence: ${profile.boardConfidence}</p><p>Objectives:</p><ul>${profile.objectives.map(o => `<li>${o}</li>`).join('')}</ul>`;
  }

  if (state.activeTab === 'inbox') {
    c.innerHTML = `<h3>Inbox & News</h3><div class="list">${profile.inbox.slice().reverse().map(m => `<p>${m}</p>`).join('')}</div>`;
  }
}

window.respond = async (offerId, action) => {
  const offer = state.game.offers.find(o => o.id === offerId);
  const counter = action === 'counter' ? Math.round(offer.offer * 1.1) : undefined;
  await api(`/api/offer/${state.profileId}`, { method: 'POST', body: JSON.stringify({ offerId, action, counter }) });
  state.game = await api(`/api/state/${state.profileId}`);
  renderDashboard();
};

function clubName(id) {
  return state.bootstrap.clubs.find((c) => c.id === id)?.name || id;
}

init();

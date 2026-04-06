const DB = {
  fivem: [
    { name: 'ESX Framework', meta: 'Framework RP complet · Lua · 47k stars', badge: 'Framework', filter: 'framework' },
    { name: 'QBCore Framework', meta: 'Framework moderne · Performant · Actif', badge: 'Framework', filter: 'framework' },
    { name: 'vrp_banking', meta: 'Système bancaire VRP · Multi-compte', badge: 'Script', filter: 'script' },
    { name: 'esx_ambulancejob', meta: 'Job ambulancier complet · ESX compatible', badge: 'Script', filter: 'script' },
    { name: 'Los Santos Roleplay', meta: 'Serveur RP · 200 slots · ESX', badge: 'Serveur', filter: 'server' },
    { name: 'Liberty City Map', meta: 'Map custom · 1.2 GB · High detail', badge: 'Map', filter: 'map' },
    { name: 'Real Cars Pack', meta: '142 véhicules · Sons réalistes · LOD', badge: 'Véhicule', filter: 'vehicle' },
    { name: 'pma-voice', meta: 'Proximité vocale · WebRTC · Low latency', badge: 'Script', filter: 'script' },
    { name: 'ox_inventory', meta: 'Inventaire avancé · Drag & drop · Slots', badge: 'Script', filter: 'script' },
    { name: 'Midnight Network', meta: 'Serveur PvP/RP · QBCore · 500 slots', badge: 'Serveur', filter: 'server' },
  ],
  mc: [
    { name: 'EssentialsX', meta: 'Plugin essentiel · Commandes de base · Stable', badge: 'Plugin', filter: 'plugin' },
    { name: 'WorldEdit', meta: 'Édition terrain · Sélection 3D · FAWE', badge: 'Plugin', filter: 'plugin' },
    { name: 'Paper MC', meta: 'Serveur performant · Fork Spigot · 1.20.x', badge: 'Serveur', filter: 'server' },
    { name: 'LuckPerms', meta: 'Gestion permissions · API · UUID based', badge: 'Plugin', filter: 'plugin' },
    { name: 'Optifine', meta: 'Optimisation graphique · Shaders support', badge: 'Mod', filter: 'mod' },
    { name: 'Create Mod', meta: 'Automatisation · Engrenages · Bâtisseur', badge: 'Mod', filter: 'mod' },
    { name: 'Faithful 32x', meta: 'Texture pack · Fidèle au vanilla · HD', badge: 'Texture', filter: 'texture' },
    { name: 'Vanilla Tweaks', meta: 'Datapack QoL · No craft · Armored elytra', badge: 'Datapack', filter: 'datapack' },
    { name: 'Survival Elite SMP', meta: 'Serveur Survie · 1.20.4 · 100 joueurs', badge: 'Serveur', filter: 'server' },
    { name: 'Vault', meta: 'API économie · Compatible ESS · Standard', badge: 'Plugin', filter: 'plugin' },
  ],
  other: [
    { name: 'Discord.js', meta: 'Librairie bot Discord · Node.js · v14', badge: 'Librairie', filter: 'library' },
    { name: 'MySQL2', meta: 'Driver MySQL · Promise · Prepared statements', badge: 'Librairie', filter: 'library' },
    { name: 'Cloudflare API', meta: 'DNS · CDN · DDoS protection · REST', badge: 'API', filter: 'api' },
    { name: 'ngrok', meta: 'Tunnel HTTPS · Dev local · Stable', badge: 'Outil', filter: 'tool' },
    { name: 'Pterodactyl', meta: 'Panel serveur · Docker · Multi-node', badge: 'Outil', filter: 'tool' },
    { name: 'Admin Dashboard Template', meta: 'HTML/CSS · Dark mode · Responsive', badge: 'Template', filter: 'template' },
    { name: 'Twitch API', meta: 'Streams · Clips · Webhooks · OAuth2', badge: 'API', filter: 'api' },
    { name: 'Redis', meta: 'Cache in-memory · Sessions · Pub/sub', badge: 'Outil', filter: 'tool' },
    { name: 'Bot Template Base', meta: 'Discord bot · Slash commands · Handler', badge: 'Template', filter: 'template' },
    { name: 'Axios', meta: 'HTTP client · Promise · Interceptors', badge: 'Librairie', filter: 'library' },
  ]
};

const activeFilters = { fivem: 'all', mc: 'all', other: 'all' };

document.querySelectorAll('.filter-row').forEach(row => {
  const section = row.id.replace('-filters', '');
  row.querySelectorAll('.tag').forEach(tag => {
    tag.addEventListener('click', () => {
      row.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
      tag.classList.add('active');
      activeFilters[section] = tag.dataset.filter;
    });
  });
});

document.querySelectorAll('.search-input').forEach(input => {
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const section = input.id.replace('-input', '');
      doSearch(section);
    }
  });
});

const discordInput = document.getElementById('discord-input');
let discordDebounce;

function hideLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  loader.style.display = 'none';
}

function updateLoader(percent) {
  const fill = document.getElementById('loader-bar-fill');
  if (!fill) return;
  fill.style.width = `${percent}%`;
}

let audioContext = null;
let audioBuffer = null;
let audioSource = null;

function loadAudio() {
  const status = document.getElementById('music-status');
  if (!status) return;

  status.textContent = 'Chargement de la musique...';

  fetch('Jul.mp3')
    .then(response => response.arrayBuffer())
    .then(arrayBuffer => {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      return audioContext.decodeAudioData(arrayBuffer);
    })
    .then(buffer => {
      audioBuffer = buffer;
      status.textContent = 'Musique prête';
      // Do not auto-play; wait for user interaction
    })
    .catch(err => {
      console.error('Erreur chargement musique:', err);
      status.textContent = 'Musique non disponible';
    });
}

function playAudio() {
  if (!audioContext || !audioBuffer) return;

  try {
    audioSource = audioContext.createBufferSource();
    audioSource.buffer = audioBuffer;
    audioSource.connect(audioContext.destination);
    audioSource.loop = true; // Loop the music
    audioSource.start(0);
    document.getElementById('music-status').textContent = 'Musique en cours';
  } catch (err) {
    console.error('Erreur lecture musique:', err);
    document.getElementById('music-status').textContent = 'Cliquez pour activer la musique';
    // Add click to resume
    const loader = document.getElementById('loader');
    if (loader) {
      loader.addEventListener('click', () => {
        if (audioContext && audioContext.state === 'suspended') {
          audioContext.resume().then(() => {
            playAudio();
          });
        }
      }, { once: true });
    }
  }
}

function stopAudio() {
  if (audioSource) {
    try {
      audioSource.stop();
    } catch (e) {
      // ignore
    }
    audioSource = null;
  }
}

function startLoader(minDurationMs = 10000) {
  const start = performance.now();
  let readyReceived = false;

  function stopLoader() {
    updateLoader(100);
    stopAudio();
    setTimeout(hideLoader, 150);
  }

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(95, (elapsed / minDurationMs) * 95);
    updateLoader(progress);

    if (readyReceived && elapsed >= minDurationMs) {
      stopLoader();
    } else {
      requestAnimationFrame(tick);
    }
  }

  // Poll /ready until server says ready
  const poll = setInterval(() => {
    fetch('/ready')
      .then(r => r.json())
      .then(data => {
        if (!data) return;
        if (data.ready) {
          readyReceived = true;
          clearInterval(poll);
          playAudio(); // start playing once backend is ready
        }
      })
      .catch(() => {
        // ignore - keep polling
      });
  }, 250);

  requestAnimationFrame(tick);
}

if (discordInput) {
  discordInput.addEventListener('input', () => {
    clearTimeout(discordDebounce);
    const value = discordInput.value.trim();
    // Discord IDs are numeric snowflakes (typically 17-19 digits)
    if (!/^\d{17,19}$/.test(value)) return;

    discordDebounce = setTimeout(() => {
      // Search across Discord, FiveM, and Minecraft using the same ID
      doSearch('discord', value);
      doSearch('fivem', value);
      doSearch('mc', value);
    }, 450);
  });
}

window.addEventListener('load', () => {
  const startBtn = document.getElementById('start-loader-btn');
  const status = document.getElementById('music-status');

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      startBtn.disabled = true;
      startBtn.textContent = 'Chargement...';
      if (status) status.textContent = 'Chargement de la musique...';
      loadAudio();
      startLoader(10000); // 10s
    });
  }
});

function formatTimestamp(ts) {
  if (!ts) return 'N/A';
  const num = Number(ts);
  if (Number.isNaN(num)) return ts;
  const date = new Date(num * 1000);
  return date.toLocaleString();
}

function copyToClipboard(text) {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {
      // ignore
    });
  } else {
    const dummy = document.createElement('textarea');
    dummy.value = text;
    dummy.style.position = 'fixed';
    dummy.style.opacity = '0';
    document.body.appendChild(dummy);
    dummy.select();
    document.execCommand('copy');
    document.body.removeChild(dummy);
  }
}

function doSearch(section, overrideQuery) {
  const query = (overrideQuery ?? document.getElementById(section + '-input').value).trim();
  if (!query) return;

  const container = document.getElementById(section + '-results');
  const list = document.getElementById(section + '-list');
  const count = document.getElementById(section + '-count');

  // Sections without backend support yet
  if (['adresse', 'email', 'social'].includes(section)) {
    container.classList.add('visible');
    count.textContent = `Recherche non disponible pour "${query}"`;
    list.innerHTML = '<div class="empty-state">Fonctionnalité à venir.</div>';
    return;
  }

  container.classList.add('visible');
  count.textContent = 'Recherche en cours...';
  list.innerHTML = '';

  fetch(`/search?query=${encodeURIComponent(query)}&type=${section}`)
    .then(response => response.json())
    .then(data => {
      const results = data.results || [];
      count.textContent = results.length + ' résultat' + (results.length !== 1 ? 's' : '') + ` pour "${query}"`;

      if (results.length === 0) {
        list.innerHTML = '<div class="empty-state">Aucun résultat trouvé.<br>Essayez un autre terme.</div>';
        return;
      }

      if (section === 'discord') {
        list.innerHTML = results.map((item, i) => `
          <div class="result-item" style="animation-delay:${i * 0.05}s">
            <div>
              <div class="result-name">${item.username || 'N/A'} <span class="result-sub">#${item.id || 'N/A'}</span></div>
              <div class="result-meta">
                Email: ${item.email || 'N/A'}<br>
                Vérifié: ${item.verified || 'N/A'} | Premium: ${item.premium_type || 'N/A'} (${item.premium_until || 'N/A'})<br>
                Localisation: ${item.location || 'N/A'} | Pays: ${item.country || 'N/A'}<br>
                Téléphone: ${item.phone || 'N/A'} | MFA: ${item.mfa_enabled || 'N/A'}<br>
                Dernière connexion: ${formatTimestamp(item.last_seen)}
              </div>
              <div class="result-actions">
                <button class="result-action" type="button" onclick="copyToClipboard('${item.id}')">Copier l'ID</button>
                <a class="result-action" href="https://discord.com/users/${item.id}" target="_blank" rel="noopener">Voir sur Discord</a>
              </div>
            </div>
            <span class="result-badge">Discord</span>
          </div>
        `).join('');
      } else if (section === 'fivem') {
        list.innerHTML = results.map((item, i) => `
          <div class="result-item" style="animation-delay:${i * 0.05}s">
            <div>
              <div class="result-name">${item.name || 'N/A'}</div>
              <div class="result-meta">IP: ${item.endpoint || 'N/A'} | Identifiers: ${item.identifiers ? item.identifiers.join(', ') : 'N/A'}</div>
            </div>
            <span class="result-badge">FiveM</span>
          </div>
        `).join('');
      } else if (section === 'mc') {
        list.innerHTML = results.map((item, i) => `
          <div class="result-item" style="animation-delay:${i * 0.05}s">
            <div>
              <div class="result-name">${item.username || 'N/A'}</div>
              <div class="result-meta">Email: ${item.email || 'N/A'} | Location: ${item.location || 'N/A'}</div>
            </div>
            <span class="result-badge">Minecraft</span>
          </div>
        `).join('');
      } else if (section === 'virustotal') {
        list.innerHTML = results.map((item, i) => `
          <div class="result-item" style="animation-delay:${i * 0.05}s">
            <div>
              <div class="result-name">Scan Results</div>
              <div class="result-meta">
                Status: ${item.data?.attributes?.status || 'N/A'}<br>
                Malicious: ${item.data?.attributes?.stats?.malicious || 'N/A'}<br>
                Suspicious: ${item.data?.attributes?.stats?.suspicious || 'N/A'}<br>
                Harmless: ${item.data?.attributes?.stats?.harmless || 'N/A'}<br>
                Undetected: ${item.data?.attributes?.stats?.undetected || 'N/A'}
              </div>
            </div>
            <span class="result-badge">VirusTotal</span>
          </div>
        `).join('');
      } else if (section === 'phone') {
        list.innerHTML = results.map((item, i) => `
          <div class="result-item" style="animation-delay:${i * 0.05}s">
            <div>
              <div class="result-name">${item.phone || item.international_number || 'N/A'}</div>
              <div class="result-meta">
                Statut: ${item.status || 'N/A'}<br>
                Valide: ${item.phone_valid ? 'Oui' : (item.phone_valid === false ? 'Non' : 'N/A')}<br>
                Pays: ${item.country || 'N/A'} (${item.country_code || 'N/A'})<br>
                Région: ${item.phone_region || 'N/A'}<br>
                Type: ${item.phone_type || 'N/A'}<br>
                Préfixe: +${item.country_prefix || 'N/A'}<br>
                Origine local: ${item.local_number || 'N/A'} | International: ${item.international_number || 'N/A'}<br>
                Opérateur: ${item.carrier || 'N/A'}
              </div>
            </div>
            <span class="result-badge">Phone</span>
          </div>
        `).join('');
      }
    })
    .catch(err => {
      count.textContent = 'Erreur de recherche';
      list.innerHTML = '<div class="empty-state">Erreur lors de la recherche.</div>';
      console.error(err);
    });
}
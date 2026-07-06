/**
 * Étape A : l'utilisateur saisit un mot de passe qu'il utilise, le site
 * calcule sa force et son temps de craquage estimé en direct.
 */

(function () {
  const champMotDePasse = document.getElementById("password-a-input");
  const boutonAfficher = document.getElementById("password-a-toggle");
  const zoneResultat = document.getElementById("password-a-result");
  const zoneConseils = document.getElementById("password-a-tips");
  const zoneVide = document.getElementById("password-a-empty-state");
  const zoneHash = document.getElementById("password-a-hash");

  if (!champMotDePasse) return;

  boutonAfficher.addEventListener("click", () => {
    const estMasque = champMotDePasse.type === "password";
    champMotDePasse.type = estMasque ? "text" : "password";
    boutonAfficher.textContent = estMasque ? "Masquer" : "Afficher";
    boutonAfficher.setAttribute("aria-pressed", String(estMasque));
  });

  let minuteur = null;
  champMotDePasse.addEventListener("input", () => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => evaluerMotDePasse(champMotDePasse.value), 150);
  });

  function evaluerMotDePasse(motDePasse) {
    if (!motDePasse) {
      zoneResultat.innerHTML = "";
      zoneConseils.innerHTML = "";
      zoneVide.hidden = false;
      afficherHash("");
      return;
    }
    zoneVide.hidden = true;

    const resultat = zxcvbn(motDePasse);
    afficherForceDans(zoneResultat, resultat);
    afficherConseils(motDePasse, resultat);
    afficherHash(motDePasse);
  }

  let jetonHash = 0;

  /**
   * Calcule et affiche le hash SHA-256 du mot de passe, à titre pédagogique.
   * Le calcul se fait entièrement dans le navigateur (Web Crypto API) :
   * rien n'est jamais transmis sur le réseau.
   * @param {string} motDePasse
   */
  async function afficherHash(motDePasse) {
    if (!zoneHash) return;

    if (!motDePasse) {
      zoneHash.textContent = "—";
      return;
    }

    if (!(window.crypto && window.crypto.subtle)) {
      zoneHash.textContent = "Le calcul du hash n'est pas disponible dans ce navigateur.";
      return;
    }

    const jetonCourant = ++jetonHash;
    try {
      const empreinte = await sha256Hex(motDePasse);
      if (jetonCourant !== jetonHash) return; // une saisie plus récente a eu lieu entre-temps
      zoneHash.textContent = empreinte;
    } catch (erreur) {
      if (jetonCourant === jetonHash) {
        zoneHash.textContent = "Impossible de calculer le hash.";
      }
    }
  }

  /**
   * @param {string} texte
   * @returns {Promise<string>} l'empreinte SHA-256 en hexadécimal
   */
  async function sha256Hex(texte) {
    const donnees = new TextEncoder().encode(texte);
    const empreinte = await window.crypto.subtle.digest("SHA-256", donnees);
    return Array.from(new Uint8Array(empreinte))
      .map((octet) => octet.toString(16).padStart(2, "0"))
      .join("");
  }

  function afficherConseils(motDePasse, resultat) {
    const conseils = genererConseilsFr(motDePasse, resultat);
    zoneConseils.innerHTML = "";

    const titre = document.createElement("h4");
    titre.className = "tips-titre";
    titre.textContent = "Analyse";
    zoneConseils.appendChild(titre);

    const liste = document.createElement("ul");
    liste.className = "tips-liste";
    conseils.forEach((conseil) => {
      const li = document.createElement("li");
      li.className = `tips-item tips-item--${conseil.type}`;
      li.textContent = conseil.texte;
      liste.appendChild(li);
    });
    zoneConseils.appendChild(liste);
  }

  /**
   * Génère des conseils en français à partir du résultat zxcvbn.
   * @param {string} motDePasse
   * @param {object} resultat
   * @returns {Array<{type: "alerte"|"info"|"succes", texte: string}>}
   */
  function genererConseilsFr(motDePasse, resultat) {
    const conseils = [];

    if (motDePasse.length < 8) {
      conseils.push({
        type: "alerte",
        texte: `Il ne fait que ${motDePasse.length} caractère${motDePasse.length > 1 ? "s" : ""} : un mot de passe court se devine très vite.`,
      });
    }

    const motifsVus = new Set();
    (resultat.sequence || []).forEach((motif) => {
      if (motifsVus.has(motif.pattern)) return;
      motifsVus.add(motif.pattern);

      switch (motif.pattern) {
        case "dictionary":
          conseils.push({
            type: "alerte",
            texte: `« ${motif.token} » ressemble à un mot du dictionnaire (ou une variante connue) : facile à deviner pour un attaquant.`,
          });
          break;
        case "spatial":
          conseils.push({
            type: "alerte",
            texte: `« ${motif.token} » est un enchaînement de touches proches sur le clavier (ex. azerty, qwerty).`,
          });
          break;
        case "repeat":
          conseils.push({
            type: "alerte",
            texte: `« ${motif.token} » est un motif répété, très prévisible.`,
          });
          break;
        case "sequence":
          conseils.push({
            type: "alerte",
            texte: `« ${motif.token} » est une séquence simple (ex. abcd, 1234).`,
          });
          break;
        case "date":
          conseils.push({
            type: "alerte",
            texte: `« ${motif.token} » ressemble à une date, souvent facile à deviner (anniversaire...).`,
          });
          break;
        default:
          break;
      }
    });

    if (resultat.score <= 1) {
      conseils.push({
        type: "info",
        texte: "Préférez une phrase de passe longue (plusieurs mots) à un mot de passe court, même complexe.",
      });
    } else if (resultat.score >= 3) {
      conseils.push({
        type: "succes",
        texte: "Bonne robustesse ! Veillez tout de même à ne jamais réutiliser ce mot de passe sur plusieurs sites.",
      });
    }

    if (conseils.length === 0) {
      conseils.push({
        type: "succes",
        texte: "Aucun motif évident détecté.",
      });
    }

    return conseils;
  }
})();

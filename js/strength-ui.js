/**
 * Composant partagé : affichage de la force d'un mot de passe / d'une
 * phrase de passe à partir du résultat renvoyé par zxcvbn().
 * Utilisé par step-a.js et step-b.js.
 */

const LIBELLES_SCORE = ["Très faible", "Faible", "Moyen", "Fort", "Très fort"];
const COULEURS_SCORE = ["#e5484d", "#f2994a", "#f2c94c", "#8bc34a", "#2e9e5b"];

/**
 * Construit la barre de force colorée + son libellé.
 * @param {number} score - score zxcvbn (0 à 4)
 * @returns {HTMLElement}
 */
function creerBarreForce(score) {
  const scoreValide = Math.max(0, Math.min(4, score));

  const wrapper = document.createElement("div");
  wrapper.className = "strength-meter";

  const piste = document.createElement("div");
  piste.className = "strength-meter-track";

  const remplissage = document.createElement("div");
  remplissage.className = "strength-meter-fill";
  remplissage.style.width = `${((scoreValide + 1) / 5) * 100}%`;
  remplissage.style.backgroundColor = COULEURS_SCORE[scoreValide];
  piste.appendChild(remplissage);

  const libelle = document.createElement("span");
  libelle.className = "strength-meter-label";
  libelle.textContent = LIBELLES_SCORE[scoreValide];
  libelle.style.color = COULEURS_SCORE[scoreValide];

  wrapper.appendChild(piste);
  wrapper.appendChild(libelle);
  return wrapper;
}

/**
 * Construit le tableau des 4 scénarios d'attaque avec leur durée estimée.
 * @param {object} crackTimesSeconds - result.crack_times_seconds de zxcvbn
 * @returns {HTMLElement}
 */
function creerTableauScenarios(crackTimesSeconds) {
  const scenarios = scenariosAttaqueFr(crackTimesSeconds);

  const tableau = document.createElement("table");
  tableau.className = "crack-time-table";

  const thead = document.createElement("thead");
  thead.innerHTML = "<tr><th>Scénario d'attaque</th><th>Temps estimé</th></tr>";
  tableau.appendChild(thead);

  const tbody = document.createElement("tbody");
  scenarios.forEach((scenario) => {
    const tr = document.createElement("tr");

    const tdScenario = document.createElement("td");
    const titre = document.createElement("div");
    titre.className = "scenario-titre";
    titre.textContent = scenario.titre;
    const description = document.createElement("div");
    description.className = "scenario-description";
    description.textContent = scenario.description;
    tdScenario.appendChild(titre);
    tdScenario.appendChild(description);

    const tdDuree = document.createElement("td");
    tdDuree.className = "scenario-duree";
    tdDuree.textContent = scenario.duree;

    tr.appendChild(tdScenario);
    tr.appendChild(tdDuree);
    tbody.appendChild(tr);
  });
  tableau.appendChild(tbody);

  return tableau;
}

/**
 * Construit un bloc d'affichage complet de la force d'un mot de passe :
 * barre de force + (optionnel) tableau des scénarios d'attaque.
 * @param {object} result - résultat renvoyé par zxcvbn(motDePasse)
 * @param {object} [options]
 * @param {boolean} [options.avecTableau=true] - afficher le tableau détaillé des scénarios
 * @param {string} [options.titre] - titre optionnel affiché au-dessus de la barre
 * @returns {HTMLElement}
 */
function creerAffichageForce(result, options = {}) {
  const { avecTableau = true, titre = null } = options;

  const container = document.createElement("div");
  container.className = "strength-display";

  if (titre) {
    const h = document.createElement("h4");
    h.className = "strength-display-titre";
    h.textContent = titre;
    container.appendChild(h);
  }

  container.appendChild(creerBarreForce(result.score));

  if (avecTableau) {
    container.appendChild(creerTableauScenarios(result.crack_times_seconds));
  }

  return container;
}

/**
 * Vide un conteneur et affiche à la place le résultat de force fourni.
 * @param {HTMLElement} conteneur
 * @param {object|null} result - résultat zxcvbn, ou null pour vider
 * @param {object} [options]
 */
function afficherForceDans(conteneur, result, options = {}) {
  conteneur.innerHTML = "";
  if (!result) return;
  conteneur.appendChild(creerAffichageForce(result, options));
}

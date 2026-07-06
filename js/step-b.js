/**
 * Étape B : l'utilisateur choisit une phrase normale, définit son propre
 * algorithme de substitution (règles personnelles) et obtient la force
 * de la phrase de passe obtenue.
 */

(function () {
  const champPhrase = document.getElementById("phrase-b-input");
  const listeRegles = document.getElementById("substitution-rules-list");
  const formeRegle = document.getElementById("custom-rule-form");
  const champLettre = document.getElementById("custom-rule-letter");
  const champRemplacement = document.getElementById("custom-rule-replacement");
  const optionsEspaceMode = document.querySelectorAll('input[name="espace-mode"]');
  const champSymboleEspace = document.getElementById("option-symbole-espace");
  const optionMajuscule = document.getElementById("option-majuscule-aleatoire");
  const optionCamelCase = document.getElementById("option-camel-case");
  const optionChiffre = document.getElementById("option-ajouter-chiffre");
  const sortiePhrase = document.getElementById("phrase-b-output-text");
  const boutonCopier = document.getElementById("phrase-b-copy");
  const resultatApres = document.getElementById("phrase-b-result-apres");
  const zoneVide = document.getElementById("phrase-b-empty-state");

  if (!champPhrase) return;

  // Aucune règle pré-remplie : l'utilisateur construit entièrement son algorithme.
  let regles = [];

  formeRegle.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const lettre = champLettre.value.trim().toLowerCase().charAt(0);
    const remplacement = champRemplacement.value.trim();
    if (!lettre || !remplacement) return;

    regles = regles.filter((r) => !(r.personnalisee && r.lettre === lettre));
    regles.push({ lettre, remplacement, actif: true, personnalisee: true });

    champLettre.value = "";
    champRemplacement.value = "";
    rendreRegles();
    recalculer();
  });

  [champPhrase, champSymboleEspace, optionMajuscule, optionCamelCase, optionChiffre].forEach((el) => {
    el.addEventListener("input", recalculer);
    el.addEventListener("change", recalculer);
  });

  optionsEspaceMode.forEach((radio) => {
    radio.addEventListener("change", () => {
      champSymboleEspace.disabled = radio.value === "supprimer" && radio.checked;
      recalculer();
    });
  });

  function rendreRegles() {
    listeRegles.innerHTML = "";
    regles.forEach((regle, index) => {
      const ligne = document.createElement("li");
      ligne.className = "rule-item";

      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = regle.actif;
      checkbox.addEventListener("change", () => {
        regles[index].actif = checkbox.checked;
        recalculer();
      });

      const texte = document.createElement("span");
      texte.textContent = ` ${regle.lettre.toUpperCase()} → ${regle.remplacement} `;

      label.appendChild(checkbox);
      label.appendChild(texte);
      ligne.appendChild(label);

      if (regle.personnalisee) {
        const boutonSupprimer = document.createElement("button");
        boutonSupprimer.type = "button";
        boutonSupprimer.className = "rule-item-remove";
        boutonSupprimer.textContent = "Retirer";
        boutonSupprimer.addEventListener("click", () => {
          regles.splice(index, 1);
          rendreRegles();
          recalculer();
        });
        ligne.appendChild(boutonSupprimer);
      }

      listeRegles.appendChild(ligne);
    });
  }

  boutonCopier.addEventListener("click", async () => {
    if (!sortiePhrase.textContent) return;
    try {
      await navigator.clipboard.writeText(sortiePhrase.textContent);
      boutonCopier.textContent = "Copié !";
      setTimeout(() => (boutonCopier.textContent = "Copier"), 1500);
    } catch (erreur) {
      // Le presse-papiers peut être indisponible (permissions, contexte non sécurisé) : on ignore silencieusement.
    }
  });

  function recalculer() {
    const phraseBrute = champPhrase.value;

    if (!phraseBrute) {
      resultatApres.innerHTML = "";
      sortiePhrase.textContent = "";
      zoneVide.hidden = false;
      return;
    }
    zoneVide.hidden = true;

    const modeEspace = Array.from(optionsEspaceMode).find((r) => r.checked)?.value || "remplacer";

    const phraseTransformee = construirePhraseDePasse(phraseBrute, {
      regles: regles.filter((r) => r.actif),
      modeEspace,
      symboleEspace: champSymboleEspace.value.charAt(0) || "-",
      majusculeAleatoire: optionMajuscule.checked,
      majusculeCamelCase: optionCamelCase.checked,
      ajouterChiffre: optionChiffre.checked,
    });

    sortiePhrase.textContent = phraseTransformee;

    const resultatTransforme = zxcvbn(phraseTransformee);

    afficherForceDans(resultatApres, resultatTransforme, { avecTableau: true, titre: "Phrase de passe obtenue" });
  }

  /**
   * Applique les substitutions et options choisies pour transformer une
   * phrase normale en phrase de passe. La gestion des espaces fait partie
   * intégrante de l'algorithme : elle est toujours l'une des deux valeurs
   * "supprimer" ou "remplacer" (jamais "ne rien faire").
   * @param {string} phrase
   * @param {{regles: Array, modeEspace: "supprimer"|"remplacer", symboleEspace: string, majusculeAleatoire: boolean, majusculeCamelCase: boolean, ajouterChiffre: boolean}} options
   * @returns {string}
   */
  function construirePhraseDePasse(phrase, options) {
    const alea = creerGenerateurAleatoireSeeded(phrase);
    let resultat = phrase;

    if (options.majusculeCamelCase) {
      resultat = appliquerCamelCase(resultat);
    }

    if (options.majusculeAleatoire) {
      resultat = resultat
        .split("")
        .map((caractere) => (alea() < 0.25 ? caractere.toUpperCase() : caractere))
        .join("");
    }

    const tableRemplacement = new Map();
    options.regles.forEach((regle) => tableRemplacement.set(regle.lettre.toLowerCase(), regle.remplacement));

    resultat = resultat
      .split("")
      .map((caractere) => {
        const remplacement = tableRemplacement.get(caractere.toLowerCase());
        return remplacement !== undefined ? remplacement : caractere;
      })
      .join("");

    resultat = resultat.split(" ").join(options.modeEspace === "supprimer" ? "" : options.symboleEspace);

    if (options.ajouterChiffre) {
      const chiffre = Math.floor(alea() * 10);
      resultat = `${resultat}${chiffre}`;
    }

    return resultat;
  }

  /**
   * Transforme une phrase en camelCase : premier mot en minuscules, chaque mot
   * suivant commence par une majuscule (ex. « j'aime manger des pommes » →
   * « j'aime Manger Des Pommes », puis les espaces sont traités ensuite).
   * @param {string} phrase
   * @returns {string}
   */
  function appliquerCamelCase(phrase) {
    let indexMot = 0;
    return phrase
      .split(/(\s+)/)
      .map((segment) => {
        if (/^\s+$/.test(segment)) return segment;
        const minuscules = segment.toLowerCase();
        const transforme = indexMot === 0 ? minuscules : minuscules.charAt(0).toUpperCase() + minuscules.slice(1);
        indexMot += 1;
        return transforme;
      })
      .join("");
  }

  /**
   * Génère une fonction de nombres pseudo-aléatoires (0-1) déterministe à
   * partir d'une chaîne, pour que le résultat reste stable tant que la
   * phrase ne change pas.
   * @param {string} texte
   * @returns {() => number}
   */
  function creerGenerateurAleatoireSeeded(texte) {
    let graine = 0;
    for (let i = 0; i < texte.length; i += 1) {
      graine = (graine * 31 + texte.charCodeAt(i)) >>> 0;
    }
    return function mulberry32() {
      graine |= 0;
      graine = (graine + 0x6d2b79f5) | 0;
      let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const modeInitial = Array.from(optionsEspaceMode).find((r) => r.checked);
  if (modeInitial) {
    champSymboleEspace.disabled = modeInitial.value === "supprimer";
  }

  rendreRegles();
})();

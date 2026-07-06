/**
 * Traduction en français des durées de craquage renvoyées par zxcvbn
 * (result.crack_times_seconds.*), pour un affichage pédagogique clair.
 */

const SECONDE = 1;
const MINUTE = 60 * SECONDE;
const HEURE = 60 * MINUTE;
const JOUR = 24 * HEURE;
const MOIS = 30 * JOUR;
const ANNEE = 365 * JOUR;
const SIECLE = 100 * ANNEE;

/**
 * Convertit un nombre de secondes en texte français lisible.
 * @param {number} secondes
 * @returns {string}
 */
function formatDureeFr(secondes) {
  const s = Number(secondes);

  if (!isFinite(s) || s < 0) return "inconnu";
  if (s < 1) return "instantané";
  if (s < MINUTE) return arrondirEtFormater(s, SECONDE, "seconde", "secondes");
  if (s < HEURE) return arrondirEtFormater(s, MINUTE, "minute", "minutes");
  if (s < JOUR) return arrondirEtFormater(s, HEURE, "heure", "heures");
  if (s < MOIS) return arrondirEtFormater(s, JOUR, "jour", "jours");
  if (s < ANNEE) return arrondirEtFormater(s, MOIS, "mois", "mois");
  if (s < SIECLE) return arrondirEtFormater(s, ANNEE, "an", "ans");

  const siecles = s / SIECLE;
  if (siecles < 1000) {
    return `${Math.round(siecles)} siècles`;
  }
  return "des millions d'années";
}

function arrondirEtFormater(secondes, unite, singulier, pluriel) {
  const valeur = Math.max(1, Math.round(secondes / unite));
  return `${valeur} ${valeur > 1 ? pluriel : singulier}`;
}

/**
 * Décrit les 4 scénarios d'attaque de zxcvbn en français, avec leur durée
 * de craquage estimée à partir de crack_times_seconds.
 * @param {object} crackTimesSeconds - result.crack_times_seconds de zxcvbn
 * @returns {Array<{cle: string, titre: string, description: string, duree: string, secondes: number}>}
 */
function scenariosAttaqueFr(crackTimesSeconds) {
  return [
    {
      cle: "online_throttling_100_per_hour",
      titre: "En ligne, limité",
      description: "Un attaquant qui tente de se connecter sur un site avec une limitation (ex. 100 essais/heure).",
      secondes: crackTimesSeconds.online_throttling_100_per_hour,
      duree: formatDureeFr(crackTimesSeconds.online_throttling_100_per_hour),
    },
    {
      cle: "online_no_throttling_10_per_second",
      titre: "En ligne, sans limite",
      description: "Un attaquant qui tente de se connecter sans limitation du nombre d'essais (10 essais/seconde).",
      secondes: crackTimesSeconds.online_no_throttling_10_per_second,
      duree: formatDureeFr(crackTimesSeconds.online_no_throttling_10_per_second),
    },
    {
      cle: "offline_slow_hashing_1e4_per_second",
      titre: "Hors ligne, hachage lent",
      description: "Une base de données volée, protégée par un hachage lent et sécurisé (ex. bcrypt).",
      secondes: crackTimesSeconds.offline_slow_hashing_1e4_per_second,
      duree: formatDureeFr(crackTimesSeconds.offline_slow_hashing_1e4_per_second),
    },
    {
      cle: "offline_fast_hashing_1e10_per_second",
      titre: "Hors ligne, matériel puissant",
      description: "Une base de données volée, avec du matériel puissant (GPU) et un hachage rapide non sécurisé.",
      secondes: crackTimesSeconds.offline_fast_hashing_1e10_per_second,
      duree: formatDureeFr(crackTimesSeconds.offline_fast_hashing_1e10_per_second),
    },
  ];
}

/**
 * Navigation simple entre les onglets Étape A / Étape B.
 */

(function () {
  const boutonsOnglets = document.querySelectorAll(".tab-button");
  const panneaux = document.querySelectorAll(".tab-panel");

  boutonsOnglets.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      const cible = bouton.getAttribute("data-tab-target");

      boutonsOnglets.forEach((b) => {
        b.classList.toggle("tab-button--actif", b === bouton);
        b.setAttribute("aria-selected", String(b === bouton));
      });

      panneaux.forEach((panneau) => {
        panneau.hidden = panneau.id !== cible;
      });
    });
  });
})();

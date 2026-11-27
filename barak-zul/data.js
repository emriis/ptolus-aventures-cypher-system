/* Données de configuration du dossier : onglets, horloge, fiche d'ouverture.
   Le contenu long de chaque onglet est dans content/<id>.js */
window.BZ = window.BZ || {};
BZ.data = {
  defaultTab: 'session',

  // group: 'play' = utile pendant la partie, 'ctx' = contexte / lecture (masqué en mode table)
  tabs: [
    { id: 'session',  icon: '✎', label: 'Séance (tableau de bord)', group: 'play' },
    { id: 'journal',  icon: '☰', label: 'Journal de séance',        group: 'play' },
    { id: 'pcs',      icon: '♞', label: 'Joueurs (PJ)',             group: 'play' },
    { id: 'route',    icon: '➤', label: 'Chemin vers Barak-Zûl',    group: 'play' },
    { id: 'enclave',  icon: '⚒', label: 'Enclave & exploration',    group: 'play' },
    { id: 'crisis',   icon: '◉', label: 'Horloge de crise',         group: 'play' },
    { id: 'clues',    icon: '☍', label: 'Indices',                  group: 'play' },
    { id: 'npcs',     icon: '♟', label: 'Personnages',              group: 'play' },
    { id: 'endings',  icon: '⚖', label: 'Décisions & issues',       group: 'play' },
    { id: 'whatif',   icon: '?', label: 'Et si ? (imprévus)',       group: 'play' },
    { id: 'overview', icon: '◈', label: "Vue d'ensemble",           group: 'ctx' },
    { id: 'contract', icon: '▤', label: 'Contrat & Guilde',         group: 'ctx' },
    { id: 'timeline', icon: '◷', label: 'Chronologie secrète',      group: 'ctx' }
  ],
  groups: { play: 'En jeu', ctx: 'Contexte' },

  clockNames: ['Stable mais fragile', 'Irrégularités', 'Pression instable', 'Défenses perturbées',
    'Alya s’épuise', 'Débordement localisé', 'Défaillance majeure'],

  encounterStates: [
    { v: '',      label: 'Active' },
    { v: 'ko',    label: 'Neutralisée' },
    { v: 'avoid', label: 'Évitée / négociée' },
    { v: 'ally',  label: 'Détournée / alliée' }
  ],

  // Fiche d'ouverture : à modifier librement (HTML)
  opening: `
    <div class="grid three">
      <div>
        <h4>Accroche</h4>
        <p>« La Guilde des excaveurs vous confie un contrat de récupération : un automate nain, encore actif, aperçu dans une installation oubliée du Labyrinthe. Il doit être ramené intact. »</p>
        <h4>Objectif</h4>
        <p><strong>Apparent :</strong> récupérer l’automate.<br><strong>Réel :</strong> décider du sort d’Alya, âme liée au Cœur de la forge, avant que celui-ci cède.</p>
      </div>
      <div>
        <h4>3 scènes clés</h4>
        <ol>
          <li><strong>Le croisement (T2)</strong> — sentinelles : avertir, escalader, contourner. <a href="#" data-goto="route">Fiche</a></li>
          <li><strong>La rencontre d’Alya (E3 / E10)</strong> — méfiance, preuve de bonne foi, dialogue. <a href="#" data-goto="npcs">Fiche</a></li>
          <li><strong>La Chambre du Cœur (E14)</strong> — comprendre, stabiliser, choisir. <a href="#" data-goto="crisis">Horloge</a></li>
        </ol>
      </div>
      <div>
        <h4>3 révélations majeures</h4>
        <ol>
          <li>Alya n’est pas hostile : elle est une personne.</li>
          <li>Thorek a lié son âme au Cœur ; l’extraire la condamne.</li>
          <li>Une stabilisation sans sacrifice existe (3 étapes).</li>
        </ol>
        <h4>Garde-fous</h4>
        <ul>
          <li>Jamais d’information bloquée derrière un jet : règle des trois sources.</li>
          <li>L’horloge n’avance pas pour une exploration prudente.</li>
          <li>Sentinelles : commandante, puis A après escalade, B seulement en alarme complète.</li>
        </ul>
      </div>
    </div>`
};

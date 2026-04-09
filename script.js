const FORMATIONS_DATA = {
    "INDUS2": {
        titre: "Industrie Niveau 2 - Kaeser Compresseurs",
        preFormation: [
            // Questions de capacités (Page 1)
            { type: 'boolean', q: "Êtes-vous capable d'expliquer le fonctionnement d'un compresseur d'air ?", correct: true },
            { type: 'boolean', q: "Savez-vous réinitialiser les compteurs d'entretien ?", correct: true },
            { type: 'boolean', q: "Savez-vous faire un update du SC2 (Sigma Control 2) ?", correct: true },
            { type: 'boolean', q: "Savez-vous faire une copie de sauvegarde ?", correct: true },
            { type: 'boolean', q: "Savez-vous programmer un SC2 ?", correct: true },
            { type: 'boolean', q: "Savez-vous utiliser KAESER Connect ?", correct: true },
            // Page 2
            { type: 'boolean', q: "Savez-vous différencier les contrôleurs (Basic, SC1, SC2) ?", correct: true },
            { type: 'libre', q: "1) Qu'attendez-vous de cette formation ?", correct: "" },
            { type: 'boolean', q: "2) Les objectifs décrits répondent-ils à vos attentes ?", correct: true },
            { type: 'libre', q: "3) Que souhaiteriez-vous apprendre d'autre ?", correct: "" },
            { type: 'libre', q: "4) Avez-vous des suggestions ?", correct: "" }
        ],
        postFormation: [
            { type: 'qcm', q: "Quel est le rôle du Sigma Control ?", options: ["Réguler la pression", "Décorer le compresseur", "Chauffer l'huile"], correct: 0 }
        ],
        evaluation: [
            { type: 'boolean', q: "Le formateur a-t-il été clair ?", correct: true }
        ]
    }
};

let stagiaire = {};
let formationActuelle = null;
let questionsActuelles = [];
let indexActuel = 0;
let reponsesChoisies = [];
let choixTemporaire = null;

function verifierCode() {
    const code = document.getElementById('access-code').value.trim().toUpperCase();
    if (FORMATIONS_DATA[code]) {
        formationActuelle = FORMATIONS_DATA[code];
        document.getElementById('auth-screen').classList.add('hidden');
        document.getElementById('form-stagiaire').classList.remove('hidden');
    } else {
        document.getElementById('error-msg').classList.remove('hidden');
    }
}

function validerStagiaire() {
    stagiaire = {
        nom: document.getElementById('nom').value,
        prenom: document.getElementById('prenom').value,
        societe: document.getElementById('societe').value,
        fonction: document.getElementById('fonction').value,
        exp: document.getElementById('experience').value
    };
    if (stagiaire.nom && stagiaire.prenom) {
        document.getElementById('form-stagiaire').classList.add('hidden');
        document.getElementById('menu-screen').classList.remove('hidden');
        document.getElementById('nom-formation').innerText = formationActuelle.titre;
    } else {
        alert("Merci de remplir Nom et Prénom.");
    }
}

function lancerQuiz(type) {
    questionsActuelles = formationActuelle[type];
    indexActuel = 0;
    reponsesChoisies = [];
    document.getElementById('type-quiz-label').innerText = type.replace('Formation', ' Formation').toUpperCase();
    document.getElementById('menu-screen').classList.add('hidden');
    document.getElementById('quiz-screen').classList.remove('hidden');
    document.getElementById('quiz-box').classList.remove('hidden');
    document.getElementById('resultat-final').classList.add('hidden');
    initialiserBarre();
    afficherQuestion();
}

function initialiserBarre() {
    const bar = document.getElementById('progress-bar-container');
    bar.innerHTML = "";
    questionsActuelles.forEach(() => {
        let seg = document.createElement('div');
        seg.classList.add('progress-segment');
        bar.appendChild(seg);
    });
}

function afficherQuestion() {
    const q = questionsActuelles[indexActuel];
    document.getElementById('question-texte').innerText = q.q;
    const optionsDiv = document.getElementById('options-container');
    const inputDiv = document.getElementById('input-libre-container');
    optionsDiv.innerHTML = "";
    inputDiv.style.display = 'none';
    choixTemporaire = null;

    document.querySelectorAll('.progress-segment').forEach((s, i) => {
        i <= indexActuel ? s.classList.add('active-seg') : s.classList.remove('active-seg');
    });

    if (q.type === 'qcm' || q.type === 'boolean') {
        const choix = q.type === 'qcm' ? q.options : ["Oui", "Non"];
        choix.forEach((opt, i) => {
            const btn = document.createElement('button');
            btn.innerText = opt;
            btn.onclick = () => {
                document.querySelectorAll('#options-container button').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                choixTemporaire = i;
            };
            optionsDiv.appendChild(btn);
        });
    } else {
        inputDiv.style.display = 'block';
        document.getElementById('reponse-libre').value = "";
    }
}

function enregistrerEtSuivant() {
    const q = questionsActuelles[indexActuel];
    let rep = (q.type === 'libre') ? document.getElementById('reponse-libre').value : choixTemporaire;
    reponsesChoisies.push(rep);
    indexActuel++;
    if (indexActuel < questionsActuelles.length) {
        afficherQuestion();
    } else {
        afficherRecapitulatif();
    }
}

function afficherRecapitulatif() {
    document.getElementById('quiz-box').classList.add('hidden');
    document.getElementById('resultat-final').classList.remove('hidden');
    const recap = document.getElementById('recapitulatif');
    recap.innerHTML = `<div class="recap-item" style="background:#e3f2fd">
        <b>Stagiaire :</b> ${stagiaire.prenom} ${stagiaire.nom}<br>
        <b>Société :</b> ${stagiaire.societe} | <b>Expérience :</b> ${stagiaire.exp} ans
    </div>`;

    questionsActuelles.forEach((q, i) => {
        let estJuste = false;
        let repDonnee = "";

        if (q.type === 'boolean') {
            estJuste = (reponsesChoisies[i] === 0) === q.correct;
            repDonnee = reponsesChoisies[i] === 0 ? "Oui" : "Non";
        } else if (q.type === 'qcm') {
            estJuste = reponsesChoisies[i] === q.correct;
            repDonnee = q.options[reponsesChoisies[i]];
        } else {
            estJuste = true; // Questions ouvertes
            repDonnee = reponsesChoisies[i];
        }

        recap.innerHTML += `<div class="recap-item">
            <b>Question ${i+1} :</b> ${q.q}<br>
            <span class="${q.type !== 'libre' ? (estJuste ? 'text-correct' : 'text-wrong') : ''}">
                Réponse : ${repDonnee || "Vide"}
            </span>
        </div>`;
    });
}

function retourAuMenu() {
    document.getElementById('quiz-screen').classList.add('hidden');
    document.getElementById('menu-screen').classList.remove('hidden');
}
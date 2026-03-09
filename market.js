
var produits = [
    {id: 0, categorie: "menage", nom: "Liquide Vaisselle", prix: 195, stock: 60, image: "icons/sac-de-courses.png"},
    {id: 1, categorie: "alimentaire", nom: "POIS CHICHES 500G", prix: 186, stock: 100, image: "icons/sac-de-courses.png"},
    {id: 2, categorie: "bebe", nom: "COUCHE BEBE 40Pcs", prix: 870, stock: 20, image: "icons/sac-de-courses.png"},
    {id: 3, categorie: "menage", nom: "Liquide Linge", prix: 790, stock: 40, image: "icons/sac-de-courses.png"},
    {id: 4, categorie: "alimentaire", nom: "Miel de Fleurs 500grs", prix: 1570, stock: 5, image: "icons/sac-de-courses.png"},
    {id: 5, categorie: "menage", nom: "PACK DEGRAISSANT 500ML", prix: 689, stock: 10, image: "icons/sac-de-courses.png"},
    {id: 6, categorie: "alimentaire", nom: "Concentré de tomate", prix: 137, stock: 100, image: "icons/sac-de-courses.png"},
    {id: 7, categorie: "alimentaire", nom: "Couscous 500G Moyen", prix: 90, stock: 80, image: "icons/sac-de-courses.png"},
    {id: 8, categorie: "alimentaire", nom: "Flan Fraise 100G", prix: 40, stock: 50, image: "icons/sac-de-courses.png"},
    {id: 9, categorie: "alimentaire", nom: "Amidon (Maïzena)", prix: 136, stock: 40, image: "icons/sac-de-courses.png"}
];

var panier = JSON.parse(localStorage.getItem('panierSauvegarde')) || [];


window.onload = function() {
    setTimeout(function() {
        document.getElementById('ecran-chargement').style.display = 'none';
    }, 3000);

    afficherProduits('tous');
    mettreAJourPanier();
};


function afficherProduits(filtreChoisi) {
    var zoneProduits = document.getElementById("liste-produits");
    zoneProduits.innerHTML = '';

    for (var i = 0; i < produits.length; i++) {
        var produit = produits[i];

        if (filtreChoisi === 'tous' || produit.categorie === filtreChoisi) {
            
            var codeHtml = `
                <div class="carte-produit">
                    <img src="${produit.image}" onerror="this.src='icons/sac-de-courses.png'">
                    <h3>${produit.nom}</h3>
                    <p class="stock">Stock: <b>${produit.stock}</b></p>
                    <p class="prix">${produit.prix} da</p>
                    <div class="controles">
                        <input type="number" id="qte-${produit.id}" value="1" min="1">
                        <button class="bouton-ajouter" onclick="ajouterAuPanier(${produit.id})">+</button>
                    </div>
                </div>
            `;
            zoneProduits.innerHTML += codeHtml;
        }
    }
}

function filtrer(categorie) {
    afficherProduits(categorie);

    var tousLesBoutons = document.querySelectorAll('.bouton-filtre');
    
    for(var i = 0; i < tousLesBoutons.length; i++) {
        tousLesBoutons[i].classList.remove('actif');
    }
    
    event.target.classList.add('actif');
}


function ajouterAuPanier(idProduit) {
    var champQuantite = document.getElementById('qte-' + idProduit);
    var quantiteVoulue = parseInt(champQuantite.value);

    var leProduit = produits.find(function(p) {
        return p.id === idProduit;
    });

    if (quantiteVoulue > 0) {
        var produitDansPanier = panier.find(function(item) {
            return item.id === idProduit;
        });

        if (produitDansPanier) {
            produitDansPanier.quantite += quantiteVoulue;
        } else {
            panier.push({
                id: leProduit.id,
                nom: leProduit.nom,
                prix: leProduit.prix,
                quantite: quantiteVoulue
            });
        }

        champQuantite.value = 1;
        
        sauvegarderPanier();
        mettreAJourPanier();
        afficherNotification("Ajouté : " + leProduit.nom, "succes");
    }
}

function supprimerDuPanier(idProduit) {
    panier = panier.filter(function(item) {
        return item.id !== idProduit;
    });

    sauvegarderPanier();
    mettreAJourPanier();
    afficherNotification("Produit retiré du panier", "attention");
}


function mettreAJourPanier() {
    var corpsTableau = document.getElementById('corps-tableau');
    var totalPrix = 0;
    var nombreArticles = 0;

    corpsTableau.innerHTML = ''; 

    for (var i = 0; i < panier.length; i++) {
        var item = panier[i];
        
        var prixLigne = item.prix * item.quantite;
        totalPrix += prixLigne;
        nombreArticles += item.quantite;

        var infoProduit = produits.find(function(p) { return p.id === item.id; });
        var stockDepasse = item.quantite > infoProduit.stock;

        var classeErreur = "";
        var messageErreur = "";

        if (stockDepasse) {
            classeErreur = "erreur-stock"; 
            messageErreur = `<br><span class="texte-erreur">Stock max: ${infoProduit.stock}</span>`;
        }

        var ligneHtml = `
            <tr class="${classeErreur}">
                <td>${item.nom} ${messageErreur}</td>
                <td>${item.quantite}</td>
                <td>${prixLigne}</td>
                <td><button class="bouton-supprimer" onclick="supprimerDuPanier(${item.id})">X</button></td>
            </tr>
        `;
        corpsTableau.innerHTML += ligneHtml;
    }

    document.getElementById('total-prix').innerText = totalPrix;
    document.getElementById('badge-compteur').innerText = nombreArticles;

    var btnPayer = document.getElementById('bouton-payer');
    var badge = document.getElementById('badge-compteur');

    if (nombreArticles > 0) {
        btnPayer.classList.remove('cache');
        badge.style.display = 'flex';
    } else {
        btnPayer.classList.add('cache');
        badge.style.display = 'none';
    }
}

function ouvrirFermerPanier() {
    var lePanier = document.getElementById('panier-lateral');
    var leBody = document.body;

    lePanier.classList.toggle('ouvert');
    leBody.classList.toggle('panier-ouvert');
}

function sauvegarderPanier() {
    var textePanier = JSON.stringify(panier);
    localStorage.setItem('panierSauvegarde', textePanier);
}

function ouvrirPaiement() {
    for (var i = 0; i < panier.length; i++) {
        var item = panier[i];
        var infoProduit = produits.find(function(p) { return p.id === item.id; });
        
        if (item.quantite > infoProduit.stock) {
            afficherNotification("Stock insuffisant pour payer !", "attention");
            return;
        }
    }

    var montant = document.getElementById('total-prix').innerText;
    document.getElementById('total-a-payer').innerText = montant;
    
    document.getElementById('fenetre-paiement').classList.remove('cache');
    document.getElementById('formulaire').style.display = 'block';
    document.getElementById('message-succes').classList.add('cache');
}

function validerPaiement() {
    var champCarte = document.getElementById('num-carte');
    var champCvv = document.getElementById('cvv');

    var numeroCarte = champCarte.value;
    var numeroCvv = champCvv.value;

  
    var numeroPropre = numeroCarte.split(' ').join('');

    if (numeroPropre.length !== 16 || isNaN(numeroPropre)) {
        afficherNotification("Carte invalide : il faut 16 chiffres", "attention");
        return; 
    }

    if (numeroCvv.length !== 3 || isNaN(numeroCvv)) {
        afficherNotification("CVV invalide : il faut 3 chiffres", "attention");
        return;
    }

    document.getElementById('formulaire').style.display = 'none';
    document.getElementById('message-succes').classList.remove('cache');

    //vider
    panier = [];
    sauvegarderPanier();
    mettreAJourPanier();

    setTimeout(function() {
        document.getElementById('fenetre-paiement').classList.add('cache');
        
        document.getElementById('formulaire').style.display = 'block';
        document.getElementById('message-succes').classList.add('cache');
        
        champCarte.value = "";
        champCvv.value = "";
        document.getElementById('nom-carte').value = "";

        ouvrirFermerPanier();

    }, 2000);
}

//fermer si on clicke sur bg
document.getElementById('fenetre-paiement').onclick = function(event) {
    if (event.target.id === 'fenetre-paiement') {
        document.getElementById('fenetre-paiement').classList.add('cache');
    }
};


function afficherNotification(message, type) {
    var zone = document.getElementById('zone-notif');
    var div = document.createElement('div');
    div.className = "notif";
    div.innerText = message;

    if (type === 'succes') {
        div.style.backgroundColor = "green";
    } else {
        div.style.backgroundColor = "orange";
    }

    zone.appendChild(div);

    setTimeout(function() {
        div.remove();
    }, 3000);
}
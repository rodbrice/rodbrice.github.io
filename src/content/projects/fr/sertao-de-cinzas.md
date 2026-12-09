---
title: "Sertão de Cinzas — site d’un concept de RPG"
kind: Projet web académique
summary: Le site de Sertão de Cinzas, un concept de RPG à quêtes de dark fantasy dans le sertão du Nordeste brésilien, réalisé pour un atelier SEO et AEO de l’Instituto Infnet. Il pose la carte du Ceará de 1800 sur le relief réel, en 3D, en portugais, anglais et espagnol.
problem: "Un atelier académique de SEO et d’AEO : présenter un jeu qui n’existe pas encore sur une page que moteurs de recherche et de réponse lisent."
contribution: "J’ai écrit et construit le site : l’article, la FAQ et les données structurées en trois langues, la carte en 3D et le livre de quêtes."
result: "Un site public en trois langues, avec une carte en 3D sur le relief réel ; le jeu reste un concept, sans code."
status: academic
order: 7
stack: [HTML, CSS, JavaScript, three.js, Schema.org]
source: https://github.com/rodbrice/rpg-nordestino-arribacao
website: https://rodbrice.github.io/rpg-nordestino-arribacao/
media:
  - image: ../../../assets/projects/sertao-de-cinzas-map.webp
    alt: "La page d’accueil de Sertão de Cinzas : le titre et le résumé sur un panneau sombre à côté de la carte du Ceará de 1800 en relief, avec sept lieux nommés."
    caption: "La couverture : la carte du Ceará de 1800 de Mariano Gregório do Amaral (domaine public) sur le relief réel. Relief produced using Copernicus WorldDEM™-90 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA; all rights reserved."
  - image: ../../../assets/projects/sertao-de-cinzas-quests.webp
    alt: "Le livre de quêtes : huit livrets aux couvertures à la manière de la gravure sur bois, posés sur une natte et éclairés d’une lumière chaude, la nuit."
    caption: "Le livre de quêtes : les huit quêtes proposées, en livrets de cordel sur la natte du vendeur, la nuit. Les couvertures sont dessinées en code."
---

## Le projet

Sertão de Cinzas est un concept de RPG à quêtes, de dark fantasy, dans le
sertão du Nordeste brésilien. Une année sans pluie, les morts reviennent avec
des comptes à régler, et le joueur accepte des commandes pour les régler. Le
voyage part du Cariri, au pied de la Chapada do Araripe, et descend jusqu’au
fleuve São Francisco.

C’est un projet académique, réalisé pour l’atelier pratique SEO + AEO de
l’Instituto Infnet (Lógicas Algorítmicas e Circulação de Conteúdos Digitais,
2026). Il s’agissait de présenter le concept sur le web pour que les moteurs de
recherche et de réponse le trouvent, le lisent et le citent correctement. Il
n’y a ni studio, ni code du jeu, ni date, ni plateforme, ni prix, et le site le
dit. Son adresse garde un ancien nom de travail, Arribação.

## Mon rôle

J’ai écrit et construit le site : le monde et ses huit quêtes proposées,
l’article et les questions-réponses en portugais, anglais et espagnol, les
données structurées, la carte en 3D et les parties interactives, avec une
source pour chaque fait et le crédit et la licence de chaque image.

## Ce que montre le site

- **La carte de 1800 sur le relief réel.** La carte manuscrite du Ceará de 1800
  repose sur l’altitude réelle de la région, en 3D, avec un relief exagéré
  20 fois. Choisir l’un des sept lieux de la carte y amène la caméra et ouvre
  la courte histoire du lieu, qui a sa propre maquette, faite à partir de
  photos.
- **La lampe à huile.** La nuit, la page reste dans le noir, et une lampe qui
  suit le curseur, ou le défilement sur un téléphone, éclaire la photo du
  sertão.
- **Le livre de quêtes.** Les huit quêtes proposées sont posées en livrets sur
  la natte du vendeur ; chacune dit qui la demande, ce qu’affirme le livret, ce
  que montrent les traces et les issues possibles, presque toujours avec une
  issue sans combat.
- **Ce qui existe et ce qui manque.** Une feuille de route sans dates et une
  fiche du jeu disent où en est le projet : un concept, sans code et sans rien
  à vendre.

## Pensé pour les moteurs de recherche et de réponse

- **Données structurées.** Chaque langue décrit la page avec des données
  Schema.org : le concept de jeu, l’article, l’auteur, le lieu et les questions
  fréquentes.
- **Trois langues.** Les pages en portugais, anglais et espagnol renvoient les
  unes aux autres avec `hreflang`, pour que chaque lecteur arrive dans sa
  langue.
- **La réponse courte d’abord.** Les quatre questions répondent dès leur
  première phrase : ce qu’est le jeu, ce qui est réel et ce qui est inventé,
  s’il peut déjà être joué et s’il peut être ajouté à une liste de souhaits.
- **Sources.** Chaque fait sur la région renvoie à sa source, et chaque photo,
  carte, son et police porte son auteur et sa licence.

## Choix d’ingénierie

- **Lisible sans JavaScript.** Sans le script, tout devient listes, photos et
  liens simples ; avec le mouvement réduit, sans WebGL ou avec la 3D coupée, la
  page montre le même contenu sans 3D.
- **Chargé quand il le faut.** three.js et le monde en 3D se chargent à la
  demande, le téléphone reçoit une carte et un relief plus légers, et chaque
  maquette ne se charge que lorsque la caméra s’en approche.
- **Un relief ajusté à une carte ancienne.** L’altitude vient des données
  Copernicus DEM GLO-90, placées sur la géométrie du dessin de 1800 à partir de
  28 villes écrites dessus, avec une erreur moyenne d’environ 18 km, qui vient
  du dessin lui-même.

## État actuel

Un concept académique, publié sous forme de site. Le jeu n’a ni code, ni
studio, ni date, ni plateforme, ni prix ; les quêtes et les personnages sont
des propositions.

## Ce que j’ai appris

Écrire pour les moteurs de réponse, c’était répondre à chaque question dès la
première phrase, et dire tout aussi clairement ce qui n’existe pas encore, pour
que le concept ne soit jamais cité comme un jeu en vente.

## Éléments vérifiables

- [Le site](https://rodbrice.github.io/rpg-nordestino-arribacao/), aussi en
  [anglais](https://rodbrice.github.io/rpg-nordestino-arribacao/en/)
- [Code source](https://github.com/rodbrice/rpg-nordestino-arribacao)

---
title: "Sertão de Cinzas — RPG concept website"
kind: Academic web project
summary: The website of Sertão de Cinzas, a dark fantasy quest RPG concept set in the backlands of Brazil’s Northeast, made for an SEO and AEO workshop at Instituto Infnet. It lays the 1800 map of Ceará over the real terrain in 3D, in Portuguese, English and Spanish.
problem: "An academic SEO and AEO workshop: present a game that does not exist yet as a page search and answer engines can read."
contribution: "I wrote and built the site: the article, the FAQ and structured data in three languages, the 3D map and the quest book."
result: "A public website in three languages with a 3D map over real terrain; the game itself is a concept, with no code."
status: academic
order: 7
stack: [HTML, CSS, JavaScript, three.js, Schema.org]
source: https://github.com/rodbrice/rpg-nordestino-arribacao
website: https://rodbrice.github.io/rpg-nordestino-arribacao/
media:
  - image: ../../../assets/projects/sertao-de-cinzas-map.webp
    alt: "The Sertão de Cinzas home page: the title and summary on a dark panel beside the 1800 map of Ceará in relief, with seven places named on it."
    caption: "The cover: the 1800 map of Ceará by Mariano Gregório do Amaral (public domain) over the real terrain. Terrain produced using Copernicus WorldDEM™-90 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved."
  - image: ../../../assets/projects/sertao-de-cinzas-quests.webp
    alt: "The quest book: eight pamphlets with woodcut-style covers laid out on a mat, lit by a warm light at night."
    caption: "The quest book: the eight proposed quests as pamphlets on the seller’s mat, at night. The covers are drawn in code."
---

## The project

Sertão de Cinzas is a concept for a quest-driven RPG in dark fantasy, set in the
backlands of Brazil’s Northeast. In a year without rain, the dead come back with
debts to settle, and the player takes on commissions to settle them. The journey
starts in the Cariri, at the foot of the Chapada do Araripe, and heads down to
the São Francisco river.

It is an academic project, made for the practical SEO + AEO workshop of
Instituto Infnet (Lógicas Algorítmicas e Circulação de Conteúdos Digitais,
2026). The task was to present the concept on the web so that search engines and
answer engines can find it, read it and quote it correctly. There is no studio,
game code, release date, platform or price, and the site says so. Its address
keeps an earlier working name, Arribação.

## My role

I wrote and built the site: the world and its eight proposed quests,
the article and the questions and answers in Portuguese, English and Spanish,
the structured data, the 3D map and the interactive pieces, with a source for
each fact and a credit and licence for each image.

## What the site shows

- **The 1800 map over the real terrain.** The hand-drawn 1800 map of Ceará lies
  on the real altitude of the region in 3D, with the height exaggerated 20
  times. Choosing one of the seven places on the map moves the camera there and
  opens a short history of the place, which has its own small model built from
  photos.
- **The oil lamp.** At night the page stays dark, and a lamp that follows the
  mouse pointer, or the scrolling on a phone, lights the photo of the backlands.
- **The quest book.** The eight proposed quests lie as pamphlets on a seller’s
  mat; each one says who asks, what the pamphlet claims, what the tracks show
  and the possible outcomes, most of them with a way out without a fight.
- **What exists and what does not.** A roadmap without dates and a game sheet
  state the stage of the project: a concept, with no code and nothing for sale.

## Built for search and answer engines

- **Structured data.** Each language describes the page with Schema.org data:
  the video game concept, the article, its author, the place and the frequently
  asked questions.
- **Three languages.** Portuguese, English and Spanish pages point to each other
  with `hreflang`, so each reader is sent to their own language.
- **Short answers first.** The four questions in the FAQ answer in their first
  sentence: what the game is, what is real and what is invented, whether it can
  be played, and whether it can be wishlisted.
- **Sources.** Each fact about the region links to its source, and each photo,
  map, sound and typeface carries its author and licence.

## Engineering choices

- **Readable without JavaScript.** Without the script, everything becomes lists,
  photos and plain links; with reduced motion, without WebGL or with 3D turned
  off, the page shows the same content without 3D.
- **Loaded when needed.** three.js and the 3D world load on demand, phones get a
  lighter map and terrain, and each town model loads only when the camera comes
  close.
- **Terrain fitted to an old map.** The altitude comes from Copernicus DEM
  GLO-90 data, placed on the geometry of the 1800 drawing from 28 towns written
  on it, with an average error of about 18 km that comes from the drawing itself.

## Current status

An academic concept, published as a website. The game has no code, studio,
date, platform or price; the quests and characters are proposals.

## What I learned

Writing for answer engines meant answering each question in its first sentence,
and saying just as clearly what does not exist yet, so that the concept is never
quoted as a game for sale.

## Evidence

- [The website](https://rodbrice.github.io/rpg-nordestino-arribacao/), also in
  [English](https://rodbrice.github.io/rpg-nordestino-arribacao/en/)
- [Source code](https://github.com/rodbrice/rpg-nordestino-arribacao)

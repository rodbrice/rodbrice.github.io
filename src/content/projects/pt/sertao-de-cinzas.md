---
title: "Sertão de Cinzas — site de um conceito de RPG"
kind: Projeto web acadêmico
summary: O site de Sertão de Cinzas, um conceito de RPG nordestino de missões e fantasia sombria, feito para uma oficina de SEO e AEO do Instituto Infnet. Ele põe o mapa do Ceará de 1800 sobre o relevo real, em 3D, em português, inglês e espanhol.
problem: "Uma oficina acadêmica de SEO e AEO: apresentar um jogo que ainda não existe numa página que buscadores e motores de resposta leiam."
contribution: "Escrevi e construí o site: o artigo, as perguntas e os dados estruturados em três línguas, o mapa em 3D e o livro de encomendas."
result: "Um site público em três línguas, com um mapa em 3D sobre o relevo real; o jogo é um conceito, sem código."
status: academic
order: 7
stack: [HTML, CSS, JavaScript, three.js, Schema.org]
source: https://github.com/rodbrice/rpg-nordestino-arribacao
website: https://rodbrice.github.io/rpg-nordestino-arribacao/
media:
  - image: ../../../assets/projects/sertao-de-cinzas-map.webp
    alt: "A página inicial de Sertão de Cinzas: o título e o resumo num painel escuro ao lado do mapa do Ceará de 1800 em relevo, com sete lugares marcados."
    caption: "A capa: o mapa do Ceará de 1800 de Mariano Gregório do Amaral (domínio público) sobre o relevo real. Relevo produced using Copernicus WorldDEM™-90 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA; all rights reserved."
  - image: ../../../assets/projects/sertao-de-cinzas-quests.webp
    alt: "O livro de encomendas: oito folhetos com capas à maneira da xilogravura, dispostos numa esteira e iluminados por uma luz quente, à noite."
    caption: "O livro de encomendas: as oito encomendas propostas, como folhetos na esteira do folheteiro, à noite. As capas são desenhadas em código."
---

## O projeto

Sertão de Cinzas é um conceito de RPG nordestino de missões, de fantasia
sombria. Num ano sem chuva, os mortos voltam com contas a acertar, e quem joga
aceita encomendas para resolvê-las. A viagem começa no Cariri cearense, ao pé
da Chapada do Araripe, e desce até o rio São Francisco.

É um projeto acadêmico, feito para a Oficina Prática SEO + AEO do Instituto
Infnet (Lógicas Algorítmicas e Circulação de Conteúdos Digitais, 2026). A
proposta era apresentar o conceito na web de modo que buscadores e motores de
resposta o encontrem, leiam e citem corretamente. Não há estúdio, código do
jogo, data, plataforma nem preço, e o site diz isso. O endereço guarda um nome
de trabalho anterior, Arribação.

## Meu papel

Escrevi e construí o site: o mundo e as oito encomendas propostas, o artigo e
as perguntas e respostas em português, inglês e espanhol, os dados
estruturados, o mapa em 3D e as partes interativas, com uma fonte para cada
fato e o crédito e a licença de cada imagem.

## O que o site mostra

- **O mapa de 1800 sobre o relevo real.** O mapa manuscrito do Ceará de 1800
  fica sobre a altitude real da região, em 3D, com a altura exagerada 20 vezes.
  Escolher um dos sete lugares do mapa leva a câmera até ele e abre a história
  curta do lugar, que tem sua própria maquete, feita a partir de fotos.
- **A lamparina.** De noite, a página fica no escuro, e uma lamparina que segue
  o mouse, ou a rolagem no celular, ilumina a foto do sertão.
- **O livro de encomendas.** As oito encomendas propostas ficam como folhetos
  na esteira do folheteiro; cada uma diz quem pede, o que o folheto diz, o que
  o rastro mostra e as saídas possíveis, quase sempre com uma saída sem luta.
- **O que existe e o que falta.** Um roadmap sem datas e uma ficha do jogo
  dizem em que etapa o projeto está: um conceito, sem código e sem nada à venda.

## Feito para buscadores e motores de resposta

- **Dados estruturados.** Cada língua descreve a página com dados Schema.org:
  o conceito de jogo, o artigo, o autor, o lugar e as perguntas frequentes.
- **Três línguas.** As páginas em português, inglês e espanhol apontam umas para
  as outras com `hreflang`, para cada leitor chegar à sua língua.
- **Resposta curta primeiro.** As quatro perguntas respondem já na primeira
  frase: o que é o jogo, o que é real e o que é inventado, se já pode ser jogado
  e se pode entrar na lista de desejos.
- **Fontes.** Cada fato sobre a região leva à sua fonte, e cada foto, mapa, som
  e fonte tipográfica traz o autor e a licença.

## Decisões de engenharia

- **Legível sem JavaScript.** Sem o script, tudo vira lista, foto e link comum;
  com movimento reduzido, sem WebGL ou com o 3D desligado, a página mostra o
  mesmo conteúdo sem 3D.
- **Carregado quando precisa.** O three.js e o mundo em 3D carregam sob
  demanda, o celular recebe um mapa e um relevo mais leves, e cada maquete só
  carrega quando a câmera chega perto.
- **Relevo ajustado a um mapa antigo.** A altitude vem dos dados Copernicus DEM
  GLO-90, posta na geometria do desenho de 1800 a partir de 28 vilas escritas
  nele, com um erro médio de cerca de 18 km, que vem do próprio desenho.

## Estado atual

Um conceito acadêmico, publicado como site. O jogo não tem código, estúdio,
data, plataforma nem preço; as encomendas e os personagens são propostas.

## O que aprendi

Escrever para motores de resposta foi responder cada pergunta já na primeira
frase, e dizer com a mesma clareza o que ainda não existe, para que o conceito
nunca seja citado como um jogo à venda.

## Evidências

- [O site](https://rodbrice.github.io/rpg-nordestino-arribacao/), também em
  [inglês](https://rodbrice.github.io/rpg-nordestino-arribacao/en/)
- [Código-fonte](https://github.com/rodbrice/rpg-nordestino-arribacao)
